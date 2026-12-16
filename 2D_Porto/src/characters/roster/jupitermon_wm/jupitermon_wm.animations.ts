import type { ActionClip, DirectionalClip } from '../../shared/types';
import {
  JUPITERMON_WM_IDLE_STEPS_PER_DIR,
  JUPITERMON_WM_WALK_STEPS_PER_DIR,
} from './jupitermon_wm.frames';

/**
 * Pure animation timeline definitions for Jupitermon (Wrath Mode) (data only).
 */
export const JUPITERMON_WM_IDLE_CLIP: DirectionalClip = {
  group: 'idle',
  framesPerDirection: JUPITERMON_WM_IDLE_STEPS_PER_DIR,
  fps: 4,
};

export const JUPITERMON_WM_WALK_CLIP: DirectionalClip = {
  group: 'walk',
  framesPerDirection: JUPITERMON_WM_WALK_STEPS_PER_DIR,
  fps: 7,
};

export type JupitermonWmActionId =
  | 'attack'
  | 'widePlasment'
  | 'thunderSword'
  | 'guard';

export const JUPITERMON_WM_ACTIONS: Record<JupitermonWmActionId, ActionClip> = {
  attack: { group: 'battle', frames: [0, 1, 2, 3], fps: 8, loop: false },
  widePlasment: { group: 'battle', frames: [4, 5, 7], fps: 7, loop: false },
  thunderSword: { group: 'battle', frames: [0, 2, 3, 7], fps: 8, loop: false },
  guard: { group: 'battle', frames: [6], fps: 4, loop: true },
};
