import type { Direction8, FrameRect } from '../../shared/types';

/**
 * Pure pixel-coordinate tables for all 3 updated Bryweludramon 2720x1530 source sheets:
 *  - `idle.webp`       : 4x2 clockwise 8-direction turnaround
 *  - `walk-cycle.webp` : 4x4 native S / W / N / E 4-step walk cycles
 *  - `battle.webp`     : 4x2 Red Flare & Blast Shield combat poses (pose 0 flipped right in loader)
 *
 * Data only — zero Canvas or engine imports.
 */

// ── 1. idle.webp (2720x1530: 4x2 clockwise turnaround) ───────────────────────
// Row 0 = N (Back), NE (Back-Right), E (Right), SE (Front-Right)
// Row 1 = S (Front), SW (Front-Left), W (Left), NW (Back-Left)
export const BRYWELUDRAMON_IDLE_RECTS_BY_DIR: Record<Direction8, FrameRect> = {
  S: { x: 0, y: 800, w: 684, h: 724 },
  SW: { x: 732, y: 800, w: 622, h: 724 },
  W: { x: 1354, y: 800, w: 698, h: 724 },
  NW: { x: 2084, y: 800, w: 636, h: 724 },
  N: { x: 0, y: 40, w: 676, h: 730 },
  NE: { x: 676, y: 40, w: 636, h: 730 },
  E: { x: 1348, y: 40, w: 692, h: 730 },
  SE: { x: 2040, y: 40, w: 620, h: 730 },
};

/** South horned dragon head, blazing chest crest & floating emerald/sapphire shield gems bust crop centered on x = 340. */
export const BRYWELUDRAMON_ICON_RECT: FrameRect = {
  x: 150,
  y: 925,
  w: 380,
  h: 380,
};

// ── 2. walk-cycle.webp (2720x1530: 4x4 grid, 680px column centers) ───────────
const WALK_CELLS: readonly (readonly FrameRect[])[] = [
  // Row 0: S (Front)
  [
    { x: 118, y: 0, w: 446, h: 381 },
    { x: 798, y: 0, w: 446, h: 381 },
    { x: 1477, y: 0, w: 446, h: 381 },
    { x: 2156, y: 0, w: 446, h: 381 },
  ],
  // Row 1: W (Left — native left-facing gait, no horizontal flip needed)
  [
    { x: 68, y: 381, w: 556, h: 386 },
    { x: 748, y: 381, w: 556, h: 386 },
    { x: 1428, y: 381, w: 556, h: 386 },
    { x: 2109, y: 381, w: 556, h: 386 },
  ],
  // Row 2: N (Back)
  [
    { x: 95, y: 767, w: 490, h: 378 },
    { x: 775, y: 767, w: 490, h: 378 },
    { x: 1455, y: 767, w: 490, h: 378 },
    { x: 2134, y: 767, w: 490, h: 378 },
  ],
  // Row 3: E (Right — native right-facing gait)
  [
    { x: 50, y: 1145, w: 556, h: 385 },
    { x: 731, y: 1145, w: 556, h: 385 },
    { x: 1411, y: 1145, w: 556, h: 385 },
    { x: 2092, y: 1145, w: 556, h: 385 },
  ],
];

export const walkCell = (row: number, col: number): FrameRect => WALK_CELLS[row][col];

export const BRYWELUDRAMON_IDLE_STEPS_PER_DIR = 1;
export const BRYWELUDRAMON_WALK_STEPS_PER_DIR = 4;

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
export const BRYWELUDRAMON_WALK_STEPS_BY_DIR: Record<Direction8, readonly CellStep[]> = {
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

// ── 3. battle.webp (2720x1530: 4x2 Red Flare & Blast Shield combat poses) ────
export const BRYWELUDRAMON_BATTLE_RECTS: readonly FrameRect[] = [
  { x: 30, y: 64, w: 652, h: 704 },    // 0: Battle Ready Stance (flipped right in loader)
  { x: 682, y: 64, w: 676, h: 704 },   // 1: Fortress Dash Charge
  { x: 1362, y: 64, w: 654, h: 704 },  // 2: Solar Spark Charge Windup
  { x: 2028, y: 64, w: 684, h: 704 },  // 3: Blazing Crimson Claw Slash
  { x: 10, y: 816, w: 646, h: 700 },   // 4: Red Flare & Blue Solar Inferno Aura
  { x: 674, y: 816, w: 700, h: 700 },  // 5: Red Flare Solar Fire Breath Blast
  { x: 1376, y: 816, w: 604, h: 700 }, // 6: Twin Blast Shield Fortress Guard
  { x: 2042, y: 816, w: 628, h: 700 }, // 7: Scarlet Sovereign Victory Roar
];
