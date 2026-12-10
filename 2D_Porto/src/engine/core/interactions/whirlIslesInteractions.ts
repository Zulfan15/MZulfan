import { type TownEngine } from '../../TownEngine';
import { DIRS } from '../../types';
import { sfx } from '../../../game/sfx';
import { gameStore } from '../../../game/store';
import {
  buildWhirlSanctumTrainer,
  loadWorldSideQuests,
} from '../../../game/worldSideQuests';
import {
  setHighlightedWhirlIslesStation,
  triggerWhirlIslesPulse,
  WHIRL_ISLES_PROPS,
} from '../../whirlIslesScene';
import {
  buildWhirlAbyssTrainer,
  buildWhirlKimonoTrainer,
  markWhirlDailyTask,
  offerToWhirlLugia,
  useTidalSpringPool,
} from '../../../game/whirlIslesSystems';

type WhirlTab = 'sanctum' | 'tides' | 'currents' | 'relics' | 'chronicle';

export function handleWhirlIslesInteraction(engine: TownEngine, activeTarget: string | null): void {
  if (engine.currentScene !== 'whirl-isles') return;

  const fx = engine.playerPos.x + DIRS[engine.playerDir].x;
  const fy = engine.playerPos.y + DIRS[engine.playerDir].y;
  const prop =
    (activeTarget ? WHIRL_ISLES_PROPS.find((p) => p.id === activeTarget) : undefined) ||
    WHIRL_ISLES_PROPS.find((p) => fx >= p.x && fx < p.x + p.w && fy >= p.y && fy < p.y + p.h) ||
    WHIRL_ISLES_PROPS.find(
      (p) =>
        engine.playerPos.x >= p.x - 1 &&
        engine.playerPos.x <= p.x + p.w &&
        engine.playerPos.y >= p.y - 1 &&
        engine.playerPos.y <= p.y + p.h
    );

  const openWhirlView = (
    tab: WhirlTab,
    opts?: { speaker?: string; message?: string; propId?: string }
  ) => {
    if (opts?.propId) setHighlightedWhirlIslesStation(opts.propId);
    window.dispatchEvent(new CustomEvent('town:set-panel-open', { detail: { open: true } }));
    window.dispatchEvent(
      new CustomEvent('town:whirl-isles-action', {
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
  const leadLv = Math.max(20, gs.party[0]?.level || 24);
  const quests = loadWorldSideQuests();

  const targetName = prop.target.name || prop.id;
  if (prop.target.type === 'place') {
    engine.exitCurrentSceneToTown();
    return;
  }

  switch (targetName) {
    case 'kimono-kura': {
      sfx.confirm();
      setHighlightedWhirlIslesStation('kimono-kura');
      triggerWhirlIslesPulse('ELDER KURA!', '#7dd3fc', 'battle', 'kimono-kura');
      openWhirlView('sanctum', {
        propId: 'kimono-kura',
        speaker: 'Elder Kura',
        message: quests.whirlSanctumCleared
          ? 'Your Silver Tide Crest shines! Challenge my Ecruteak Kimono 3v3 (+14 BP), Abyssal Sovereigns 3v3 (+18 BP), or ring the Tidal Bell!'
          : 'Defeat Guardian Lugia & Gyarados 2v2 first to earn the Silver Tide Crest and unlock Kimono 3v3 & Wild Lugia!',
      });
      const actions: Array<{ label: string; onClick: () => void }> = [
        {
          label: quests.whirlSanctumCleared ? 'Challenge Elder Kura 3v3 (+14 BP)' : 'Challenge Whirl Sanctum 2v2',
          onClick: () => {
            sfx.select();
            const trainer = quests.whirlSanctumCleared
              ? buildWhirlKimonoTrainer(leadLv)
              : buildWhirlSanctumTrainer(leadLv);
            window.dispatchEvent(new CustomEvent('town:trainer-battle', { detail: { trainer } }));
          },
        },
        {
          label: 'Play Tidal Bell Wave Harmonics',
          onClick: () =>
            openWhirlView('tides', {
              propId: 'tidal-bell-altar',
              speaker: 'Elder Kura',
              message: 'Press START WAVE [SPACE] and chime 3 surges in tune to summon Deep-Sea Cavern Echoes!',
            }),
        },
      ];
      if (quests.whirlSanctumCleared) {
        actions.splice(1, 0, {
          label: 'Challenge Abyssal Sovereigns 3v3 (+18 BP)',
          onClick: () => {
            sfx.select();
            const trainer = buildWhirlAbyssTrainer(leadLv + 2);
            window.dispatchEvent(new CustomEvent('town:trainer-battle', { detail: { trainer } }));
          },
        });
      }
      engine.callbacks.onBubble?.(
        'Kimono Elder Kura · Whirl Sanctum',
        '"The five notes of Ecruteak quiet the four whirlpools outside. Ready to test your harmony?"',
        actions
      );
      break;
    }

    case 'sanctum-lugia': {
      setHighlightedWhirlIslesStation('sanctum-lugia');
      const res = offerToWhirlLugia();
      triggerWhirlIslesPulse('LUGIA ♥', '#7dd3fc', 'heart', 'sanctum-lugia');
      openWhirlView('sanctum', {
        propId: 'sanctum-lugia',
        speaker: 'Lugia',
        message: `${res.message} (Claim daily Tide Pearl Gifts in Sanctum once Bond Lv.1+ is reached!)`,
      });
      const actions: Array<{ label: string; onClick: () => void }> = [
        {
          label: 'Open Sanctum & Tide Pearl Gift',
          onClick: () =>
            openWhirlView('sanctum', {
              propId: 'sanctum-lugia',
              speaker: 'Lugia',
              message: res.message,
            }),
        },
      ];
      if (quests.whirlSanctumCleared) {
        actions.unshift({
          label: 'Summon Wild Lugia Encounter',
          onClick: () => {
            markWhirlDailyTask('trial');
            sfx.catchSuccess();
            window.dispatchEvent(
              new CustomEvent('town:wild-encounter', {
                detail: {
                  habitat: 'static',
                  forcedSpecies: 'lugia',
                  zoneName: 'Whirl Islands Cavern',
                  zoneIcon: '🌀',
                },
              })
            );
          },
        });
      }
      engine.callbacks.onBubble?.('Lugia · Guardian of the Seas', res.message, actions);
      break;
    }

    case 'guardian-kyogre': {
      setHighlightedWhirlIslesStation('guardian-kyogre');
      triggerWhirlIslesPulse('ABYSSAL KYOGRE!', '#38bdf8', 'abyss', 'guardian-kyogre');
      openWhirlView('sanctum', {
        propId: 'guardian-kyogre',
        speaker: 'Kyogre',
        message: 'Conquer Abyssal Sovereigns 3v3 (+18 BP) to awaken Kyogre, or calibrate the Tidal Bell to draw Cavern Echoes!',
      });
      engine.callbacks.onBubble?.(
        'Kyogre · Abyssal Sovereign',
        '"Deep trench pressure swells through the Silver Spring!" Challenge the Abyssal 3v3 trial or explore Cavern Echoes.',
        [
          {
            label: 'Challenge Abyssal Sovereigns 3v3 (+18 BP)',
            onClick: () => {
              sfx.select();
              window.dispatchEvent(
                new CustomEvent('town:trainer-battle', {
                  detail: { trainer: buildWhirlAbyssTrainer(leadLv + 2) },
                })
              );
            },
          },
          {
            label: 'Open Abyssal Cavern Echo Scanner',
            onClick: () =>
              openWhirlView('tides', {
                propId: 'tidal-bell-altar',
                speaker: 'Kyogre',
                message: 'Scan the lower Whirl Basin or calibrate Abyssal Maelstrom waves!',
              }),
          },
        ]
      );
      break;
    }

    case 'tidal-bell-altar': {
      setHighlightedWhirlIslesStation('tidal-bell-altar');
      triggerWhirlIslesPulse('TIDAL BELL ALTAR', '#fde047', 'bell', 'tidal-bell-altar');
      openWhirlView('tides', {
        propId: 'tidal-bell-altar',
        speaker: 'Tidal Bell Altar',
        message: 'Strike the live 2D Silver Tidal Bell wave when centered in gold to calm tides & summon Cavern Echoes!',
      });
      break;
    }

    case 'abyss-dive-chart': {
      setHighlightedWhirlIslesStation('abyss-dive-chart');
      triggerWhirlIslesPulse('OCEAN CURRENTS', '#38bdf8', 'tide', 'abyss-dive-chart');
      openWhirlView('currents', {
        propId: 'abyss-dive-chart',
        speaker: 'Elder Kura',
        message: 'Attune daily Ocean Current buffs (Swift Surf / +35% XP / Shiny), read all 4 Silver Wing archives, or surf West Sea Trenches!',
      });
      break;
    }

    case 'sea-relic-counter': {
      setHighlightedWhirlIslesStation('sea-relic-counter');
      triggerWhirlIslesPulse('RELIC COUNTER', '#fde047', 'tide', 'sea-relic-counter');
      openWhirlView('relics', {
        propId: 'sea-relic-counter',
        speaker: 'Elder Kura',
        message: 'Stock Net Balls, Quick Balls, Dusk Balls & Water Stones, or offer Pearls & Heart Scales at the Tidal Pearl Altar!',
      });
      break;
    }

    case 'tidal-spring-pool': {
      setHighlightedWhirlIslesStation('tidal-spring-pool');
      const res = useTidalSpringPool();
      engine.callbacks.onRefill();
      triggerWhirlIslesPulse('100% SPRING HEAL!', '#7dd3fc', 'spring', 'tidal-spring-pool');
      openWhirlView('sanctum', {
        propId: 'tidal-spring-pool',
        speaker: 'Silver Tide-Spring',
        message: res.message,
      });
      engine.callbacks.onBubble?.('Silver Tide-Spring Pool', res.message);
      break;
    }

    case 'voyager-ledger': {
      setHighlightedWhirlIslesStation('voyager-ledger');
      triggerWhirlIslesPulse('VOYAGER LICENSE', '#fde047', 'bell', 'voyager-ledger');
      openWhirlView('chronicle', {
        propId: 'voyager-ledger',
        speaker: 'Elder Kura',
        message: 'Inspect your SoulSilver Sea-Voyager License Card (-5% to -15% Relic discount), Daily 3/3 Stamps, and 10 milestones!',
      });
      break;
    }

    default:
      openWhirlView('sanctum', { propId: 'kimono-kura' });
      break;
  }
}
