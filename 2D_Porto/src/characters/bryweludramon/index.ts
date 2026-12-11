/**
 * Standalone, engine-agnostic entrypoint for the Bryweludramon character module.
 */
export { BRYWELUDRAMON_META, type BryweludramonMeta } from './bryweludramon.meta';
export {
  BRYWELUDRAMON_DEFAULT_ASSET_BASE,
  BRYWELUDRAMON_ASSET_FILES,
  resolveBryweludramonAssets,
} from './bryweludramon.assets';
export {
  BRYWELUDRAMON_ACTIONS,
  BRYWELUDRAMON_IDLE_CLIP,
  BRYWELUDRAMON_WALK_CLIP,
  type BryweludramonActionId,
} from './bryweludramon.animations';
export {
  loadBryweludramon,
  getBryweludramonSync,
  clearBryweludramonCache,
  createBryweludramonAnimator,
} from './bryweludramon.loader';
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
