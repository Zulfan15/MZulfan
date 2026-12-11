/**
 * Standalone, engine-agnostic entrypoint for the Amaterasumon character module.
 */
export { AMATERASUMON_META, type AmaterasumonMeta } from './amaterasumon.meta';
export {
  AMATERASUMON_DEFAULT_ASSET_BASE,
  AMATERASUMON_ASSET_FILES,
  resolveAmaterasumonAssets,
} from './amaterasumon.assets';
export {
  AMATERASUMON_ACTIONS,
  AMATERASUMON_IDLE_CLIP,
  AMATERASUMON_WALK_CLIP,
  type AmaterasumonActionId,
} from './amaterasumon.animations';
export {
  loadAmaterasumon,
  getAmaterasumonSync,
  clearAmaterasumonCache,
  createAmaterasumonAnimator,
} from './amaterasumon.loader';
export { directionFromVector, toCardinal } from '../_shared/direction';
export { CharacterAnimator, type DrawOptions } from '../_shared/CharacterAnimator';
export {
  DIRECTIONS_8,
  type ActionClip,
  type Cardinal,
  type CharacterFrame,
  type CharacterSpriteSet,
  type Direction8,
  type DirectionalClip,
  type FrameRect,
} from '../_shared/types';
