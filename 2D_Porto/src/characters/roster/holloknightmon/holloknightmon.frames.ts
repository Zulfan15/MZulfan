import type { Direction8, FrameRect } from '../../shared/types';

/**
 * Pure pixel-coordinate tables for all 3 updated Holloknightmon 2720x1530 source sheets:
 *  - `idle.webp`       : 4x2 clockwise 8-direction turnaround
 *  - `walk-cycle.webp` : 4x4 native S / W / N / E 4-step walk cycles
 *  - `battle.webp`     : 4x2 Radiance Decree & greatsword combat poses
 *
 * Data only — zero Canvas or engine imports.
 */

// ── 1. idle.webp (2720x1530: 4x2 clockwise turnaround) ───────────────────────
// Row 0 = N (Back), NE (Back-Right), E (Right), SE (Front-Right)
// Row 1 = S (Front), SW (Front-Left), W (Left), NW (Back-Left)
export const HOLLOKNIGHTMON_IDLE_RECTS_BY_DIR: Record<Direction8, FrameRect> = {
  S: { x: 0, y: 770, w: 690, h: 760 },
  SW: { x: 748, y: 770, w: 612, h: 760 },
  W: { x: 1522, y: 770, w: 364, h: 760 },
  NW: { x: 2112, y: 770, w: 532, h: 760 },
  N: { x: 1, y: 10, w: 682, h: 760 },
  NE: { x: 752, y: 10, w: 530, h: 760 },
  E: { x: 1514, y: 10, w: 360, h: 760 },
  SE: { x: 2040, y: 10, w: 606, h: 760 },
};

/** Crisp South solar-halo & helmet bust crop from `idle.webp` centered on x = 340. */
export const HOLLOKNIGHTMON_ICON_RECT: FrameRect = {
  x: 145,
  y: 772,
  w: 390,
  h: 400,
};

// ── 2. walk-cycle.webp (2720x1530: 4x4 grid, spine-centered on 340/1020/1700/2380) ──
const WALK_CELLS: readonly (readonly FrameRect[])[] = [
  // Row 0: S (Front)
  [
    { x: 112, y: 5, w: 456, h: 384 },
    { x: 792, y: 5, w: 456, h: 384 },
    { x: 1472, y: 5, w: 456, h: 384 },
    { x: 2152, y: 5, w: 456, h: 384 },
  ],
  // Row 1: W (Left — native left-facing gait, no horizontal flip needed)
  [
    { x: 166, y: 388, w: 320, h: 380 },
    { x: 846, y: 388, w: 320, h: 380 },
    { x: 1526, y: 388, w: 320, h: 380 },
    { x: 2206, y: 388, w: 320, h: 380 },
  ],
  // Row 2: N (Back)
  [
    { x: 120, y: 769, w: 424, h: 383 },
    { x: 800, y: 769, w: 424, h: 383 },
    { x: 1480, y: 769, w: 424, h: 383 },
    { x: 2160, y: 769, w: 424, h: 383 },
  ],
  // Row 3: E (Right — native right-facing gait)
  [
    { x: 194, y: 1152, w: 336, h: 378 },
    { x: 874, y: 1152, w: 336, h: 378 },
    { x: 1554, y: 1152, w: 336, h: 378 },
    { x: 2234, y: 1152, w: 336, h: 378 },
  ],
];

export const walkCell = (row: number, col: number): FrameRect => WALK_CELLS[row][col];

export const HOLLOKNIGHTMON_IDLE_STEPS_PER_DIR = 1;
export const HOLLOKNIGHTMON_WALK_STEPS_PER_DIR = 4;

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
export const HOLLOKNIGHTMON_WALK_STEPS_BY_DIR: Record<Direction8, readonly CellStep[]> = {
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

// ── 3. battle.webp (2720x1530: 4x2 Radiance Decree combat poses) ─────────────
export const HOLLOKNIGHTMON_BATTLE_RECTS: readonly FrameRect[] = [
  { x: 4, y: 20, w: 684, h: 746 },    // 0: Combat Ready Stance
  { x: 720, y: 20, w: 600, h: 746 },  // 1: Solar Lunge / Dash
  { x: 1364, y: 20, w: 622, h: 746 }, // 2: Chain-Sword Windup
  { x: 2040, y: 20, w: 680, h: 746 }, // 3: Greatsword Cleave Slash
  { x: 6, y: 766, w: 674, h: 764 },   // 4: Radiance Awakening Golden Aura Charge
  { x: 680, y: 766, w: 696, h: 764 }, // 5: Radiance Decree Solar Chain Beam
  { x: 1428, y: 766, w: 524, h: 764 }, // 6: Wing-Chain Aegis Guard
  { x: 2040, y: 766, w: 610, h: 764 }, // 7: Arbiter Victory Stance
];
