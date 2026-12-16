import type { Direction8, FrameRect } from '../../shared/types';

/**
 * Pure pixel-coordinate tables for all 3 updated Amaterasumon 2720x1530 source sheets:
 *  - `idle.webp`       : 4x2 clockwise 8-direction turnaround
 *  - `walk-cycle.webp` : 4x4 native S / W / N / E 4-step walk cycles
 *  - `battle.webp`     : 4x2 Heavenly Mirror of Dawn & golden wing-fan combat poses
 *
 * Data only — zero Canvas or engine imports.
 */

// ── 1. idle.webp (2720x1530: 4x2 clockwise turnaround) ───────────────────────
// Row 0 = N (Back), NE (Back-Right), E (Right), SE (Front-Right)
// Row 1 = S (Front), SW (Front-Left), W (Left), NW (Back-Left)
export const AMATERASUMON_IDLE_RECTS_BY_DIR: Record<Direction8, FrameRect> = {
  S: { x: 4, y: 766, w: 672, h: 764 },
  SW: { x: 708, y: 766, w: 600, h: 764 },
  W: { x: 1528, y: 766, w: 348, h: 764 },
  NW: { x: 2076, y: 766, w: 574, h: 764 },
  N: { x: 4, y: 0, w: 672, h: 766 },
  NE: { x: 772, y: 0, w: 540, h: 766 },
  E: { x: 1512, y: 0, w: 356, h: 766 },
  SE: { x: 2090, y: 0, w: 600, h: 766 },
};

/** South solar halo, fox/sun mask & shoulder swirls bust crop centered on x = 340. */
export const AMATERASUMON_ICON_RECT: FrameRect = {
  x: 145,
  y: 770,
  w: 390,
  h: 390,
};

// ── 2. walk-cycle.webp (2720x1530: 4x4 grid, 680px column centers) ───────────
const WALK_CELLS: readonly (readonly FrameRect[])[] = [
  // Row 0: S (Front)
  [
    { x: 150, y: 4, w: 380, h: 388 },
    { x: 830, y: 4, w: 380, h: 388 },
    { x: 1510, y: 4, w: 380, h: 388 },
    { x: 2190, y: 4, w: 380, h: 388 },
  ],
  // Row 1: W (Left — native left-facing gait, no horizontal flip needed)
  [
    { x: 224, y: 392, w: 224, h: 374 },
    { x: 904, y: 392, w: 224, h: 374 },
    { x: 1584, y: 392, w: 224, h: 374 },
    { x: 2262, y: 392, w: 224, h: 374 },
  ],
  // Row 2: N (Back)
  [
    { x: 148, y: 767, w: 384, h: 386 },
    { x: 828, y: 767, w: 384, h: 386 },
    { x: 1508, y: 767, w: 384, h: 386 },
    { x: 2188, y: 767, w: 384, h: 386 },
  ],
  // Row 3: E (Right — native right-facing gait)
  [
    { x: 235, y: 1154, w: 220, h: 376 },
    { x: 916, y: 1154, w: 220, h: 376 },
    { x: 1595, y: 1154, w: 220, h: 376 },
    { x: 2274, y: 1154, w: 220, h: 376 },
  ],
];

export const walkCell = (row: number, col: number): FrameRect => WALK_CELLS[row][col];

export const AMATERASUMON_IDLE_STEPS_PER_DIR = 1;
export const AMATERASUMON_WALK_STEPS_PER_DIR = 4;

export interface CellStep {
  row: number;
  col: number;
  flipX?: boolean;
}

/**
 * 4-step marching gait sequences from `walk-cycle.webp` (4x4):
 * - `S`: Row 0
 * - `SW`/`W`/`NW`: Row 1 (native left-facing)
 * - `N`: Row 2
 * - `NE`/`E`/`SE`: Row 3 (native right-facing)
 */
export const AMATERASUMON_WALK_STEPS_BY_DIR: Record<Direction8, readonly CellStep[]> = {
  S: [
    { row: 0, col: 0 },
    { row: 0, col: 1 },
    { row: 0, col: 2 },
    { row: 0, col: 3 },
  ],
  SW: [
    { row: 1, col: 0 },
    { row: 1, col: 1 },
    { row: 1, col: 2 },
    { row: 1, col: 3 },
  ],
  W: [
    { row: 1, col: 0 },
    { row: 1, col: 1 },
    { row: 1, col: 2 },
    { row: 1, col: 3 },
  ],
  NW: [
    { row: 1, col: 0 },
    { row: 1, col: 1 },
    { row: 1, col: 2 },
    { row: 1, col: 3 },
  ],
  N: [
    { row: 2, col: 0 },
    { row: 2, col: 1 },
    { row: 2, col: 2 },
    { row: 2, col: 3 },
  ],
  NE: [
    { row: 3, col: 0 },
    { row: 3, col: 1 },
    { row: 3, col: 2 },
    { row: 3, col: 3 },
  ],
  E: [
    { row: 3, col: 0 },
    { row: 3, col: 1 },
    { row: 3, col: 2 },
    { row: 3, col: 3 },
  ],
  SE: [
    { row: 3, col: 0 },
    { row: 3, col: 1 },
    { row: 3, col: 2 },
    { row: 3, col: 3 },
  ],
};

// ── 3. battle.webp (2720x1530: 4x2 Solar Radiance combat poses) ─────────────
export const AMATERASUMON_BATTLE_RECTS: readonly FrameRect[] = [
  { x: 32, y: 10, w: 648, h: 748 },   // 0: Battle Ready Stance
  { x: 681, y: 10, w: 676, h: 748 },  // 1: Solar Dash Advance
  { x: 1362, y: 10, w: 684, h: 748 }, // 2: Wing-Fan Strike Windup
  { x: 2064, y: 10, w: 648, h: 748 }, // 3: Golden-Crimson Crescent Slash
  { x: 2, y: 758, w: 680, h: 772 },   // 4: Solar Radiance Flame Aura Awakening
  { x: 683, y: 758, w: 696, h: 772 }, // 5: Heavenly Mirror of Dawn Solar Beam
  { x: 1416, y: 758, w: 584, h: 772 }, // 6: Twin Wing-Fan Yin-Yang Aegis Guard
  { x: 2080, y: 758, w: 612, h: 772 }, // 7: Celestial Victory Fan Raise
];
