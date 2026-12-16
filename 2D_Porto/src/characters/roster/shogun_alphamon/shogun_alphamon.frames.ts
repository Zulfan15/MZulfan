import type { Direction8, FrameRect } from '../../shared/types';

/**
 * Pure pixel-coordinate tables for all 3 updated Shogun Alphamon 2720x1530 source sheets:
 *  - `idle.webp`       : 4x2 clockwise 8-direction turnaround
 *  - `walk-cycle.webp` : 4x4 native S / W / N / E 4-step walk cycles
 *  - `battle.webp`     : 4x2 Crimson Naginata & Twin Cannon combat poses
 *
 * Data only — zero Canvas or engine imports.
 */

// ── 1. idle.webp (2720x1530: 4x2 clockwise turnaround) ───────────────────────
// Row 0 = N (Back), NE (Back-Right), E (Right), SE (Front-Right)
// Row 1 = S (Front), SW (Front-Left), W (Left), NW (Back-Left)
export const SHOGUN_ALPHAMON_IDLE_RECTS_BY_DIR: Record<Direction8, FrameRect> = {
  S: { x: 0, y: 778, w: 660, h: 746 },
  SW: { x: 660, y: 778, w: 684, h: 746 },
  W: { x: 1344, y: 778, w: 694, h: 746 },
  NW: { x: 2038, y: 778, w: 682, h: 746 },
  N: { x: 0, y: 0, w: 660, h: 768 },
  NE: { x: 660, y: 0, w: 684, h: 768 },
  E: { x: 1344, y: 0, w: 694, h: 768 },
  SE: { x: 2038, y: 0, w: 682, h: 768 },
};

/** South samurai helm, twin cannons/banners & dragon-steed crest bust centered on x = 340. */
export const SHOGUN_ALPHAMON_ICON_RECT: FrameRect = {
  x: 150,
  y: 805,
  w: 380,
  h: 380,
};

// ── 2. walk-cycle.webp (2720x1530: 4x4 grid, 680px column pitch) ─────────────
const WALK_CELLS: readonly (readonly FrameRect[])[] = [
  // Row 0: S (Front)
  [
    { x: 140, y: 0, w: 400, h: 381 },
    { x: 820, y: 0, w: 400, h: 381 },
    { x: 1500, y: 0, w: 400, h: 381 },
    { x: 2180, y: 0, w: 400, h: 381 },
  ],
  // Row 1: W (Left — native left-facing gallop, no horizontal flip needed)
  [
    { x: 100, y: 382, w: 512, h: 383 },
    { x: 780, y: 382, w: 512, h: 383 },
    { x: 1460, y: 382, w: 512, h: 383 },
    { x: 2140, y: 382, w: 512, h: 383 },
  ],
  // Row 2: N (Back)
  [
    { x: 140, y: 766, w: 400, h: 382 },
    { x: 820, y: 766, w: 400, h: 382 },
    { x: 1500, y: 766, w: 400, h: 382 },
    { x: 2180, y: 766, w: 400, h: 382 },
  ],
  // Row 3: E (Right — native right-facing gallop)
  [
    { x: 68, y: 1148, w: 512, h: 382 },
    { x: 748, y: 1148, w: 512, h: 382 },
    { x: 1428, y: 1148, w: 512, h: 382 },
    { x: 2108, y: 1148, w: 512, h: 382 },
  ],
];

export const walkCell = (row: number, col: number): FrameRect => WALK_CELLS[row][col];

export const SHOGUN_ALPHAMON_IDLE_STEPS_PER_DIR = 1;
export const SHOGUN_ALPHAMON_WALK_STEPS_PER_DIR = 4;

export interface CellStep {
  row: number;
  col: number;
  flipX?: boolean;
}

/**
 * 4-step warhorse gallop sequences from `walk-cycle.webp` (4x4):
 * - `S`: Row 0
 * - `SW`/`W`/`NW`: Row 1 (native left-facing)
 * - `N`: Row 2
 * - `NE`/`E`/`SE`: Row 3 (native right-facing)
 */
export const SHOGUN_ALPHAMON_WALK_STEPS_BY_DIR: Record<Direction8, readonly CellStep[]> = {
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

// ── 3. battle.webp (2720x1530: 4x2 Crimson Naginata & Twin Cannon poses) ─────
export const SHOGUN_ALPHAMON_BATTLE_RECTS: readonly FrameRect[] = [
  { x: 0, y: 20, w: 672, h: 736 },     // 0: Warlord Ready Stance
  { x: 672, y: 20, w: 698, h: 736 },   // 1: Blazing Hoof Charge
  { x: 1370, y: 20, w: 654, h: 736 },  // 2: Thunder Naginata Windup
  { x: 2024, y: 20, w: 696, h: 736 },  // 3: Crimson Naginata Crescent Slash
  { x: 0, y: 758, w: 672, h: 766 },    // 4: Shogun Overdrive Aura
  { x: 672, y: 758, w: 698, h: 766 },  // 5: Twin Cannon Salvo & Naginata Thrust
  { x: 1370, y: 758, w: 654, h: 766 }, // 6: Guard / Recoil Stance
  { x: 2024, y: 758, w: 696, h: 766 }, // 7: Shogun Victory Salute
];
