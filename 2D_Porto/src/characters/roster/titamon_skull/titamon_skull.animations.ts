import type { ActionClip, DirectionalClip } from '../../shared/types';
import {
  TITAMON_SKULL_IDLE_STEPS_PER_DIR,
  TITAMON_SKULL_WALK_STEPS_PER_DIR,
} from './titamon_skull.frames';

export const TITAMON_SKULL_IDLE_CLIP: DirectionalClip = {
  group: 'idle',
  framesPerDirection: TITAMON_SKULL_IDLE_STEPS_PER_DIR,
  fps: 4,
};

export const TITAMON_SKULL_WALK_CLIP: DirectionalClip = {
  group: 'walk',
  framesPerDirection: TITAMON_SKULL_WALK_STEPS_PER_DIR,
  fps: 7,
};

export type TitamonSkullActionId = 'attack' | 'soulChopper' | 'abyssalTrample' | 'guard';

export const TITAMON_SKULL_ACTIONS: Record<TitamonSkullActionId, ActionClip> = {
  attack: { group: 'battle', frames: [0, 1, 2, 3], fps: 8, loop: false },
  soulChopper: { group: 'battle', frames: [4, 5, 7], fps: 7, loop: false },
  abyssalTrample: { group: 'battle', frames: [0, 1, 3, 7], fps: 8, loop: false },
  guard: { group: 'battle', frames: [6], fps: 4, loop: true },
};
