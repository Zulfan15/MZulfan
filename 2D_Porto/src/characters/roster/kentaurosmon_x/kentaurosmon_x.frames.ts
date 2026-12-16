import type { Direction8, FrameRect } from '../../shared/types';

/**
 * Pure pixel-coordinate tables for all 3 updated Kentaurosmon X 2720x1530 source sheets:
 *  - `idle.webp`       : 4x2 clockwise 8-direction turnaround
 *  - `walk-cycle.webp` : 4x4 native S / W / N / E 4-step walk cycles
 *  - `battle.webp`     : 4x2 Bifrost & Odin's Breath combat poses
 *
 * Data only — zero Canvas or engine imports.
 */

// ── 1. idle.webp (2720x1530: 4x2 clockwise turnaround) ───────────────────────
// Row 0 = N (Back), NE (Back-Right), E (Right), SE (Front-Right)
// Row 1 = S (Front), SW (Front-Left), W (Left), NW (Back-Left)
export const KENTAUROSMON_X_IDLE_RECTS_BY_DIR: Record<Direction8, FrameRect> = {
  S: { x: 52, y: 764, w: 634, h: 766 },
  SW: { x: 692, y: 764, w: 634, h: 766 },
  W: { x: 1378, y: 764, w: 664, h: 766 },
  NW: { x: 2042, y: 764, w: 660, h: 766 },
  N: { x: 4, y: 0, w: 624, h: 764 },
  NE: { x: 714, y: 0, w: 628, h: 764 },
  E: { x: 1368, y: 0, w: 672, h: 764 },
  SE: { x: 2058, y: 0, w: 662, h: 764 },
};

/** South horned crimson knight helm, spiked pauldrons & Red Digizoid cuirass bust crop centered on x = 340. */
export const KENTAUROSMON_X_ICON_RECT: FrameRect = {
  x: 155,
  y: 830,
  w: 370,
  h: 370,
};

// ── 2. walk-cycle.webp (2720x1530: 4x4 grid, 680px column centers) ───────────
const WALK_CELLS: readonly (readonly FrameRect[])[] = [
  // Row 0: S (Front)
  [
    { x: 178, y: 0, w: 346, h: 386 },
    { x: 858, y: 0, w: 346, h: 386 },
    { x: 1538, y: 0, w: 346, h: 386 },
    { x: 2218, y: 0, w: 346, h: 386 },
  ],
  // Row 1: W (Left — native left-facing gait, no horizontal flip needed)
  [
    { x: 112, y: 390, w: 472, h: 370 },
    { x: 792, y: 390, w: 472, h: 370 },
    { x: 1472, y: 390, w: 472, h: 370 },
    { x: 2152, y: 390, w: 472, h: 370 },
  ],
  // Row 2: N (Back)
  [
    { x: 148, y: 760, w: 362, h: 385 },
    { x: 828, y: 760, w: 362, h: 385 },
    { x: 1508, y: 760, w: 362, h: 385 },
    { x: 2188, y: 760, w: 362, h: 385 },
  ],
  // Row 3: E (Right — native right-facing gait)
  [
    { x: 98, y: 1145, w: 492, h: 385 },
    { x: 778, y: 1145, w: 492, h: 385 },
    { x: 1458, y: 1145, w: 492, h: 385 },
    { x: 2138, y: 1145, w: 492, h: 385 },
  ],
];

export const walkCell = (row: number, col: number): FrameRect => WALK_CELLS[row][col];

export const KENTAUROSMON_X_IDLE_STEPS_PER_DIR = 1;
export const KENTAUROSMON_X_WALK_STEPS_PER_DIR = 4;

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
export const KENTAUROSMON_X_WALK_STEPS_BY_DIR: Record<Direction8, readonly CellStep[]> = {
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

// ── 3. battle.webp (2720x1530: 4x2 Bifrost & Odin's Breath combat poses) ─────
export const KENTAUROSMON_X_BATTLE_RECTS: readonly FrameRect[] = [
  { x: 10, y: 6, w: 672, h: 760 },     // 0: Radiant Bow Ready Stance
  { x: 682, y: 6, w: 682, h: 760 },    // 1: Six-Legged Cavalry Gallop Charge
  { x: 1364, y: 6, w: 666, h: 760 },   // 2: Holy Star-Bow Full Draw
  { x: 2030, y: 6, w: 684, h: 760 },   // 3: Starlight Bow-Edge Crescent Slash
  { x: 4, y: 766, w: 670, h: 764 },    // 4: Bifrost Starlight Aurora Charge
  { x: 674, y: 766, w: 690, h: 764 },  // 5: Bifrost & Odin's Breath Beam Shot
  { x: 1364, y: 766, w: 676, h: 764 }, // 6: Red Digizoid Star-Bow Aegis Guard
  { x: 2050, y: 766, w: 668, h: 764 }, // 7: Royal Knight Arrow-Salute Victory
];
