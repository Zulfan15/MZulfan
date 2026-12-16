import type { ActionClip, DirectionalClip } from '../../shared/types';
import {
  FENRILOOGAMON_TM_IDLE_STEPS_PER_DIR,
  FENRILOOGAMON_TM_WALK_STEPS_PER_DIR,
} from './fenriloogamon_tm.frames';

/**
 * Pure animation timeline definitions for Fenriloogamon: Takemikazuchi (data only).
 */
export const FENRILOOGAMON_TM_IDLE_CLIP: DirectionalClip = {
  group: 'idle',
  framesPerDirection: FENRILOOGAMON_TM_IDLE_STEPS_PER_DIR,
  fps: 4,
};

export const FENRILOOGAMON_TM_WALK_CLIP: DirectionalClip = {
  group: 'walk',
  framesPerDirection: FENRILOOGAMON_TM_WALK_STEPS_PER_DIR,
  fps: 8,
};

export type FenriloogamonTmActionId =
  | 'ragnarokTakemikazuchi'
  | 'thunderSlash'
  | 'lightningDash';

export const FENRILOOGAMON_TM_ACTIONS: Record<FenriloogamonTmActionId, ActionClip> = {
  ragnarokTakemikazuchi: { group: 'battle', frames: [4, 5, 7], fps: 7, loop: false },
  thunderSlash: { group: 'battle', frames: [0, 2, 3, 6], fps: 8, loop: false },
  lightningDash: { group: 'battle', frames: [0, 1, 3, 7], fps: 8, loop: false },
};
