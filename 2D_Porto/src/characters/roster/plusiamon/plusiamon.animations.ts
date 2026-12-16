import type { ActionClip, DirectionalClip } from '../../shared/types';
import {
  PLUSIAMON_IDLE_STEPS_PER_DIR,
  PLUSIAMON_WALK_STEPS_PER_DIR,
} from './plusiamon.frames';

/**
 * Pure animation timeline definitions for Plusiamon (data only).
 */
export const PLUSIAMON_IDLE_CLIP: DirectionalClip = {
  group: 'idle',
  framesPerDirection: PLUSIAMON_IDLE_STEPS_PER_DIR,
  fps: 4,
};

export const PLUSIAMON_WALK_CLIP: DirectionalClip = {
  group: 'walk',
  framesPerDirection: PLUSIAMON_WALK_STEPS_PER_DIR,
  fps: 7,
};

export type PlusiamonActionId = 'plasmaCannon' | 'thrusterFlare' | 'bladeSweep';

export const PLUSIAMON_ACTIONS: Record<PlusiamonActionId, ActionClip> = {
  plasmaCannon: { group: 'battle', frames: [0, 2, 5, 7], fps: 7, loop: false },
  thrusterFlare: { group: 'battle', frames: [0, 1, 4, 7], fps: 7, loop: false },
  bladeSweep: { group: 'battle', frames: [0, 1, 3, 7], fps: 7, loop: false },
};
