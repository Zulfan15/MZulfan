import type { ActionClip, DirectionalClip } from '../../shared/types';
import {
  GRACENOVAMON_IDLE_STEPS_PER_DIR,
  GRACENOVAMON_WALK_STEPS_PER_DIR,
} from './gracenovamon.frames';

export const GRACENOVAMON_IDLE_CLIP: DirectionalClip = {
  group: 'idle',
  framesPerDirection: GRACENOVAMON_IDLE_STEPS_PER_DIR,
  fps: 4,
};

export const GRACENOVAMON_WALK_CLIP: DirectionalClip = {
  group: 'walk',
  framesPerDirection: GRACENOVAMON_WALK_STEPS_PER_DIR,
  fps: 7,
};

export type GraceNovamonActionId = 'attack' | 'calorisTempest' | 'fingerOfDawn' | 'guard';

export const GRACENOVAMON_ACTIONS: Record<GraceNovamonActionId, ActionClip> = {
  attack: { group: 'battle', frames: [0, 1, 2, 3], fps: 8, loop: false },
  calorisTempest: { group: 'battle', frames: [4, 5, 7], fps: 7, loop: false },
  fingerOfDawn: { group: 'battle', frames: [0, 2, 5, 7], fps: 8, loop: false },
  guard: { group: 'battle', frames: [6], fps: 4, loop: true },
};
