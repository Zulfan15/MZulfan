import type { ActionClip, DirectionalClip } from '../../shared/types';
import {
  FANGLONGMON_RM_IDLE_STEPS_PER_DIR,
  FANGLONGMON_RM_WALK_STEPS_PER_DIR,
} from './fanglongmon_rm.frames';

export const FANGLONGMON_RM_IDLE_CLIP: DirectionalClip = {
  group: 'idle',
  framesPerDirection: FANGLONGMON_RM_IDLE_STEPS_PER_DIR,
  fps: 4,
};

export const FANGLONGMON_RM_WALK_CLIP: DirectionalClip = {
  group: 'walk',
  framesPerDirection: FANGLONGMON_RM_WALK_STEPS_PER_DIR,
  fps: 7,
};

export type FanglongmonRmActionId = 'attack' | 'taijiRuin' | 'soulOrbs' | 'guard';

export const FANGLONGMON_RM_ACTIONS: Record<FanglongmonRmActionId, ActionClip> = {
  attack: { group: 'battle', frames: [0, 1, 2, 3], fps: 8, loop: false },
  taijiRuin: { group: 'battle', frames: [4, 5, 7], fps: 7, loop: false },
  soulOrbs: { group: 'battle', frames: [0, 2, 3, 7], fps: 8, loop: false },
  guard: { group: 'battle', frames: [6], fps: 4, loop: true },
};
