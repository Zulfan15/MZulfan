import type { FrameRect } from '../../shared/types';

/**
 * Pixel-coordinate grid shared by `public/assets/characters/titamon_skull_3d/idle.webp`
 * and `public/assets/characters/titamon_skull_3d/move.webp` (3680x1264 HD each).
 * Packed from 8x alpha-transparent 3D WebP animations (4 Idle + 4 Move) at 8 HD keyframes (460x316) per direction:
 *  - Row 0: S (Front)  -> frames 0..7
 *  - Row 1: W (Left)   -> frames 8..15
 *  - Row 2: N (Back)   -> frames 16..23
 *  - Row 3: E (Right)  -> frames 24..31
 */
export const TITAMON_SKULL_3D_SHEET_WIDTH = 3680;
export const TITAMON_SKULL_3D_SHEET_HEIGHT = 1264;
export const TITAMON_SKULL_3D_CELL_W = 460;
export const TITAMON_SKULL_3D_CELL_H = 316;
export const TITAMON_SKULL_3D_FRAMES_PER_DIR = 8;

export function titamonSkull3dCell(row: 0 | 1 | 2 | 3, col: number): FrameRect {
  return {
    x: col * TITAMON_SKULL_3D_CELL_W,
    y: row * TITAMON_SKULL_3D_CELL_H,
    w: TITAMON_SKULL_3D_CELL_W,
    h: TITAMON_SKULL_3D_CELL_H,
  };
}

export const TITAMON_SKULL_3D_ROW_RECTS: Record<'S' | 'W' | 'N' | 'E', readonly FrameRect[]> = {
  S: Array.from({ length: TITAMON_SKULL_3D_FRAMES_PER_DIR }, (_, c) => titamonSkull3dCell(0, c)),
  W: Array.from({ length: TITAMON_SKULL_3D_FRAMES_PER_DIR }, (_, c) => titamonSkull3dCell(1, c)),
  N: Array.from({ length: TITAMON_SKULL_3D_FRAMES_PER_DIR }, (_, c) => titamonSkull3dCell(2, c)),
  E: Array.from({ length: TITAMON_SKULL_3D_FRAMES_PER_DIR }, (_, c) => titamonSkull3dCell(3, c)),
};

/** Tight South bust crop framing Titamon's horned helm and SkullBaluchimon's skull & magenta wings. */
export const TITAMON_SKULL_3D_ICON_RECT: FrameRect = {
  x: 126,
  y: 17,
  w: 207,
  h: 207,
};
