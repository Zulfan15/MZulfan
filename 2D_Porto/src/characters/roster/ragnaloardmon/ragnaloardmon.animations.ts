import type { ActionClip, DirectionalClip } from '../../shared/types';
import {
  RAGNALOARDMON_IDLE_STEPS_PER_DIR,
  RAGNALOARDMON_WALK_STEPS_PER_DIR,
} from './ragnaloardmon.frames';

/**
 * Pure animation timeline definitions for Ragnaloardmon (data only).
 */
export const RAGNALOARDMON_IDLE_CLIP: DirectionalClip = {
  group: 'idle',
  framesPerDirection: RAGNALOARDMON_IDLE_STEPS_PER_DIR,
  fps: 4,
};

export const RAGNALOARDMON_WALK_CLIP: DirectionalClip = {
  group: 'walk',
  framesPerDirection: RAGNALOARDMON_WALK_STEPS_PER_DIR,
  fps: 7,
};

export type RagnaloardmonActionId = 'slashLeft' | 'slashRight' | 'directSmasher';

export const RAGNALOARDMON_ACTIONS: Record<RagnaloardmonActionId, ActionClip> = {
  slashLeft: { group: 'battle', frames: [0, 2, 3, 6], fps: 9, loop: false },
  slashRight: { group: 'battle', frames: [0, 1, 2, 3], fps: 9, loop: false },
  directSmasher: { group: 'battle', frames: [4, 5, 7], fps: 7, loop: false },
};
