import type { TownEngine } from '../TownEngine';
import { triggerPendingTargetHelper } from './interactions/pendingTargets';
import { handleMultiWorldInteraction } from './interactions/multiWorldInteractions';
import { handleTowerInteraction, handleCafeInteraction } from './interactions/towerAndCafeInteractions';
import {
  handleArenaInteraction,
  handleGardenInteraction,
  handleContestInteraction,
} from './interactions/arenaGardenContestInteractions';
import {
  handleNeighbourInteraction,
  handleMartInteraction,
  handleReceptionInteraction,
  handleArcadeInteraction,
} from './interactions/commercialInteractions';
import { handleLabInteraction, handleDevInteraction } from './interactions/labAndDevInteractions';
import { handleHomeInteraction } from './interactions/homeInteractions';
import { handleLighthouseInteraction } from './interactions/lighthouseInteractions';
import { handleBoathouseInteraction } from './interactions/boathouseInteractions';
import { handleEmberForgeInteraction } from './interactions/emberForgeInteractions';
import { handleShrineInteraction } from './interactions/shrineInteractions';
import { handleSpearPillarInteraction } from './interactions/spearPillarInteractions';
import { handleWhirlIslesInteraction } from './interactions/whirlIslesInteractions';
import { handleSurfShackInteraction } from './interactions/surfShackInteractions';
import { handleTownOverworldInteraction } from './interactions/townOverworldInteractions';

export { triggerPendingTargetHelper };

export function interactFacingHelper(engine: TownEngine, targetId?: string): void {
  const activeTarget = targetId || engine.pendingTarget;

  if (handleMultiWorldInteraction(engine, activeTarget)) return;

  switch (engine.currentScene) {
    case 'tower':
      handleTowerInteraction(engine, activeTarget);
      return;
    case 'cafe':
      handleCafeInteraction(engine, activeTarget);
      return;
    case 'arena':
      handleArenaInteraction(engine, activeTarget);
      return;
    case 'garden':
      handleGardenInteraction(engine, activeTarget);
      return;
    case 'contest':
      handleContestInteraction(engine, activeTarget);
      return;
    case 'neighbour':
      handleNeighbourInteraction(engine, activeTarget);
      return;
    case 'lighthouse':
      handleLighthouseInteraction(engine, activeTarget);
      return;
    case 'boathouse':
      handleBoathouseInteraction(engine, activeTarget);
      return;
    case 'forge':
      handleEmberForgeInteraction(engine, activeTarget);
      return;
    case 'shrine':
      handleShrineInteraction(engine, activeTarget);
      return;
    case 'spear-pillar':
      handleSpearPillarInteraction(engine, activeTarget);
      return;
    case 'whirl-isles':
      handleWhirlIslesInteraction(engine, activeTarget);
      return;
    case 'surf-shack':
      handleSurfShackInteraction(engine, activeTarget);
      return;
    case 'mart':
      handleMartInteraction(engine, activeTarget);
      return;
    case 'reception':
      handleReceptionInteraction(engine, activeTarget);
      return;
    case 'arcade':
      handleArcadeInteraction(engine, activeTarget);
      return;
    case 'lab':
      handleLabInteraction(engine, activeTarget);
      return;
    case 'dev':
      handleDevInteraction(engine, activeTarget);
      return;
    case 'home':
      handleHomeInteraction(engine, activeTarget);
      return;
    default:
      handleTownOverworldInteraction(engine, activeTarget);
      return;
  }
}
