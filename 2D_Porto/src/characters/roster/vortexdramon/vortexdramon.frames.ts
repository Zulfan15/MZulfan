import type { Direction8, FrameRect } from '../../shared/types';

/**
 * Pure pixel-coordinate tables for all 3 updated Vortexdramon 2720x1530 source sheets:
 *  - `idle.webp`       : 4x2 clockwise 8-direction turnaround
 *  - `walk-cycle.webp` : 4x4 native S / W / N / E 4-step walk cycles
 *  - `battle.webp`     : 4x2 Cyclone Lance & Prism Gales combat poses
 *
 * Data only — zero Canvas or engine imports.
 */

// ── 1. idle.webp (2720x1530: 4x2 clockwise turnaround) ───────────────────────
// Row 0 = N (Back), NE (Back-Right), E (Right), SE (Front-Right)
// Row 1 = S (Front), SW (Front-Left), W (Left), NW (Back-Left)
export const VORTEXDRAMON_IDLE_RECTS_BY_DIR: Record<Direction8, FrameRect> = {
  S: { x: 0, y: 772, w: 678, h: 752 },
  SW: { x: 678, y: 772, w: 676, h: 752 },
  W: { x: 1354, y: 772, w: 684, h: 752 },
  NW: { x: 2038, y: 772, w: 666, h: 752 },
  N: { x: 0, y: 16, w: 686, h: 746 },
  NE: { x: 696, y: 16, w: 666, h: 746 },
  E: { x: 1368, y: 16, w: 676, h: 746 },
  SE: { x: 2044, y: 16, w: 672, h: 746 },
};

/** South emerald-studded black crest feathers, white dragon head, silver gorget & prism wing shoulders bust crop centered on x = 340. */
export const VORTEXDRAMON_ICON_RECT: FrameRect = {
  x: 150,
  y: 820,
  w: 380,
  h: 380,
};

// ── 2. walk-cycle.webp (2720x1530: 4x4 grid, 680px column centers) ───────────
const WALK_CELLS: readonly (readonly FrameRect[])[] = [
  // Row 0: S (Front)
  [
    { x: 119, y: 2, w: 442, h: 383 },
    { x: 799, y: 2, w: 442, h: 383 },
    { x: 1479, y: 2, w: 442, h: 383 },
    { x: 2159, y: 2, w: 442, h: 383 },
  ],
  // Row 1: W (Left — native left-facing gait, no horizontal flip needed)
  [
    { x: 104, y: 386, w: 480, h: 382 },
    { x: 784, y: 386, w: 480, h: 382 },
    { x: 1464, y: 386, w: 480, h: 382 },
    { x: 2144, y: 386, w: 480, h: 382 },
  ],
  // Row 2: N (Back)
  [
    { x: 114, y: 768, w: 452, h: 382 },
    { x: 794, y: 768, w: 452, h: 382 },
    { x: 1474, y: 768, w: 452, h: 382 },
    { x: 2154, y: 768, w: 452, h: 382 },
  ],
  // Row 3: E (Right — native right-facing gait)
  [
    { x: 92, y: 1150, w: 508, h: 380 },
    { x: 772, y: 1150, w: 508, h: 380 },
    { x: 1452, y: 1150, w: 508, h: 380 },
    { x: 2132, y: 1150, w: 508, h: 380 },
  ],
];

export const walkCell = (row: number, col: number): FrameRect => WALK_CELLS[row][col];

export const VORTEXDRAMON_IDLE_STEPS_PER_DIR = 1;
export const VORTEXDRAMON_WALK_STEPS_PER_DIR = 4;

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
export const VORTEXDRAMON_WALK_STEPS_BY_DIR: Record<Direction8, readonly CellStep[]> = {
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

// ── 3. battle.webp (2720x1530: 4x2 Cyclone Lance & Prism Gales poses) ─────────
export const VORTEXDRAMON_BATTLE_RECTS: readonly FrameRect[] = [
  { x: 0, y: 24, w: 648, h: 740 },     // 0: Tempest Wyrm Ready Stance
  { x: 676, y: 24, w: 698, h: 740 },   // 1: Jetstream Swoop Charge (isolateMainBody trims 7px [0,2] tail sliver)
  { x: 1366, y: 24, w: 662, h: 740 },  // 2: Cyclone Lance Beak Spark Charge (isolateMainBody trims 7px [0,1] beak tip)
  { x: 2028, y: 24, w: 692, h: 740 },  // 3: Prism Gale Crescent Wing Slash
  { x: 6, y: 780, w: 648, h: 748 },    // 4: Tempest Storm Lightning Aura
  { x: 672, y: 780, w: 704, h: 748 },  // 5: Prism Gales Breath Blast
  { x: 1378, y: 780, w: 626, h: 748 }, // 6: Bladed Pinion Cross-Wing Guard
  { x: 2034, y: 780, w: 682, h: 748 }, // 7: Azure Wyrm Victory Stance
];
