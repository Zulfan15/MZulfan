import type { ActionClip, DirectionalClip } from '../../shared/types';
import {
  KENTAUROSMON_X_IDLE_STEPS_PER_DIR,
  KENTAUROSMON_X_WALK_STEPS_PER_DIR,
} from './kentaurosmon_x.frames';

export const KENTAUROSMON_X_IDLE_CLIP: DirectionalClip = {
  group: 'idle',
  framesPerDirection: KENTAUROSMON_X_IDLE_STEPS_PER_DIR,
  fps: 4,
};

export const KENTAUROSMON_X_WALK_CLIP: DirectionalClip = {
  group: 'walk',
  framesPerDirection: KENTAUROSMON_X_WALK_STEPS_PER_DIR,
  fps: 7,
};

export type KentaurosmonXActionId = 'attack' | 'bifrost' | 'odinsBreath' | 'guard';

export const KENTAUROSMON_X_ACTIONS: Record<KentaurosmonXActionId, ActionClip> = {
  attack: { group: 'battle', frames: [0, 1, 2, 3], fps: 8, loop: false },
  bifrost: { group: 'battle', frames: [4, 5, 7], fps: 7, loop: false },
  odinsBreath: { group: 'battle', frames: [0, 2, 5, 7], fps: 8, loop: false },
  guard: { group: 'battle', frames: [6], fps: 4, loop: true },
};
