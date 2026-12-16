import type { Direction8, FrameRect } from '../../shared/types';

/**
 * Pure pixel-coordinate tables for all 3 updated Craniamon X 2720x1530 source sheets:
 *  - `idle.webp`       : 4x2 clockwise 8-direction turnaround
 *  - `walk-cycle.webp` : 4x4 native S / W / N / E 4-step walk cycles
 *  - `battle.webp`     : 4x2 End Waltz & Avalon Barrier combat poses
 *
 * Data only — zero Canvas or engine imports.
 */

// ── 1. idle.webp (2720x1530: 4x2 clockwise turnaround) ───────────────────────
// Row 0 = N (Back), NE (Back-Right), E (Right), SE (Front-Right)
// Row 1 = S (Front), SW (Front-Left), W (Left), NW (Back-Left)
export const CRANIAMON_X_IDLE_RECTS_BY_DIR: Record<Direction8, FrameRect> = {
  S: { x: 0, y: 780, w: 620, h: 750 },
  SW: { x: 678, y: 780, w: 628, h: 750 },
  W: { x: 1416, y: 780, w: 614, h: 750 },
  NW: { x: 2134, y: 780, w: 586, h: 750 },
  N: { x: 64, y: 10, w: 632, h: 760 },
  NE: { x: 746, y: 10, w: 622, h: 760 },
  E: { x: 1368, y: 10, w: 616, h: 760 },
  SE: { x: 2030, y: 10, w: 594, h: 760 },
};

/** South spectral-horned skull helmet, golden skull pauldron & crimson chest core bust crop centered on x = 340. */
export const CRANIAMON_X_ICON_RECT: FrameRect = {
  x: 155,
  y: 810,
  w: 370,
  h: 370,
};

// ── 2. walk-cycle.webp (2720x1530: 4x4 grid, 680px column centers) ───────────
const WALK_CELLS: readonly (readonly FrameRect[])[] = [
  // Row 0: S (Front)
  [
    { x: 128, y: 2, w: 396, h: 388 },
    { x: 808, y: 2, w: 396, h: 388 },
    { x: 1488, y: 2, w: 396, h: 388 },
    { x: 2168, y: 2, w: 396, h: 388 },
  ],
  // Row 1: W (Left — native left-facing gait, no horizontal flip needed)
  [
    { x: 154, y: 392, w: 396, h: 378 },
    { x: 834, y: 392, w: 396, h: 378 },
    { x: 1514, y: 392, w: 396, h: 378 },
    { x: 2194, y: 392, w: 396, h: 378 },
  ],
  // Row 2: N (Back)
  [
    { x: 176, y: 770, w: 376, h: 382 },
    { x: 856, y: 770, w: 376, h: 382 },
    { x: 1536, y: 770, w: 376, h: 382 },
    { x: 2216, y: 770, w: 376, h: 382 },
  ],
  // Row 3: E (Right — native right-facing gait)
  [
    { x: 140, y: 1152, w: 396, h: 378 },
    { x: 820, y: 1152, w: 396, h: 378 },
    { x: 1500, y: 1152, w: 396, h: 378 },
    { x: 2180, y: 1152, w: 396, h: 378 },
  ],
];

export const walkCell = (row: number, col: number): FrameRect => WALK_CELLS[row][col];

export const CRANIAMON_X_IDLE_STEPS_PER_DIR = 1;
export const CRANIAMON_X_WALK_STEPS_PER_DIR = 4;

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
export const CRANIAMON_X_WALK_STEPS_BY_DIR: Record<Direction8, readonly CellStep[]> = {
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

// ── 3. battle.webp (2720x1530: 4x2 End Waltz & Avalon Barrier combat poses) ──
export const CRANIAMON_X_BATTLE_RECTS: readonly FrameRect[] = [
  { x: 0, y: 20, w: 618, h: 752 },     // 0: Battle Ready Stance
  { x: 684, y: 20, w: 656, h: 752 },   // 1: Spectral Dash Advance
  { x: 1358, y: 20, w: 672, h: 752 },  // 2: Claíomh Solais Lightning Charge
  { x: 2044, y: 20, w: 676, h: 752 },  // 3: Spectral Crescent Spear Slash
  { x: 0, y: 780, w: 626, h: 750 },    // 4: End Waltz Spectral Energy Aura
  { x: 664, y: 780, w: 699, h: 750 },  // 5: End Waltz Sonic Lance Beam
  { x: 1363, y: 780, w: 636, h: 750 }, // 6: Avalon Barrier Arm-Shield Guard
  { x: 2028, y: 780, w: 644, h: 750 }, // 7: Royal Knight Victory Fist Raise
];
