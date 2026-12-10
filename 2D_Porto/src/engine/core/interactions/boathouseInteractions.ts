import { type TownEngine } from '../../TownEngine';
import { DIRS } from '../../types';
import { sfx } from '../../../game/sfx';
import { gameStore } from '../../../game/store';
import {
  BOATHOUSE_PROPS,
  setHighlightedBoathouseStation,
  triggerBoathouseAnimation,
} from '../../boathouseScene';
import {
  completeBoathouseQuest,
  getWestSeaChartProgress,
} from '../../../game/worldSideQuests';
import {
  buildBrineyDeckhandTrainer,
  buildCaptainBrineyTrainer,
  dispatchPeekoSeaScout,
  markBoathouseDailyTask,
  openDailySeaBottle,
  treatBoathousePeeko,
} from '../../../game/boathouseSystems';

type BoathouseTab = 'charter' | 'fishing' | 'voyage' | 'salvage' | 'logbook';

export function sailFromBoathouse(
  engine: TownEngine,
  targetX = 11,
  targetY = 41,
  autoSurf = true
): void {
  markBoathouseDailyTask('voyage');
  sfx.door();
  if (typeof sessionStorage !== 'undefined') {
    sessionStorage.setItem('town:respawn', `${targetX},${targetY},${targetX <= 11 ? 'left' : 'down'}`);
    sessionStorage.setItem('town:fly_anim', '1');
    if (autoSurf) {
      sessionStorage.setItem('town:auto_surf', '1');
    } else {
      sessionStorage.removeItem('town:auto_surf');
    }
  }
  engine.callbacks.onNavigate('/');
}

export function handleBoathouseInteraction(engine: TownEngine, activeTarget: string | null): void {
  if (engine.currentScene !== 'boathouse') return;

  const fx = engine.playerPos.x + DIRS[engine.playerDir].x;
  const fy = engine.playerPos.y + DIRS[engine.playerDir].y;
  const prop =
    (activeTarget ? BOATHOUSE_PROPS.find((p) => p.id === activeTarget) : undefined) ||
    BOATHOUSE_PROPS.find((p) => fx >= p.x && fx < p.x + p.w && fy >= p.y && fy < p.y + p.h) ||
    BOATHOUSE_PROPS.find(
      (p) =>
        engine.playerPos.x >= p.x - 1 &&
        engine.playerPos.x <= p.x + p.w &&
        engine.playerPos.y >= p.y - 1 &&
        engine.playerPos.y <= p.y + p.h
    );

  const openBoathouseView = (
    tab: BoathouseTab,
    opts?: { speaker?: string; message?: string; propId?: string }
  ) => {
    if (opts?.propId) setHighlightedBoathouseStation(opts.propId);
    window.dispatchEvent(new CustomEvent('town:set-panel-open', { detail: { open: true } }));
    window.dispatchEvent(
      new CustomEvent('boathouse:focus-section', {
        detail: {
          tab,
          speaker: opts?.speaker,
          message: opts?.message,
        },
      })
    );
  };

  if (!prop) return;
  sfx.select();
  const gs = gameStore.getState();
  const leadLv = Math.max(16, gs.party[0]?.level || 20);
  const chart = getWestSeaChartProgress();

  const targetName = prop.target.name || prop.id;
  if (prop.target.type === 'place') {
    engine.exitCurrentSceneToTown();
    return;
  }

  switch (targetName) {
    case 'captain-briney': {
      sfx.confirm();
      setHighlightedBoathouseStation('captain-briney');
      triggerBoathouseAnimation('CAPTAIN BRINEY!', '#5eead4', 'battle', 'captain-briney');
      const actions = [
        {
          label: 'Deckhand Spar 2v2 (+₽260 & +5 BP)',
          onClick: () => {
            sfx.select();
            window.dispatchEvent(
              new CustomEvent('town:trainer-battle', {
                detail: { trainer: buildBrineyDeckhandTrainer(leadLv) },
              })
            );
          },
        },
        {
          label: 'Admiral Spar 3v3 (+₽480 & +10 BP)',
          onClick: () => {
            sfx.select();
            window.dispatchEvent(
              new CustomEvent('town:trainer-battle', {
                detail: { trainer: buildCaptainBrineyTrainer(leadLv) },
              })
            );
          },
        },
        {
          label: 'Launch Aqua Surf -> Open West Sea (11, 41)',
          onClick: () => sailFromBoathouse(engine, 11, 41, true),
        },
      ];
      if (chart.complete && !chart.state.boathouseCompleted) {
        actions.unshift({
          label: 'Claim Aqua Dive Mask (+₽500 & Net Balls)',
          onClick: () => {
            const res = completeBoathouseQuest();
            triggerBoathouseAnimation('AQUA DIVE MASK!', '#fde047', 'sail', 'captain-briney');
            openBoathouseView('charter', {
              propId: 'captain-briney',
              speaker: 'Captain Briney',
              message: res.message,
            });
          },
        });
      } else {
        actions.push({
          label: 'Open Boathouse Charter Deck',
          onClick: () =>
            openBoathouseView('charter', {
              propId: 'captain-briney',
              speaker: 'Captain Briney',
              message: `West Sea Chart (${chart.count}/3): sail to Whirl Isles, Coral Islet & any Dive Trench for my Aqua Dive Mask!`,
            }),
        });
      }
      engine.callbacks.onBubble?.(
        'Captain Briney · Old Sea Salt',
        `"Ahoy! My West Sea Chart stands at ${chart.count}/3. Ready for a 3v3 Admiral battle, or casting a line off my pier?"`,
        actions
      );
      break;
    }

    case 'peeko-wingull': {
      setHighlightedBoathouseStation('peeko-wingull');
      const res = treatBoathousePeeko();
      triggerBoathouseAnimation('PEE-YAH! ♥', '#fb7185', 'heart', 'peeko-wingull');
      engine.callbacks.onBubble?.('Peeko · Wingull First Mate', res.message, [
        {
          label: 'Dispatch Peeko Sea-Scout Parcel (Daily)',
          onClick: () => {
            const scout = dispatchPeekoSeaScout();
            if (scout.ok) triggerBoathouseAnimation('SEA PARCEL!', '#fde047', 'heart', 'peeko-wingull');
            openBoathouseView('charter', {
              propId: 'peeko-wingull',
              speaker: 'Peeko',
              message: scout.message,
            });
          },
        },
        {
          label: 'Open Peeko Bond & Charter Tab',
          onClick: () =>
            openBoathouseView('charter', {
              propId: 'peeko-wingull',
              speaker: 'Peeko',
              message: res.message,
            }),
        },
        {
          label: 'Play Pier Fishing Mini-Game',
          onClick: () =>
            openBoathouseView('fishing', {
              propId: 'fishing-rack',
              speaker: 'Peeko',
              message: 'Peeko spots schooling Water Pokémon beneath the wharf!',
            }),
        },
      ]);
      break;
    }

    case 'charter-helm': {
      setHighlightedBoathouseStation('charter-helm');
      triggerBoathouseAnimation('ALL AHEAD FULL!', '#2dd4bf', 'sail', 'charter-helm');
      engine.callbacks.onBubble?.(
        "Ship's Charter Helm · West Ocean Launch",
        'Spin the brass helm to launch Samurott Aqua Surf straight onto the West Ocean!',
        [
          {
            label: 'Surf -> Open West Sea (11, 41)',
            onClick: () => sailFromBoathouse(engine, 11, 41, true),
          },
          {
            label: 'Surf -> Whirl Isles Sanctum (5, 21)',
            onClick: () => sailFromBoathouse(engine, 5, 21, true),
          },
          {
            label: 'Open Voyage Chart Panel',
            onClick: () =>
              openBoathouseView('voyage', {
                propId: 'sea-chart-table',
                speaker: "Ship's Helm",
                message: 'Pick any West Sea Dive Trench or Islet to set sail!',
              }),
          },
        ]
      );
      break;
    }

    case 'sea-chart-table': {
      setHighlightedBoathouseStation('sea-chart-table');
      triggerBoathouseAnimation(`CHART ${chart.count}/3`, '#fde047', 'sail', 'sea-chart-table');
      engine.callbacks.onBubble?.(
        'West Sea Cartography Table',
        `Hoenn West Sea Chart (${chart.count}/3): study interactive dive trenches or uncork today’s driftwood bottle!`,
        [
          {
            label: 'Uncork Daily Driftwood Bottle',
            onClick: () => {
              const bottle = openDailySeaBottle();
              if (bottle.ok) triggerBoathouseAnimation('SEA BOTTLE!', '#fde047', 'sail', 'sea-chart-table');
              openBoathouseView('voyage', {
                propId: 'sea-chart-table',
                speaker: 'Captain Briney',
                message: bottle.message,
              });
            },
          },
          {
            label: 'Open Interactive Nautical Chart',
            onClick: () =>
              openBoathouseView('voyage', {
                propId: 'sea-chart-table',
                speaker: 'Captain Briney',
                message: `Chart Progress (${chart.count}/3): click any West Sea pin to sail via Samurott Aqua Surf!`,
              }),
          },
          {
            label: 'Sail -> Open West Sea (11, 41)',
            onClick: () => sailFromBoathouse(engine, 11, 41, true),
          },
        ]
      );
      break;
    }

    case 'fishing-rack': {
      setHighlightedBoathouseStation('fishing-rack');
      triggerBoathouseAnimation('ANGLER DECK READY!', '#38bdf8', 'fish', 'fishing-rack');
      openBoathouseView('fishing', {
        propId: 'fishing-rack',
        speaker: 'Angler Tackle Rack',
        message: 'Choose Old Bamboo, Good Salt, or Master Super Rod and hit Reel In inside the target zone!',
      });
      break;
    }

    case 'salvage-bench': {
      setHighlightedBoathouseStation('salvage-bench');
      triggerBoathouseAnimation('+25% SALVAGE RATE!', '#fde047', 'salvage', 'salvage-bench');
      openBoathouseView('salvage', {
        propId: 'salvage-bench',
        speaker: 'Salvage Appraisal Desk',
        message: 'Sell salvaged Pearls, Star Pieces, Heart Scales & Nuggets at +25% Captain Premium, or stock Dive Balls!',
      });
      break;
    }

    case 'sailor-empoleon': {
      sfx.confirm();
      setHighlightedBoathouseStation('sailor-empoleon');
      triggerBoathouseAnimation('EMPOLEON SALUTES!', '#38bdf8', 'sail', 'sailor-empoleon');
      engine.callbacks.onBubble?.(
        'Empoleon · Harbor Navigator',
        'Empoleon taps its trident flipper toward the West Sea horizon!',
        [
          {
            label: 'Surf -> Coral Treasure Islet (4, 48)',
            onClick: () => sailFromBoathouse(engine, 4, 48, true),
          },
          {
            label: 'Surf -> Galleon Rift Trench (3, 56)',
            onClick: () => sailFromBoathouse(engine, 3, 56, true),
          },
          {
            label: 'Open Maritime Logbook',
            onClick: () =>
              openBoathouseView('logbook', {
                propId: 'sailor-empoleon',
                speaker: 'Navigator Empoleon',
                message: 'Check your Mariner Rank, Daily Stamp Card, and West Sea milestones.',
              }),
          },
        ]
      );
      break;
    }

    case 'coastal-hearth': {
      sfx.heal();
      gameStore.healAllParty();
      engine.callbacks.onRefill();
      markBoathouseDailyTask('care');
      setHighlightedBoathouseStation('coastal-hearth');
      triggerBoathouseAnimation('100% TEA HEAL!', '#4ade80', 'tea', 'coastal-hearth');
      engine.callbacks.onBubble?.(
        'Driftwood Tea & Sailor Hammock',
        'Warm sea-salt oolong tea restores 100% Party HP & Stamina! Daily Mariner Care stamp checked.',
        [
          {
            label: 'Open Mariner Logbook & Stamps',
            onClick: () =>
              openBoathouseView('logbook', {
                propId: 'coastal-hearth',
                speaker: 'Sailor Tea Nook',
                message: 'Party fully rested! Check your 3/3 Daily Mariner Stamp Card here.',
              }),
          },
        ]
      );
      break;
    }

    default:
      openBoathouseView('charter', { propId: 'captain-briney' });
      break;
  }
}
