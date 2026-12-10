import { type TownEngine } from '../../TownEngine';
import { DIRS } from '../../types';
import { sfx } from '../../../game/sfx';
import { gameStore } from '../../../game/store';
import {
  LIGHTHOUSE_PROPS,
  setHighlightedLighthouseStation,
  triggerLighthouseAnimation,
} from '../../lighthouseScene';
import {
  buildLighthouseGuardianTrainer,
  canChannelLighthouseDirectly,
  completeLighthouseQuest,
  loadWorldSideQuests,
} from '../../../game/worldSideQuests';
import {
  LIGHTHOUSE_BEAM_MODES,
  buildLighthouseRematchTrainer,
  careForLighthouseAmphy,
  claimAmphyLuminescenceGift,
  getTodayScannedSectors,
  loadLighthouseState,
  markLighthouseDailyTask,
  setLighthouseBeamMode,
} from '../../../game/lighthouseSystems';

type LighthouseTab = 'beacon' | 'signal' | 'sonar' | 'telescope' | 'supply';

export function sailToWestSeaFromLighthouse(
  engine: TownEngine,
  targetX = 11,
  targetY = 41,
  autoSurf = true
): void {
  markLighthouseDailyTask('trial');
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

export function handleLighthouseInteraction(engine: TownEngine, activeTarget: string | null): void {
  if (engine.currentScene !== 'lighthouse') return;

  const fx = engine.playerPos.x + DIRS[engine.playerDir].x;
  const fy = engine.playerPos.y + DIRS[engine.playerDir].y;
  const prop =
    (activeTarget ? LIGHTHOUSE_PROPS.find((p) => p.id === activeTarget) : undefined) ||
    LIGHTHOUSE_PROPS.find((p) => fx >= p.x && fx < p.x + p.w && fy >= p.y && fy < p.y + p.h) ||
    LIGHTHOUSE_PROPS.find(
      (p) =>
        engine.playerPos.x >= p.x - 1 &&
        engine.playerPos.x <= p.x + p.w &&
        engine.playerPos.y >= p.y - 1 &&
        engine.playerPos.y <= p.y + p.h
    );

  const openLighthouseView = (
    tab: LighthouseTab,
    opts?: { speaker?: string; message?: string; propId?: string; startBattle?: 'quest' | 'rematch' }
  ) => {
    if (opts?.propId) setHighlightedLighthouseStation(opts.propId);
    window.dispatchEvent(new CustomEvent('town:set-panel-open', { detail: { open: true } }));
    window.dispatchEvent(
      new CustomEvent('lighthouse:focus-section', {
        detail: {
          tab,
          speaker: opts?.speaker,
          message: opts?.message,
          startBattle: opts?.startBattle,
        },
      })
    );
  };

  if (!prop) return;
  sfx.select();
  const gs = gameStore.getState();
  const leadLv = Math.max(16, gs.party[0]?.level || 20);
  const quests = loadWorldSideQuests();
  const lhState = loadLighthouseState();

  const targetName = prop.target.name || prop.id;
  if (prop.target.type === 'place') {
    engine.exitCurrentSceneToTown();
    return;
  }

  switch (targetName) {
    case 'beacon-core': {
      setHighlightedLighthouseStation('beacon-core');
      if (!quests.lighthouseLit) {
        const canChannel = canChannelLighthouseDirectly(gs.party);
        triggerLighthouseAnimation('BEACON DIMS...', '#fbbf24', 'beacon', 'beacon-core');
        const actions = [];
        if (canChannel) {
          actions.push({
            label: 'Channel Party Energy (Light Beacon)',
            onClick: () => {
              const res = completeLighthouseQuest(false);
              triggerLighthouseAnimation('BEACON IGNITED!', '#fde047', 'beacon', 'beacon-core');
              openLighthouseView('beacon', {
                propId: 'beacon-core',
                speaker: 'Fresnel Beacon Core',
                message: res.message,
              });
            },
          });
        }
        actions.push({
          label: 'Challenge Keeper Jasmine 2v2',
          onClick: () => {
            sfx.select();
            window.dispatchEvent(
              new CustomEvent('town:trainer-battle', {
                detail: { trainer: buildLighthouseGuardianTrainer(leadLv) },
              })
            );
          },
        });
        actions.push({
          label: 'Play Signal Lamp Morse Mini-Game',
          onClick: () =>
            openLighthouseView('signal', {
              propId: 'beacon-core',
              speaker: 'Signal Lamp',
              message: 'Guide ships across West Sea by repeating the brass Fresnel lamp color sequence!',
            }),
        });
        engine.callbacks.onBubble?.(
          'Fresnel Beacon Core · Dimmed',
          canChannel
            ? 'The brass Fresnel lens awaits power! Channel your party energy directly or defeat Keeper Jasmine 2v2 to ignite the Beacon & unlock Aqua Sonar.'
            : 'The brass Fresnel lens needs an Electric, Fire, Psychic, or Dragon spark — or prove your bond against Keeper Jasmine 2v2!',
          actions
        );
      } else {
        triggerLighthouseAnimation('SOLAR SWEEP!', '#fde047', 'beacon', 'beacon-core');
        const curIdx = LIGHTHOUSE_BEAM_MODES.findIndex((m) => m.id === lhState.beamMode);
        const nextMode = LIGHTHOUSE_BEAM_MODES[(curIdx + 1) % LIGHTHOUSE_BEAM_MODES.length];
        engine.callbacks.onBubble?.(
          'Fresnel Beacon Core · Lit',
          `Beacon blazing in ${LIGHTHOUSE_BEAM_MODES[Math.max(0, curIdx)].label} mode! Play the Signal Lamp Mini-Game to guide ships for BP & Pokédollars.`,
          [
            {
              label: 'Play Signal Lamp Morse (+₽ & BP)',
              onClick: () =>
                openLighthouseView('signal', {
                  propId: 'beacon-core',
                  speaker: 'Fresnel Signal Lamp',
                  message: 'Pick a ship tier below and repeat the Fresnel color pattern!',
                }),
            },
            {
              label: `Switch Beam -> ${nextMode.label}`,
              onClick: () => {
                setLighthouseBeamMode(nextMode.id);
                triggerLighthouseAnimation(`${nextMode.shortLabel} BEAM!`, nextMode.accentColor, 'beacon', 'beacon-core');
                openLighthouseView('beacon', {
                  propId: 'beacon-core',
                  speaker: 'Fresnel Beacon Core',
                  message: `Beacon lens rotated to ${nextMode.label} — ${nextMode.desc}`,
                });
              },
            },
            {
              label: 'Open Beacon Control Deck',
              onClick: () =>
                openLighthouseView('beacon', {
                  propId: 'beacon-core',
                  speaker: 'Fresnel Beacon Core',
                  message: 'Fresnel Core operational! Adjust searchlight modes or challenge Jasmine to a 3v3 Master Rematch.',
                }),
            },
          ]
        );
      }
      break;
    }

    case 'keeper-jasmine': {
      sfx.confirm();
      setHighlightedLighthouseStation('keeper-jasmine');
      triggerLighthouseAnimation('KEEPER JASMINE!', '#facc15', 'beacon', 'keeper-jasmine');
      const isLit = quests.lighthouseLit;
      const actions = isLit
        ? [
            {
              label: 'Master Rematch Jasmine 3v3 (+₽450 & +10 BP)',
              onClick: () => {
                sfx.select();
                window.dispatchEvent(
                  new CustomEvent('town:trainer-battle', {
                    detail: { trainer: buildLighthouseRematchTrainer(leadLv) },
                  })
                );
              },
            },
            {
              label: 'Quick Trial Spar 2v2',
              onClick: () => {
                sfx.select();
                window.dispatchEvent(
                  new CustomEvent('town:trainer-battle', {
                    detail: { trainer: buildLighthouseGuardianTrainer(leadLv) },
                  })
                );
              },
            },
          ]
        : [
            {
              label: 'Challenge Jasmine 2v2 Trial',
              onClick: () => {
                sfx.select();
                window.dispatchEvent(
                  new CustomEvent('town:trainer-battle', {
                    detail: { trainer: buildLighthouseGuardianTrainer(leadLv) },
                  })
                );
              },
            },
          ];
      actions.push({
        label: 'Scout Squad & Open Beacon Panel',
        onClick: () =>
          openLighthouseView('beacon', {
            propId: 'keeper-jasmine',
            speaker: 'Keeper Jasmine',
            message: isLit
              ? 'Check my 3v3 Master Squad & Weaknesses below before challenging!'
              : 'Channel electric energy or accept my 2v2 Lighthouse Trial to awaken Aqua Sonar!',
          }),
      });
      actions.push({
        label: 'Open Maritime Supply & Stamp Card',
        onClick: () =>
          openLighthouseView('supply', {
            propId: 'maritime-logbook',
            speaker: 'Keeper Jasmine',
            message: 'Higher Keeper Rank unlocks up to 15% discount on Net Balls, Ultra Balls & Evolution Stones!',
          }),
      });
      engine.callbacks.onBubble?.(
        'Beacon Keeper Jasmine · Olivine Guard',
        isLit
          ? `"The sea beacon shines across the West Ocean! Ready for an Olivine Master 3v3 Rematch (+₽450 & +10 BP), or a 2v2 Quick Spar?"`
          : `"Mist covers the West Sea until our Fresnel Beacon shines. Defeat my Electric duo 2v2 or tend to Amphy!"`,
        actions
      );
      break;
    }

    case 'beacon-amphy': {
      setHighlightedLighthouseStation('beacon-amphy');
      const res = careForLighthouseAmphy();
      triggerLighthouseAnimation('PHAAA-ROH! ♥', '#fb7185', 'heart', 'beacon-amphy');
      engine.callbacks.onBubble?.(
        'Amphy · Beacon Ampharos',
        res.message,
        [
          {
            label: 'Claim Amphy Luminescence Gift (Daily)',
            onClick: () => {
              const gift = claimAmphyLuminescenceGift();
              if (gift.ok) triggerLighthouseAnimation('VOLT GIFT!', '#fde047', 'heart', 'beacon-amphy');
              openLighthouseView('beacon', {
                propId: 'beacon-amphy',
                speaker: 'Amphy',
                message: gift.message,
              });
            },
          },
          {
            label: 'Open Amphy Bond & Beacon Panel',
            onClick: () =>
              openLighthouseView('beacon', {
                propId: 'beacon-amphy',
                speaker: 'Amphy',
                message: res.message,
              }),
          },
          {
            label: 'Play Signal Harbor Mini-Game',
            onClick: () =>
              openLighthouseView('signal', {
                propId: 'beacon-core',
                speaker: 'Amphy',
                message: 'Amphy lends extra luminescence to guide passing West Sea ships!',
              }),
          },
        ]
      );
      break;
    }

    case 'ocean-telescope': {
      setHighlightedLighthouseStation('ocean-telescope');
      triggerLighthouseAnimation('HORIZON SCAN!', '#38bdf8', 'telescope', 'ocean-telescope');
      const scanned = getTodayScannedSectors(lhState);
      engine.callbacks.onBubble?.(
        'Brass Horizon Telescope · Spyglass',
        `Scan West Sea horizons (${scanned.length}/3 daily) and INTERCEPT spotted Samurott, Gyarados, or Empoleon directly!`,
        [
          {
            label: 'Scan & Intercept via Brass Spyglass',
            onClick: () =>
              openLighthouseView('telescope', {
                propId: 'ocean-telescope',
                speaker: 'Keeper Jasmine',
                message: 'Scan any sector below (+₽60) to unlock wild Pokémon INTERCEPT encounters!',
              }),
          },
          {
            label: 'View Aqua Sonar Chart',
            onClick: () =>
              openLighthouseView('sonar', {
                propId: 'aqua-sonar',
                speaker: 'Keeper Jasmine',
                message: 'Jump directly from the Lighthouse to Whirl Isles, Coral Islet, or Abyssal Dive Trenches!',
              }),
          },
        ]
      );
      break;
    }

    case 'aqua-sonar': {
      setHighlightedLighthouseStation('aqua-sonar');
      triggerLighthouseAnimation('SONAR PING!', '#22d3ee', 'radar', 'aqua-sonar');
      engine.callbacks.onBubble?.(
        'Aqua Sonar Radar Console',
        quests.lighthouseLit
          ? 'Aqua Sonar locked onto Whirl Islands Sanctum (5, 21), Coral Treasure Islet (4, 48), and all 3 Abyssal Dive Trenches!'
          : 'Radar on standby! Light the Fresnel Beacon first for deep-trench rare encounter boost — or sail to the West Coast now.',
        [
          {
            label: 'Open Aqua Sonar Radar Map',
            onClick: () =>
              openLighthouseView('sonar', {
                propId: 'aqua-sonar',
                speaker: 'Aqua Sonar',
                message: 'Click any Sea Destination below to fast-sail straight onto the West Ocean!',
              }),
          },
          {
            label: 'Fast-Sail -> Whirl Isles (5, 21)',
            onClick: () => sailToWestSeaFromLighthouse(engine, 5, 21, true),
          },
          {
            label: 'Walk -> Beach House Wharf (17, 44)',
            onClick: () => sailToWestSeaFromLighthouse(engine, 17, 44, false),
          },
        ]
      );
      break;
    }

    case 'volt-generator': {
      sfx.heal();
      gameStore.healAllParty();
      engine.callbacks.onRefill();
      markLighthouseDailyTask('care');
      setHighlightedLighthouseStation('volt-generator');
      triggerLighthouseAnimation('100% VOLT RECHARGE!', '#4ade80', 'volt', 'volt-generator');
      engine.callbacks.onBubble?.(
        'Dynamo Volt Coils · Generator',
        'High-voltage maritime dynamos hum cleanly! Full Party HP & Stamina restored to 100%, and Daily Care Stamp checked!',
        [
          {
            label: 'Open Beacon Control Deck',
            onClick: () =>
              openLighthouseView('beacon', {
                propId: 'volt-generator',
                speaker: 'Dynamo Volt Coils',
                message: 'Generator stabilized! Party restored to 100% HP & ready for Jasmine.',
              }),
          },
        ]
      );
      break;
    }

    case 'coast-samurott': {
      sfx.confirm();
      setHighlightedLighthouseStation('coast-samurott');
      triggerLighthouseAnimation('AQUA SURF READY!', '#38bdf8', 'surf', 'coast-samurott');
      engine.callbacks.onBubble?.(
        'Samurott · West Sea Coast Guard',
        'Samurott salutes with its seamitar! Want to launch straight onto West Sea riding Samurott?',
        [
          {
            label: 'Surf -> Open West Sea (11, 41)',
            onClick: () => sailToWestSeaFromLighthouse(engine, 11, 41, true),
          },
          {
            label: 'Surf -> Whirl Isles Sanctum (5, 21)',
            onClick: () => sailToWestSeaFromLighthouse(engine, 5, 21, true),
          },
          {
            label: 'Open Aqua Sonar Radar',
            onClick: () =>
              openLighthouseView('sonar', {
                propId: 'coast-samurott',
                speaker: 'Coast Guard Samurott',
                message: 'Choose any charted reef or Abyssal Dive Trench to sail directly!',
              }),
          },
        ]
      );
      break;
    }

    case 'maritime-logbook': {
      setHighlightedLighthouseStation('maritime-logbook');
      triggerLighthouseAnimation('SUPPLY & LOGBOOK', '#fde047', 'beacon', 'maritime-logbook');
      openLighthouseView('supply', {
        propId: 'maritime-logbook',
        speaker: 'Maritime Logbook & Supply',
        message: 'Check your Keeper Rank discount, Daily 3/3 Stamp Card, and Maritime Supply Counter!',
      });
      break;
    }

    default:
      openLighthouseView('beacon', { propId: 'beacon-core' });
      break;
  }
}
