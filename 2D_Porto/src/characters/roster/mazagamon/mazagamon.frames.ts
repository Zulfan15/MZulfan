import type { Direction8, FrameRect } from '../../shared/types';

/**
 * Pure pixel-coordinate tables for all 3 updated Mazagamon 2720x1530 source sheets:
 *  - `idle.webp`       : 4x2 clockwise 8-direction turnaround
 *  - `walk-cycle.webp` : 4x4 native S / W / N / E 4-step walk cycles
 *  - `battle.webp`     : 4x2 Abyssal Volt Overload & scimitar/spear combat poses
 *
 * Data only — zero Canvas or engine imports.
 */

// ── 1. idle.webp (2720x1530: 4x2 clockwise turnaround) ───────────────────────
// Row 0 = N (Back), NE (Back-Right), E (Right), SE (Front-Right)
// Row 1 = S (Front), SW (Front-Left), W (Left), NW (Back-Left)
export const MAZAGAMON_IDLE_RECTS_BY_DIR: Record<Direction8, FrameRect> = {
  S: { x: 0, y: 784, w: 690, h: 720 },
  SW: { x: 708, y: 784, w: 662, h: 720 },
  W: { x: 1390, y: 784, w: 632, h: 720 },
  NW: { x: 2046, y: 784, w: 646, h: 720 },
  N: { x: 0, y: 32, w: 690, h: 710 },
  NE: { x: 712, y: 32, w: 644, h: 710 },
  E: { x: 1370, y: 32, w: 640, h: 710 },
  SE: { x: 2028, y: 32, w: 690, h: 710 },
};

/** Crisp South horned dragon head, glowing cyan fur collar & shoulder thrusters bust crop centered on x = 340. */
export const MAZAGAMON_ICON_RECT: FrameRect = {
  x: 160,
  y: 880,
  w: 360,
  h: 360,
};

// ── 2. walk-cycle.webp (2720x1530: 4x4 grid, head/spine-aligned) ─────────────
const WALK_CELLS: readonly (readonly FrameRect[])[] = [
  // Row 0: S (Front)
  [
    { x: 112, y: 8, w: 456, h: 400 },
    { x: 792, y: 8, w: 456, h: 400 },
    { x: 1472, y: 8, w: 456, h: 400 },
    { x: 2152, y: 8, w: 456, h: 400 },
  ],
  // Row 1: W (Left — native left-facing gait, no horizontal flip needed)
  [
    { x: 156, y: 412, w: 380, h: 362 },
    { x: 836, y: 412, w: 380, h: 362 },
    { x: 1515, y: 412, w: 380, h: 362 },
    { x: 2192, y: 412, w: 380, h: 362 },
  ],
  // Row 2: N (Back)
  [
    { x: 114, y: 776, w: 452, h: 400 },
    { x: 794, y: 776, w: 452, h: 400 },
    { x: 1474, y: 776, w: 452, h: 400 },
    { x: 2154, y: 776, w: 452, h: 400 },
  ],
  // Row 3: E (Right — native right-facing gait)
  [
    { x: 147, y: 1180, w: 388, h: 350 },
    { x: 825, y: 1180, w: 388, h: 350 },
    { x: 1504, y: 1180, w: 388, h: 350 },
    { x: 2185, y: 1180, w: 388, h: 350 },
  ],
];

export const walkCell = (row: number, col: number): FrameRect => WALK_CELLS[row][col];

export const MAZAGAMON_IDLE_STEPS_PER_DIR = 1;
export const MAZAGAMON_WALK_STEPS_PER_DIR = 4;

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
export const MAZAGAMON_WALK_STEPS_BY_DIR: Record<Direction8, readonly CellStep[]> = {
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

// ── 3. battle.webp (2720x1530: 4x2 Abyssal Volt combat poses) ─────────────────
export const MAZAGAMON_BATTLE_RECTS: readonly FrameRect[] = [
  { x: 0, y: 88, w: 684, h: 648 },    // 0: Battle Ready Stance
  { x: 685, y: 88, w: 686, h: 648 },  // 1: Cyan Spear Blitz Lunge
  { x: 1428, y: 88, w: 612, h: 648 }, // 2: Scimitar Overhead Windup
  { x: 2040, y: 88, w: 680, h: 648 }, // 3: Blazing Scimitar Crescent Slash
  { x: 0, y: 784, w: 676, h: 720 },   // 4: Abyssal Volt Flame-Lightning Aura Charge (right wingtip ends at x = 675)
  { x: 676, y: 784, w: 696, h: 720 }, // 5: Abyssal Volt Overload Plasma Beam (left wingtip starts at x = 676)
  { x: 1372, y: 784, w: 656, h: 720 }, // 6: Crossed Spear & Blade Guard
  { x: 2052, y: 784, w: 668, h: 720 }, // 7: Victory Roar & Blade Raise
];
