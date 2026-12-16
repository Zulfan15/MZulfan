import type { Direction8, FrameRect } from '../../shared/types';

/**
 * Pure pixel-coordinate tables for all 3 updated Jupitermon (Wrath Mode) 2720x1530 source sheets:
 *  - `idle.webp`       : 4x2 clockwise 8-direction turnaround
 *  - `walk-cycle.webp` : 4x4 native S / W / N / E 4-step walk cycles
 *  - `battle.webp`     : 4x2 Wide Plasment & Thunder Sword combat poses
 *
 * Data only — zero Canvas or engine imports.
 */

// ── 1. idle.webp (2720x1530: 4x2 clockwise turnaround) ───────────────────────
// Row 0 = N (Back), NE (Back-Right), E (Right), SE (Front-Right)
// Row 1 = S (Front), SW (Front-Left), W (Left), NW (Back-Left)
export const JUPITERMON_WM_IDLE_RECTS_BY_DIR: Record<Direction8, FrameRect> = {
  S: { x: 0, y: 764, w: 696, h: 764 },
  SW: { x: 696, y: 764, w: 684, h: 764 },
  W: { x: 1380, y: 764, w: 632, h: 764 },
  NW: { x: 2012, y: 764, w: 708, h: 764 },
  N: { x: 0, y: 0, w: 696, h: 762 },
  NE: { x: 696, y: 0, w: 684, h: 762 },
  E: { x: 1380, y: 0, w: 632, h: 762 },
  SE: { x: 2012, y: 0, w: 708, h: 762 },
};

/** South orbital halo, horned helm & molten golden chestplate centered on x = 340. */
export const JUPITERMON_WM_ICON_RECT: FrameRect = {
  x: 150,
  y: 774,
  w: 380,
  h: 380,
};

// ── 2. walk-cycle.webp (2720x1530: 4x4 grid, 680px column pitch) ─────────────
const WALK_CELLS: readonly (readonly FrameRect[])[] = [
  // Row 0: S (Front)
  [
    { x: 140, y: 0, w: 420, h: 385 },
    { x: 820, y: 0, w: 420, h: 385 },
    { x: 1500, y: 0, w: 420, h: 385 },
    { x: 2180, y: 0, w: 420, h: 385 },
  ],
  // Row 1: W (Left — native left-facing march, no horizontal flip needed)
  [
    { x: 140, y: 386, w: 440, h: 382 },
    { x: 820, y: 386, w: 440, h: 382 },
    { x: 1500, y: 386, w: 440, h: 382 },
    { x: 2180, y: 386, w: 440, h: 382 },
  ],
  // Row 2: N (Back)
  [
    { x: 110, y: 768, w: 400, h: 381 },
    { x: 790, y: 768, w: 400, h: 381 },
    { x: 1470, y: 768, w: 400, h: 381 },
    { x: 2150, y: 768, w: 400, h: 381 },
  ],
  // Row 3: E (Right — native right-facing march)
  [
    { x: 100, y: 1150, w: 440, h: 380 },
    { x: 780, y: 1150, w: 440, h: 380 },
    { x: 1460, y: 1150, w: 440, h: 380 },
    { x: 2140, y: 1150, w: 440, h: 380 },
  ],
];

export const walkCell = (row: number, col: number): FrameRect => WALK_CELLS[row][col];

export const JUPITERMON_WM_IDLE_STEPS_PER_DIR = 1;
export const JUPITERMON_WM_WALK_STEPS_PER_DIR = 4;

export interface CellStep {
  row: number;
  col: number;
  flipX?: boolean;
}

/**
 * 4-step thunder-king stride sequences from `walk-cycle.webp` (4x4):
 * - `S`: Row 0
 * - `SW`/`W`/`NW`: Row 1 (native left-facing)
 * - `N`: Row 2
 * - `NE`/`E`/`SE`: Row 3 (native right-facing)
 */
export const JUPITERMON_WM_WALK_STEPS_BY_DIR: Record<Direction8, readonly CellStep[]> = {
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

// ── 3. battle.webp (2720x1530: 4x2 Wide Plasment & Thunder Sword poses) ──────
export const JUPITERMON_WM_BATTLE_RECTS: readonly FrameRect[] = [
  { x: 0, y: 6, w: 676, h: 756 },     // 0: Wrath Ready Stance
  { x: 676, y: 6, w: 694, h: 756 },   // 1: Lightning Blitz Charge
  { x: 1370, y: 6, w: 648, h: 756 },  // 2: Thunder Sword Overhead Windup
  { x: 2018, y: 6, w: 702, h: 756 },  // 3: Wide Plasment Crescent Cleave
  { x: 0, y: 764, w: 676, h: 760 },   // 4: Olympos Overdrive Aura
  { x: 676, y: 764, w: 694, h: 760 }, // 5: Wide Plasment Beam Blast
  { x: 1370, y: 764, w: 648, h: 760 },// 6: Thunder Sword Guard / Parry
  { x: 2018, y: 764, w: 702, h: 760 },// 7: Thunder King Victory Salute
];
