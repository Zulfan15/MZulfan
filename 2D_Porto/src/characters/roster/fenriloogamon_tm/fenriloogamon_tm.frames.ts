import type { Direction8, FrameRect } from '../../shared/types';

/**
 * Pure pixel-coordinate tables for all 3 updated Fenriloogamon: Takemikazuchi 2720x1530 source sheets:
 *  - `idle.webp`       : 4x2 clockwise 8-direction turnaround
 *  - `walk-cycle.webp` : 4x4 native S / W / N / E 4-step stride cycles
 *  - `battle.webp`     : 4x2 Ragnarok & Lightning Blade Takemikazuchi combat poses
 *
 * Data only — zero Canvas or engine imports.
 */

// ── 1. idle.webp (2720x1530: 4x2 clockwise turnaround) ───────────────────────
// Row 0 = N (Back), NE (Back-Right), E (Right), SE (Front-Right)
// Row 1 = S (Front), SW (Front-Left), W (Left), NW (Back-Left)
export const FENRILOOGAMON_TM_IDLE_RECTS_BY_DIR: Record<Direction8, FrameRect> = {
  S: { x: 0, y: 790, w: 640, h: 740 },
  SW: { x: 640, y: 790, w: 706, h: 740 },
  W: { x: 1346, y: 790, w: 700, h: 740 },
  NW: { x: 2046, y: 790, w: 674, h: 740 },
  N: { x: 40, y: 40, w: 650, h: 720 },
  NE: { x: 690, y: 40, w: 682, h: 720 },
  E: { x: 1372, y: 40, w: 678, h: 720 },
  SE: { x: 2050, y: 40, w: 670, h: 720 },
};

/** South lupine head, red forehead gem & jaw-gripped Takemikazuchi guard centered on x = 338. */
export const FENRILOOGAMON_TM_ICON_RECT: FrameRect = {
  x: 158,
  y: 940,
  w: 360,
  h: 360,
};

// ── 2. walk-cycle.webp (2720x1530: 4x4 grid, 680px column pitch) ─────────────
const WALK_CELLS: readonly (readonly FrameRect[])[] = [
  // Row 0: S (Front)
  [
    { x: 72, y: 0, w: 440, h: 390 },
    { x: 752, y: 0, w: 440, h: 390 },
    { x: 1432, y: 0, w: 440, h: 390 },
    { x: 2112, y: 0, w: 440, h: 390 },
  ],
  // Row 1: W (Left — native left-facing march, no horizontal flip needed)
  [
    { x: 60, y: 390, w: 600, h: 380 },
    { x: 740, y: 390, w: 600, h: 380 },
    { x: 1420, y: 390, w: 600, h: 380 },
    { x: 2100, y: 390, w: 600, h: 380 },
  ],
  // Row 2: N (Back)
  [
    { x: 166, y: 770, w: 440, h: 384 },
    { x: 846, y: 770, w: 440, h: 384 },
    { x: 1526, y: 770, w: 440, h: 384 },
    { x: 2206, y: 770, w: 440, h: 384 },
  ],
  // Row 3: E (Right — native right-facing march)
  [
    { x: 20, y: 1154, w: 600, h: 376 },
    { x: 700, y: 1154, w: 600, h: 376 },
    { x: 1380, y: 1154, w: 600, h: 376 },
    { x: 2060, y: 1154, w: 600, h: 376 },
  ],
];

export const walkCell = (row: number, col: number): FrameRect => WALK_CELLS[row][col];

export const FENRILOOGAMON_TM_IDLE_STEPS_PER_DIR = 1;
export const FENRILOOGAMON_TM_WALK_STEPS_PER_DIR = 4;

export interface CellStep {
  row: number;
  col: number;
  flipX?: boolean;
}

/**
 * 4-step azure wolf-knight stride sequences from `walk-cycle.webp` (4x4):
 * - `S`: Row 0
 * - `SW`/`W`/`NW`: Row 1 (native left-facing)
 * - `N`: Row 2
 * - `NE`/`E`/`SE`: Row 3 (native right-facing)
 */
export const FENRILOOGAMON_TM_WALK_STEPS_BY_DIR: Record<Direction8, readonly CellStep[]> = {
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

// ── 3. battle.webp (2720x1530: 4x2 Takemikazuchi combat poses) ────────────────
export const FENRILOOGAMON_TM_BATTLE_RECTS: readonly FrameRect[] = [
  { x: 0, y: 50, w: 670, h: 720 },    // 0: Ready Stance
  { x: 670, y: 50, w: 708, h: 720 },  // 1: Thunder Dash Lunge
  { x: 1378, y: 50, w: 662, h: 720 }, // 2: Lightning Charge Windup
  { x: 2040, y: 50, w: 680, h: 720 }, // 3: Takemikazuchi Crescent Slash
  { x: 0, y: 780, w: 665, h: 750 },   // 4: Ragnarok Overdrive Aura
  { x: 665, y: 780, w: 714, h: 750 }, // 5: Lightning Blade Beam Blast
  { x: 1379, y: 780, w: 670, h: 750 }, // 6: Low Guard / Strike Stance
  { x: 2049, y: 780, w: 671, h: 750 }, // 7: Elevated Victory Stance
];
