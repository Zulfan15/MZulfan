/**
 * Standalone, engine-agnostic entrypoint for the Powernamon character module.
 * Portfolio-specific wiring lives separately in `./adapters/portfolioDigimon.ts`.
 */
export { POWERNAMON_META, type PowernamonMeta } from './powernamon.meta';
export {
  POWERNAMON_DEFAULT_ASSET_BASE,
  POWERNAMON_ASSET_FILES,
  resolvePowernamonAssets,
} from './powernamon.assets';
export {
  POWERNAMON_ACTIONS,
  POWERNAMON_IDLE_CLIP,
  POWERNAMON_WALK_CLIP,
  type PowernamonActionId,
} from './powernamon.animations';
export {
  loadPowernamon,
  getPowernamonSync,
  clearPowernamonCache,
  createPowernamonAnimator,
} from './powernamon.loader';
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
