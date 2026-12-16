import type { ActionClip, DirectionalClip } from '../../shared/types';
import {
  CRANIAMON_X_IDLE_STEPS_PER_DIR,
  CRANIAMON_X_WALK_STEPS_PER_DIR,
} from './craniamon_x.frames';

export const CRANIAMON_X_IDLE_CLIP: DirectionalClip = {
  group: 'idle',
  framesPerDirection: CRANIAMON_X_IDLE_STEPS_PER_DIR,
  fps: 4,
};

export const CRANIAMON_X_WALK_CLIP: DirectionalClip = {
  group: 'walk',
  framesPerDirection: CRANIAMON_X_WALK_STEPS_PER_DIR,
  fps: 7,
};

export type CraniamonXActionId = 'attack' | 'endWaltz' | 'spearSlash' | 'guard';

export const CRANIAMON_X_ACTIONS: Record<CraniamonXActionId, ActionClip> = {
  attack: { group: 'battle', frames: [0, 1, 2, 3], fps: 8, loop: false },
  endWaltz: { group: 'battle', frames: [4, 5, 7], fps: 7, loop: false },
  spearSlash: { group: 'battle', frames: [0, 2, 3, 7], fps: 8, loop: false },
  guard: { group: 'battle', frames: [6], fps: 4, loop: true },
};
