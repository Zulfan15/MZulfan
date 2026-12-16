import type { ActionClip, DirectionalClip } from '../../shared/types';
import {
  POWERNAMON_IDLE_STEPS_PER_DIR,
  POWERNAMON_WALK_STEPS_PER_DIR,
} from './powernamon.frames';

/**
 * Pure animation timeline definitions for Powernamon (data only).
 */
export const POWERNAMON_IDLE_CLIP: DirectionalClip = {
  group: 'idle',
  framesPerDirection: POWERNAMON_IDLE_STEPS_PER_DIR,
  fps: 4,
};

export const POWERNAMON_WALK_CLIP: DirectionalClip = {
  group: 'walk',
  framesPerDirection: POWERNAMON_WALK_STEPS_PER_DIR,
  fps: 7,
};

export type PowernamonActionId =
  | 'polaritySlash'
  | 'polarVoltCannon'
  | 'magneticOverdrive'
  | 'coilGuard';

export const POWERNAMON_ACTIONS: Record<PowernamonActionId, ActionClip> = {
  polaritySlash: { group: 'battle', frames: [0, 1, 2, 3], fps: 8, loop: false },
  polarVoltCannon: { group: 'battle', frames: [4, 5, 7], fps: 7, loop: false },
  magneticOverdrive: { group: 'battle', frames: [2, 4, 7], fps: 7, loop: false },
  coilGuard: { group: 'battle', frames: [6], fps: 4, loop: true },
};
