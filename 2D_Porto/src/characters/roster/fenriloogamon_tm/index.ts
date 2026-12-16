/**
 * Standalone, engine-agnostic entrypoint for the Fenriloogamon: Takemikazuchi character module.
 * Portfolio-specific wiring lives separately in `./adapters/portfolioDigimon.ts`.
 */
export {
  FENRILOOGAMON_TM_META,
  type FenriloogamonTmMeta,
} from './fenriloogamon_tm.meta';
export {
  FENRILOOGAMON_TM_DEFAULT_ASSET_BASE,
  FENRILOOGAMON_TM_ASSET_FILES,
  resolveFenriloogamonTmAssets,
} from './fenriloogamon_tm.assets';
export {
  FENRILOOGAMON_TM_ACTIONS,
  FENRILOOGAMON_TM_IDLE_CLIP,
  FENRILOOGAMON_TM_WALK_CLIP,
  type FenriloogamonTmActionId,
} from './fenriloogamon_tm.animations';
export {
  loadFenriloogamonTm,
  getFenriloogamonTmSync,
  clearFenriloogamonTmCache,
  createFenriloogamonTmAnimator,
} from './fenriloogamon_tm.loader';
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
