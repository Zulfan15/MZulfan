import type { Direction8, FrameRect } from '../../shared/types';

/**
 * Pure pixel-coordinate tables for all 3 updated Fivedramon 2720x1530 source sheets:
 *  - `idle.webp`       : 4x2 clockwise 8-direction turnaround
 *  - `walk-cycle.webp` : 4x4 native S / W / N / E 4-step walk cycles
 *  - `battle.webp`     : 4x2 Grand Cross Breaker & elemental breath combat poses
 *
 * Data only — zero Canvas or engine imports.
 */

// ── 1. idle.webp (2720x1530: 4x2 clockwise turnaround) ───────────────────────
// Row 0 = N (Back), NE (Back-Right), E (Right), SE (Front-Right)
// Row 1 = S (Front), SW (Front-Left), W (Left), NW (Back-Left)
export const FIVEDRAMON_IDLE_RECTS_BY_DIR: Record<Direction8, FrameRect> = {
  S: { x: 0, y: 762, w: 682, h: 760 },
  SW: { x: 694, y: 762, w: 664, h: 760 },
  W: { x: 1375, y: 762, w: 668, h: 760 },
  NW: { x: 2056, y: 762, w: 648, h: 760 },
  N: { x: 30, y: 2, w: 620, h: 758 },
  NE: { x: 702, y: 2, w: 658, h: 758 },
  E: { x: 1362, y: 2, w: 676, h: 758 },
  SE: { x: 2044, y: 2, w: 668, h: 758 },
};

/** Crisp South five-headed dragon crest & silver chest plate bust crop centered on x = 340. */
export const FIVEDRAMON_ICON_RECT: FrameRect = {
  x: 60,
  y: 768,
  w: 560,
  h: 460,
};

// ── 2. walk-cycle.webp (2720x1530: 4x4 grid, 680px column centers) ───────────
const WALK_CELLS: readonly (readonly FrameRect[])[] = [
  // Row 0: S (Front)
  [
    { x: 116, y: 6, w: 448, h: 380 },
    { x: 796, y: 6, w: 448, h: 380 },
    { x: 1476, y: 6, w: 448, h: 380 },
    { x: 2156, y: 6, w: 448, h: 380 },
  ],
  // Row 1: W (Left — native left-facing gait, no horizontal flip needed)
  [
    { x: 134, y: 386, w: 444, h: 378 },
    { x: 814, y: 386, w: 444, h: 378 },
    { x: 1494, y: 386, w: 444, h: 378 },
    { x: 2174, y: 386, w: 444, h: 378 },
  ],
  // Row 2: N (Back)
  [
    { x: 150, y: 764, w: 380, h: 386 },
    { x: 830, y: 764, w: 380, h: 386 },
    { x: 1510, y: 764, w: 380, h: 386 },
    { x: 2190, y: 764, w: 380, h: 386 },
  ],
  // Row 3: E (Right — native right-facing gait)
  [
    { x: 114, y: 1152, w: 442, h: 378 },
    { x: 794, y: 1152, w: 442, h: 378 },
    { x: 1474, y: 1152, w: 442, h: 378 },
    { x: 2154, y: 1152, w: 442, h: 378 },
  ],
];

export const walkCell = (row: number, col: number): FrameRect => WALK_CELLS[row][col];

export const FIVEDRAMON_IDLE_STEPS_PER_DIR = 1;
export const FIVEDRAMON_WALK_STEPS_PER_DIR = 4;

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
export const FIVEDRAMON_WALK_STEPS_BY_DIR: Record<Direction8, readonly CellStep[]> = {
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

// ── 3. battle.webp (2720x1530: 4x2 Grand Cross Breaker combat poses) ─────────
export const FIVEDRAMON_BATTLE_RECTS: readonly FrameRect[] = [
  { x: 4, y: 32, w: 668, h: 730 },    // 0: Battle Ready Stance
  { x: 678, y: 32, w: 684, h: 730 },  // 1: Five-Headed Blitz Charge
  { x: 1380, y: 32, w: 642, h: 730 }, // 2: Five-Headed Roar Windup
  { x: 2034, y: 32, w: 682, h: 730 }, // 3: Crimson Claw Ripper Slash
  { x: 2, y: 798, w: 672, h: 724 },   // 4: Five-Element Ring Aura Awakening
  { x: 674, y: 798, w: 700, h: 724 }, // 5: Grand Cross Breaker Prismatic Breath
  { x: 1424, y: 798, w: 568, h: 724 }, // 6: Wing & Crossed-Arm Guard
  { x: 2036, y: 798, w: 672, h: 724 }, // 7: Sovereign Victory Roar
];
