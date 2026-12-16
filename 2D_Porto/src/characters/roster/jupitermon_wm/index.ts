/**
 * Standalone, engine-agnostic entrypoint for the Jupitermon (Wrath Mode) character module.
 * Portfolio-specific wiring lives separately in `./adapters/portfolioDigimon.ts`.
 */
export { JUPITERMON_WM_META, type JupitermonWmMeta } from './jupitermon_wm.meta';
export {
  JUPITERMON_WM_DEFAULT_ASSET_BASE,
  JUPITERMON_WM_ASSET_FILES,
  resolveJupitermonWmAssets,
} from './jupitermon_wm.assets';
export {
  JUPITERMON_WM_ACTIONS,
  JUPITERMON_WM_IDLE_CLIP,
  JUPITERMON_WM_WALK_CLIP,
  type JupitermonWmActionId,
} from './jupitermon_wm.animations';
export {
  loadJupitermonWm,
  getJupitermonWmSync,
  clearJupitermonWmCache,
  createJupitermonWmAnimator,
} from './jupitermon_wm.loader';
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
