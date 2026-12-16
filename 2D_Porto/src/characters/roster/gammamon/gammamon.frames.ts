import type { Direction8, FrameRect } from '../../shared/types';

/**
 * Pure pixel-coordinate tables for all 3 updated Gammamon 2720x1530 source sheets:
 *  - `idle.webp`       : 4x2 clockwise 8-direction turnaround
 *  - `walk-cycle.webp` : 4x4 native S / W / N / E 4-step walk cycles
 *  - `battle.webp`     : 4x2 Steam-Stack Cannon & Axe-Tail combat poses
 *
 * Data only — zero Canvas or engine imports.
 */

// ── 1. idle.webp (2720x1530: 4x2 clockwise turnaround) ───────────────────────
// Row 0 = N (Back), NE (Back-Right), E (Right), SE (Front-Right)
// Row 1 = S (Front), SW (Front-Left), W (Left), NW (Back-Left)
export const GAMMAMON_IDLE_RECTS_BY_DIR: Record<Direction8, FrameRect> = {
  S: { x: 0, y: 774, w: 710, h: 750 },
  SW: { x: 710, y: 774, w: 636, h: 750 },
  W: { x: 1346, y: 774, w: 702, h: 750 },
  NW: { x: 2048, y: 774, w: 672, h: 750 },
  N: { x: 0, y: 16, w: 710, h: 750 },
  NE: { x: 710, y: 16, w: 636, h: 750 },
  E: { x: 1346, y: 16, w: 702, h: 750 },
  SE: { x: 2048, y: 16, w: 672, h: 750 },
};

/** South horned dragon head & upper spiked neck bust centered on x = 340. */
export const GAMMAMON_ICON_RECT: FrameRect = {
  x: 205,
  y: 788,
  w: 270,
  h: 270,
};

// ── 2. walk-cycle.webp (2720x1530: 4x4 grid, 680px column pitch) ─────────────
const WALK_CELLS: readonly (readonly FrameRect[])[] = [
  // Row 0: S (Front)
  [
    { x: 120, y: 0, w: 440, h: 388 },
    { x: 800, y: 0, w: 440, h: 388 },
    { x: 1480, y: 0, w: 440, h: 388 },
    { x: 2160, y: 0, w: 440, h: 388 },
  ],
  // Row 1: W (Left — native left-facing gait, no horizontal flip needed)
  [
    { x: 40, y: 389, w: 636, h: 376 },
    { x: 720, y: 389, w: 636, h: 376 },
    { x: 1400, y: 389, w: 636, h: 376 },
    { x: 2080, y: 389, w: 636, h: 376 },
  ],
  // Row 2: N (Back)
  [
    { x: 120, y: 765, w: 440, h: 384 },
    { x: 800, y: 765, w: 440, h: 384 },
    { x: 1480, y: 765, w: 440, h: 384 },
    { x: 2160, y: 765, w: 440, h: 384 },
  ],
  // Row 3: E (Right — native right-facing gait)
  [
    { x: 10, y: 1150, w: 636, h: 380 },
    { x: 690, y: 1150, w: 636, h: 380 },
    { x: 1370, y: 1150, w: 636, h: 380 },
    { x: 2050, y: 1150, w: 636, h: 380 },
  ],
];

export const walkCell = (row: number, col: number): FrameRect => WALK_CELLS[row][col];

export const GAMMAMON_IDLE_STEPS_PER_DIR = 1;
export const GAMMAMON_WALK_STEPS_PER_DIR = 4;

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
export const GAMMAMON_WALK_STEPS_BY_DIR: Record<Direction8, readonly CellStep[]> = {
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

// ── 3. battle.webp (2720x1530: 4x2 Steam-Stack Cannon & Axe-Tail poses) ───────
export const GAMMAMON_BATTLE_RECTS: readonly FrameRect[] = [
  { x: 0, y: 18, w: 672, h: 750 },     // 0: Ready Stance
  { x: 672, y: 18, w: 702, h: 750 },   // 1: Thruster Charge
  { x: 1374, y: 18, w: 670, h: 750 },  // 2: Thunder Axe-Tail Windup
  { x: 2044, y: 18, w: 676, h: 750 },  // 3: Axe-Tail Crescent Cleave
  { x: 0, y: 774, w: 672, h: 750 },    // 4: Overdrive Aura Roar
  { x: 672, y: 774, w: 702, h: 750 },  // 5: Cryo-Plasma Breath Blast
  { x: 1374, y: 774, w: 670, h: 750 }, // 6: Brace / Hurt Recoil
  { x: 2044, y: 774, w: 676, h: 750 }, // 7: Victory Triumph Roar
];
