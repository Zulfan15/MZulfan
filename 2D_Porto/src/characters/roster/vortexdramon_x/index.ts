/**
 * Standalone, engine-agnostic entrypoint for the Vortexdramon (X-Antibody) character module.
 * Portfolio-specific wiring lives separately in `./adapters/portfolioDigimon.ts`.
 */
export { VORTEXDRAMON_X_META, type VortexdramonXMeta } from './vortexdramon_x.meta';
export {
  VORTEXDRAMON_X_DEFAULT_ASSET_BASE,
  VORTEXDRAMON_X_ASSET_FILES,
  resolveVortexdramonXAssets,
} from './vortexdramon_x.assets';
export {
  VORTEXDRAMON_X_ACTIONS,
  VORTEXDRAMON_X_IDLE_CLIP,
  VORTEXDRAMON_X_WALK_CLIP,
  type VortexdramonXActionId,
} from './vortexdramon_x.animations';
export {
  loadVortexdramonX,
  getVortexdramonXSync,
  clearVortexdramonXCache,
  createVortexdramonXAnimator,
} from './vortexdramon_x.loader';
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
