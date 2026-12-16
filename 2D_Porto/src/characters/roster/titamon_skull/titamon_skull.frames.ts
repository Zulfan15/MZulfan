import type { Direction8, FrameRect } from '../../shared/types';

/**
 * Pure pixel-coordinate tables for all 3 updated Titamon + SkullBaluchimon 2720x1530 source sheets:
 *  - `idle.webp`       : 4x2 clockwise 8-direction turnaround (SE flipped right in loader)
 *  - `walk-cycle.webp` : 4x4 native S / W / N / E 4-step walk cycles
 *  - `battle.webp`     : 4x2 Soul Chopper & Abyssal Trample combat poses (pose 0 flipped right in loader)
 *
 * Data only — zero Canvas or engine imports.
 */

// ── 1. idle.webp (2720x1530: 4x2 clockwise turnaround) ───────────────────────
// Row 0 = N (Back), NE (Back-Right), E (Right), SE (flipped in loader to face Front-Right)
// Row 1 = S (Front), SW (Front-Left), W (Left), NW (Back-Left)
export const TITAMON_SKULL_IDLE_RECTS_BY_DIR: Record<Direction8, FrameRect> = {
  S: { x: 0, y: 770, w: 678, h: 760 },
  SW: { x: 678, y: 770, w: 680, h: 760 },
  W: { x: 1358, y: 770, w: 688, h: 760 },
  NW: { x: 2092, y: 770, w: 608, h: 760 },
  N: { x: 4, y: 6, w: 672, h: 762 },
  NE: { x: 682, y: 6, w: 678, h: 762 },
  E: { x: 1360, y: 6, w: 680, h: 762 },
  SE: { x: 2040, y: 6, w: 680, h: 762 },
};

/** South horned ogre commander & SkullBaluchimon steed head bust crop centered on x = 340. */
export const TITAMON_SKULL_ICON_RECT: FrameRect = {
  x: 150,
  y: 870,
  w: 380,
  h: 380,
};

// ── 2. walk-cycle.webp (2720x1530: 4x4 grid, 680px column centers) ───────────
const WALK_CELLS: readonly (readonly FrameRect[])[] = [
  // Row 0: S (Front)
  [
    { x: 114, y: 2, w: 452, h: 382 },
    { x: 794, y: 2, w: 452, h: 382 },
    { x: 1474, y: 2, w: 452, h: 382 },
    { x: 2154, y: 2, w: 452, h: 382 },
  ],
  // Row 1: W (Left — native left-facing gait, no horizontal flip needed)
  [
    { x: 104, y: 384, w: 490, h: 380 },
    { x: 784, y: 384, w: 490, h: 380 },
    { x: 1464, y: 384, w: 490, h: 380 },
    { x: 2144, y: 384, w: 490, h: 380 },
  ],
  // Row 2: N (Back)
  [
    { x: 138, y: 766, w: 408, h: 382 },
    { x: 818, y: 766, w: 408, h: 382 },
    { x: 1498, y: 766, w: 408, h: 382 },
    { x: 2178, y: 766, w: 408, h: 382 },
  ],
  // Row 3: E (Right — native right-facing gait)
  [
    { x: 104, y: 1148, w: 472, h: 382 },
    { x: 784, y: 1148, w: 472, h: 382 },
    { x: 1464, y: 1148, w: 472, h: 382 },
    { x: 2144, y: 1148, w: 472, h: 382 },
  ],
];

export const walkCell = (row: number, col: number): FrameRect => WALK_CELLS[row][col];

export const TITAMON_SKULL_IDLE_STEPS_PER_DIR = 1;
export const TITAMON_SKULL_WALK_STEPS_PER_DIR = 4;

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
export const TITAMON_SKULL_WALK_STEPS_BY_DIR: Record<Direction8, readonly CellStep[]> = {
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

// ── 3. battle.webp (2720x1530: 4x2 Soul Chopper & Abyssal Trample poses) ─────
export const TITAMON_SKULL_BATTLE_RECTS: readonly FrameRect[] = [
  { x: 0, y: 12, w: 682, h: 756 },     // 0: Bone Titan Ready Stance (flipped right in loader)
  { x: 682, y: 12, w: 680, h: 756 },   // 1: Abyssal Trample Gallop Charge
  { x: 1378, y: 12, w: 652, h: 756 },  // 2: Soul Chopper Overhead Lightning Windup
  { x: 2030, y: 12, w: 690, h: 756 },  // 3: Soul Chopper Violet Crescent Cleave
  { x: 0, y: 770, w: 668, h: 760 },    // 4: Abyssal Soul Inferno Aura Awakening
  { x: 672, y: 770, w: 706, h: 760 },  // 5: Phantom Pain Violet Energy Beam
  { x: 1398, y: 770, w: 588, h: 760 }, // 6: SkullBaluchimon Wing-Mantle Guard
  { x: 2038, y: 770, w: 672, h: 760 }, // 7: Bone Titan Victory Blade Raise
];
