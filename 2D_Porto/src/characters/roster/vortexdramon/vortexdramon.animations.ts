import type { ActionClip, DirectionalClip } from '../../shared/types';
import {
  VORTEXDRAMON_IDLE_STEPS_PER_DIR,
  VORTEXDRAMON_WALK_STEPS_PER_DIR,
} from './vortexdramon.frames';

export const VORTEXDRAMON_IDLE_CLIP: DirectionalClip = {
  group: 'idle',
  framesPerDirection: VORTEXDRAMON_IDLE_STEPS_PER_DIR,
  fps: 4,
};

export const VORTEXDRAMON_WALK_CLIP: DirectionalClip = {
  group: 'walk',
  framesPerDirection: VORTEXDRAMON_WALK_STEPS_PER_DIR,
  fps: 7,
};

export type VortexdramonActionId = 'attack' | 'prismGales' | 'cycloneLance' | 'guard';

export const VORTEXDRAMON_ACTIONS: Record<VortexdramonActionId, ActionClip> = {
  attack: { group: 'battle', frames: [0, 1, 2, 3], fps: 8, loop: false },
  prismGales: { group: 'battle', frames: [4, 5, 7], fps: 7, loop: false },
  cycloneLance: { group: 'battle', frames: [0, 2, 3, 7], fps: 8, loop: false },
  guard: { group: 'battle', frames: [6], fps: 4, loop: true },
};
