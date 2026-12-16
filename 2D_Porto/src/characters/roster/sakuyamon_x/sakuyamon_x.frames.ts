import type { Direction8, FrameRect } from '../../shared/types';

/**
 * Pure pixel-coordinate tables for all 3 updated Sakuyamon (X Antibody) 2720x1530 source sheets:
 *  - `idle.webp`       : 4x2 clockwise 8-direction mounted turnaround
 *  - `walk-cycle.webp` : 4x4 native S / W / N / E 4-step walk cycles
 *  - `battle.webp`     : 4x2 Izuna Amaterasu & ofuda combat poses
 *
 * Data only — zero Canvas or engine imports.
 */

// ── 1. idle.webp (2720x1530: 4x2 clockwise turnaround) ───────────────────────
// Row 0 = N (Back), NE (Back-Right), E (Right), SE (Front-Right)
// Row 1 = S (Front), SW (Front-Left), W (Left), NW (Back-Left)
export const SAKUYAMON_X_IDLE_RECTS_BY_DIR: Record<Direction8, FrameRect> = {
  S: { x: 98, y: 790, w: 524, h: 736 },
  SW: { x: 750, y: 790, w: 582, h: 736 },
  W: { x: 1362, y: 790, w: 688, h: 736 },
  NW: { x: 2086, y: 790, w: 610, h: 736 },
  N: { x: 54, y: 18, w: 530, h: 744 },
  NE: { x: 704, y: 18, w: 594, h: 744 },
  E: { x: 1350, y: 18, w: 696, h: 744 },
  SE: { x: 2076, y: 18, w: 592, h: 744 },
};

/** Crisp South fox-mask, golden armor & wolf-brow bust crop from `idle.webp`. */
export const SAKUYAMON_X_ICON_RECT: FrameRect = {
  x: 150,
  y: 800,
  w: 390,
  h: 420,
};

// ── 2. walk-cycle.webp (2720x1530: 4x4 grid, center-aligned) ────────────────
const WALK_CELLS: readonly (readonly FrameRect[])[] = [
  // Row 0: S (Front)
  [
    { x: 191, y: 8, w: 320, h: 379 },
    { x: 871, y: 8, w: 320, h: 379 },
    { x: 1550, y: 8, w: 320, h: 379 },
    { x: 2230, y: 8, w: 320, h: 379 },
  ],
  // Row 1: W (Left — native left-facing gait, no horizontal flip needed)
  [
    { x: 95, y: 387, w: 484, h: 381 },
    { x: 778, y: 387, w: 484, h: 381 },
    { x: 1462, y: 387, w: 484, h: 381 },
    { x: 2139, y: 387, w: 484, h: 381 },
  ],
  // Row 2: N (Back)
  [
    { x: 167, y: 770, w: 326, h: 376 },
    { x: 852, y: 770, w: 326, h: 376 },
    { x: 1532, y: 770, w: 326, h: 376 },
    { x: 2217, y: 770, w: 326, h: 376 },
  ],
  // Row 3: E (Right — native right-facing gait)
  [
    { x: 98, y: 1148, w: 484, h: 378 },
    { x: 776, y: 1148, w: 484, h: 378 },
    { x: 1453, y: 1148, w: 484, h: 378 },
    { x: 2140, y: 1148, w: 484, h: 378 },
  ],
];

export const walkCell = (row: number, col: number): FrameRect => WALK_CELLS[row][col];

export const SAKUYAMON_X_IDLE_STEPS_PER_DIR = 1;
export const SAKUYAMON_X_WALK_STEPS_PER_DIR = 4;

export interface CellStep {
  row: number;
  col: number;
  flipX?: boolean;
}

/**
 * 4-step trotting gait sequences from `walk-cycle.webp` (4x4):
 * - `S`: Row 0
 * - `SW`/`W`/`NW`: Row 1 (native left-facing)
 * - `N`: Row 2
 * - `NE`/`E`/`SE`: Row 3 (native right-facing)
 */
export const SAKUYAMON_X_WALK_STEPS_BY_DIR: Record<Direction8, readonly CellStep[]> = {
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

// ── 3. battle.webp (2720x1530: 4x2 Izuna Amaterasu combat poses) ───────────
export const SAKUYAMON_X_BATTLE_RECTS: readonly FrameRect[] = [
  { x: 30, y: 12, w: 598, h: 754 },   // 0: Ready Mounted Stance
  { x: 688, y: 12, w: 652, h: 754 },  // 1: Wolf Dash Charge
  { x: 1370, y: 12, w: 652, h: 754 }, // 2: Ofuda Lightning Summon
  { x: 2044, y: 12, w: 676, h: 754 }, // 3: Crescent Staff Cleave
  { x: 6, y: 768, w: 656, h: 758 },   // 4: Golden-Cyan Fox-Fire Aura Charge
  { x: 682, y: 768, w: 688, h: 758 }, // 5: Izuna Amaterasu Spirit Beam
  { x: 1402, y: 768, w: 636, h: 758 }, // 6: Kongo Kaimandala Ofuda Barrier
  { x: 2072, y: 768, w: 642, h: 758 }, // 7: Victory Shrine Blessing Raise
];
