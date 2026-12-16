import type { Direction8, FrameRect } from '../../shared/types';

/**
 * Pure pixel-coordinate tables for all 3 updated Ragnaloardmon 2720x1530 source sheets:
 *  - `idle.webp`       : 4x2 clockwise 8-direction turnaround
 *  - `walk-cycle.webp` : 4x4 native S / W / N / E 4-step walk cycles
 *  - `battle.webp`     : 4x2 Direct Smasher & Durandamon/Bryweludramon combat poses
 *
 * Data only — zero Canvas or engine imports.
 */

// ── 1. idle.webp (2720x1530: 4x2 clockwise turnaround) ───────────────────────
// Row 0 = N (Back), NE (Back-Right), E (Right), SE (Front-Right)
// Row 1 = S (Front), SW (Front-Left), W (Left), NW (Back-Left)
export const RAGNALOARDMON_IDLE_RECTS_BY_DIR: Record<Direction8, FrameRect> = {
  S: { x: 0, y: 806, w: 680, h: 720 },
  SW: { x: 681, y: 806, w: 684, h: 720 },
  W: { x: 1374, y: 806, w: 660, h: 720 },
  NW: { x: 2048, y: 806, w: 668, h: 720 },
  N: { x: 0, y: 42, w: 690, h: 724 },
  NE: { x: 704, y: 42, w: 666, h: 724 },
  E: { x: 1378, y: 42, w: 656, h: 724 },
  SE: { x: 2046, y: 42, w: 670, h: 724 },
};

/** Crisp South horned knight helmet & crimson Bryweludramon dragon-shield eyes bust crop. */
export const RAGNALOARDMON_ICON_RECT: FrameRect = {
  x: 185,
  y: 825,
  w: 380,
  h: 380,
};

// ── 2. walk-cycle.webp (2720x1530: 4x4 grid, armor torso COM aligned) ───────
const WALK_CELLS: readonly (readonly FrameRect[])[] = [
  // Row 0: S (Front)
  [
    { x: 68, y: 4, w: 496, h: 382 },
    { x: 747, y: 4, w: 496, h: 382 },
    { x: 1429, y: 4, w: 496, h: 382 },
    { x: 2103, y: 4, w: 496, h: 382 },
  ],
  // Row 1: W (Left — native left-facing gait, no horizontal flip needed)
  [
    { x: 69, y: 392, w: 536, h: 376 },
    { x: 728, y: 392, w: 536, h: 376 },
    { x: 1420, y: 392, w: 536, h: 376 },
    { x: 2089, y: 392, w: 536, h: 376 },
  ],
  // Row 2: N (Back)
  [
    { x: 131, y: 774, w: 490, h: 376 },
    { x: 806, y: 774, w: 490, h: 376 },
    { x: 1494, y: 774, w: 490, h: 376 },
    { x: 2166, y: 774, w: 490, h: 376 },
  ],
  // Row 3: E (Right — native right-facing gait)
  [
    { x: 79, y: 1154, w: 532, h: 376 },
    { x: 762, y: 1154, w: 532, h: 376 },
    { x: 1453, y: 1154, w: 532, h: 376 },
    { x: 2122, y: 1154, w: 532, h: 376 },
  ],
];

export const walkCell = (row: number, col: number): FrameRect => WALK_CELLS[row][col];

export const RAGNALOARDMON_IDLE_STEPS_PER_DIR = 1;
export const RAGNALOARDMON_WALK_STEPS_PER_DIR = 4;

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
export const RAGNALOARDMON_WALK_STEPS_BY_DIR: Record<Direction8, readonly CellStep[]> = {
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

// ── 3. battle.webp (2720x1530: 4x2 Direct Smasher combat poses) ───────────────
export const RAGNALOARDMON_BATTLE_RECTS: readonly FrameRect[] = [
  { x: 16, y: 20, w: 668, h: 730 },    // 0: Battle Ready Stance
  { x: 684, y: 20, w: 682, h: 730 },   // 1: Blitz Rush / Thrust Advance
  { x: 1368, y: 20, w: 676, h: 730 },  // 2: Durandamon Overhead Windup
  { x: 2046, y: 20, w: 670, h: 730 },  // 3: Direct Smasher Golden Crescent Slash
  { x: 12, y: 770, w: 670, h: 760 },   // 4: Ignition Inferno Aura Charge
  { x: 683, y: 770, w: 690, h: 760 },  // 5: Bryweludramon Inferno Flamethrower Burst
  { x: 1375, y: 770, w: 660, h: 760 }, // 6: Durandamon & Bryweludramon Fortress Guard
  { x: 2048, y: 770, w: 668, h: 760 }, // 7: Sovereign Victory Sword Raise
];
