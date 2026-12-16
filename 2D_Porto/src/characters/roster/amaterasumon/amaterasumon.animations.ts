import type { ActionClip, DirectionalClip } from '../../shared/types';
import {
  AMATERASUMON_IDLE_STEPS_PER_DIR,
  AMATERASUMON_WALK_STEPS_PER_DIR,
} from './amaterasumon.frames';

export const AMATERASUMON_IDLE_CLIP: DirectionalClip = {
  group: 'idle',
  framesPerDirection: AMATERASUMON_IDLE_STEPS_PER_DIR,
  fps: 4,
};

export const AMATERASUMON_WALK_CLIP: DirectionalClip = {
  group: 'walk',
  framesPerDirection: AMATERASUMON_WALK_STEPS_PER_DIR,
  fps: 7,
};

export type AmaterasumonActionId = 'attack' | 'heavenlyMirror' | 'solarSlash' | 'guard';

export const AMATERASUMON_ACTIONS: Record<AmaterasumonActionId, ActionClip> = {
  attack: { group: 'battle', frames: [0, 1, 2, 3], fps: 8, loop: false },
  heavenlyMirror: { group: 'battle', frames: [4, 5, 7], fps: 7, loop: false },
  solarSlash: { group: 'battle', frames: [0, 2, 3, 7], fps: 8, loop: false },
  guard: { group: 'battle', frames: [6], fps: 4, loop: true },
};
