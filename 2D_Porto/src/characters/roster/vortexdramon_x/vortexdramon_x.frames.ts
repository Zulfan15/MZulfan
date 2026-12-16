import type { Direction8, FrameRect } from '../../shared/types';

/**
 * Pure pixel-coordinate tables for all 3 Vortexdramon (X-Antibody) 2720x1530 source sheets:
 *  - `idle.webp`         : 4x2 clockwise 8-direction turnaround
 *  - `flying-cycle.webp` : 4x4 native S / W / N / E 4-step flying wing-beat cycles
 *  - `battle.webp`       : 4x2 Prism Tempest & Cyclone Lance X combat poses
 *
 * Data only — zero Canvas or engine imports.
 */

// ── 1. idle.webp (2720x1530: 4x2 clockwise turnaround) ───────────────────────
// Row 0 = N (Back), NE (Back-Right), E (Right), SE (Front-Right)
// Row 1 = S (Front), SW (Front-Left), W (Left), NW (Back-Left)
export const VORTEXDRAMON_X_IDLE_RECTS_BY_DIR: Record<Direction8, FrameRect> = {
  S: { x: 0, y: 778, w: 676, h: 746 },
  SW: { x: 676, y: 778, w: 681, h: 746 },
  W: { x: 1357, y: 778, w: 687, h: 746 },
  NW: { x: 2044, y: 778, w: 676, h: 746 },
  N: { x: 0, y: 16, w: 676, h: 760 },
  NE: { x: 676, y: 16, w: 681, h: 760 },
  E: { x: 1357, y: 16, w: 687, h: 760 },
  SE: { x: 2044, y: 16, w: 676, h: 760 },
};

/** South white horned dragon face, emerald-studded black crest feathers & prism wing shoulders centered on x = 348. */
export const VORTEXDRAMON_X_ICON_RECT: FrameRect = {
  x: 158,
  y: 840,
  w: 380,
  h: 380,
};

// ── 2. flying-cycle.webp (2720x1530: 4x4 grid, 680px column pitch) ───────────
const WALK_CELLS: readonly (readonly FrameRect[])[] = [
  // Row 0: S (Front)
  [
    { x: 0, y: 0, w: 678, h: 376 },
    { x: 680, y: 0, w: 678, h: 376 },
    { x: 1360, y: 0, w: 678, h: 376 },
    { x: 2040, y: 0, w: 678, h: 376 },
  ],
  // Row 1: W (Left — native left-facing wingbeat, no horizontal flip needed)
  [
    { x: 20, y: 378, w: 612, h: 392 },
    { x: 700, y: 378, w: 612, h: 392 },
    { x: 1380, y: 378, w: 612, h: 392 },
    { x: 2060, y: 378, w: 612, h: 392 },
  ],
  // Row 2: N (Back)
  [
    { x: 0, y: 770, w: 678, h: 378 },
    { x: 680, y: 770, w: 678, h: 378 },
    { x: 1360, y: 770, w: 678, h: 378 },
    { x: 2040, y: 770, w: 678, h: 378 },
  ],
  // Row 3: E (Right — native right-facing wingbeat)
  [
    { x: 50, y: 1148, w: 612, h: 382 },
    { x: 730, y: 1148, w: 612, h: 382 },
    { x: 1410, y: 1148, w: 612, h: 382 },
    { x: 2090, y: 1148, w: 612, h: 382 },
  ],
];

export const walkCell = (row: number, col: number): FrameRect => WALK_CELLS[row][col];

export const VORTEXDRAMON_X_IDLE_STEPS_PER_DIR = 1;
export const VORTEXDRAMON_X_WALK_STEPS_PER_DIR = 4;

export interface CellStep {
  row: number;
  col: number;
  flipX?: boolean;
}

/**
 * 4-step high-altitude flying cycles from `flying-cycle.webp` (4x4):
 * - `S`: Row 0
 * - `SW`/`W`/`NW`: Row 1 (native left-facing)
 * - `N`: Row 2
 * - `NE`/`E`/`SE`: Row 3 (native right-facing)
 */
export const VORTEXDRAMON_X_WALK_STEPS_BY_DIR: Record<Direction8, readonly CellStep[]> = {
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

// ── 3. battle.webp (2720x1530: 4x2 Prism Tempest & Cyclone Lance X poses) ─────
export const VORTEXDRAMON_X_BATTLE_RECTS: readonly FrameRect[] = [
  { x: 0, y: 16, w: 676, h: 744 },     // 0: X-Antibody Wyrm Ready Stance
  { x: 676, y: 16, w: 684, h: 744 },   // 1: Jetstream Mach Dive
  { x: 1361, y: 16, w: 687, h: 744 },  // 2: Prism Volt Surge Windup
  { x: 2048, y: 16, w: 672, h: 744 },  // 3: Tempest Blade Wing Slash
  { x: 0, y: 772, w: 680, h: 744 },    // 4: Cyclone X Overdrive Storm
  { x: 680, y: 772, w: 700, h: 744 },  // 5: Prism Tempest Beam Blast
  { x: 1380, y: 772, w: 668, h: 744 }, // 6: Feathered Aegis Wing Guard
  { x: 2048, y: 772, w: 672, h: 744 }, // 7: Sovereign Tempest Roar
];
