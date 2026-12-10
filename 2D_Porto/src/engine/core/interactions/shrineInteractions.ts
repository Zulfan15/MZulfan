import { type TownEngine } from '../../TownEngine';
import { DIRS } from '../../types';
import { sfx } from '../../../game/sfx';
import { gameStore } from '../../../game/store';
import {
  SHRINE_PROPS,
  setHighlightedShrineStation,
  triggerShrineBlessing,
} from '../../shrineScene';
import {
  buildIlexShrineGuardianTrainer,
  loadWorldSideQuests,
} from '../../../game/worldSideQuests';
import {
  buildShrineMasterTrainer,
  buildShrineSpiritEncounterDetail,
  callForestSpirit,
  consumePendingShrineSpirit,
  markShrineDailyTask,
  offerToShrineCelebi,
  useShrineSpiritBasin,
} from '../../../game/shrineSystems';

type ShrineTab = 'shrine' | 'chimes' | 'omikuji' | 'amulets' | 'chronicle';

export function handleShrineInteraction(engine: TownEngine, activeTarget: string | null): void {
  if (engine.currentScene !== 'shrine') return;

  const fx = engine.playerPos.x + DIRS[engine.playerDir].x;
  const fy = engine.playerPos.y + DIRS[engine.playerDir].y;
  const prop =
    (activeTarget ? SHRINE_PROPS.find((p) => p.id === activeTarget) : undefined) ||
    SHRINE_PROPS.find((p) => fx >= p.x && fx < p.x + p.w && fy >= p.y && fy < p.y + p.h) ||
    SHRINE_PROPS.find(
      (p) =>
        engine.playerPos.x >= p.x - 1 &&
        engine.playerPos.x <= p.x + p.w &&
        engine.playerPos.y >= p.y - 1 &&
        engine.playerPos.y <= p.y + p.h
    );

  const openShrineView = (
    tab: ShrineTab,
    opts?: { speaker?: string; message?: string; propId?: string }
  ) => {
    if (opts?.propId) setHighlightedShrineStation(opts.propId);
    window.dispatchEvent(new CustomEvent('town:set-panel-open', { detail: { open: true } }));
    window.dispatchEvent(
      new CustomEvent('town:shrine-action', {
        detail: {
          tab,
          station: opts?.propId,
          propId: opts?.propId,
          speaker: opts?.speaker,
          message: opts?.message,
        },
      })
    );
  };

  if (!prop) return;
  sfx.select();
  const gs = gameStore.getState();
  const leadLv = Math.max(18, gs.party[0]?.level || 24);
  const quests = loadWorldSideQuests();

  const targetName = prop.target.name || prop.id;
  if (prop.target.type === 'place') {
    engine.exitCurrentSceneToTown();
    return;
  }

  switch (targetName) {
    case 'maiden-sayo': {
      sfx.confirm();
      setHighlightedShrineStation('maiden-sayo');
      triggerShrineBlessing('ECRUTEAK BLESSING!', '#86efac', 'gs', 'maiden-sayo');
      openShrineView('shrine', {
        propId: 'maiden-sayo',
        speaker: 'Maiden Sayo',
        message: quests.ilexToriiCompleted
          ? 'The GS Time-Chime rings brightly! Ring the chime anytime to meet Wild Celebi, or play our Wind-Chime Ritual!'
          : 'Welcome, traveler! Defeat Guardian Celebi’s 2v2 trial to awaken the GS Time-Chime and unlock Wild Celebi!',
      });
      engine.callbacks.onBubble?.(
        'Shrine Maiden Sayo · Ecruteak Keeper',
        '"May peaceful breezes carry you through Ilex Forest. Which sacred rite would you begin?"',
        [
          {
            label: quests.ilexToriiCompleted ? 'Master Rematch 3v3 (+12 BP)' : 'Challenge Ilex Trial 2v2',
            onClick: () => {
              sfx.select();
              const trainer = quests.ilexToriiCompleted
                ? buildShrineMasterTrainer(leadLv)
                : buildIlexShrineGuardianTrainer(leadLv);
              window.dispatchEvent(new CustomEvent('town:trainer-battle', { detail: { trainer } }));
            },
          },
          {
            label: 'Play Sacred Wind-Chime Ritual',
            onClick: () =>
              openShrineView('chimes', {
                propId: 'gs-altar',
                speaker: 'Maiden Sayo',
                message: 'Listen to the 4 cedar bells and echo the forest melody in order!',
              }),
          },
        ]
      );
      break;
    }

    case 'shrine-celebi': {
      setHighlightedShrineStation('shrine-celebi');
      const res = offerToShrineCelebi();
      triggerShrineBlessing('CELEBI ♥', '#fb7185', 'heart', 'shrine-celebi');
      openShrineView('shrine', {
        propId: 'shrine-celebi',
        speaker: 'Celebi',
        message: res.message,
      });
      const actions: Array<{ label: string; onClick: () => void }> = [
        {
          label: 'Open Celebi Bond & GS Altar',
          onClick: () =>
            openShrineView('shrine', {
              propId: 'shrine-celebi',
              speaker: 'Celebi',
              message: res.message,
            }),
        },
      ];
      if (quests.ilexToriiCompleted) {
        actions.unshift({
          label: 'Ring GS Time-Chime -> Encounter Celebi',
          onClick: () => {
            markShrineDailyTask('trial');
            sfx.catchSuccess();
            window.dispatchEvent(
              new CustomEvent('town:wild-encounter', {
                detail: {
                  habitat: 'static',
                  forcedSpecies: 'celebi',
                  zoneName: 'Sacred Ilex Time-Shrine',
                  zoneIcon: '🍃',
                },
              })
            );
          },
        });
      }
      engine.callbacks.onBubble?.('Celebi · Voice of the Forest', res.message, actions);
      break;
    }

    case 'gs-altar': {
      setHighlightedShrineStation('gs-altar');
      triggerShrineBlessing('GS BALL ALTAR', '#fde047', 'chime', 'gs-altar');
      openShrineView('chimes', {
        propId: 'gs-altar',
        speaker: 'Maiden Sayo',
        message: 'Choose 3, 4, or 5 Chimes and echo the cedar bells [1]-[4] — clearing 4+ Chimes also calls Wild Forest Spirits!',
      });
      engine.callbacks.onBubble?.(
        'Sacred GS Ball Altar & Wind-Chimes',
        'Ancient Johto bells sway beneath the vermilion Torii! Play the Wind-Chime Sanctuary or call a wild Woodland Spirit.',
        [
          {
            label: 'Open Live Wind-Chime Sanctuary',
            onClick: () =>
              openShrineView('chimes', {
                propId: 'gs-altar',
                speaker: 'Maiden Sayo',
                message: 'Press [SPACE] to hear the wind-chimes, then ring [1]-[4] in exact harmony!',
              }),
          },
          {
            label: 'Call Ilex Forest Spirit (Wild Pokémon)',
            onClick: () => {
              const called = callForestSpirit();
              openShrineView('chimes', {
                propId: 'gs-altar',
                speaker: 'Maiden Sayo',
                message: called.message,
              });
              if (called.ok && called.spirit) {
                const sp = called.spirit;
                consumePendingShrineSpirit();
                const detail = buildShrineSpiritEncounterDetail(sp.id, leadLv, false);
                window.dispatchEvent(new CustomEvent('town:wild-encounter', { detail }));
              }
            },
          },
        ]
      );
      break;
    }

    case 'omikuji-stand': {
      setHighlightedShrineStation('omikuji-stand');
      triggerShrineBlessing('OMIKUJI STAND', '#fde047', 'omikuji', 'omikuji-stand');
      openShrineView('omikuji', {
        propId: 'omikuji-stand',
        speaker: 'Maiden Sayo',
        message: 'Draw your daily Omikuji Fortune Slip for a 15-minute Shrine Buff (Shiny/XP/Speed), items & warp across the 4 Sacred Shrines!',
      });
      break;
    }

    case 'shrine-amulet-shop': {
      setHighlightedShrineStation('shrine-amulet-shop');
      triggerShrineBlessing('SACRED AMULETS', '#fde047', 'gs', 'shrine-amulet-shop');
      openShrineView('amulets', {
        propId: 'shrine-amulet-shop',
        speaker: 'Maiden Sayo',
        message: 'Browse the Juyosho Amulet Counter or offer Berries, Pearls & Star Pieces for Luxury Balls and Dawn Stones!',
      });
      break;
    }

    case 'purification-basin': {
      setHighlightedShrineStation('purification-basin');
      const res = useShrineSpiritBasin();
      engine.callbacks.onRefill();
      triggerShrineBlessing('100% SPIRIT HEAL!', '#5eead4', 'water', 'purification-basin');
      openShrineView('shrine', {
        propId: 'purification-basin',
        speaker: 'Temizuya Basin',
        message: res.message,
      });
      engine.callbacks.onBubble?.('Temizuya Spirit Spring Basin', res.message, [
        {
          label: 'Open Omikuji & Shrine Shukubo',
          onClick: () =>
            openShrineView('omikuji', {
              propId: 'omikuji-stand',
              speaker: 'Temizuya Basin',
              message: 'Party purified! Draw your daily Omikuji fortune or visit another shrine.',
            }),
        },
      ]);
      break;
    }

    case 'guardian-gardevoir': {
      sfx.confirm();
      setHighlightedShrineStation('guardian-gardevoir');
      triggerShrineBlessing('GARDEVOIR READY!', '#86efac', 'battle', 'guardian-gardevoir');
      const trainer = quests.ilexToriiCompleted
        ? buildShrineMasterTrainer(leadLv)
        : buildIlexShrineGuardianTrainer(leadLv);
      engine.callbacks.onBubble?.(
        'Shrine Guardian Gardevoir · Timeless Trial',
        quests.ilexToriiCompleted
          ? '"Our Timeless Sanctuary stands ready for a 3v3 Sanctuary Rematch (+₽520 & +12 BP)!"'
          : '"Prove your heart’s harmony in our 2v2 Ilex Time Trial to earn Key Item GS Time-Chime!"',
        [
          {
            label: quests.ilexToriiCompleted ? 'Master Rematch 3v3 (+12 BP)' : 'Challenge Ilex Trial 2v2',
            onClick: () => {
              sfx.select();
              window.dispatchEvent(new CustomEvent('town:trainer-battle', { detail: { trainer } }));
            },
          },
          {
            label: 'Inspect Sanctuary Scout Roster',
            onClick: () =>
              openShrineView('shrine', {
                propId: 'guardian-gardevoir',
                speaker: 'Guardian Gardevoir',
                message: 'Inspect move types & swap your Party Lead before entering the meadow trial!',
              }),
          },
        ]
      );
      break;
    }

    case 'shrine-scroll': {
      setHighlightedShrineStation('shrine-scroll');
      triggerShrineBlessing('CHRONICLE DESK', '#fde047', 'gs', 'shrine-scroll');
      openShrineView('chronicle', {
        propId: 'shrine-scroll',
        speaker: 'Johto Chronicle Desk',
        message: 'Check your Shrine Keeper Rank (-5% to -15% discount), Daily 3/3 Stamp Card, and Ilex milestones!',
      });
      break;
    }

    default:
      openShrineView('shrine', { propId: 'maiden-sayo' });
      break;
  }
}
