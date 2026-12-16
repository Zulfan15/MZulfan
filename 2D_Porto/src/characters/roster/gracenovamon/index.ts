/**
 * Standalone, engine-agnostic entrypoint for the GraceNovamon character module.
 */
export { GRACENOVAMON_META, type GraceNovamonMeta } from './gracenovamon.meta';
export {
  GRACENOVAMON_DEFAULT_ASSET_BASE,
  GRACENOVAMON_ASSET_FILES,
  resolveGraceNovamonAssets,
} from './gracenovamon.assets';
export {
  GRACENOVAMON_ACTIONS,
  GRACENOVAMON_IDLE_CLIP,
  GRACENOVAMON_WALK_CLIP,
  type GraceNovamonActionId,
} from './gracenovamon.animations';
export {
  loadGraceNovamon,
  getGraceNovamonSync,
  clearGraceNovamonCache,
  createGraceNovamonAnimator,
} from './gracenovamon.loader';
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
