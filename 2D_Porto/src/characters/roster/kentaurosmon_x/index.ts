/**
 * Standalone, engine-agnostic entrypoint for the Kentaurosmon (X-Antibody) character module.
 */
export { KENTAUROSMON_X_META, type KentaurosmonXMeta } from './kentaurosmon_x.meta';
export {
  KENTAUROSMON_X_DEFAULT_ASSET_BASE,
  KENTAUROSMON_X_ASSET_FILES,
  resolveKentaurosmonXAssets,
} from './kentaurosmon_x.assets';
export {
  KENTAUROSMON_X_ACTIONS,
  KENTAUROSMON_X_IDLE_CLIP,
  KENTAUROSMON_X_WALK_CLIP,
  type KentaurosmonXActionId,
} from './kentaurosmon_x.animations';
export {
  loadKentaurosmonX,
  getKentaurosmonXSync,
  clearKentaurosmonXCache,
  createKentaurosmonXAnimator,
} from './kentaurosmon_x.loader';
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
