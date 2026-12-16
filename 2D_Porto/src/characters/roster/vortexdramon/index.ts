/**
 * Standalone, engine-agnostic entrypoint for the Vortexdramon character module.
 */
export { VORTEXDRAMON_META, type VortexdramonMeta } from './vortexdramon.meta';
export {
  VORTEXDRAMON_DEFAULT_ASSET_BASE,
  VORTEXDRAMON_ASSET_FILES,
  resolveVortexdramonAssets,
} from './vortexdramon.assets';
export {
  VORTEXDRAMON_ACTIONS,
  VORTEXDRAMON_IDLE_CLIP,
  VORTEXDRAMON_WALK_CLIP,
  type VortexdramonActionId,
} from './vortexdramon.animations';
export {
  loadVortexdramon,
  getVortexdramonSync,
  clearVortexdramonCache,
  createVortexdramonAnimator,
} from './vortexdramon.loader';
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
