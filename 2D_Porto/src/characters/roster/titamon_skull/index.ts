/**
 * Standalone, engine-agnostic entrypoint for the Titamon + SkullBaluchimon character module.
 */
export { TITAMON_SKULL_META, type TitamonSkullMeta } from './titamon_skull.meta';
export {
  TITAMON_SKULL_DEFAULT_ASSET_BASE,
  TITAMON_SKULL_ASSET_FILES,
  resolveTitamonSkullAssets,
} from './titamon_skull.assets';
export {
  TITAMON_SKULL_ACTIONS,
  TITAMON_SKULL_IDLE_CLIP,
  TITAMON_SKULL_WALK_CLIP,
  type TitamonSkullActionId,
} from './titamon_skull.animations';
export {
  loadTitamonSkull,
  getTitamonSkullSync,
  clearTitamonSkullCache,
  createTitamonSkullAnimator,
} from './titamon_skull.loader';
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
