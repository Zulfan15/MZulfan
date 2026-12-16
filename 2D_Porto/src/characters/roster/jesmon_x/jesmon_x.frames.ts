import type { Direction8, FrameRect } from '../../shared/types';

/**
 * Pure pixel-coordinate tables for all 3 updated Jesmon (X Antibody) 2720x1530 source sheets:
 *  - `idle.webp`       : 4x2 clockwise 8-direction turnaround
 *  - `walk-cycle.webp` : 4x4 native S / W / N / E 4-step walk cycles
 *  - `battle.webp`     : 4x2 Tekken Seibai & OS Generics combat poses
 *
 * Data only — zero Canvas or engine imports.
 */

// ── 1. idle.webp (2720x1530: 4x2 clockwise turnaround) ───────────────────────
// Row 0 = N (Back), NE (Back-Right), E (Right), SE (Front-Right)
// Row 1 = S (Front), SW (Front-Left), W (Left), NW (Back-Left)
export const JESMON_X_IDLE_RECTS_BY_DIR: Record<Direction8, FrameRect> = {
  S: { x: 0, y: 794, w: 682, h: 724 },
  SW: { x: 682, y: 794, w: 684, h: 724 },
  W: { x: 1438, y: 794, w: 596, h: 724 },
  NW: { x: 2035, y: 794, w: 682, h: 724 },
  N: { x: 0, y: 28, w: 682, h: 730 },
  NE: { x: 683, y: 28, w: 682, h: 730 },
  E: { x: 1374, y: 28, w: 590, h: 730 },
  SE: { x: 2032, y: 28, w: 684, h: 730 },
};

/** Crisp South dragon-knight helmet, crimson scarf & DigiCore chest bust crop from `idle.webp`. */
export const JESMON_X_ICON_RECT: FrameRect = {
  x: 155,
  y: 840,
  w: 370,
  h: 370,
};

// ── 2. walk-cycle.webp (2720x1530: 4x4 grid, spine/head-aligned) ─────────────
const WALK_CELLS: readonly (readonly FrameRect[])[] = [
  // Row 0: S (Front)
  [
    { x: 82, y: 5, w: 516, h: 385 },
    { x: 762, y: 5, w: 516, h: 385 },
    { x: 1442, y: 5, w: 516, h: 385 },
    { x: 2122, y: 5, w: 516, h: 385 },
  ],
  // Row 1: W (Left — native left-facing gait, no horizontal flip needed)
  [
    { x: 182, y: 392, w: 370, h: 375 },
    { x: 860, y: 392, w: 370, h: 375 },
    { x: 1542, y: 392, w: 370, h: 375 },
    { x: 2220, y: 392, w: 370, h: 375 },
  ],
  // Row 2: N (Back)
  [
    { x: 82, y: 770, w: 516, h: 384 },
    { x: 762, y: 770, w: 516, h: 384 },
    { x: 1442, y: 770, w: 516, h: 384 },
    { x: 2122, y: 770, w: 516, h: 384 },
  ],
  // Row 3: E (Right — native right-facing gait)
  [
    { x: 132, y: 1156, w: 370, h: 374 },
    { x: 818, y: 1156, w: 370, h: 374 },
    { x: 1493, y: 1156, w: 370, h: 374 },
    { x: 2175, y: 1156, w: 370, h: 374 },
  ],
];

export const walkCell = (row: number, col: number): FrameRect => WALK_CELLS[row][col];

export const JESMON_X_IDLE_STEPS_PER_DIR = 1;
export const JESMON_X_WALK_STEPS_PER_DIR = 4;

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
export const JESMON_X_WALK_STEPS_BY_DIR: Record<Direction8, readonly CellStep[]> = {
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

// ── 3. battle.webp (2720x1530: 4x2 Tekken Seibai combat poses) ────────────────
export const JESMON_X_BATTLE_RECTS: readonly FrameRect[] = [
  { x: 0, y: 40, w: 688, h: 708 },    // 0: Battle Ready Stance
  { x: 692, y: 40, w: 590, h: 708 },  // 1: Blitz Dash / High-Speed Lunge
  { x: 1352, y: 40, w: 692, h: 708 }, // 2: Twin-Blade Windup (ends cleanly at green x = 2043)
  { x: 2043, y: 40, w: 675, h: 708 }, // 3: Crescent Blade Arc (starts cleanly at green x = 2043)
  { x: 5, y: 762, w: 669, h: 768 },   // 4: OS Generics Awakening Golden-Cyan Aura
  { x: 675, y: 762, w: 700, h: 768 }, // 5: Tekken Seibai Judgment Beam
  { x: 1434, y: 762, w: 540, h: 768 }, // 6: Cross-Blade Aegis Guard
  { x: 2038, y: 762, w: 674, h: 768 }, // 7: Royal Knight Victory Blade Raise
];
