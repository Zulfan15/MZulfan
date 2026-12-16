import type { ActionClip, DirectionalClip } from '../../shared/types';
import {
  KARATIAMON_IDLE_STEPS_PER_DIR,
  KARATIAMON_WALK_STEPS_PER_DIR,
} from './karatiamon.frames';

/**
 * Pure animation timeline definitions for Karatiamon (data only).
 */
export const KARATIAMON_IDLE_CLIP: DirectionalClip = {
  group: 'idle',
  framesPerDirection: KARATIAMON_IDLE_STEPS_PER_DIR,
  fps: 4,
};

export const KARATIAMON_WALK_CLIP: DirectionalClip = {
  group: 'walk',
  framesPerDirection: KARATIAMON_WALK_STEPS_PER_DIR,
  fps: 7,
};

export type KaratiamonActionId =
  | 'violetHexBlade'
  | 'nocturneSlashLeft'
  | 'nocturneSlashRight';

export const KARATIAMON_ACTIONS: Record<KaratiamonActionId, ActionClip> = {
  violetHexBlade: { group: 'battle', frames: [4, 5, 7], fps: 7, loop: false },
  nocturneSlashLeft: { group: 'battle', frames: [0, 1, 2, 3], fps: 8, loop: false },
  nocturneSlashRight: { group: 'battle', frames: [0, 2, 3, 7], fps: 8, loop: false },
};
