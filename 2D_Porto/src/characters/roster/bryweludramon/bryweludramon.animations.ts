import type { ActionClip, DirectionalClip } from '../../shared/types';
import {
  BRYWELUDRAMON_IDLE_STEPS_PER_DIR,
  BRYWELUDRAMON_WALK_STEPS_PER_DIR,
} from './bryweludramon.frames';

export const BRYWELUDRAMON_IDLE_CLIP: DirectionalClip = {
  group: 'idle',
  framesPerDirection: BRYWELUDRAMON_IDLE_STEPS_PER_DIR,
  fps: 4,
};

export const BRYWELUDRAMON_WALK_CLIP: DirectionalClip = {
  group: 'walk',
  framesPerDirection: BRYWELUDRAMON_WALK_STEPS_PER_DIR,
  fps: 7,
};

export type BryweludramonActionId = 'attack' | 'redFlare' | 'blastShield' | 'guard';

export const BRYWELUDRAMON_ACTIONS: Record<BryweludramonActionId, ActionClip> = {
  attack: { group: 'battle', frames: [0, 1, 2, 3], fps: 8, loop: false },
  redFlare: { group: 'battle', frames: [4, 5, 7], fps: 7, loop: false },
  blastShield: { group: 'battle', frames: [0, 6, 3, 7], fps: 8, loop: false },
  guard: { group: 'battle', frames: [6], fps: 4, loop: true },
};
