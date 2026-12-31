import type { FrameRect } from '../../shared/types';

/**
 * Pixel-coordinate grid for `public/assets/characters/jesmon_x_3d/sheet.webp` (3104x1344 HD).
 * Packed from 4x 120-frame alpha-transparent 3D WebP animations at 8 HD keyframes (388x336) per direction:
 *  - Row 0: S (Front)  -> frames 0..7
 *  - Row 1: W (Left)   -> frames 8..15
 *  - Row 2: N (Back)   -> frames 16..23
 *  - Row 3: E (Right)  -> frames 24..31
 */
export const JESMON_X_3D_SHEET_WIDTH = 3104;
export const JESMON_X_3D_SHEET_HEIGHT = 1344;
export const JESMON_X_3D_CELL_W = 388;
export const JESMON_X_3D_CELL_H = 336;
export const JESMON_X_3D_FRAMES_PER_DIR = 8;

export function jesmonX3dCell(row: 0 | 1 | 2 | 3, col: number): FrameRect {
  return {
    x: col * JESMON_X_3D_CELL_W,
    y: row * JESMON_X_3D_CELL_H,
    w: JESMON_X_3D_CELL_W,
    h: JESMON_X_3D_CELL_H,
  };
}

export const JESMON_X_3D_ROW_RECTS: Record<'S' | 'W' | 'N' | 'E', readonly FrameRect[]> = {
  S: Array.from({ length: JESMON_X_3D_FRAMES_PER_DIR }, (_, c) => jesmonX3dCell(0, c)),
  W: Array.from({ length: JESMON_X_3D_FRAMES_PER_DIR }, (_, c) => jesmonX3dCell(1, c)),
  N: Array.from({ length: JESMON_X_3D_FRAMES_PER_DIR }, (_, c) => jesmonX3dCell(2, c)),
  E: Array.from({ length: JESMON_X_3D_FRAMES_PER_DIR }, (_, c) => jesmonX3dCell(3, c)),
};

/** Tight South bust crop framing helmet, crimson chest core, and inner golden spine-wings. */
export const JESMON_X_3D_ICON_RECT: FrameRect = {
  x: 84,
  y: 20,
  w: 220,
  h: 220,
};
