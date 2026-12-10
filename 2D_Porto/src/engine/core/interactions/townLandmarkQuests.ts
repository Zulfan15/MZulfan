import type { BubbleAction, TownEngine } from '../../TownEngine';
import { sfx } from '../../../game/sfx';
import { gameStore } from '../../../game/store';
import { findWestSeaDiveSpotAtTile, WEST_SEA_DIVE_SPOTS } from '../../world/townGeography';
import {
  EMBER_FORGE_TRAINER_ID,
  ILEX_TORII_TRAINER_ID,
  LIGHTHOUSE_TRAINER_ID,
  WHIRL_SANCTUM_TRAINER_ID,
  buildEmberForgeGuardianTrainer,
  buildIlexShrineGuardianTrainer,
  buildLighthouseGuardianTrainer,
  buildWhirlSanctumTrainer,
  canChannelLighthouseDirectly,
  claimCoralIsletDailySalvage,
  claimDailyEmberForgeGift,
  claimEastCoronetToriiBlessing,
  completeBoathouseQuest,
  completeEmberForgeQuest,
  completeIlexToriiQuest,
  completeLighthouseQuest,
  completeWhirlSanctumQuest,
  getDailyDiveUsesToday,
  getWestSeaChartProgress,
  loadWorldSideQuests,
  markWestSeaDiscovery,
  rollAbyssalDiveSalvage,
} from '../../../game/worldSideQuests';

/**
 * Ensures the player mounts an Aqua Surf or Sky Soar companion and warps onto West Sea water.
 */
export function launchAquaSurf(
  engine: TownEngine,
  targetX = 11,
  targetY = 41,
  label = 'West Sea — Aqua Surf Launch'
): void {
  const curId = engine.activeFollower?.id;
  const curClass = curId ? engine.getRideClass(curId) : 'charge';
  if (!curId || curClass === 'charge') {
    engine.setActiveFollower('samurott');
  }
  if (!engine.isRidingPokemon) {
    engine.setPokeRide(true);
  }
  engine.flyTo(targetX, targetY, label);
}

/**
 * Registers the single Town-level battle-ended handler for the 4 Landmark / West Sea boss trials.
 */
export function registerWorldSideQuestBattleListener(engine: TownEngine): () => void {
  if (typeof window === 'undefined') return () => {};
  const onEnded = (e: Event) => {
    const ce = e as CustomEvent<{ trainerId?: string; outcome?: 'victory' | 'defeat' | 'cancelled' }>;
    const tid = ce.detail?.trainerId;
    const outcome = ce.detail?.outcome;
    if (!tid || outcome !== 'victory') return;

    if (tid === LIGHTHOUSE_TRAINER_ID) {
      const res = completeLighthouseQuest(true);
      if (engine.currentScene === 'town') engine.spawnFlyBurst(27, 31);
      engine.callbacks.onBubble?.('Glitter Lighthouse Beacon', res.message);
      engine.wake();
    } else if (tid === EMBER_FORGE_TRAINER_ID) {
      const res = completeEmberForgeQuest();
      if (engine.currentScene === 'town') engine.spawnFlyBurst(10, 95);
      engine.callbacks.onBubble?.('Obsidian Forge Sanctuary', res.message);
      engine.wake();
    } else if (tid === ILEX_TORII_TRAINER_ID) {
      const res = completeIlexToriiQuest();
      if (engine.currentScene === 'town') engine.spawnFlyBurst(68, 94);
      engine.callbacks.onBubble?.('Sacred Ilex Torii Shrine', res.message);
      engine.wake();
    } else if (tid === WHIRL_SANCTUM_TRAINER_ID) {
      const res = completeWhirlSanctumQuest();
      if (engine.currentScene === 'town') engine.spawnFlyBurst(5, 20);
      engine.callbacks.onBubble?.('Whirl Islands Sanctum', res.message);
      engine.wake();
    }
  };
  window.addEventListener('town:trainer-battle-ended', onEnded);
  return () => window.removeEventListener('town:trainer-battle-ended', onEnded);
}

function showQuestBubble(engine: TownEngine, title: string, text: string, actions?: BubbleAction[]): void {
  if (engine.callbacks.onBubble) {
    engine.callbacks.onBubble(title, text, actions);
  } else {
    const firstAct = actions?.[0];
    const fallbackCb =
      firstAct?.onClick ??
      (firstAct?.href ? () => engine.callbacks.onNavigate(firstAct.href!) : undefined);
    engine.callbacks.onDialogue(title, [text], fallbackCb);
  }
  engine.wake();
}

function triggerDiveEncounter(
  engine: TownEngine,
  spotName: string,
  wildSpecies: 'gyarados' | 'samurott' | 'empoleon' | 'kyogre' | 'lugia',
  forcedLevel: number
) {
  window.dispatchEvent(
    new CustomEvent('town:wild-encounter', {
      detail: {
        habitat: 'water',
        superRod: true,
        forcedSpecies: wildSpecies,
        forcedLevel,
        zoneName: spotName,
        zoneIcon: '🌊',
      },
    })
  );
  engine.wake();
}

/**
 * Handles the 4 newly labeled landmark side quests + Whirl Islands Sanctum, Coral Islet & 3 Dive Trenches.
 * Runs inside Town overworld before generic passive landmark blurbs.
 */
export function handleLandmarkQuestsAndWestSea(
  engine: TownEngine,
  fx: number,
  fy: number,
  activeTarget: string | null
): boolean {
  const gs = gameStore.getState();
  const leadLv = Math.max(16, gs.party[0]?.level || 20);
  const quests = loadWorldSideQuests();

  // 1. Glitter Lighthouse Quest (26..28, 30..31 | door 27, 32)
  const atLighthouse =
    activeTarget === 'glitter-lighthouse' ||
    (fx >= 26 && fx <= 28 && fy >= 30 && fy <= 31) ||
    (engine.playerPos.x === 27 && engine.playerPos.y === 32);
  if (atLighthouse) {
    if (!quests.lighthouseLit) {
      const canChannel = canChannelLighthouseDirectly(gs.party);
      const actions: BubbleAction[] = [
        {
          label: 'Enter Glitter Lighthouse (/lighthouse)',
          href: '/lighthouse',
          tag: 'GO',
        },
      ];
      if (canChannel) {
        actions.push({
          label: 'Channel Party Energy to Light Beacon',
          onClick: () => {
            const res = completeLighthouseQuest(false);
            engine.spawnFlyBurst(27, 31);
            showQuestBubble(engine, 'Glitter Lighthouse Ignited!', res.message);
          },
        });
      }
      actions.push({
        label: 'Challenge Beacon Keeper Jasmine 2v2',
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
        label: 'Walk to Beach House Wharf (17, 44)',
        onClick: () => engine.flyTo(17, 44, "Captain Briney's Beach House"),
      });
      showQuestBubble(
        engine,
        'Glitter Lighthouse · Side Quest',
        canChannel
          ? 'The brass sea lantern has dimmed! Channel your Electric/Fire/Psychic/Dragon Pokémon energy or defeat Keeper Jasmine 2v2 to ignite the Beacon & unlock Aqua Sonar!'
          : 'The sea lantern has dimmed and mist shrouds the West Ocean! Defeat Beacon Keeper Jasmine in a 2v2 trial to ignite the Beacon & unlock Aqua Sonar!',
        actions
      );
      return true;
    }

    sfx.confirm();
    engine.spawnFlyBurst(27, 31);
    showQuestBubble(
      engine,
      'Glitter Lighthouse Beacon · Lit',
      'Golden searchlight beams sweep the West Ocean while your Aqua Sonar highlights all 3 Abyssal Dive Trenches!',
      [
        {
          label: 'Enter Glitter Lighthouse (/lighthouse)',
          href: '/lighthouse',
          tag: 'GO',
        },
        {
          label: 'Aqua Surf -> Whirl Isles Sanctum (5, 21)',
          onClick: () => launchAquaSurf(engine, 5, 21, 'Whirl Islands Sanctum'),
        },
        {
          label: 'Aqua Surf -> Coral Treasure Islet (4, 48)',
          onClick: () => launchAquaSurf(engine, 4, 48, 'Coral Treasure Islet'),
        },
        {
          label: 'Visit Beach House (17, 44)',
          onClick: () => engine.flyTo(17, 44, "Captain Briney's Beach House"),
        },
      ]
    );
    return true;
  }

  // 2. Captain Briney's Beach House & Wharf (16..19, 40..43 | door 17, 44 | wharf)
  const atBoathouse =
    activeTarget === 'boathouse-cottage' ||
    (fx >= 16 && fx <= 19 && fy >= 40 && fy <= 43) ||
    (engine.playerPos.x === 17 && engine.playerPos.y === 44) ||
    ((fx === 15 || fx === 16 || fx === 18 || fx === 19) && fy === 44) ||
    (engine.playerPos.x === 12 && (engine.playerPos.y === 41 || engine.playerPos.y === 42));
  if (atBoathouse) {
    const progress = getWestSeaChartProgress();
    const chartText = `West Sea Chart (${progress.count}/3): Whirl Isles [${progress.state.boathouseCharted.whirl ? 'DONE' : 'OPEN'}], Coral Islet [${progress.state.boathouseCharted.coralIslet ? 'DONE' : 'OPEN'}], Dive Trench [${progress.state.boathouseCharted.diveTrench ? 'DONE' : 'OPEN'}].`;
    const actions: BubbleAction[] = [
      {
        label: "Enter Captain Briney's Beach House (/boathouse)",
        href: '/boathouse',
        tag: 'GO',
      },
      {
        label: 'Launch Free Aqua Surf (Samurott Ride)',
        onClick: () => launchAquaSurf(engine, 11, 41, 'West Sea Open Waters'),
      },
    ];
    if (progress.complete && !progress.state.boathouseCompleted) {
      actions.push({
        label: 'Claim Aqua Dive Mask (+₽500 & Net Balls)',
        onClick: () => {
          const res = completeBoathouseQuest();
          engine.spawnFlyBurst(17, 44);
          showQuestBubble(engine, "Captain Briney's Gift", res.message);
        },
      });
    } else if (!progress.complete) {
      actions.push({
        label: 'Inspect Chart Checklist',
        onClick: () => {
          const res = completeBoathouseQuest();
          showQuestBubble(engine, 'West Sea Chart Quest', res.message);
        },
      });
    }
    actions.push({
      label: 'Climb to Glitter Lighthouse (27, 32)',
      onClick: () => engine.flyTo(27, 32, 'Shining Glitter Lighthouse'),
    });
    sfx.confirm();
    engine.spawnFlyBurst(17, 44);
    showQuestBubble(
      engine,
      "Captain Briney's Beach House · West Sea Hub",
      `Set sail across the West Ocean! ${chartText}${progress.state.boathouseCompleted ? ' Aqua Dive Mask active (2x daily dives!).' : ''}`,
      actions
    );
    return true;
  }

  // 3. SW Obsidian Forge & Ember Glade (9..11, 92..93 | anvil 13..14, 93 | medallion 10, 95 | magma crater)
  const atEmberForge =
    activeTarget === 'ember-forge' ||
    activeTarget === 'ember-glade' ||
    activeTarget === 'sw-magma-crater' ||
    (fx >= 9 && fx <= 11 && fy >= 92 && fy <= 93) ||
    ((fx === 13 || fx === 14) && fy === 93) ||
    (fx >= 8 && fx <= 10 && fy >= 80 && fy <= 82) ||
    (engine.playerPos.x === 10 && engine.playerPos.y === 95);
  if (atEmberForge) {
    sfx.heal();
    gameStore.healAllParty();
    engine.callbacks.onRefill();
    engine.activateCoffeeBoost(30);
    engine.spawnFlyBurst(10, 95);

    const actions: BubbleAction[] = [
      {
        label: 'Enter Obsidian Ember Forge (/forge)',
        href: '/forge',
        tag: 'GO',
      },
      {
        label: quests.emberForgeCompleted ? 'Rematch Obsidian Forge 2v2' : 'Challenge Obsidian Forge 2v2',
        onClick: () => {
          sfx.select();
          window.dispatchEvent(
            new CustomEvent('town:trainer-battle', {
              detail: { trainer: buildEmberForgeGuardianTrainer(leadLv) },
            })
          );
        },
      },
    ];
    if (quests.emberForgeCompleted) {
      actions.push({
        label: 'Temper Daily Anvil Gift (Free Item)',
        onClick: () => {
          const gift = claimDailyEmberForgeGift();
          showQuestBubble(engine, 'Obsidian Forge Anvil', gift.message);
        },
      });
    }
    actions.push({
      label: 'Ascend to Ember Magma Crater (11, 82)',
      onClick: () => engine.flyTo(11, 82, 'Ember Ridge Caldera'),
    });

    showQuestBubble(
      engine,
      'SW Obsidian Forge Sanctuary · Geothermal Trial',
      quests.emberForgeCompleted
        ? 'Molten Crest blazes in harmony! Full Party HP & Stamina restored (+30s Speed). Collect your daily Tempered Anvil gift or rematch the Forge guardians.'
        : 'Geothermal energy radiates from the ancient smithy! Full Party HP & Stamina restored. Defeat the Obsidian Forge 2v2 duo to forge Key Item Molten Crest & Dawn Stone!',
      actions
    );
    return true;
  }

  // 4. SE Sacred Ilex Torii Shrine (67..69, 91..93 | 68, 94) + East Mt. Coronet Vermilion Torii (86..88, 16)
  const atEastCoronetTorii =
    activeTarget === 'coronet-torii' ||
    (fy === 16 &&
      (fx === 86 || fx === 87 || fx === 88 || engine.playerPos.x === 87) &&
      engine.playerPos.y >= 15 &&
      engine.playerPos.y <= 18);
  if (atEastCoronetTorii) {
    const res = claimEastCoronetToriiBlessing();
    engine.spawnFlyBurst(87, 16);
    showQuestBubble(engine, 'East Coronet Vermilion Torii', res.message, [
      {
        label: 'Enter Spear Pillar Sanctum (/spear-pillar)',
        href: '/spear-pillar',
        tag: 'GO',
      },
      {
        label: 'Ascend to Spear Pillar Summit (87, 12)',
        onClick: () => engine.flyTo(87, 12, 'Mt. Coronet Spear Pillar'),
      },
      {
        label: 'Fly South to Ilex Torii Shrine (68, 94)',
        onClick: () => engine.flyTo(68, 94, 'Sacred Ilex Torii Shrine'),
      },
    ]);
    return true;
  }

  const atIlexTorii =
    activeTarget === 'ilex-torii' ||
    activeTarget === 'se-ilex-shrine' ||
    (fx >= 67 && fx <= 69 && fy >= 91 && fy <= 93) ||
    (engine.playerPos.x === 68 && engine.playerPos.y === 94);
  if (atIlexTorii) {
    sfx.heal();
    gameStore.healAllParty();
    engine.callbacks.onRefill();
    engine.spawnFlyBurst(68, 92);

    const actions: BubbleAction[] = [
      {
        label: 'Enter Sacred Ilex Shrine (/shrine)',
        href: '/shrine',
        tag: 'GO',
      },
      {
        label: quests.ilexToriiCompleted ? 'Rematch Ilex Torii Trial' : 'Challenge Ilex Torii Time Trial',
        onClick: () => {
          sfx.select();
          window.dispatchEvent(
            new CustomEvent('town:trainer-battle', {
              detail: { trainer: buildIlexShrineGuardianTrainer(leadLv) },
            })
          );
        },
      },
    ];
    if (quests.ilexToriiCompleted) {
      actions.push({
        label: 'Ring GS Time-Chime -> Summon Wild Celebi',
        onClick: () => {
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
    actions.push({
      label: 'Shift Sky Atmosphere',
      onClick: () => {
        engine.cycleAtmosphere();
        engine.wake();
      },
    });

    showQuestBubble(
      engine,
      'Sacred Ilex Torii Shrine · Forest Sanctuary',
      quests.ilexToriiCompleted
        ? 'GS Time-Chime resonates gently through emerald leaves! Party healed to 100%. Ring the chime to summon Celebi or revisit the Time Trial.'
        : 'Ancient hinoki wind chimes echo across the East Shrine. Full Party HP restored! Clear the Ilex Torii Time Trial to earn Key Item GS Time-Chime.',
      actions
    );
    return true;
  }

  // 5. West Sea Offshore Whirl Islands Sanctum (4..5, 19..20 | pedestal 5, 21)
  const atWhirlSanctum =
    activeTarget === 'whirl-sanctum' ||
    (fx >= 4 && fx <= 5 && fy >= 19 && fy <= 20) ||
    (engine.playerPos.x === 5 && engine.playerPos.y === 21);
  if (atWhirlSanctum) {
    markWestSeaDiscovery('whirl');
    sfx.heal();
    engine.callbacks.onRefill();
    engine.spawnFlyBurst(5, 20);
    showQuestBubble(
      engine,
      'Whirl Islands Silver Sanctum',
      quests.whirlSanctumCleared
        ? 'Crystal tides shimmer calmly around the Silver Wing Altar. Rematch Guardian Lugia & Gyarados or launch a wild Lugia encounter!'
        : 'Whirlpools churn around the forgotten Silver Wing Sea-Altar! Charted on your West Sea Map. Challenge Guardian Lugia 2v2 to earn the Silver Tide Crest!',
      [
        {
          label: 'Enter Whirl Islands Cavern (/whirl-isles)',
          href: '/whirl-isles',
          tag: 'GO',
        },
        {
          label: 'Challenge Whirl Guardian Lugia 2v2',
          onClick: () => {
            sfx.select();
            window.dispatchEvent(
              new CustomEvent('town:trainer-battle', {
                detail: { trainer: buildWhirlSanctumTrainer(leadLv) },
              })
            );
          },
        },
        {
          label: 'Encounter Wild Lugia (Sea Sanctum)',
          onClick: () => triggerDiveEncounter(engine, 'Whirl Islands Sanctum', 'lugia', Math.min(35, leadLv + 3)),
        },
        {
          label: 'Surf Back to Beach House (17, 44)',
          onClick: () => engine.flyTo(17, 44, "Captain Briney's Beach House"),
        },
      ]
    );
    return true;
  }

  // 6. West Sea Coral Treasure Islet Pedestal (5, 47 | dock 4, 48)
  const atCoralIslet =
    activeTarget === 'coral-islet' ||
    (fx === 5 && fy === 47) ||
    (engine.playerPos.x === 4 && engine.playerPos.y === 48);
  if (atCoralIslet) {
    const res = claimCoralIsletDailySalvage();
    engine.spawnFlyBurst(5, 47);
    showQuestBubble(engine, 'Offshore Coral Treasure Islet', res.message, [
      {
        label: 'Aqua Surf -> Whirl Isles Sanctum (5, 21)',
        onClick: () => launchAquaSurf(engine, 5, 21, 'Whirl Islands Sanctum'),
      },
      {
        label: 'Return to Beach House (17, 44)',
        onClick: () => engine.flyTo(17, 44, "Captain Briney's Beach House"),
      },
    ]);
    return true;
  }

  // 7. West Sea 3 Abyssal Dive Trenches
  const diveTarget = activeTarget?.startsWith('dive:')
    ? WEST_SEA_DIVE_SPOTS.find((s) => s.id === activeTarget.slice(5))
    : undefined;
  const diveSpot =
    diveTarget ||
    findWestSeaDiveSpotAtTile(fx, fy) ||
    findWestSeaDiveSpotAtTile(engine.playerPos.x, engine.playerPos.y);
  if (diveSpot) {
    const isAquaCapable = engine.isRidingPokemon && engine.getRideClass() !== 'charge';
    if (!isAquaCapable) {
      showQuestBubble(
        engine,
        diveSpot.name,
        `${diveSpot.lore} Launch Aqua Surf to dive down to the ocean floor!`,
        [
          {
            label: 'Launch Aqua Surf to Dive Trench',
            onClick: () => launchAquaSurf(engine, diveSpot.x, diveSpot.y, diveSpot.name),
          },
        ]
      );
      return true;
    }

    const hasMask = gameStore.hasKeyItem('dive_mask');
    const hasSonar = gameStore.hasKeyItem('aqua_sonar');
    const usedToday = getDailyDiveUsesToday(diveSpot.id);
    const maxUses = hasMask ? 2 : 1;

    showQuestBubble(
      engine,
      diveSpot.name,
      `${diveSpot.lore} Daily dives left here: ${Math.max(0, maxUses - usedToday)}/${maxUses}${hasSonar ? ' · Aqua Sonar active (+rare encounter focus)' : ''}.`,
      [
        {
          label: 'Dive Deeper Into Abyss!',
          onClick: () => {
            const res = rollAbyssalDiveSalvage(diveSpot.id, hasMask, hasSonar);
            engine.spawnFlyBurst(diveSpot.x, diveSpot.y);
            if (res.kind === 'encounter' && res.wildSpecies) {
              sfx.catchSuccess();
              triggerDiveEncounter(engine, diveSpot.name, res.wildSpecies, res.wildLevel || 24);
            } else if (res.kind === 'treasure') {
              sfx.select();
              showQuestBubble(engine, res.title, res.message);
            } else {
              sfx.blip();
              showQuestBubble(engine, res.title, res.message);
            }
          },
        },
        {
          label: 'Surf Back to Beach House (17, 44)',
          onClick: () => engine.flyTo(17, 44, "Captain Briney's Beach House"),
        },
      ]
    );
    return true;
  }

  return false;
}
