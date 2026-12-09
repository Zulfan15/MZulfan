import { type TownEngine } from '../../TownEngine';
import { DIRS } from '../../types';
import { sfx } from '../../../game/sfx';
import { gameStore } from '../../../game/store';
import {
  SPEAR_PILLAR_PROPS,
  setHighlightedSpearPillarStation,
  triggerSpearPillarPulse,
} from '../../spearPillarScene';
import {
  buildSpearCreationTrainer,
  buildSpearCynthiaTrainer,
  loadSpearPillarState,
  markSpearPillarDailyTask,
  offerToCreationDuo,
  useAstralFountain,
} from '../../../game/spearPillarSystems';

type SpearPillarTab = 'sanctum' | 'orbs' | 'myths' | 'treasury' | 'chronicle';

export function handleSpearPillarInteraction(engine: TownEngine, activeTarget: string | null): void {
  if (engine.currentScene !== 'spear-pillar') return;

  const fx = engine.playerPos.x + DIRS[engine.playerDir].x;
  const fy = engine.playerPos.y + DIRS[engine.playerDir].y;
  const prop =
    (activeTarget ? SPEAR_PILLAR_PROPS.find((p) => p.id === activeTarget) : undefined) ||
    SPEAR_PILLAR_PROPS.find((p) => fx >= p.x && fx < p.x + p.w && fy >= p.y && fy < p.y + p.h) ||
    SPEAR_PILLAR_PROPS.find(
      (p) =>
        engine.playerPos.x >= p.x - 1 &&
        engine.playerPos.x <= p.x + p.w &&
        engine.playerPos.y >= p.y - 1 &&
        engine.playerPos.y <= p.y + p.h
    );

  const openSpearView = (
    tab: SpearPillarTab,
    opts?: { speaker?: string; message?: string; propId?: string }
  ) => {
    if (opts?.propId) setHighlightedSpearPillarStation(opts.propId);
    window.dispatchEvent(new CustomEvent('town:set-panel-open', { detail: { open: true } }));
    window.dispatchEvent(
      new CustomEvent('town:spear-pillar-action', {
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
  const spState = loadSpearPillarState();

  const targetName = prop.target.name || prop.id;
  if (prop.target.type === 'place') {
    engine.exitCurrentSceneToTown();
    return;
  }

  switch (targetName) {
    case 'champion-cynthia': {
      sfx.confirm();
      setHighlightedSpearPillarStation('champion-cynthia');
      triggerSpearPillarPulse('CYNTHIA!', '#fde047', 'battle', 'champion-cynthia');
      openSpearView('sanctum', {
        propId: 'champion-cynthia',
        speaker: 'Champion Cynthia',
        message: spState.creationCleared
          ? 'Dialga & Palkia recognize you! Rematch my 3v3 Summit Squad (+14 BP) or summon Dialga/Palkia directly!'
          : 'Welcome atop Mt. Coronet! Defeat Temporal Dialga & Spatial Palkia first to unlock my 3v3 Summit Rematch!',
      });
      engine.callbacks.onBubble?.(
        'Champion Cynthia · Sinnoh Summit',
        '"The myths of Mt. Coronet speak of harmony between Time and Space. Ready to test your team atop Spear Pillar?"',
        [
          {
            label: spState.creationCleared ? 'Rematch Cynthia 3v3 (+14 BP)' : 'Challenge Creation Duo 2v2',
            onClick: () => {
              sfx.select();
              const trainer = spState.creationCleared
                ? buildSpearCynthiaTrainer(leadLv)
                : buildSpearCreationTrainer(leadLv);
              window.dispatchEvent(new CustomEvent('town:trainer-battle', { detail: { trainer } }));
            },
          },
          {
            label: 'Play Tri-Orb Alignment Puzzle',
            onClick: () =>
              openSpearView('orbs', {
                propId: 'tri-orb-altar',
                speaker: 'Champion Cynthia',
                message: 'Rotate the linked Adamant, Lustrous & Origin Rings until all 3 read 0°!',
              }),
          },
        ]
      );
      break;
    }

    case 'celestial-dialga': {
      setHighlightedSpearPillarStation('celestial-dialga');
      const res = offerToCreationDuo();
      triggerSpearPillarPulse('DIALGA ♥', '#38bdf8', 'time', 'celestial-dialga');
      openSpearView('sanctum', {
        propId: 'celestial-dialga',
        speaker: 'Dialga',
        message: res.message,
      });
      const actions: Array<{ label: string; onClick: () => void }> = [
        {
          label: 'Open Creation Duo & Scout Roster',
          onClick: () =>
            openSpearView('sanctum', {
              propId: 'celestial-dialga',
              speaker: 'Dialga',
              message: res.message,
            }),
        },
      ];
      if (spState.creationCleared) {
        actions.unshift({
          label: 'Summon Wild Dialga Encounter',
          onClick: () => {
            markSpearPillarDailyTask('trial');
            sfx.catchSuccess();
            window.dispatchEvent(
              new CustomEvent('town:wild-encounter', {
                detail: {
                  habitat: 'static',
                  forcedSpecies: 'dialga',
                  zoneName: 'Mt. Coronet Spear Pillar',
                  zoneIcon: '💎',
                },
              })
            );
          },
        });
      }
      engine.callbacks.onBubble?.('Dialga · Ruler of Time', res.message, actions);
      break;
    }

    case 'celestial-palkia': {
      setHighlightedSpearPillarStation('celestial-palkia');
      const res = offerToCreationDuo();
      triggerSpearPillarPulse('PALKIA ♥', '#e879f9', 'space', 'celestial-palkia');
      openSpearView('sanctum', {
        propId: 'celestial-palkia',
        speaker: 'Palkia',
        message: res.message,
      });
      const actions: Array<{ label: string; onClick: () => void }> = [
        {
          label: 'Open Creation Duo & Scout Roster',
          onClick: () =>
            openSpearView('sanctum', {
              propId: 'celestial-palkia',
              speaker: 'Palkia',
              message: res.message,
            }),
        },
      ];
      if (spState.creationCleared) {
        actions.unshift({
          label: 'Summon Wild Palkia Encounter',
          onClick: () => {
            markSpearPillarDailyTask('trial');
            sfx.catchSuccess();
            window.dispatchEvent(
              new CustomEvent('town:wild-encounter', {
                detail: {
                  habitat: 'static',
                  forcedSpecies: 'palkia',
                  zoneName: 'Mt. Coronet Spear Pillar',
                  zoneIcon: '🔮',
                },
              })
            );
          },
        });
      }
      engine.callbacks.onBubble?.('Palkia · Ruler of Space', res.message, actions);
      break;
    }

    case 'tri-orb-altar': {
      setHighlightedSpearPillarStation('tri-orb-altar');
      triggerSpearPillarPulse('TRI-ORB ALTAR', '#fde047', 'orb', 'tri-orb-altar');
      openSpearView('orbs', {
        propId: 'tri-orb-altar',
        speaker: 'Tri-Orb Pedestal',
        message: 'Rotate the linked Celestial Rings until Time, Space & Origin all align at 0°!',
      });
      break;
    }

    case 'celestial-tablet': {
      setHighlightedSpearPillarStation('celestial-tablet');
      triggerSpearPillarPulse('CELESTIC MYTHS', '#38bdf8', 'orb', 'celestial-tablet');
      openSpearView('myths', {
        propId: 'celestial-tablet',
        speaker: 'Celestic Star Tablet',
        message: 'Read Sinnoh’s Creation Myths, claim your daily Coronet Torii Charm, or warp onto Mt. Coronet Summit!',
      });
      break;
    }

    case 'relic-treasury': {
      setHighlightedSpearPillarStation('relic-treasury');
      triggerSpearPillarPulse('TREASURY OPEN', '#fde047', 'orb', 'relic-treasury');
      openSpearView('treasury', {
        propId: 'relic-treasury',
        speaker: 'Celestic Relic Counter',
        message: 'Stock Ultra Balls, Quick Balls, Dusk Balls, Full Restores, Dawn Stones & Star Pieces!',
      });
      break;
    }

    case 'astral-fountain': {
      setHighlightedSpearPillarStation('astral-fountain');
      const res = useAstralFountain();
      engine.callbacks.onRefill();
      triggerSpearPillarPulse('100% ASTRAL HEAL!', '#38bdf8', 'water', 'astral-fountain');
      openSpearView('sanctum', {
        propId: 'astral-fountain',
        speaker: 'Astral Starlight Basin',
        message: res.message,
      });
      engine.callbacks.onBubble?.('Astral Starlight Basin', res.message);
      break;
    }

    case 'sinnoh-chronicle': {
      setHighlightedSpearPillarStation('sinnoh-chronicle');
      triggerSpearPillarPulse('SUMMIT CHRONICLE', '#fde047', 'orb', 'sinnoh-chronicle');
      openSpearView('chronicle', {
        propId: 'sinnoh-chronicle',
        speaker: 'Hall of Origin Chronicle',
        message: 'Check your Celestic Keeper Rank (-5% to -15% discount), Daily 3/3 Stamp Card, and Summit milestones!',
      });
      break;
    }

    default:
      openSpearView('sanctum', { propId: 'champion-cynthia' });
      break;
  }
}
