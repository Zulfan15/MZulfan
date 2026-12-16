import type { Direction8, FrameRect } from '../../shared/types';

/**
 * Pure pixel-coordinate tables for all 3 updated Karatiamon 2720x1530 source sheets:
 *  - `idle.webp`       : 4x2 clockwise 8-direction turnaround
 *  - `walk-cycle.webp` : 4x4 native S / W / N / E 4-step walk cycles
 *  - `battle.webp`     : 4x2 Violet Hex Blade combat poses
 *
 * Data only — zero Canvas or engine imports.
 */

// ── 1. idle.webp (2720x1530: 4x2 clockwise turnaround) ───────────────────────
// Row 0 = N (Back), NE (Back-Right), E (Right), SE (Front-Right)
// Row 1 = S (Front), SW (Front-Left), W (Left), NW (Back-Left)
export const KARATIAMON_IDLE_RECTS_BY_DIR: Record<Direction8, FrameRect> = {
  S: { x: 0, y: 770, w: 688, h: 758 },
  SW: { x: 688, y: 770, w: 684, h: 758 },
  W: { x: 1372, y: 770, w: 650, h: 758 },
  NW: { x: 2022, y: 770, w: 698, h: 758 },
  N: { x: 0, y: 12, w: 688, h: 758 },
  NE: { x: 688, y: 12, w: 684, h: 758 },
  E: { x: 1372, y: 12, w: 650, h: 758 },
  SE: { x: 2022, y: 12, w: 698, h: 758 },
};

/** South horned wolf head, glowing green eyes, spiked pauldrons & crimson-gold chestplate centered on x = 337. */
export const KARATIAMON_ICON_RECT: FrameRect = {
  x: 157,
  y: 805,
  w: 360,
  h: 360,
};

// ── 2. walk-cycle.webp (2720x1530: 4x4 grid, 680px column pitch) ─────────────
const WALK_CELLS: readonly (readonly FrameRect[])[] = [
  // Row 0: S (Front)
  [
    { x: 110, y: 0, w: 460, h: 390 },
    { x: 790, y: 0, w: 460, h: 390 },
    { x: 1470, y: 0, w: 460, h: 390 },
    { x: 2150, y: 0, w: 460, h: 390 },
  ],
  // Row 1: W (Left — native left-facing march, no horizontal flip needed)
  [
    { x: 160, y: 392, w: 400, h: 384 },
    { x: 840, y: 392, w: 400, h: 384 },
    { x: 1520, y: 392, w: 400, h: 384 },
    { x: 2200, y: 392, w: 400, h: 384 },
  ],
  // Row 2: N (Back)
  [
    { x: 110, y: 776, w: 460, h: 380 },
    { x: 790, y: 776, w: 460, h: 380 },
    { x: 1470, y: 776, w: 460, h: 380 },
    { x: 2150, y: 776, w: 460, h: 380 },
  ],
  // Row 3: E (Right — native right-facing march)
  [
    { x: 120, y: 1158, w: 400, h: 372 },
    { x: 800, y: 1158, w: 400, h: 372 },
    { x: 1480, y: 1158, w: 400, h: 372 },
    { x: 2160, y: 1158, w: 400, h: 372 },
  ],
];

export const walkCell = (row: number, col: number): FrameRect => WALK_CELLS[row][col];

export const KARATIAMON_IDLE_STEPS_PER_DIR = 1;
export const KARATIAMON_WALK_STEPS_PER_DIR = 4;

export interface CellStep {
  row: number;
  col: number;
  flipX?: boolean;
}

/**
 * 4-step nocturnal swordsman stride sequences from `walk-cycle.webp` (4x4):
 * - `S`: Row 0
 * - `SW`/`W`/`NW`: Row 1 (native left-facing)
 * - `N`: Row 2
 * - `NE`/`E`/`SE`: Row 3 (native right-facing)
 */
export const KARATIAMON_WALK_STEPS_BY_DIR: Record<Direction8, readonly CellStep[]> = {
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

// ── 3. battle.webp (2720x1530: 4x2 Violet Hex Blade combat poses) ──────────────
export const KARATIAMON_BATTLE_RECTS: readonly FrameRect[] = [
  { x: 0, y: 16, w: 688, h: 746 },     // 0: Nocturne Ready Stance
  { x: 688, y: 120, w: 748, h: 636 },  // 1: Lunging Broadsword Dash (isolateMainBody trims [0,2] blade tip)
  { x: 1365, y: 16, w: 672, h: 746 },  // 2: Overhead Rune-Sword Windup (isolateMainBody trims [0,1] blade tip)
  { x: 2036, y: 16, w: 684, h: 746 },  // 3: Violet Hex Crescent Slash
  { x: 0, y: 768, w: 690, h: 760 },    // 4: Phantom Violet Flame Overdrive Aura
  { x: 690, y: 768, w: 696, h: 760 },  // 5: Violet Hex Beam Blast
  { x: 1386, y: 768, w: 634, h: 760 }, // 6: Broadsword Guard Stance
  { x: 2020, y: 768, w: 700, h: 760 }, // 7: Rune Fang Victory Roar
];
