import type { Direction8, FrameRect } from '../../shared/types';

/**
 * Pure pixel-coordinate tables for all 3 updated Plusiamon 2720x1530 source sheets:
 *  - `idle.webp`       : 4x2 clockwise 8-direction turnaround
 *  - `walk-cycle.webp` : 4x4 native S / W / N / E 4-step walk cycles
 *  - `battle.webp`     : 4x2 Plasma Cannon & Thruster Flare combat poses
 *
 * Data only — zero Canvas or engine imports.
 */

// ── 1. idle.webp (2720x1530: 4x2 clockwise turnaround) ───────────────────────
// Row 0 = N (Back), NE (Back-Right), E (Right), SE (Front-Right)
// Row 1 = S (Front), SW (Front-Left), W (Left), NW (Back-Left)
export const PLUSIAMON_IDLE_RECTS_BY_DIR: Record<Direction8, FrameRect> = {
  S: { x: 0, y: 782, w: 678, h: 744 },
  SW: { x: 678, y: 782, w: 694, h: 744 },
  W: { x: 1372, y: 782, w: 660, h: 744 },
  NW: { x: 2032, y: 782, w: 688, h: 744 },
  N: { x: 0, y: 16, w: 678, h: 760 },
  NE: { x: 678, y: 16, w: 694, h: 760 },
  E: { x: 1372, y: 16, w: 660, h: 760 },
  SE: { x: 2032, y: 16, w: 688, h: 760 },
};

/** South purple horned dragon head, gold chest armor & twin jaw cannons centered on x = 330. */
export const PLUSIAMON_ICON_RECT: FrameRect = {
  x: 145,
  y: 840,
  w: 370,
  h: 370,
};

// ── 2. walk-cycle.webp (2720x1530: 4x4 grid, 680px column pitch) ─────────────
const WALK_CELLS: readonly (readonly FrameRect[])[] = [
  // Row 0: S (Front)
  [
    { x: 110, y: 0, w: 460, h: 383 },
    { x: 790, y: 0, w: 460, h: 383 },
    { x: 1470, y: 0, w: 460, h: 383 },
    { x: 2150, y: 0, w: 460, h: 383 },
  ],
  // Row 1: W (Left — native left-facing gait, no horizontal flip needed)
  [
    { x: 120, y: 384, w: 490, h: 387 },
    { x: 800, y: 384, w: 490, h: 387 },
    { x: 1480, y: 384, w: 490, h: 387 },
    { x: 2160, y: 384, w: 490, h: 387 },
  ],
  // Row 2: N (Back)
  [
    { x: 110, y: 772, w: 460, h: 382 },
    { x: 790, y: 772, w: 460, h: 382 },
    { x: 1470, y: 772, w: 460, h: 382 },
    { x: 2150, y: 772, w: 460, h: 382 },
  ],
  // Row 3: E (Right — native right-facing gait)
  [
    { x: 90, y: 1155, w: 480, h: 375 },
    { x: 770, y: 1155, w: 480, h: 375 },
    { x: 1450, y: 1155, w: 480, h: 375 },
    { x: 2130, y: 1155, w: 480, h: 375 },
  ],
];

export const walkCell = (row: number, col: number): FrameRect => WALK_CELLS[row][col];

export const PLUSIAMON_IDLE_STEPS_PER_DIR = 1;
export const PLUSIAMON_WALK_STEPS_PER_DIR = 4;

export interface CellStep {
  row: number;
  col: number;
  flipX?: boolean;
}

/**
 * 4-step armored dragon-knight stride sequences from `walk-cycle.webp` (4x4):
 * - `S`: Row 0
 * - `SW`/`W`/`NW`: Row 1 (native left-facing)
 * - `N`: Row 2
 * - `NE`/`E`/`SE`: Row 3 (native right-facing)
 */
export const PLUSIAMON_WALK_STEPS_BY_DIR: Record<Direction8, readonly CellStep[]> = {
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

// ── 3. battle.webp (2720x1530: 4x2 Plasma Cannon & Thruster Flare poses) ──────
export const PLUSIAMON_BATTLE_RECTS: readonly FrameRect[] = [
  { x: 0, y: 16, w: 678, h: 745 },     // 0: Battle Ready Stance
  { x: 678, y: 16, w: 692, h: 745 },   // 1: Booster Dash Forward
  { x: 1370, y: 16, w: 666, h: 745 },  // 2: Overcharge Windup
  { x: 2036, y: 16, w: 684, h: 745 },  // 3: Plasma Blade Crescent Slash
  { x: 0, y: 762, w: 678, h: 768 },    // 4: Twin-Core Overdrive Aura
  { x: 678, y: 762, w: 692, h: 768 },  // 5: Full-Power Plasma Cannon Blast
  { x: 1370, y: 762, w: 666, h: 768 }, // 6: Twin-Binder Guard / Aiming Stance
  { x: 2036, y: 762, w: 684, h: 768 }, // 7: Victory Plasma Salute
];
