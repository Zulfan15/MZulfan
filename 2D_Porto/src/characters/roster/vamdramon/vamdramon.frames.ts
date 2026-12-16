import type { Direction8, FrameRect } from '../../shared/types';

/**
 * Pure pixel-coordinate tables for all 3 updated Vamdramon 2720x1530 source sheets:
 *  - `idle.webp`       : 4x2 clockwise 8-direction turnaround
 *  - `walk-cycle.webp` : 4x4 native S / W / N / E 4-step walk cycles
 *  - `battle.webp`     : 4x2 Crimson Nocturne & obsidian claw combat poses
 *
 * Data only — zero Canvas or engine imports.
 */

// ── 1. idle.webp (2720x1530: 4x2 clockwise turnaround) ───────────────────────
// Row 0 = N (Back), NE (Back-Right), E (Right), SE (Front-Right)
// Row 1 = S (Front), SW (Front-Left), W (Left), NW (Back-Left)
export const VAMDRAMON_IDLE_RECTS_BY_DIR: Record<Direction8, FrameRect> = {
  S: { x: 18, y: 792, w: 644, h: 736 },
  SW: { x: 708, y: 792, w: 654, h: 736 },
  W: { x: 1428, y: 792, w: 618, h: 736 },
  NW: { x: 2090, y: 792, w: 592, h: 736 },
  N: { x: 10, y: 38, w: 660, h: 732 },
  NE: { x: 712, y: 38, w: 596, h: 732 },
  E: { x: 1358, y: 38, w: 624, h: 732 },
  SE: { x: 2042, y: 38, w: 648, h: 732 },
};

/** Crisp South horned crimson dragon head, white mane & sapphire collar gem bust crop centered on x = 340. */
export const VAMDRAMON_ICON_RECT: FrameRect = {
  x: 155,
  y: 800,
  w: 370,
  h: 370,
};

// ── 2. walk-cycle.webp (2720x1530: 4x4 grid, 680px column centers) ───────────
const WALK_CELLS: readonly (readonly FrameRect[])[] = [
  // Row 0: S (Front)
  [
    { x: 88, y: 6, w: 504, h: 384 },
    { x: 768, y: 6, w: 504, h: 384 },
    { x: 1448, y: 6, w: 504, h: 384 },
    { x: 2128, y: 6, w: 504, h: 384 },
  ],
  // Row 1: W (Left — native left-facing gait, no horizontal flip needed)
  [
    { x: 124, y: 390, w: 482, h: 380 },
    { x: 804, y: 390, w: 482, h: 380 },
    { x: 1484, y: 390, w: 482, h: 380 },
    { x: 2164, y: 390, w: 482, h: 380 },
  ],
  // Row 2: N (Back)
  [
    { x: 114, y: 774, w: 452, h: 378 },
    { x: 794, y: 774, w: 452, h: 378 },
    { x: 1474, y: 774, w: 452, h: 378 },
    { x: 2154, y: 774, w: 452, h: 378 },
  ],
  // Row 3: E (Right — native right-facing gait)
  [
    { x: 74, y: 1156, w: 482, h: 374 },
    { x: 754, y: 1156, w: 482, h: 374 },
    { x: 1434, y: 1156, w: 482, h: 374 },
    { x: 2114, y: 1156, w: 482, h: 374 },
  ],
];

export const walkCell = (row: number, col: number): FrameRect => WALK_CELLS[row][col];

export const VAMDRAMON_IDLE_STEPS_PER_DIR = 1;
export const VAMDRAMON_WALK_STEPS_PER_DIR = 4;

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
export const VAMDRAMON_WALK_STEPS_BY_DIR: Record<Direction8, readonly CellStep[]> = {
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

// ── 3. battle.webp (2720x1530: 4x2 Crimson Nocturne combat poses) ─────────────
export const VAMDRAMON_BATTLE_RECTS: readonly FrameRect[] = [
  { x: 12, y: 66, w: 636, h: 690 },    // 0: Battle Ready Stance
  { x: 682, y: 66, w: 676, h: 690 },   // 1: Nocturnal Blitz Lunge
  { x: 1364, y: 66, w: 660, h: 690 },  // 2: Crimson Lightning Claw Charge (ends on green x = 2023)
  { x: 2024, y: 66, w: 686, h: 690 },  // 3: Crimson Crescent Claw Slash (starts on green x = 2024)
  { x: 0, y: 756, w: 675, h: 766 },    // 4: Crimson Nocturne Flame-Lightning Aura
  { x: 676, y: 756, w: 700, h: 766 },  // 5: Crimson Nocturne Inferno Breath Blast
  { x: 1384, y: 756, w: 632, h: 766 }, // 6: Dread Crossed-Arm Wing Guard
  { x: 2044, y: 756, w: 670, h: 766 }, // 7: Sovereign Victory Fist Raise
];
