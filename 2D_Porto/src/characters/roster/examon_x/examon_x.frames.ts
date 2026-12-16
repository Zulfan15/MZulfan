import type { Direction8, FrameRect } from '../../shared/types';

/**
 * Pure pixel-coordinate tables for all 3 updated Examon X 2720x1530 source sheets:
 *  - `idle.webp`       : 4x2 clockwise 8-direction turnaround
 *  - `walk-cycle.webp` : 4x4 native S / W / N / E 4-step walk cycles
 *  - `battle.webp`     : 4x2 Pendragon's Glory & Ambrosius Blade combat poses
 *
 * Data only — zero Canvas or engine imports.
 */

// ── 1. idle.webp (2720x1530: 4x2 clockwise turnaround) ───────────────────────
// Row 0 = N (Back), NE (Back-Right), E (Right), SE (Front-Right)
// Row 1 = S (Front), SW (Front-Left), W (Left), NW (Back-Left)
export const EXAMON_X_IDLE_RECTS_BY_DIR: Record<Direction8, FrameRect> = {
  S: { x: 0, y: 804, w: 680, h: 724 },
  SW: { x: 714, y: 804, w: 648, h: 724 },
  W: { x: 1432, y: 804, w: 610, h: 724 },
  NW: { x: 2062, y: 804, w: 614, h: 724 },
  N: { x: 0, y: 44, w: 680, h: 728 },
  NE: { x: 702, y: 44, w: 626, h: 728 },
  E: { x: 1354, y: 44, w: 608, h: 728 },
  SE: { x: 2050, y: 44, w: 616, h: 728 },
};

/** South golden-crowned crimson dragon head, spiked pauldrons & emerald-vented white chest armor bust crop centered on x = 340. */
export const EXAMON_X_ICON_RECT: FrameRect = {
  x: 145,
  y: 840,
  w: 390,
  h: 390,
};

// ── 2. walk-cycle.webp (2720x1530: 4x4 grid, 680px column centers) ───────────
const WALK_CELLS: readonly (readonly FrameRect[])[] = [
  // Row 0: S (Front)
  [
    { x: 98, y: 2, w: 484, h: 395 },
    { x: 778, y: 2, w: 484, h: 395 },
    { x: 1458, y: 2, w: 484, h: 395 },
    { x: 2138, y: 2, w: 484, h: 395 },
  ],
  // Row 1: W (Left — native left-facing gait, no horizontal flip needed)
  [
    { x: 162, y: 397, w: 446, h: 374 },
    { x: 842, y: 397, w: 446, h: 374 },
    { x: 1522, y: 397, w: 446, h: 374 },
    { x: 2202, y: 397, w: 446, h: 374 },
  ],
  // Row 2: N (Back)
  [
    { x: 106, y: 771, w: 468, h: 383 },
    { x: 786, y: 771, w: 468, h: 383 },
    { x: 1466, y: 771, w: 468, h: 383 },
    { x: 2146, y: 771, w: 468, h: 383 },
  ],
  // Row 3: E (Right — native right-facing gait)
  [
    { x: 76, y: 1154, w: 446, h: 376 },
    { x: 756, y: 1154, w: 446, h: 376 },
    { x: 1436, y: 1154, w: 446, h: 376 },
    { x: 2116, y: 1154, w: 446, h: 376 },
  ],
];

export const walkCell = (row: number, col: number): FrameRect => WALK_CELLS[row][col];

export const EXAMON_X_IDLE_STEPS_PER_DIR = 1;
export const EXAMON_X_WALK_STEPS_PER_DIR = 4;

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
export const EXAMON_X_WALK_STEPS_BY_DIR: Record<Direction8, readonly CellStep[]> = {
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

// ── 3. battle.webp (2720x1530: 4x2 Pendragon's Glory & Ambrosius Blade poses) ─
export const EXAMON_X_BATTLE_RECTS: readonly FrameRect[] = [
  { x: 14, y: 44, w: 606, h: 720 },    // 0: Dragon Emperor Ready Stance
  { x: 668, y: 44, w: 656, h: 720 },   // 1: Ambrosius Dash Lunge
  { x: 1352, y: 44, w: 683, h: 720 },  // 2: Twin Emerald Lance Windup
  { x: 2035, y: 44, w: 685, h: 720 },  // 3: Emerald Crescent Blade Slash
  { x: 0, y: 780, w: 666, h: 750 },    // 4: Avalon Tempest Orb & Wind Aura
  { x: 666, y: 780, w: 706, h: 750 },  // 5: Pendragon's Glory Emerald Beam
  { x: 1378, y: 780, w: 632, h: 750 }, // 6: Ambrosius Dragon-Claw Guard
  { x: 2028, y: 780, w: 672, h: 750 }, // 7: Dragon Emperor Victory Roar
];
