import type { Direction8, FrameRect } from '../../shared/types';

/**
 * Pure pixel-coordinate tables for all 3 updated Gaspiritamon 2720x1530 source sheets:
 *  - `idle.webp`       : 4x2 clockwise 8-direction idle turnaround
 *  - `walk-cycle.webp` : 4x4 native S / W / N / E 4-step walk cycles
 *  - `battle.webp`     : 4x2 combat & Fenrir Maelstrom signature frames
 *
 * Data only — zero Canvas or engine imports.
 */

// ── 1. idle.webp (2720x1530: 4x2 clockwise turnaround) ───────────────────────
// Row 0 = N (Back), NE (Back-Right), E (Right), SE (Front-Right)
// Row 1 = S (Front), SW (Front-Left), W (Left), NW (Back-Left)
export const GASPIRITAMON_IDLE_RECTS_BY_DIR: Record<Direction8, FrameRect> = {
  S: { x: 38, y: 784, w: 568, h: 740 },
  SW: { x: 692, y: 784, w: 616, h: 740 },
  W: { x: 1472, y: 784, w: 462, h: 740 },
  NW: { x: 2194, y: 784, w: 430, h: 740 },
  N: { x: 96, y: 24, w: 542, h: 736 },
  NE: { x: 728, y: 24, w: 616, h: 736 },
  E: { x: 1466, y: 24, w: 478, h: 736 },
  SE: { x: 2104, y: 24, w: 468, h: 736 },
};

/** Crisp South helmet & chest icon crop from `idle.webp` Row 1 Col 0. */
export const GASPIRITAMON_ICON_RECT: FrameRect = {
  x: 120,
  y: 784,
  w: 420,
  h: 370,
};

// ── 2. walk-cycle.webp (2720x1530: 4x4 grid, torso-center aligned) ───────────
const WALK_CELLS: readonly (readonly FrameRect[])[] = [
  // Row 0: S (Front)
  [
    { x: 141, y: 10, w: 360, h: 378 },
    { x: 814, y: 10, w: 360, h: 378 },
    { x: 1493, y: 10, w: 360, h: 378 },
    { x: 2179, y: 10, w: 360, h: 378 },
  ],
  // Row 1: W (Left — native left-facing walk, no horizontal flip needed)
  [
    { x: 155, y: 394, w: 360, h: 370 },
    { x: 825, y: 394, w: 360, h: 370 },
    { x: 1512, y: 394, w: 360, h: 370 },
    { x: 2187, y: 394, w: 360, h: 370 },
  ],
  // Row 2: N (Back)
  [
    { x: 177, y: 776, w: 360, h: 370 },
    { x: 859, y: 776, w: 360, h: 370 },
    { x: 1538, y: 776, w: 360, h: 370 },
    { x: 2220, y: 776, w: 360, h: 370 },
  ],
  // Row 3: E (Right — native right-facing walk)
  [
    { x: 159, y: 1156, w: 360, h: 372 },
    { x: 844, y: 1156, w: 360, h: 372 },
    { x: 1519, y: 1156, w: 360, h: 372 },
    { x: 2205, y: 1156, w: 360, h: 372 },
  ],
];

export const walkCell = (row: number, col: number): FrameRect => WALK_CELLS[row][col];

export const GASPIRITAMON_WALK_STEPS_PER_DIR = 4;

export interface CellStep {
  row: number;
  col: number;
  flipX?: boolean;
}

/**
 * 4-step bipedal walk sequences from `walk-cycle.webp` (4x4):
 * - `S`: Row 0
 * - `SW`/`W`/`NW`: Row 1 (native left-facing)
 * - `N`: Row 2
 * - `NE`/`E`/`SE`: Row 3 (native right-facing)
 */
export const GASPIRITAMON_WALK_STEPS_BY_DIR: Record<Direction8, readonly CellStep[]> = {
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

// ── 3. battle.webp (2720x1530: 4x2 Fenrir Maelstrom combat poses) ───────────
export const GASPIRITAMON_BATTLE_RECTS: readonly FrameRect[] = [
  { x: 46, y: 54, w: 610, h: 688 },   // 0: Ready Stance
  { x: 686, y: 54, w: 674, h: 688 },  // 1: Forward Lunge
  { x: 1392, y: 54, w: 574, h: 688 }, // 2: Overhead Raise
  { x: 2044, y: 54, w: 654, h: 688 }, // 3: Crescent Slam
  { x: 34, y: 774, w: 630, h: 748 },  // 4: Glacial Aura Charge
  { x: 676, y: 774, w: 860, h: 748 }, // 5: Fenrir Maelstrom Wolf Roar
  { x: 1434, y: 774, w: 548, h: 748 }, // 6: Rune Shield Guard
  { x: 2074, y: 774, w: 526, h: 748 }, // 7: Triumph Warcry
];
