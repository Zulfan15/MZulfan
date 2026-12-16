import type { ActionClip, DirectionalClip } from '../../shared/types';
import {
  GAMMAMON_IDLE_STEPS_PER_DIR,
  GAMMAMON_WALK_STEPS_PER_DIR,
} from './gammamon.frames';

/**
 * Pure animation timeline definitions for Gammamon (data only).
 */
export const GAMMAMON_IDLE_CLIP: DirectionalClip = {
  group: 'idle',
  framesPerDirection: GAMMAMON_IDLE_STEPS_PER_DIR,
  fps: 4,
};

export const GAMMAMON_WALK_CLIP: DirectionalClip = {
  group: 'walk',
  framesPerDirection: GAMMAMON_WALK_STEPS_PER_DIR,
  fps: 7,
};

export type GammamonActionId = 'steamStackCannon' | 'axeTailSweep' | 'thrusterRoar';

export const GAMMAMON_ACTIONS: Record<GammamonActionId, ActionClip> = {
  steamStackCannon: { group: 'battle', frames: [4, 5, 7], fps: 7, loop: false },
  axeTailSweep: { group: 'battle', frames: [0, 1, 2, 3], fps: 8, loop: false },
  thrusterRoar: { group: 'battle', frames: [0, 1, 4, 7], fps: 8, loop: false },
};
