/**
 * Standalone, engine-agnostic entrypoint for the Examon (X-Antibody) character module.
 */
export { EXAMON_X_META, type ExamonXMeta } from './examon_x.meta';
export {
  EXAMON_X_DEFAULT_ASSET_BASE,
  EXAMON_X_ASSET_FILES,
  resolveExamonXAssets,
} from './examon_x.assets';
export {
  EXAMON_X_ACTIONS,
  EXAMON_X_IDLE_CLIP,
  EXAMON_X_WALK_CLIP,
  type ExamonXActionId,
} from './examon_x.animations';
export {
  loadExamonX,
  getExamonXSync,
  clearExamonXCache,
  createExamonXAnimator,
} from './examon_x.loader';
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
