import type { ActionClip, DirectionalClip } from '../../shared/types';
import {
  MAZAGAMON_IDLE_STEPS_PER_DIR,
  MAZAGAMON_WALK_STEPS_PER_DIR,
} from './mazagamon.frames';

/**
 * Pure animation timeline definitions for Mazagamon (data only).
 */
export const MAZAGAMON_IDLE_CLIP: DirectionalClip = {
  group: 'idle',
  framesPerDirection: MAZAGAMON_IDLE_STEPS_PER_DIR,
  fps: 4,
};

export const MAZAGAMON_WALK_CLIP: DirectionalClip = {
  group: 'walk',
  framesPerDirection: MAZAGAMON_WALK_STEPS_PER_DIR,
  fps: 7,
};

export type MazagamonActionId = 'scytheSlash' | 'spearLunge' | 'abyssalOverload';

export const MAZAGAMON_ACTIONS: Record<MazagamonActionId, ActionClip> = {
  scytheSlash: { group: 'battle', frames: [0, 2, 3, 7], fps: 8, loop: false },
  spearLunge: { group: 'battle', frames: [0, 1, 6], fps: 8, loop: false },
  abyssalOverload: { group: 'battle', frames: [4, 5, 7], fps: 7, loop: false },
};
