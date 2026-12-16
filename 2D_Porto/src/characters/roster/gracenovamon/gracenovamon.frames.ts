import type { Direction8, FrameRect } from '../../shared/types';

/**
 * Pure pixel-coordinate tables for all 3 updated GraceNovamon 2720x1530 source sheets:
 *  - `idle.webp`       : 4x2 clockwise 8-direction turnaround
 *  - `walk-cycle.webp` : 4x4 native S / W / N / E 4-step walk cycles
 *  - `battle.webp`     : 4x2 Caloris Tempest & Finger of Dawn combat poses
 *
 * Data only — zero Canvas or engine imports.
 */

// ── 1. idle.webp (2720x1530: 4x2 clockwise turnaround) ───────────────────────
// Row 0 = N (Back), NE (Back-Right), E (Right), SE (Front-Right)
// Row 1 = S (Front), SW (Front-Left), W (Left), NW (Back-Left)
export const GRACENOVAMON_IDLE_RECTS_BY_DIR: Record<Direction8, FrameRect> = {
  S: { x: 4, y: 767, w: 672, h: 763 },
  SW: { x: 754, y: 767, w: 612, h: 763 },
  W: { x: 1520, y: 767, w: 418, h: 763 },
  NW: { x: 2104, y: 767, w: 576, h: 763 },
  N: { x: 4, y: 2, w: 672, h: 764 },
  NE: { x: 726, y: 2, w: 560, h: 764 },
  E: { x: 1444, y: 2, w: 426, h: 764 },
  SE: { x: 2036, y: 2, w: 598, h: 764 },
};

/** South celestial knight helm, golden sun-moon pauldrons & cyan core bust crop centered on x = 340. */
export const GRACENOVAMON_ICON_RECT: FrameRect = {
  x: 150,
  y: 820,
  w: 380,
  h: 380,
};

// ── 2. walk-cycle.webp (2720x1530: 4x4 grid, 680px column centers) ───────────
const WALK_CELLS: readonly (readonly FrameRect[])[] = [
  // Row 0: S (Front)
  [
    { x: 142, y: 2, w: 396, h: 382 },
    { x: 822, y: 2, w: 396, h: 382 },
    { x: 1502, y: 2, w: 396, h: 382 },
    { x: 2182, y: 2, w: 396, h: 382 },
  ],
  // Row 1: W (Left — native left-facing gait, no horizontal flip needed)
  [
    { x: 164, y: 386, w: 344, h: 380 },
    { x: 844, y: 386, w: 344, h: 380 },
    { x: 1524, y: 386, w: 344, h: 380 },
    { x: 2204, y: 386, w: 344, h: 380 },
  ],
  // Row 2: N (Back)
  [
    { x: 140, y: 768, w: 400, h: 381 },
    { x: 820, y: 768, w: 400, h: 381 },
    { x: 1500, y: 768, w: 400, h: 381 },
    { x: 2180, y: 768, w: 400, h: 381 },
  ],
  // Row 3: E (Right — native right-facing gait)
  [
    { x: 174, y: 1150, w: 338, h: 380 },
    { x: 854, y: 1150, w: 338, h: 380 },
    { x: 1534, y: 1150, w: 338, h: 380 },
    { x: 2214, y: 1150, w: 338, h: 380 },
  ],
];

export const walkCell = (row: number, col: number): FrameRect => WALK_CELLS[row][col];

export const GRACENOVAMON_IDLE_STEPS_PER_DIR = 1;
export const GRACENOVAMON_WALK_STEPS_PER_DIR = 4;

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
export const GRACENOVAMON_WALK_STEPS_BY_DIR: Record<Direction8, readonly CellStep[]> = {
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

// ── 3. battle.webp (2720x1530: 4x2 Caloris Tempest & Finger of Dawn poses) ───
export const GRACENOVAMON_BATTLE_RECTS: readonly FrameRect[] = [
  { x: 10, y: 14, w: 628, h: 750 },    // 0: Galactic Battle Ready Stance
  { x: 686, y: 14, w: 676, h: 750 },   // 1: Cosmic Dash Advance
  { x: 1368, y: 14, w: 682, h: 750 },  // 2: Lunar Starlight Orb Charge
  { x: 2050, y: 14, w: 666, h: 750 },  // 3: Crescent Claw Slash
  { x: 0, y: 766, w: 650, h: 764 },    // 4: Caloris Tempest Aurora Awakening
  { x: 660, y: 766, w: 716, h: 764 },  // 5: Finger of Dawn Solar-Lunar Beam
  { x: 1380, y: 766, w: 580, h: 764 }, // 6: Crossed-Gauntlet Starlight Guard
  { x: 2036, y: 766, w: 604, h: 764 }, // 7: Galactic Victory Fist Raise
];
