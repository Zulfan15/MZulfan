/**
 * Standalone, engine-agnostic entrypoint for the Craniamon (X-Antibody) character module.
 */
export { CRANIAMON_X_META, type CraniamonXMeta } from './craniamon_x.meta';
export {
  CRANIAMON_X_DEFAULT_ASSET_BASE,
  CRANIAMON_X_ASSET_FILES,
  resolveCraniamonXAssets,
} from './craniamon_x.assets';
export {
  CRANIAMON_X_ACTIONS,
  CRANIAMON_X_IDLE_CLIP,
  CRANIAMON_X_WALK_CLIP,
  type CraniamonXActionId,
} from './craniamon_x.animations';
export {
  loadCraniamonX,
  getCraniamonXSync,
  clearCraniamonXCache,
  createCraniamonXAnimator,
} from './craniamon_x.loader';
export { directionFromVector, toCardinal } from '../../shared/direction';
export { CharacterAnimator, type DrawOptions } from '../../shared/CharacterAnimator';
export {
  DIRECTIONS_8,
  type ActionClip,
  type Cardinal,
  type CharacterFrame,
  type CharacterSpriteSet,
  type Direction8,
  type DirectionalClip,
  type FrameRect,
} from '../../shared/types';
