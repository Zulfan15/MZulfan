import type { Direction8, FrameRect } from '../../shared/types';

/**
 * Pure pixel-coordinate tables for all 3 Powernamon 2720x1530 source sheets:
 *  - `idle.webp`       : 4x2 clockwise 8-direction turnaround
 *  - `walk-cycle.webp` : 4x4 native S / W / N / E 4-step walk cycles
 *  - `battle.webp`     : 4x2 Polar Volt Cannon & magnetic overdrive combat poses
 *
 * Data only — zero Canvas or engine imports.
 */

// ── 1. idle.webp (2720x1530: 4x2 clockwise turnaround) ───────────────────────
// Row 0 = N (Back), NE (Back-Right), E (Right), SE (Front-Right)
// Row 1 = S (Front), SW (Front-Left), W (Left), NW (Back-Left)
export const POWERNAMON_IDLE_RECTS_BY_DIR: Record<Direction8, FrameRect> = {
  S: { x: 2, y: 794, w: 676, h: 720 },
  SW: { x: 680, y: 794, w: 678, h: 720 },
  W: { x: 1390, y: 794, w: 650, h: 720 },
  NW: { x: 2042, y: 794, w: 676, h: 720 },
  N: { x: 2, y: 38, w: 676, h: 716 },
  NE: { x: 678, y: 38, w: 676, h: 716 },
  E: { x: 1360, y: 38, w: 652, h: 716 },
  SE: { x: 2036, y: 38, w: 676, h: 716 },
};

/** Crisp South three-headed dragon crest & red/blue horseshoe magnet pauldrons bust crop centered on x = 340. */
export const POWERNAMON_ICON_RECT: FrameRect = {
  x: 70,
  y: 804,
  w: 540,
  h: 430,
};

// ── 2. walk-cycle.webp (2720x1530: 4x4 grid, head-aligned) ──────────────────
const WALK_CELLS: readonly (readonly FrameRect[])[] = [
  // Row 0: S (Front)
  [
    { x: 132, y: 4, w: 416, h: 378 },
    { x: 812, y: 4, w: 416, h: 378 },
    { x: 1492, y: 4, w: 416, h: 378 },
    { x: 2172, y: 4, w: 416, h: 378 },
  ],
  // Row 1: W (Left — native left-facing negative-coil gait, no horizontal flip needed)
  [
    { x: 121, y: 383, w: 442, h: 382 },
    { x: 803, y: 383, w: 442, h: 382 },
    { x: 1487, y: 383, w: 442, h: 382 },
    { x: 2161, y: 383, w: 442, h: 382 },
  ],
  // Row 2: N (Back)
  [
    { x: 140, y: 766, w: 400, h: 380 },
    { x: 820, y: 766, w: 400, h: 380 },
    { x: 1500, y: 766, w: 400, h: 380 },
    { x: 2180, y: 766, w: 400, h: 380 },
  ],
  // Row 3: E (Right — native right-facing positive-coil gait)
  [
    { x: 123, y: 1148, w: 452, h: 382 },
    { x: 806, y: 1148, w: 452, h: 382 },
    { x: 1482, y: 1148, w: 452, h: 382 },
    { x: 2164, y: 1148, w: 452, h: 382 },
  ],
];

export const walkCell = (row: number, col: number): FrameRect => WALK_CELLS[row][col];

export const POWERNAMON_IDLE_STEPS_PER_DIR = 1;
export const POWERNAMON_WALK_STEPS_PER_DIR = 4;

export interface CellStep {
  row: number;
  col: number;
  flipX?: boolean;
}

/**
 * 4-step marching gait sequences from `walk-cycle.webp` (4x4):
 * - `S`: Row 0
 * - `SW`/`W`/`NW`: Row 1 (native left-facing negative-coil gait)
 * - `N`: Row 2
 * - `NE`/`E`/`SE`: Row 3 (native right-facing positive-coil gait)
 */
export const POWERNAMON_WALK_STEPS_BY_DIR: Record<Direction8, readonly CellStep[]> = {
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

// ── 3. battle.webp (2720x1530: 4x2 Polar Volt Cannon combat poses) ─────────────
export const POWERNAMON_BATTLE_RECTS: readonly FrameRect[] = [
  { x: 4, y: 38, w: 674, h: 720 },    // 0: Battle Ready Stance
  { x: 680, y: 38, w: 678, h: 720 },  // 1: Electromagnetic Blitz Lunge
  { x: 1364, y: 38, w: 678, h: 720 }, // 2: Dual-Polarity Coil Charge
  { x: 2050, y: 38, w: 666, h: 720 }, // 3: Polarity Claw Slash
  { x: 8, y: 782, w: 666, h: 738 },   // 4: Magnetic Overdrive Awakening
  { x: 674, y: 782, w: 700, h: 738 }, // 5: Polar Volt Cannon Beam
  { x: 1428, y: 782, w: 544, h: 738 }, // 6: Coil-Gauntlet Guard
  { x: 2032, y: 782, w: 674, h: 738 }, // 7: Sovereign Victory Roar
];
