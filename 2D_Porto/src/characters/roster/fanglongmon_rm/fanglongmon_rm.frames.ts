import type { Direction8, FrameRect } from '../../shared/types';

/**
 * Pure pixel-coordinate tables for all 3 updated Fanglongmon RM 2720x1530 source sheets:
 *  - `idle.webp`       : 4x2 clockwise 8-direction turnaround
 *  - `walk-cycle.webp` : 4x4 native S / W / N / E 4-step walk cycles
 *  - `battle.webp`     : 4x2 Taiji Ruin & Blue Soul Orbs combat poses
 *
 * Data only — zero Canvas or engine imports.
 */

// ── 1. idle.webp (2720x1530: 4x2 clockwise turnaround) ───────────────────────
// Row 0 = N (Back), NE (Back-Right), E (Right), SE (Front-Right)
// Row 1 = S (Front), SW (Front-Left), W (Left), NW (Back-Left)
export const FANGLONGMON_RM_IDLE_RECTS_BY_DIR: Record<Direction8, FrameRect> = {
  S: { x: 10, y: 770, w: 660, h: 744 },
  SW: { x: 724, y: 770, w: 626, h: 744 },
  W: { x: 1376, y: 770, w: 666, h: 744 },
  NW: { x: 2056, y: 770, w: 652, h: 744 },
  N: { x: 20, y: 14, w: 638, h: 744 },
  NE: { x: 682, y: 14, w: 656, h: 744 },
  E: { x: 1352, y: 14, w: 676, h: 744 },
  SE: { x: 2064, y: 14, w: 612, h: 744 },
};

/** South antlered abyssal dragon head, hovering azure spirit flames & magenta chest core bust crop centered on x = 340. */
export const FANGLONGMON_RM_ICON_RECT: FrameRect = {
  x: 150,
  y: 800,
  w: 380,
  h: 380,
};

// ── 2. walk-cycle.webp (2720x1530: 4x4 grid, 680px column centers) ───────────
const WALK_CELLS: readonly (readonly FrameRect[])[] = [
  // Row 0: S (Front)
  [
    { x: 136, y: 2, w: 408, h: 390 },
    { x: 816, y: 2, w: 408, h: 390 },
    { x: 1496, y: 2, w: 408, h: 390 },
    { x: 2176, y: 2, w: 408, h: 390 },
  ],
  // Row 1: W (Left — native left-facing gait, no horizontal flip needed)
  [
    { x: 86, y: 392, w: 540, h: 374 },
    { x: 766, y: 392, w: 540, h: 374 },
    { x: 1446, y: 392, w: 540, h: 374 },
    { x: 2126, y: 392, w: 540, h: 374 },
  ],
  // Row 2: N (Back)
  [
    { x: 141, y: 766, w: 398, h: 386 },
    { x: 821, y: 766, w: 398, h: 386 },
    { x: 1501, y: 766, w: 398, h: 386 },
    { x: 2181, y: 766, w: 398, h: 386 },
  ],
  // Row 3: E (Right — native right-facing gait)
  [
    { x: 58, y: 1152, w: 540, h: 378 },
    { x: 738, y: 1152, w: 540, h: 378 },
    { x: 1418, y: 1152, w: 540, h: 378 },
    { x: 2098, y: 1152, w: 540, h: 378 },
  ],
];

export const walkCell = (row: number, col: number): FrameRect => WALK_CELLS[row][col];

export const FANGLONGMON_RM_IDLE_STEPS_PER_DIR = 1;
export const FANGLONGMON_RM_WALK_STEPS_PER_DIR = 4;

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
export const FANGLONGMON_RM_WALK_STEPS_BY_DIR: Record<Direction8, readonly CellStep[]> = {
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

// ── 3. battle.webp (2720x1530: 4x2 Taiji Ruin & Blue Soul Orbs combat poses) ─
export const FANGLONGMON_RM_BATTLE_RECTS: readonly FrameRect[] = [
  { x: 14, y: 20, w: 632, h: 736 },    // 0: Abyssal Wyrm Ready Stance
  { x: 672, y: 20, w: 692, h: 736 },   // 1: Ruin Pounce Charge
  { x: 1366, y: 20, w: 672, h: 736 },  // 2: Reared Abyssal Claw Lightning Charge
  { x: 2040, y: 20, w: 680, h: 736 },  // 3: Crimson-Azure Ruin Claw Slash
  { x: 0, y: 758, w: 670, h: 762 },    // 4: Taiji Ruin Azure-Violet Aura Awakening
  { x: 676, y: 758, w: 698, h: 762 },  // 5: Taiji Ruin Abyssal Breath Beam
  { x: 1374, y: 758, w: 656, h: 762 }, // 6: Wing-Fortress Crouched Guard
  { x: 2064, y: 758, w: 616, h: 762 }, // 7: Sovereign Skyward Victory Roar
];
