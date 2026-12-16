/**
 * Standalone, engine-agnostic entrypoint for the Fanglongmon (Ruin Mode) character module.
 */
export { FANGLONGMON_RM_META, type FanglongmonRmMeta } from './fanglongmon_rm.meta';
export {
  FANGLONGMON_RM_DEFAULT_ASSET_BASE,
  FANGLONGMON_RM_ASSET_FILES,
  resolveFanglongmonRmAssets,
} from './fanglongmon_rm.assets';
export {
  FANGLONGMON_RM_ACTIONS,
  FANGLONGMON_RM_IDLE_CLIP,
  FANGLONGMON_RM_WALK_CLIP,
  type FanglongmonRmActionId,
} from './fanglongmon_rm.animations';
export {
  loadFanglongmonRm,
  getFanglongmonRmSync,
  clearFanglongmonRmCache,
  createFanglongmonRmAnimator,
} from './fanglongmon_rm.loader';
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
