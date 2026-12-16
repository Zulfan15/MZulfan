/**
 * Engine-agnostic entrypoint for the shared 3-sheet character runtime,
 * chroma keyer, spritesheet slicer, animator, and math types.
 */
export * from './shared/types';
export { directionFromVector, directionIndex, toCardinal } from './shared/direction';
export { applyChromaKey } from './shared/chromaKey';
export {
  createEmptyFrame,
  downscaleFrame,
  flipFrame,
  frameToDataUrl,
  loadImage,
  sliceFrames,
  yieldToFrame,
} from './shared/sheetSlicer';
export { CharacterAnimator, type DrawOptions } from './shared/CharacterAnimator';
export {
  clearSheetCharacterCache,
  createSheetCharacterAnimator,
  getSheetCharacterSync,
  loadSheetCharacter,
  type SheetCharacterActionId,
  type SheetCharacterMeta,
  type SheetCharacterSpec,
} from './shared/sheetCharacterRuntime';
