import type { ActionClip, DirectionalClip } from '../../shared/types';
import {
  VORTEXDRAMON_X_IDLE_STEPS_PER_DIR,
  VORTEXDRAMON_X_WALK_STEPS_PER_DIR,
} from './vortexdramon_x.frames';

/**
 * Pure animation timeline definitions for Vortexdramon (X-Antibody) (data only).
 */
export const VORTEXDRAMON_X_IDLE_CLIP: DirectionalClip = {
  group: 'idle',
  framesPerDirection: VORTEXDRAMON_X_IDLE_STEPS_PER_DIR,
  fps: 4,
};

export const VORTEXDRAMON_X_WALK_CLIP: DirectionalClip = {
  group: 'walk',
  framesPerDirection: VORTEXDRAMON_X_WALK_STEPS_PER_DIR,
  fps: 7,
};

export type VortexdramonXActionId =
  | 'attack'
  | 'prismTempest'
  | 'cycloneLanceX'
  | 'guard';

export const VORTEXDRAMON_X_ACTIONS: Record<VortexdramonXActionId, ActionClip> = {
  attack: { group: 'battle', frames: [0, 1, 2, 3], fps: 8, loop: false },
  prismTempest: { group: 'battle', frames: [4, 5, 7], fps: 7, loop: false },
  cycloneLanceX: { group: 'battle', frames: [0, 2, 3, 7], fps: 8, loop: false },
  guard: { group: 'battle', frames: [6], fps: 4, loop: true },
};
