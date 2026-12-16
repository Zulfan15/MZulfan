import type { Direction8, FrameRect } from '../../shared/types';

/**
 * Pure pixel-coordinate tables for all 3 updated Mastenamon 2720x1530 source sheets:
 *  - `idle.webp`       : 4x2 clockwise 8-direction turnaround
 *  - `walk-cycle.webp` : 4x4 native S / W / N / E 4-step walk cycles
 *  - `battle.webp`     : 4x2 Chaos Degradation & Holy Desire combat poses
 *
 * Data only — zero Canvas or engine imports.
 */

// ── 1. idle.webp (2720x1530: 4x2 clockwise turnaround) ───────────────────────
// Row 0 = N (Back), NE (Back-Right), E (Right), SE (Front-Right)
// Row 1 = S (Front), SW (Front-Left), W (Left), NW (Back-Left)
export const MASTENAMON_IDLE_RECTS_BY_DIR: Record<Direction8, FrameRect> = {
  S: { x: 0, y: 786, w: 678, h: 744 },
  SW: { x: 728, y: 786, w: 620, h: 744 },
  W: { x: 1572, y: 786, w: 356, h: 744 },
  NW: { x: 2070, y: 786, w: 642, h: 744 },
  N: { x: 10, y: 24, w: 676, h: 742 },
  NE: { x: 706, y: 24, w: 616, h: 742 },
  E: { x: 1444, y: 24, w: 380, h: 742 },
  SE: { x: 2038, y: 24, w: 592, h: 742 },
};

/** Crisp South dual-winged helmet, visor gem & blonde braids bust crop from `idle.webp` centered on x = 338. */
export const MASTENAMON_ICON_RECT: FrameRect = {
  x: 158,
  y: 822,
  w: 360,
  h: 360,
};

// ── 2. walk-cycle.webp (2720x1530: 4x4 grid, head/wing-aligned) ─────────────
const WALK_CELLS: readonly (readonly FrameRect[])[] = [
  // Row 0: S (Front)
  [
    { x: 110, y: 12, w: 456, h: 393 },
    { x: 789, y: 12, w: 456, h: 393 },
    { x: 1470, y: 12, w: 456, h: 393 },
    { x: 2150, y: 12, w: 456, h: 393 },
  ],
  // Row 1: W (Left — native left-facing angel profile, no horizontal flip needed)
  [
    { x: 231, y: 404, w: 276, h: 365 },
    { x: 910, y: 404, w: 276, h: 365 },
    { x: 1588, y: 404, w: 276, h: 365 },
    { x: 2270, y: 404, w: 276, h: 365 },
  ],
  // Row 2: N (Back)
  [
    { x: 110, y: 770, w: 468, h: 386 },
    { x: 790, y: 770, w: 468, h: 386 },
    { x: 1470, y: 770, w: 468, h: 386 },
    { x: 2150, y: 770, w: 468, h: 386 },
  ],
  // Row 3: E (Right — native right-facing demon profile)
  [
    { x: 168, y: 1164, w: 284, h: 366 },
    { x: 850, y: 1164, w: 284, h: 366 },
    { x: 1530, y: 1164, w: 284, h: 366 },
    { x: 2210, y: 1164, w: 284, h: 366 },
  ],
];

export const walkCell = (row: number, col: number): FrameRect => WALK_CELLS[row][col];

export const MASTENAMON_IDLE_STEPS_PER_DIR = 1;
export const MASTENAMON_WALK_STEPS_PER_DIR = 4;

export interface CellStep {
  row: number;
  col: number;
  flipX?: boolean;
}

/**
 * 4-step marching gait sequences from `walk-cycle.webp` (4x4):
 * - `S`: Row 0
 * - `SW`/`W`/`NW`: Row 1 (native left-facing angel profile)
 * - `N`: Row 2
 * - `NE`/`E`/`SE`: Row 3 (native right-facing demon profile)
 */
export const MASTENAMON_WALK_STEPS_BY_DIR: Record<Direction8, readonly CellStep[]> = {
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

// ── 3. battle.webp (2720x1530: 4x2 Chaos Degradation & Holy Desire poses) ─────
export const MASTENAMON_BATTLE_RECTS: readonly FrameRect[] = [
  { x: 6, y: 32, w: 624, h: 724 },    // 0: Battle Ready Stance
  { x: 714, y: 32, w: 616, h: 724 },  // 1: Seraphic Blitz Dash
  { x: 1402, y: 32, w: 636, h: 724 }, // 2: Dual-Energy Dark Despair Charge
  { x: 2042, y: 32, w: 678, h: 724 }, // 3: Holy Desire Dual Crescent Slash
  { x: 0, y: 760, w: 668, h: 770 },   // 4: Chaos & Light Dual Magenta-Cyan Aura
  { x: 668, y: 760, w: 706, h: 770 }, // 5: Chaos Degradation Dimensional Beam
  { x: 1384, y: 760, w: 658, h: 770 }, // 6: Dual-Wing Aegis Guard
  { x: 2044, y: 760, w: 650, h: 770 }, // 7: Seraphic Victory / Recover Raise
];
