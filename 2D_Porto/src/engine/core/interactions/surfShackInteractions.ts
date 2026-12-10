import type { TownEngine } from '../../TownEngine';
import { DIRS } from '../../types';
import { sfx } from '../../../game/sfx';
import {
  SURF_SHACK_PROPS,
  setHighlightedSurfShackStation,
  triggerSurfShackPulse,
} from '../../surfShackScene';
import {
  buildSurfKahunaTrainer,
  tendShackSamurott,
  useFreshRinseBasin,
} from '../../../game/coralCoast/surfShackSystems';
import { gameStore } from '../../../game/store';

export type SurfShackTab = 'surf' | 'volley' | 'gear' | 'battle' | 'log';

export function handleSurfShackInteraction(engine: TownEngine, activeTarget: string | null): void {
  if (engine.currentScene !== 'surf-shack') return;

  const fx = engine.playerPos.x + DIRS[engine.playerDir].x;
  const fy = engine.playerPos.y + DIRS[engine.playerDir].y;
  const prop =
    (activeTarget ? SURF_SHACK_PROPS.find((p) => p.id === activeTarget) : undefined) ||
    SURF_SHACK_PROPS.find((p) => fx >= p.x && fx < p.x + p.w && fy >= p.y && fy < p.y + p.h) ||
    SURF_SHACK_PROPS.find(
      (p) =>
        engine.playerPos.x >= p.x - 1 &&
        engine.playerPos.x <= p.x + p.w &&
        engine.playerPos.y >= p.y - 1 &&
        engine.playerPos.y <= p.y + p.h
    );

  if (!prop) return;
  sfx.select();

  if (prop.target.type === 'place') {
    engine.exitCurrentSceneToTown();
    return;
  }

  const openSurfShackTab = (
    tab: SurfShackTab,
    opts?: { speaker?: string; message?: string; propId?: string; autoStart?: boolean }
  ) => {
    if (opts?.propId) setHighlightedSurfShackStation(opts.propId);
    window.dispatchEvent(new CustomEvent('town:set-panel-open', { detail: { open: true } }));
    window.dispatchEvent(
      new CustomEvent('town:surf-shack-action', {
        detail: {
          tab,
          speaker: opts?.speaker,
          message: opts?.message,
          propId: opts?.propId,
          autoStart: opts?.autoStart,
        },
      })
    );
  };

  switch (prop.id) {
    case 'mantine-wave-board': {
      setHighlightedSurfShackStation('mantine-wave-board');
      triggerSurfShackPulse('MANTINE SURF!', '#38bdf8', 'surf', 'mantine-wave-board');
      openSurfShackTab('surf', {
        speaker: 'Surf Kahuna Kai',
        message: 'Check the live West Sea Swell Monitor! Pick Calm Reef, Sunset Tube, or Kanto Swell and shred the wave lip!',
        propId: 'mantine-wave-board',
      });
      return;
    }

    case 'volley-gear-rack': {
      setHighlightedSurfShackStation('volley-gear-rack');
      triggerSurfShackPulse('BEACH VOLLEY!', '#fde047', 'volley', 'volley-gear-rack');
      openSurfShackTab('volley', {
        speaker: 'Surf Kahuna Kai',
        message: 'Spike & Volley time! Time your Spacebar / Strike when the volleyball flashes into the target ring!',
        propId: 'volley-gear-rack',
      });
      return;
    }

    case 'shell-bell-counter': {
      setHighlightedSurfShackStation('shell-bell-counter');
      triggerSurfShackPulse('GEAR & SHELL BELL!', '#fde047', 'gear', 'shell-bell-counter');
      openSurfShackTab('gear', {
        speaker: 'Surf Kahuna Kai',
        message: 'Welcome to the Alola Surf Supply Counter! Spend Surf Discounts or craft Shoal Salt + Shoal Shells into a Shell Bell.',
        propId: 'shell-bell-counter',
      });
      return;
    }

    case 'refresh-shower': {
      sfx.heal();
      const res = useFreshRinseBasin();
      setHighlightedSurfShackStation('refresh-shower');
      triggerSurfShackPulse('100% FRESH RINSE!', '#4ade80', 'rinse', 'refresh-shower');
      openSurfShackTab('battle', {
        speaker: 'Rinse Shower',
        message: res.message,
        propId: 'refresh-shower',
      });
      return;
    }

    case 'shack-samurott': {
      const res = tendShackSamurott();
      setHighlightedSurfShackStation('shack-samurott');
      triggerSurfShackPulse(res.ok ? 'SAMUROTT ♥' : 'SEAMITAR SPAR!', '#fb7185', 'heart', 'shack-samurott');
      openSurfShackTab('log', {
        speaker: 'Samurott',
        message: res.message,
        propId: 'shack-samurott',
      });
      return;
    }

    case 'surf-captain-kai': {
      sfx.confirm();
      setHighlightedSurfShackStation('surf-captain-kai');
      triggerSurfShackPulse('KAHUNA KAI!', '#38bdf8', 'battle', 'surf-captain-kai');
      const leadLv = Math.max(18, gameStore.getState().party[0]?.level || 22);
      const trainer = buildSurfKahunaTrainer(leadLv);
      engine.callbacks.onBubble?.(
        'Surf Kahuna Kai 🏄‍♂️',
        'Alola! Want to test your team against my 3v3 Wave Trial (Mantine, Staryu & Samurott), or open the Mantine Surf Deck?',
        [
          {
            label: '⚔️ Challenge Kahuna Kai 3v3 (+₽520 · +12 BP)',
            onClick: () => {
              sfx.confirm();
              triggerSurfShackPulse('KAHUNA 3V3!', '#fde047', 'battle', 'surf-captain-kai');
              window.dispatchEvent(new CustomEvent('town:trainer-battle', { detail: { trainer } }));
            },
          },
          {
            label: '🌊 Open Mantine Surf Simulator',
            onClick: () => {
              openSurfShackTab('surf', {
                speaker: 'Surf Kahuna Kai',
                message: 'Grab a board and carve the Coral Coast breakers!',
                propId: 'mantine-wave-board',
              });
            },
          },
          {
            label: '🏐 Play Beach Volleyball',
            onClick: () => {
              openSurfShackTab('volley', {
                speaker: 'Surf Kahuna Kai',
                message: 'Step onto the Coral Court and build a rally!',
                propId: 'volley-gear-rack',
              });
            },
          },
        ]
      );
      return;
    }

    case 'guardian-gyarados': {
      setHighlightedSurfShackStation('guardian-gyarados');
      triggerSurfShackPulse('GUARDIAN ROAR!', '#60a5fa', 'battle', 'guardian-gyarados');
      openSurfShackTab('battle', {
        speaker: 'Gyarados',
        message: 'GRAAAR! Guardian Gyarados guards the Surf Shack Trophy Shelf! Prep your Party Lead or spar Kahuna Kai!',
        propId: 'guardian-gyarados',
      });
      return;
    }

    case 'coast-chronicle': {
      setHighlightedSurfShackStation('coast-chronicle');
      triggerSurfShackPulse('COAST WARP LOG!', '#fde047', 'surf', 'coast-chronicle');
      openSurfShackTab('log', {
        speaker: 'Coast Logbook',
        message: 'Alola Surf Association Logbook & Coastal Fast-Warps ready! Jump straight to North Cove, Tiki Court, or Whirlpool Grotto.',
        propId: 'coast-chronicle',
      });
      return;
    }

    default:
      return;
  }
}
