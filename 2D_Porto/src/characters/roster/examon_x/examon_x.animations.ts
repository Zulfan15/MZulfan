import type { ActionClip, DirectionalClip } from '../../shared/types';
import {
  EXAMON_X_IDLE_STEPS_PER_DIR,
  EXAMON_X_WALK_STEPS_PER_DIR,
} from './examon_x.frames';

export const EXAMON_X_IDLE_CLIP: DirectionalClip = {
  group: 'idle',
  framesPerDirection: EXAMON_X_IDLE_STEPS_PER_DIR,
  fps: 4,
};

export const EXAMON_X_WALK_CLIP: DirectionalClip = {
  group: 'walk',
  framesPerDirection: EXAMON_X_WALK_STEPS_PER_DIR,
  fps: 7,
};

export type ExamonXActionId = 'attack' | 'pendragonsGlory' | 'ambrosiusBlade' | 'guard';

export const EXAMON_X_ACTIONS: Record<ExamonXActionId, ActionClip> = {
  attack: { group: 'battle', frames: [0, 1, 2, 3], fps: 8, loop: false },
  pendragonsGlory: { group: 'battle', frames: [4, 5, 7], fps: 7, loop: false },
  ambrosiusBlade: { group: 'battle', frames: [0, 2, 3, 7], fps: 8, loop: false },
  guard: { group: 'battle', frames: [6], fps: 4, loop: true },
};
