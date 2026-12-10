import { type TownEngine } from '../../TownEngine';
import { DIRS } from '../../types';
import { sfx } from '../../../game/sfx';
import { gameStore } from '../../../game/store';
import {
  EMBER_FORGE_PROPS,
  setHighlightedEmberForgeStation,
  triggerEmberForgeSpark,
} from '../../emberForgeScene';
import {
  buildEmberForgeGuardianTrainer,
  claimDailyEmberForgeGift,
  loadWorldSideQuests,
} from '../../../game/worldSideQuests';
import {
  buildCalderaEncounterDetail,
  buildEmberForgeMasterTrainer,
  careForForgeTorkoal,
  consumePendingCalderaEncounter,
  stirCalderaVent,
  useForgeMineralOnsen,
} from '../../../game/emberForgeSystems';

type EmberForgeTab = 'forge' | 'anvil' | 'onsen' | 'supply' | 'logbook';

export function handleEmberForgeInteraction(engine: TownEngine, activeTarget: string | null): void {
  if (engine.currentScene !== 'forge') return;

  const fx = engine.playerPos.x + DIRS[engine.playerDir].x;
  const fy = engine.playerPos.y + DIRS[engine.playerDir].y;
  const prop =
    (activeTarget ? EMBER_FORGE_PROPS.find((p) => p.id === activeTarget) : undefined) ||
    EMBER_FORGE_PROPS.find((p) => fx >= p.x && fx < p.x + p.w && fy >= p.y && fy < p.y + p.h) ||
    EMBER_FORGE_PROPS.find(
      (p) =>
        engine.playerPos.x >= p.x - 1 &&
        engine.playerPos.x <= p.x + p.w &&
        engine.playerPos.y >= p.y - 1 &&
        engine.playerPos.y <= p.y + p.h
    );

  const openForgeView = (
    tab: EmberForgeTab,
    opts?: { speaker?: string; message?: string; propId?: string }
  ) => {
    if (opts?.propId) setHighlightedEmberForgeStation(opts.propId);
    window.dispatchEvent(new CustomEvent('town:set-panel-open', { detail: { open: true } }));
    window.dispatchEvent(
      new CustomEvent('town:ember-forge-action', {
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
    case 'smith-flannery': {
      sfx.confirm();
      setHighlightedEmberForgeStation('smith-flannery');
      triggerEmberForgeSpark('FORGE MASTER!', '#fb923c', 'anvil', 'smith-flannery');
      openForgeView('forge', {
        propId: 'smith-flannery',
        speaker: 'Flannery',
        message: quests.emberForgeCompleted
          ? 'Your Molten Crest shines bright! Temper alloys on the Anvil, soak in the Hinoki Onsen, or rematch Groudon 3v3!'
          : 'Fired up! Challenge Groudon’s 2v2 trial to forge Key Item Molten Crest (+1 Dawn Stone & +10 BP)!',
      });
      engine.callbacks.onBubble?.(
        'Smith Master Flannery · Lava Gym Partner',
        '"Welcome to Obsidian Ember Forge! Ready to temper rare gear, soak in our Egg-warming Onsen, or face Groudon?"',
        [
          {
            label: quests.emberForgeCompleted ? 'Rematch Groudon 3v3 (+12 BP)' : 'Challenge Forge Trial 2v2',
            onClick: () => {
              sfx.select();
              const trainer = quests.emberForgeCompleted
                ? buildEmberForgeMasterTrainer(leadLv)
                : buildEmberForgeGuardianTrainer(leadLv);
              window.dispatchEvent(new CustomEvent('town:trainer-battle', { detail: { trainer } }));
            },
          },
          {
            label: 'Play Anvil Tempering Mini-Game',
            onClick: () =>
              openForgeView('anvil', {
                propId: 'molten-anvil',
                speaker: 'Flannery',
                message: 'Pick a blueprint and click STRIKE ANVIL! (or Space) right inside the gold core!',
              }),
          },
        ]
      );
      break;
    }

    case 'forge-torkoal': {
      setHighlightedEmberForgeStation('forge-torkoal');
      const res = careForForgeTorkoal();
      triggerEmberForgeSpark('TORKOAL ♥', '#fb923c', 'heart', 'forge-torkoal');
      openForgeView('forge', {
        propId: 'forge-torkoal',
        speaker: 'Torkoal',
        message: res.message,
      });
      engine.callbacks.onBubble?.('Torkoal · Forge Bellows Partner', res.message, [
        {
          label: 'Open Forge & Torkoal Bond',
          onClick: () =>
            openForgeView('forge', {
              propId: 'forge-torkoal',
              speaker: 'Torkoal',
              message: res.message,
            }),
        },
        {
          label: 'Use Hinoki Onsen (-25 Egg Steps)',
          onClick: () =>
            openForgeView('onsen', {
              propId: 'mineral-onsen',
              speaker: 'Hinoki Onsen',
              message: 'Warm mineral water soothes Pokémon and speeds up Mystery Egg hatching!',
            }),
        },
      ]);
      break;
    }

    case 'molten-anvil':
    case 'ore-smelter': {
      setHighlightedEmberForgeStation(targetName);
      triggerEmberForgeSpark(
        targetName === 'molten-anvil' ? 'ANVIL HEATED!' : 'BELLOWS ROAR!',
        '#fde047',
        targetName === 'molten-anvil' ? 'anvil' : 'temper',
        targetName
      );
      const giftActions: Array<{ label: string; onClick: () => void }> = [
        {
          label: 'Open Live 2D Anvil & Smelter',
          onClick: () =>
            openForgeView('anvil', {
              propId: targetName,
              speaker: 'Flannery',
              message: 'Choose a blueprint and fuel booster, then click STRIKE ANVIL! (or Space) right inside the gold core!',
            }),
        },
        {
          label: 'Stir Caldera Vent (Wild Pokémon)',
          onClick: () => {
            const stirred = stirCalderaVent();
            openForgeView('anvil', {
              propId: 'ore-smelter',
              speaker: 'Flannery',
              message: stirred.message,
            });
            if (stirred.ok && stirred.species) {
              const sp = stirred.species;
              consumePendingCalderaEncounter();
              const detail = buildCalderaEncounterDetail(sp.id, leadLv, false);
              window.dispatchEvent(new CustomEvent('town:wild-encounter', { detail }));
            }
          },
        },
      ];
      if (quests.emberForgeCompleted) {
        giftActions.push({
          label: 'Claim Daily Tempered Anvil Gift',
          onClick: () => {
            const gift = claimDailyEmberForgeGift();
            triggerEmberForgeSpark('DAILY GIFT!', '#fde047', 'anvil', 'molten-anvil');
            openForgeView('forge', {
              propId: 'molten-anvil',
              speaker: 'Flannery',
              message: gift.message,
            });
          },
        });
      }
      openForgeView('anvil', {
        propId: targetName,
        speaker: 'Flannery',
        message: 'Heat a blueprint aboard the live Anvil, chain Combo Strikes, or stir the Caldera Vent for wild Fire/Dragon Pokémon!',
      });
      engine.callbacks.onBubble?.(
        targetName === 'molten-anvil' ? 'Obsidian Anvil & Crucible' : 'Geothermal Magma Smelter',
        'Superheated Lavaridge magma glows beneath the anvil! Temper up to 4 paid bounties daily (+₽ & +BP) or draw wild Caldera Pokémon!',
        giftActions
      );
      break;
    }

    case 'relic-shelf': {
      setHighlightedEmberForgeStation('relic-shelf');
      triggerEmberForgeSpark('SUPPLY & CRAFT!', '#4ade80', 'supply', 'relic-shelf');
      openForgeView('supply', {
        propId: 'relic-shelf',
        speaker: 'Flannery',
        message: 'Stock discounted Dusk Balls, Ultra Balls & Evolution Stones, or smelt Nuggets/Pearls into rare gear at the Crafting Bench!',
      });
      break;
    }

    case 'mineral-onsen': {
      setHighlightedEmberForgeStation('mineral-onsen');
      const res = useForgeMineralOnsen();
      engine.callbacks.onRefill();
      triggerEmberForgeSpark('100% ONSEN HEAL!', '#5eead4', 'onsen', 'mineral-onsen');
      openForgeView('onsen', {
        propId: 'mineral-onsen',
        speaker: 'Flannery',
        message: res.message,
      });
      engine.callbacks.onBubble?.('Lavaridge Hinoki Hot Spring', res.message, [
        {
          label: 'Check Egg Incubator & XP Buff',
          onClick: () =>
            openForgeView('onsen', {
              propId: 'mineral-onsen',
              speaker: 'Flannery',
              message: res.message,
            }),
        },
      ]);
      break;
    }

    case 'guardian-groudon': {
      sfx.confirm();
      setHighlightedEmberForgeStation('guardian-groudon');
      triggerEmberForgeSpark('GROUDON ROARS!', '#fde047', 'battle', 'guardian-groudon');
      const trainer = quests.emberForgeCompleted
        ? buildEmberForgeMasterTrainer(leadLv)
        : buildEmberForgeGuardianTrainer(leadLv);
      engine.callbacks.onBubble?.(
        'Smithing Spirit Groudon · Volcanic Trial',
        quests.emberForgeCompleted
          ? '"THE CALDERA ANSWERS! Ready for a full 3v3 Master Obsidian Trial (+₽500 & +12 BP)?"'
          : '"THE OBSIDIAN ANVIL CALLS! Defeat my 2v2 Volcanic Duo to forge Key Item Molten Crest & +1 Dawn Stone!"',
        [
          {
            label: quests.emberForgeCompleted ? 'Master Rematch 3v3 (+12 BP)' : 'Challenge Forge Trial 2v2',
            onClick: () => {
              sfx.select();
              window.dispatchEvent(new CustomEvent('town:trainer-battle', { detail: { trainer } }));
            },
          },
          {
            label: 'Inspect Scout Roster',
            onClick: () =>
              openForgeView('forge', {
                propId: 'guardian-groudon',
                speaker: 'Smithing Spirit Groudon',
                message: 'Check elemental matchups and set your Party Lead before entering the volcanic arena!',
              }),
          },
        ]
      );
      break;
    }

    case 'volcanic-ledger': {
      setHighlightedEmberForgeStation('volcanic-ledger');
      triggerEmberForgeSpark('FORGE LOGBOOK', '#fde047', 'anvil', 'volcanic-ledger');
      openForgeView('logbook', {
        propId: 'volcanic-ledger',
        speaker: 'Forgemaster Ledger',
        message: 'Review your Forgemaster Rank (-5% to -15% shop discount), 3/3 Daily Stamp Card, and Obsidian milestones!',
      });
      break;
    }

    default:
      openForgeView('forge', { propId: 'smith-flannery' });
      break;
  }
}
