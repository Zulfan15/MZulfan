import { TILE_SIZE } from '../sprites';
import type { PokemonPMDAnimator } from '../pokemonPMDAnimator';
import { getRoyalCrests, type KingdomInteriorProp } from '../kingdomInteriorShared';
import {
  drawKingdomGuardians,
  renderKingdomWaves,
  type GuardianPlacement,
} from './kingdomSceneBase';
import {
  drawCastShadowRect,
  drawPixelEllipse,
  drawPixelLine,
  drawPixelRadialGlow,
  hash2,
  pxRect,
} from '../skyCastle/skyCastleArtHelpers';
import type { Dir } from '../types';

export const BLACKSMITH_COLS = 23;
export const BLACKSMITH_ROWS = 20;
export const BLACKSMITH_FRAME_BG = '#0d0a0c';
export const BLACKSMITH_SPAWN: { x: number; y: number; dir: Dir } = { x: 11, y: 17, dir: 'up' };
export const BLACKSMITH_EXIT_TILE = { x: 11, y: 19 };

export interface BlacksmithLabelSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  lift?: number;
  anchorBelow?: boolean;
  belowOffset?: number;
  proximity?: boolean;
}

export const BLACKSMITH_LABELS: Record<string, BlacksmithLabelSpec> = {
  'dragon-hearth': { x: 9, y: 3, w: 5, h: 2, lift: 1.65 },
  archaludon: { x: 14, y: 7, w: 1, h: 1, lift: 1.42 },
  'armory-rack': { x: 3, y: 7, w: 2, h: 2, lift: 0.72 },
  'quench-trough': { x: 18, y: 7, w: 2, h: 2, lift: 0.72 },
  tyranitar: { x: 5, y: 11, w: 1, h: 1, lift: 1.25 },
  cannondramon: { x: 17, y: 11, w: 1, h: 1, lift: 1.35 },
  'master-anvil': { x: 11, y: 11, w: 1, h: 1, anchorBelow: true, belowOffset: 0.42 },
  'smelting-bellows': { x: 3, y: 13, w: 2, h: 2, anchorBelow: true, belowOffset: 0.32 },
  'grindstone-bench': { x: 18, y: 13, w: 2, h: 2, anchorBelow: true, belowOffset: 0.32 },
};

export const BLACKSMITH_PROPS: KingdomInteriorProp[] = [
  {
    id: 'archaludon',
    kind: 'npc',
    x: 14,
    y: 7,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'archaludon' },
    label: 'Archaludon',
    style: 'archaludon',
    hint: 'Consult Master Smith Archaludon beside the elevated hearth stairs to begin the Royal Forge Timing Trial.',
    scrollTarget: 'bs-forge-game',
  },
  {
    id: 'dragon-hearth',
    kind: 'prop',
    x: 9,
    y: 3,
    w: 5,
    h: 2,
    target: { type: 'event', name: 'dragon-hearth' },
    label: 'Blast Hearth',
    style: 'hearth',
    hint: 'Grand Blast Hearth of Avalon — crowned stone furnace feeding molten gold conduits around the Royal Anvil.',
    scrollTarget: 'bs-forge-game',
  },
  {
    id: 'armory-rack',
    kind: 'prop',
    x: 3,
    y: 7,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'armory-rack' },
    label: 'Stack Armory',
    style: 'armory',
    hint: 'Royal Stack Armory Gallery displaying tempered full-plate armor, forged broadswords, mithril ingots & production stack weapons.',
    scrollTarget: 'bs-armory-section',
  },
  {
    id: 'quench-trough',
    kind: 'prop',
    x: 18,
    y: 7,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'quench-trough' },
    label: 'Quench Bath',
    style: 'trough',
    hint: 'Carved lion-crest stone Quench Bath steaming with clear mineral water — cool hot steel, gain +50% speed & track your Crest of Steel.',
    scrollTarget: 'bs-relic-section',
  },
  {
    id: 'tyranitar',
    kind: 'npc',
    x: 5,
    y: 11,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'tyranitar' },
    label: 'Tyranitar',
    style: 'tyranitar',
    hint: 'Armor Plate Crag Tyranitar — guards the West Armory Wing and the waterwheel-driven Mechanical Forge Bellows.',
    scrollTarget: 'bs-armory-section',
  },
  {
    id: 'cannondramon',
    kind: 'npc',
    x: 17,
    y: 11,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'cannondramon' },
    label: 'Cannondramon',
    style: 'cannondramon',
    hint: 'Blast Boiler Cannondramon — regulates furnace pressure in the East Quench & Master Whetstone Wing.',
    scrollTarget: 'bs-forge-game',
  },
  {
    id: 'master-anvil',
    kind: 'prop',
    x: 11,
    y: 11,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'master-anvil' },
    label: 'Royal Anvil',
    style: 'anvil',
    hint: 'The Royal Anvil atop the octagonal basalt-gold forge dais — strike 3× inside the Gold Zone to forge the Crest of Steel!',
    scrollTarget: 'bs-forge-game',
  },
  {
    id: 'smelting-bellows',
    kind: 'prop',
    x: 3,
    y: 13,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'smelting-bellows' },
    label: 'Forge Bellows',
    style: 'bellows',
    hint: 'Mechanical Oak & Leather Forge Bellows geared directly to the exterior West Canal waterwheel shaft.',
    scrollTarget: 'bs-forge-game',
  },
  {
    id: 'grindstone-bench',
    kind: 'prop',
    x: 18,
    y: 13,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'grindstone-bench' },
    label: 'Master Whetstone',
    style: 'grindstone',
    hint: 'Treadle-powered Master Whetstone & smithing bench honing blade edges with sparkling precision.',
    scrollTarget: 'bs-armory-section',
  },
  {
    id: 'exit',
    kind: 'exit',
    x: 11,
    y: 19,
    w: 1,
    h: 1,
    target: { type: 'place', id: 'kingdom' },
    label: 'Exit',
    style: 'exit',
    hideLabel: true,
  },
];

const GUARDIANS: GuardianPlacement[] = [
  { kind: 'pmd', id: 'archaludon', tx: 14, ty: 7, facing: 'down', scaleFactor: 0.88, fallbackColor: '#94a3b8' },
  { kind: 'pmd', id: 'tyranitar', tx: 5, ty: 11, facing: 'right', scaleFactor: 0.84, fallbackColor: '#4d7c0f' },
  { kind: 'digimon', id: 'cannondramon', tx: 17, ty: 11, facing: 'left', scaleFactor: 0.88, fallbackColor: '#ea580c' },
];

const HALL_PILLARS: ReadonlyArray<readonly [number, number]> = [
  [7, 8],
  [7, 14],
  [15, 8],
  [15, 14],
  [8, 16],
  [14, 16],
];

const FOUNDRY_BRAZIERS: ReadonlyArray<readonly [number, number]> = [
  [9, 9],
  [13, 9],
  [9, 13],
  [13, 13],
];

const BALUSTRADE_TILES: ReadonlyArray<number> = [7, 8, 14, 15];

function isWalkableFloorBase(x: number, y: number): boolean {
  // Elevated Hearth Dais (x = 7..15, y = 3..5)
  if (y >= 3 && y <= 5 && x >= 7 && x <= 15) return true;
  // Wide Carved Dais Stairs (x = 9..13, y = 6; balustrades at 7..8 & 14..15 stay solid)
  if (y === 6 && x >= 9 && x <= 13) return true;
  // Main Foundry & West/East Wings (x = 2..20, y = 7..15)
  if (y >= 7 && y <= 15 && x >= 2 && x <= 20) return true;
  // South Entry Foyer (x = 8..14, y = 16..18)
  if (y >= 16 && y <= 18 && x >= 8 && x <= 14) return true;
  // South Exit Archway Threshold
  if (x === BLACKSMITH_EXIT_TILE.x && y === BLACKSMITH_EXIT_TILE.y) return true;
  return false;
}

function isInsideFoundryShell(x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= BLACKSMITH_COLS || y >= BLACKSMITH_ROWS) return false;
  if (y <= 3) return x >= 5 && x <= 17;
  if (y <= 17) return true;
  return x >= 6 && x <= 16;
}

export function createBlacksmithCollision(): Uint8Array {
  const coll = new Uint8Array(BLACKSMITH_COLS * BLACKSMITH_ROWS);
  coll.fill(1);
  const open = (x: number, y: number) => {
    if (x >= 0 && y >= 0 && x < BLACKSMITH_COLS && y < BLACKSMITH_ROWS) {
      coll[y * BLACKSMITH_COLS + x] = 0;
    }
  };
  const block = (x: number, y: number) => {
    if (x >= 0 && y >= 0 && x < BLACKSMITH_COLS && y < BLACKSMITH_ROWS) {
      coll[y * BLACKSMITH_COLS + x] = 1;
    }
  };

  for (let y = 0; y < BLACKSMITH_ROWS; y++) {
    for (let x = 0; x < BLACKSMITH_COLS; x++) {
      if (isWalkableFloorBase(x, y)) open(x, y);
    }
  }

  // Grand Blast Hearth (9..13, 3..4) & Royal Anvil (11, 11)
  for (let y = 3; y <= 4; y++) {
    for (let x = 9; x <= 13; x++) block(x, y);
  }
  block(11, 11);

  // 4 Wing Stations (2x2 each)
  for (const [bx, by] of [
    [3, 7],
    [3, 13],
    [18, 7],
    [18, 13],
  ] as const) {
    for (let dy = 0; dy < 2; dy++) {
      for (let dx = 0; dx < 2; dx++) block(bx + dx, by + dy);
    }
  }

  // West Wall Waterwheel Drive Axle Housing feeding Bellows (x = 2, y = 13..14)
  block(2, 13);
  block(2, 14);

  // 6 Stone-Iron Gold-Capped Pillars + 4 Wrought-Iron Corner Braziers
  for (const [px, py] of HALL_PILLARS) block(px, py);
  for (const [bx, by] of FOUNDRY_BRAZIERS) block(bx, by);

  // 3 Guardians cleanly spaced
  for (const g of GUARDIANS) block(g.tx, g.ty);

  return coll;
}

export const BLACKSMITH_COLLISION = createBlacksmithCollision();

let bgCache: HTMLCanvasElement | null = null;

function drawChamferedOctagon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  cut: number,
  color: string,
): void {
  const icx = Math.round(cx);
  const icy = Math.round(cy);
  const irx = Math.max(1, Math.round(rx));
  const iry = Math.max(1, Math.round(ry));
  const icut = Math.max(0, Math.min(Math.min(irx, iry) - 1, Math.round(cut)));
  ctx.fillStyle = color;
  for (let dy = -iry; dy <= iry; dy++) {
    const ady = Math.abs(dy);
    const edgeStartY = iry - icut;
    const inset = ady > edgeStartY ? ady - edgeStartY : 0;
    const hw = Math.max(0, irx - inset);
    if (hw > 0) ctx.fillRect(icx - hw, icy + dy, hw * 2 + 1, 1);
  }
}

function drawFoundryNorthWindow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  w: number,
  h: number,
): void {
  const hw = Math.floor(w / 2);
  pxRect(ctx, cx - 2, topY, 4, 2, '#18151d');
  pxRect(ctx, cx - 1, topY + 1, 2, 1, '#d4a037');
  pxRect(ctx, cx - hw + 1, topY + 2, w - 2, 2, '#3c3438');
  pxRect(ctx, cx - hw - 1, topY + 4, w + 2, h - 4, '#241e22');
  pxRect(ctx, cx - hw, topY + 4, w, h - 5, '#4b4146');
  pxRect(ctx, cx - hw + 1, topY + 3, w - 2, h - 5, '#d97706');
  pxRect(ctx, cx - hw + 2, topY + 4, w - 4, h - 7, '#fbbf24');
  pxRect(ctx, cx - hw + 2, topY + 5, Math.max(2, Math.floor(w / 3)), h - 9, '#fef3c7');
  // Crisp 1px wrought-iron cross-bars
  pxRect(ctx, cx, topY + 3, 1, h - 5, '#18151d');
  pxRect(ctx, cx - Math.max(2, Math.floor(w / 4)), topY + 4, 1, h - 6, '#18151d');
  pxRect(ctx, cx + Math.max(2, Math.floor(w / 4)), topY + 4, 1, h - 6, '#18151d');
  pxRect(ctx, cx - hw + 1, topY + Math.floor(h * 0.45), w - 2, 1, '#18151d');
  pxRect(ctx, cx - hw + 1, topY + Math.floor(h * 0.72), w - 2, 1, '#18151d');
  // Forged-gold window sill
  pxRect(ctx, cx - hw - 1, topY + h - 1, w + 2, 2, '#d4a037');
  pxRect(ctx, cx - hw - 1, topY + h - 1, w + 2, 1, '#f5c84c');
}

function drawFoundryBanner(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
): void {
  const h = 21;
  pxRect(ctx, cx - 5, topY, 10, 2, '#f5c84c');
  pxRect(ctx, cx - 4, topY + 2, 8, h, '#3a0a10');
  pxRect(ctx, cx - 3, topY + 2, 6, h - 3, '#7f1d1d');
  pxRect(ctx, cx - 2, topY + 3, 4, h - 6, '#b91c1c');
  // Woven forged-gold crest & anvil mark
  pxRect(ctx, cx - 2, topY + 7, 4, 2, '#f5c84c');
  pxRect(ctx, cx - 1, topY + 9, 2, 4, '#fde047');
  pxRect(ctx, cx - 2, topY + 13, 4, 1, '#d4a037');
  // Gold bottom trim & stepped swallowtail tassels
  pxRect(ctx, cx - 4, topY + h - 3, 8, 1, '#d4a037');
  pxRect(ctx, cx - 4, topY + h - 2, 3, 3, '#f5c84c');
  pxRect(ctx, cx + 1, topY + h - 2, 3, 3, '#f5c84c');
}

function drawWallPilaster(ctx: CanvasRenderingContext2D, cx: number, topY: number, h: number): void {
  pxRect(ctx, cx - 2, topY, 4, h, '#3c3438');
  pxRect(ctx, cx - 1, topY + 1, 2, h - 2, '#7d706a');
  pxRect(ctx, cx - 2, topY, 4, 2, '#f5c84c');
  pxRect(ctx, cx - 2, topY + h - 2, 4, 2, '#d4a037');
}

function drawBalustradeSpan(ctx: CanvasRenderingContext2D, xTiles: ReadonlyArray<number>, yTile: number): void {
  const T = TILE_SIZE;
  for (const bx of xTiles) {
    const px = bx * T;
    const py = yTile * T;
    // Lower stone dais riser under balustrade + drop shadow onto foundry floor
    pxRect(ctx, px, py + T, T, 4, 'rgba(10, 8, 12, 0.34)');
    pxRect(ctx, px, py + 9, T, 7, '#342c30');
    pxRect(ctx, px, py + 10, T, 5, '#4b4144');
    pxRect(ctx, px, py + 15, T, 1, '#18151d');
    // Baluster rail + gold cap
    pxRect(ctx, px, py + 1, T, 10, '#18151d');
    pxRect(ctx, px, py + 2, T, 8, '#695c58');
    pxRect(ctx, px, py + 1, T, 2, '#f5c84c');
    for (let cx = 2; cx < T; cx += 5) {
      pxRect(ctx, px + cx, py + 4, 2, 5, '#2b2428');
    }
  }
}

function drawMasonryBlockRow(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  tileX: number,
  tileY: number,
  subRow: number,
): void {
  const T = TILE_SIZE;
  const tones = ['#5a504d', '#4f4644', '#635854', '#463e3c'] as const;
  const h = hash2(tileX * 13 + subRow, tileY * 7);
  const w1 = subRow % 2 === 0 ? 7 : 10;
  const sy = py + subRow * 4;
  pxRect(ctx, px, sy, T, 4, '#241e20');
  pxRect(ctx, px, sy, w1 - 1, 3, tones[h % tones.length]);
  pxRect(ctx, px, sy, w1 - 1, 1, '#7a6d67');
  pxRect(ctx, px + w1, sy, T - w1 - 1, 3, tones[(h >> 3) % tones.length]);
  pxRect(ctx, px + w1, sy, T - w1 - 1, 1, '#7a6d67');
}

function drawStaticFoundryShell(ctx: CanvasRenderingContext2D): void {
  const T = TILE_SIZE;
  const W = BLACKSMITH_COLS * T;
  const H = BLACKSMITH_ROWS * T;

  // 1. Clean Charcoal Obsidian Exterior Void
  pxRect(ctx, 0, 0, W, H, BLACKSMITH_FRAME_BG);

  // 2. Dark Cutaway Wall Caps, 32px Weathered Basalt-Limestone North Walls & Muted Basalt Floor
  for (let y = 0; y < BLACKSMITH_ROWS; y++) {
    for (let x = 0; x < BLACKSMITH_COLS; x++) {
      if (!isInsideFoundryShell(x, y)) continue;
      const px = x * T;
      const py = y * T;

      if (!isWalkableFloorBase(x, y)) {
        const floorAtY1 = y + 1 < BLACKSMITH_ROWS && isWalkableFloorBase(x, y + 1);
        const floorAtY2 = y + 2 < BLACKSMITH_ROWS && isWalkableFloorBase(x, y + 2);
        const isBalustrade = y === 6 && BALUSTRADE_TILES.includes(x);
        const isApseShoulder = (y === 3 || y === 4) && (x === 6 || x === 16);

        if (floorAtY1 && !isBalustrade && !isApseShoulder) {
          // Lower 16px of unified 32px Weathered Basalt-Limestone Masonry + Dark Iron Plinth
          for (let sr = 0; sr < 2; sr++) drawMasonryBlockRow(ctx, px, py, x, y, sr);
          pxRect(ctx, px, py + T - 8, T, 1, '#d4a037');
          pxRect(ctx, px, py + T - 7, T, 6, '#1e1922');
          pxRect(ctx, px, py + T - 6, T, 3, '#332b38');
          pxRect(ctx, px, py + T - 1, T, 1, '#09070b');
        } else if (floorAtY2 && !isApseShoulder) {
          // Upper 16px of unified 32px Weathered Basalt-Limestone Masonry + Gold Cornice
          for (let sr = 1; sr < 4; sr++) drawMasonryBlockRow(ctx, px, py, x, y, sr);
          pxRect(ctx, px, py, T, 2, '#f5c84c');
          pxRect(ctx, px, py + 2, T, 1, 'rgba(10, 8, 12, 0.35)');
        } else {
          // Monolithic Dark Basalt-Iron Cutaway Wall Cap (zero grid seams!)
          pxRect(ctx, px, py, T, T, '#17141c');
          const innerFloorN = y > 0 && isWalkableFloorBase(x, y - 1);
          const innerFloorS = y + 1 < BLACKSMITH_ROWS && isWalkableFloorBase(x, y + 1);
          const innerFloorW = x > 0 && isWalkableFloorBase(x - 1, y);
          const innerFloorE = x + 1 < BLACKSMITH_COLS && isWalkableFloorBase(x + 1, y);
          const innerClerestoryS =
            y + 1 < BLACKSMITH_ROWS &&
            isInsideFoundryShell(x, y + 1) &&
            !isWalkableFloorBase(x, y + 1) &&
            y + 3 < BLACKSMITH_ROWS &&
            isWalkableFloorBase(x, y + 3) &&
            !((y + 1 === 3 || y + 1 === 4) && (x === 6 || x === 16));

          if (innerFloorN) {
            pxRect(ctx, px, py, T, 3, '#2b2433');
            pxRect(ctx, px, py, T, 1, '#d4a037');
          }
          if (innerFloorS || innerClerestoryS) {
            pxRect(ctx, px, py + T - 3, T, 3, '#2b2433');
            pxRect(ctx, px, py + T - 2, T, 1, '#f5c84c');
            pxRect(ctx, px, py + T - 1, T, 1, '#08060a');
          }
          if (innerFloorW) {
            pxRect(ctx, px, py, 3, T, '#2b2433');
            pxRect(ctx, px, py, 1, T, '#d4a037');
          }
          if (innerFloorE) {
            pxRect(ctx, px + T - 3, py, 3, T, '#2b2433');
            pxRect(ctx, px + T - 1, py, 1, T, '#d4a037');
          }

          if (!isInsideFoundryShell(x, y - 1)) pxRect(ctx, px, py, T, 2, '#08060a');
          if (!isInsideFoundryShell(x, y + 1)) pxRect(ctx, px, py + T - 2, T, 2, '#08060a');
          if (!isInsideFoundryShell(x - 1, y)) pxRect(ctx, px, py, 2, T, '#08060a');
          if (!isInsideFoundryShell(x + 1, y)) pxRect(ctx, px + T - 2, py, 2, T, '#08060a');
        }
        continue;
      }

      // Walkable Cut Basalt Flagstone Floor (toned glare, crisp 1px joints, ambient edge shadow)
      const isDais = y <= 5;
      const checker = (x + y) % 2 === 0;
      const toneVar = (hash2(x, y) % 3) - 1;
      const col = isDais
        ? checker
          ? '#655954'
          : '#5a4f4b'
        : checker
          ? toneVar > 0
            ? '#564c4a'
            : '#514746'
          : toneVar < 0
            ? '#473e3d'
            : '#4c4342';

      pxRect(ctx, px, py, T, T, col);
      pxRect(ctx, px + 1, py + 1, T - 2, 1, 'rgba(255, 240, 215, 0.14)');
      pxRect(ctx, px, py + T - 1, T, 1, 'rgba(12, 10, 14, 0.28)');
      pxRect(ctx, px + T - 1, py, 1, T, 'rgba(12, 10, 14, 0.22)');

      // Wall-base ambient shadows & dark-iron + forged-gold floor border inlay
      if (!isWalkableFloorBase(x, y - 1)) {
        pxRect(ctx, px, py, T, 3, 'rgba(10, 8, 12, 0.36)');
        pxRect(ctx, px, py + 3, T, 2, 'rgba(10, 8, 12, 0.18)');
        pxRect(ctx, px, py + 5, T, 2, 'rgba(10, 8, 12, 0.08)');
      }
      if (!isWalkableFloorBase(x - 1, y)) {
        pxRect(ctx, px, py, 3, T, 'rgba(10, 8, 12, 0.26)');
        pxRect(ctx, px + 2, py, 1, T, '#18151d');
        pxRect(ctx, px + 3, py, 1, T, '#d4a037');
      }
      if (!isWalkableFloorBase(x + 1, y)) {
        pxRect(ctx, px + T - 3, py, 3, T, 'rgba(10, 8, 12, 0.22)');
        pxRect(ctx, px + T - 3, py, 1, T, '#18151d');
        pxRect(ctx, px + T - 4, py, 1, T, '#d4a037');
      }
      if (!isWalkableFloorBase(x, y + 1)) {
        pxRect(ctx, px, py + T - 2, T, 1, '#18151d');
        pxRect(ctx, px, py + T - 3, T, 1, '#d4a037');
      }
    }
  }

  // Vertical Forged-Gold & Dark-Iron Mosaic Inlay Seams Separating West & East Wings from Central Hall
  for (const seamX of [7 * T - 1, 16 * T]) {
    pxRect(ctx, seamX, 7 * T, 1, 9 * T - 3, '#d4a037');
    pxRect(ctx, seamX + (seamX < 11 * T ? 1 : -1), 7 * T, 1, 9 * T - 3, 'rgba(24, 21, 29, 0.45)');
  }

  // 3. Elevated Hearth Dais Balustrades & 5-Tile Shaded Carved Stone Stairs (y = 6)
  drawBalustradeSpan(ctx, BALUSTRADE_TILES, 6);
  for (let s = 0; s < 4; s++) {
    const sy = 6 * T + s * 4;
    pxRect(ctx, 9 * T, sy, 5 * T, 3, s % 2 === 0 ? '#786b65' : '#655a55');
    pxRect(ctx, 9 * T, sy, 5 * T, 1, '#8c7e76');
    pxRect(ctx, 9 * T, sy + 3, 5 * T, 1, 'rgba(10, 8, 12, 0.36)');
  }

  // 4. Royal Crimson-Gold Runner Carpet (South Gatehouse -> Forging Dais -> Stairs -> Hearth)
  {
    const cx = 10 * T + 4;
    const cw = 3 * T - 8;
    const drawCarpetSeg = (sy: number, sh: number) => {
      pxRect(ctx, cx - 1, sy, cw + 2, sh, '#1c090d');
      pxRect(ctx, cx, sy, cw, sh, '#6e1018');
      pxRect(ctx, cx + 3, sy, cw - 6, sh, '#9e1b24');
      pxRect(ctx, cx + 1, sy, 2, sh, '#f5c84c');
      pxRect(ctx, cx + cw - 3, sy, 2, sh, '#f5c84c');
    };
    drawCarpetSeg(5 * T, 3 * T);
    drawCarpetSeg(15 * T, 4 * T);

    // Subtle stair shadows across northern stair carpet & central diamond embroidery
    for (let s = 0; s < 4; s++) {
      pxRect(ctx, cx - 1, 6 * T + s * 4 + 3, cw + 2, 1, 'rgba(16, 8, 12, 0.42)');
    }
    for (let ry = 15 * T; ry <= 18 * T; ry += T) {
      pxRect(ctx, Math.round(cx + cw / 2 - 2), ry + 6, 4, 4, '#d4a037');
      pxRect(ctx, Math.round(cx + cw / 2 - 1), ry + 7, 2, 2, '#fef08a');
    }
    // Stitched antique-gold carpet fringe cleanly above South Gatehouse Archway
    pxRect(ctx, cx, 18 * T + 12, cw, 2, '#f5c84c');
    for (let fx = cx + 2; fx < cx + cw - 2; fx += 4) {
      pxRect(ctx, fx, 18 * T + 14, 2, 2, '#d4a037');
    }
  }

  // 5. Tiered Octagonal Dark-Basalt & Forged-Gold Forging Dais Centered on (11.5*T, 11.5*T)
  {
    const ox = Math.round(11.5 * T);
    const oy = Math.round(11.5 * T);
    drawChamferedOctagon(ctx, ox + 2, oy + 4, 55, 50, 19, 'rgba(8, 6, 10, 0.36)');
    drawChamferedOctagon(ctx, ox, oy + 1, 54, 49, 18, '#17141c');
    drawChamferedOctagon(ctx, ox, oy, 53, 48, 18, '#3f373c');
    drawChamferedOctagon(ctx, ox, oy, 51, 46, 17, '#d4a037');
    drawChamferedOctagon(ctx, ox, oy, 49, 44, 16, '#2a2429');
    drawChamferedOctagon(ctx, ox, oy, 47, 42, 16, '#504648');
    // Inner raised forge hearthstone octagon ring
    drawChamferedOctagon(ctx, ox, oy + 1, 32, 29, 10, '#17141c');
    drawChamferedOctagon(ctx, ox, oy, 31, 28, 10, '#f5c84c');
    drawChamferedOctagon(ctx, ox, oy, 29, 26, 9, '#3a3338');
    drawChamferedOctagon(ctx, ox, oy, 22, 19, 7, '#473e42');
    // Inlaid diagonal forging lines inside central octagon
    drawPixelLine(ctx, ox - 20, oy - 14, ox + 20, oy + 14, 'rgba(212, 160, 55, 0.35)', 1);
    drawPixelLine(ctx, ox - 20, oy + 14, ox + 20, oy - 14, 'rgba(212, 160, 55, 0.35)', 1);
  }

  // 6. Recessed Molten Gold Conduit Static Trench Frames (Flow from Blast Hearth around Anvil & 4 Braziers)
  {
    const cx = 184; // 11*T + 8
    const leftX = 152; // 9*T + 8
    const rightX = 216; // 13*T + 8
    const topY = 152; // 9*T + 8
    const botY = 216; // 13*T + 8
    const drawTrenchH = (x1: number, x2: number, cy: number) => {
      pxRect(ctx, x1 - 4, cy - 4, x2 - x1 + 8, 8, '#17141c');
      pxRect(ctx, x1 - 3, cy - 3, x2 - x1 + 6, 6, '#362d30');
      pxRect(ctx, x1 - 2, cy - 2, x2 - x1 + 4, 4, '#9a3412');
    };
    const drawTrenchV = (cxPos: number, y1: number, y2: number) => {
      pxRect(ctx, cxPos - 4, y1 - 4, 8, y2 - y1 + 8, '#17141c');
      pxRect(ctx, cxPos - 3, y1 - 3, 6, y2 - y1 + 6, '#362d30');
      pxRect(ctx, cxPos - 2, y1 - 2, 4, y2 - y1 + 4, '#9a3412');
    };
    // North Hearth feeder down to loop top
    drawTrenchV(cx, 5 * T, topY);
    // Outer square/octagonal ring linking all 4 Braziers around Royal Anvil
    drawTrenchH(leftX, rightX, topY);
    drawTrenchH(leftX, rightX, botY);
    drawTrenchV(leftX, topY, botY);
    drawTrenchV(rightX, topY, botY);
    // Cross-spokes inward cleanly into carved inner forging octagon rim
    drawTrenchV(cx, topY, 168);
    drawTrenchV(cx, 200, botY);
    drawTrenchH(leftX, 165, 184);
    drawTrenchH(203, rightX, 184);
    // Cast bronze bridge grate plate where Stairs step crosses feeder conduit (y = 6)
    pxRect(ctx, cx - 6, 6 * T, 12, T, '#2d2428');
    pxRect(ctx, cx - 5, 6 * T, 10, T, '#5a4e46');
    for (let gy = 6 * T + 2; gy < 7 * T; gy += 4) {
      pxRect(ctx, cx - 4, gy, 8, 1, '#d4a037');
      pxRect(ctx, cx - 3, gy + 1, 6, 2, '#ea580c');
    }
  }

  // 7. North Dais Wall: Arched Iron-Grated Warm Windows, Velvet Banners & Pilasters
  drawWallPilaster(ctx, 115, 17, 23);
  drawFoundryNorthWindow(ctx, 129, 17, 11, 22);
  drawFoundryBanner(ctx, 148, 16);
  drawFoundryBanner(ctx, 220, 16);
  drawFoundryNorthWindow(ctx, 239, 17, 11, 22);
  drawWallPilaster(ctx, 253, 17, 23);

  // West & East Wing North Walls (x = 2..6 & x = 16..20, y = 5..6)
  drawWallPilaster(ctx, 36, 5 * T + 1, 23);
  drawFoundryNorthWindow(ctx, 54, 5 * T + 1, 12, 22);
  drawFoundryBanner(ctx, 76, 5 * T);
  drawWallPilaster(ctx, 109, 5 * T + 1, 23);

  drawWallPilaster(ctx, 259, 5 * T + 1, 23);
  drawFoundryBanner(ctx, 292, 5 * T);
  drawFoundryNorthWindow(ctx, 314, 5 * T + 1, 12, 22);
  drawWallPilaster(ctx, 332, 5 * T + 1, 23);

  // 8. Carved Basalt-Gold Plinths Under Blast Hearth & 4 Wing Stations + Guardian Medallions
  {
    const hx = 9 * T + 2;
    const hy = 3 * T + 2;
    const hw = 5 * T - 4;
    const hh = 2 * T - 3;
    drawCastShadowRect(ctx, hx, hy + 4, hw, hh - 2, 4, 4, 0.34);
    pxRect(ctx, hx, hy, hw, hh, '#17141c');
    pxRect(ctx, hx + 1, hy + 1, hw - 2, hh - 2, '#d4a037');
    pxRect(ctx, hx + 2, hy + 2, hw - 4, hh - 4, '#3d3438');
  }
  for (const [bx, by, trimCol, faceCol] of [
    [3, 7, '#f5c84c', '#3d3438'],
    [18, 7, '#38bdf8', '#2a3748'],
    [3, 13, '#d97706', '#3d2c22'],
    [18, 13, '#d4a037', '#3a3430'],
  ] as const) {
    const px = bx * T + 1;
    const py = by * T + 2;
    const pw = 2 * T - 2;
    const ph = 2 * T - 3;
    drawCastShadowRect(ctx, px, py + 4, pw, ph - 2, 3, 4, 0.3);
    pxRect(ctx, px, py, pw, ph, '#17141c');
    pxRect(ctx, px + 1, py + 1, pw - 2, ph - 2, trimCol);
    pxRect(ctx, px + 2, py + 2, pw - 4, ph - 5, faceCol);
    pxRect(ctx, px + 2, py + ph - 4, pw - 4, 2, '#241e22');
  }
  // Guardian Basalt & Gold Floor Medallions
  for (const [gx, gy, ringCol, innerCol] of [
    [14 * T + 8, 7 * T + 12, '#d4a037', '#4a3d42'],
    [5 * T + 8, 11 * T + 12, '#65a30d', '#34422a'],
    [17 * T + 8, 11 * T + 12, '#ea580c', '#452b22'],
  ] as const) {
    drawPixelEllipse(ctx, gx, gy, 11, 6, '#17141c');
    drawPixelEllipse(ctx, gx, gy, 10, 5, ringCol);
    drawPixelEllipse(ctx, gx, gy, 8, 3, innerCol);
  }

  // 9. South Carved Stone-and-Iron Exit Gatehouse Archway (11, 19) — NO "EXIT" text!
  {
    const ex = BLACKSMITH_EXIT_TILE.x * T;
    const ey = BLACKSMITH_EXIT_TILE.y * T;
    // Left & right carved stone-iron gate jambs framing threshold
    pxRect(ctx, ex - 6, ey, 6, T, '#17141c');
    pxRect(ctx, ex - 5, ey + 1, 4, T - 2, '#635854');
    pxRect(ctx, ex - 4, ey + 2, 2, T - 4, '#2b2433');
    pxRect(ctx, ex - 6, ey + 1, 5, 2, '#f5c84c');

    pxRect(ctx, ex + T, ey, 6, T, '#17141c');
    pxRect(ctx, ex + T + 1, ey + 1, 4, T - 2, '#635854');
    pxRect(ctx, ex + T + 2, ey + 2, 2, T - 4, '#2b2433');
    pxRect(ctx, ex + T + 1, ey + 1, 5, 2, '#f5c84c');

    // Deep recessed exit threshold mat with forged-gold keystone threshold bar
    pxRect(ctx, ex, ey, T, T, '#18151d');
    pxRect(ctx, ex + 1, ey + 1, T - 2, T - 1, '#3b1518');
    pxRect(ctx, ex + 2, ey + 2, T - 4, T - 3, '#6e1018');
    pxRect(ctx, ex + 1, ey, T - 2, 2, '#d4a037');
  }
}

function drawGratedMoltenConduits(ctx: CanvasRenderingContext2D, tick: number): void {
  const T = TILE_SIZE;
  const cx = 184;
  const leftX = 152;
  const rightX = 216;
  const topY = 152;
  const botY = 216;
  const flowShift = Math.floor(tick * 0.45) % 8;

  const drawMoltenH = (x1: number, x2: number, y: number) => {
    pxRect(ctx, x1 - 2, y - 2, x2 - x1 + 4, 4, '#c2410c');
    pxRect(ctx, x1 - 1, y - 1, x2 - x1 + 2, 2, '#f97316');
    for (let px = x1 - 2 + flowShift; px <= x2; px += 8) {
      pxRect(ctx, px, y - 1, 3, 2, '#fbbf24');
      pxRect(ctx, px + 1, y, 1, 1, '#fef9c3');
    }
    // Crisp 1px wrought-iron cross-grates ON TOP of molten channel
    for (let gx = x1; gx <= x2; gx += 4) {
      pxRect(ctx, gx, y - 3, 1, 6, '#18151d');
      pxRect(ctx, gx, y - 3, 1, 1, '#635854');
    }
  };

  const drawMoltenV = (x: number, y1: number, y2: number, skipCarpetY = false) => {
    for (let py = y1; py <= y2; py += 4) {
      if (skipCarpetY && py >= 6 * T && py < 7 * T) continue;
      const segH = Math.min(4, y2 - py + 1);
      pxRect(ctx, x - 2, py, 4, segH, '#c2410c');
      pxRect(ctx, x - 1, py, 2, segH, '#f97316');
    }
    for (let py = y1 + flowShift; py <= y2; py += 8) {
      if (skipCarpetY && py >= 6 * T && py < 7 * T) continue;
      pxRect(ctx, x - 1, py, 2, 3, '#fbbf24');
      pxRect(ctx, x, py + 1, 1, 1, '#fef9c3');
    }
    for (let gy = y1; gy <= y2; gy += 4) {
      if (skipCarpetY && gy >= 6 * T && gy < 7 * T) continue;
      pxRect(ctx, x - 3, gy, 6, 1, '#18151d');
      pxRect(ctx, x - 3, gy, 1, 1, '#635854');
    }
  };

  drawMoltenV(cx, 5 * T + 1, topY, true);
  drawMoltenH(leftX, rightX, topY);
  drawMoltenH(leftX, rightX, botY);
  drawMoltenV(leftX, topY, botY);
  drawMoltenV(rightX, topY, botY);
  drawMoltenV(cx, topY, 167);
  drawMoltenV(cx, 201, botY);
  drawMoltenH(leftX, 164, 184);
  drawMoltenH(204, rightX, 184);
}

function drawGrandBlastHearth(ctx: CanvasRenderingContext2D, tick: number): void {
  const T = TILE_SIZE;
  const cx = Math.round(11.5 * T); // 184
  const baseY = 5 * T - 2; // 78
  const pulse = Math.sin(tick * 0.14) > 0;
  const flicker = Math.round(Math.sin(tick * 0.22));

  // Crisp 3-ring pixel hearth glow spilling south toward Dais stairs
  drawPixelRadialGlow(ctx, cx, baseY + 6, 38, 18, 249, 115, 22, pulse ? 0.30 : 0.22, 4);

  // Towering riveted copper & antique-brass chimney flue up to top border (y = 1)
  pxRect(ctx, cx - 14, 1, 28, 36, '#17141c');
  pxRect(ctx, cx - 13, 2, 26, 34, '#6e3418');
  pxRect(ctx, cx - 12, 2, 10, 34, '#9a4a22');
  pxRect(ctx, cx - 10, 2, 4, 34, '#c26532');
  // Brass chimney bands & rivets
  for (const ry of [6, 16, 26]) {
    pxRect(ctx, cx - 15, ry, 30, 3, '#17141c');
    pxRect(ctx, cx - 14, ry + 1, 28, 2, '#d4a037');
    pxRect(ctx, cx - 12, ry + 1, 2, 1, '#fef08a');
    pxRect(ctx, cx + 10, ry + 1, 2, 1, '#fef08a');
  }

  // Monumental basalt-iron furnace arch housing (58px wide, centered on 184)
  pxRect(ctx, cx - 28, baseY - 46, 56, 46, '#17141c');
  pxRect(ctx, cx - 27, baseY - 45, 54, 44, '#473e42');
  pxRect(ctx, cx - 26, baseY - 44, 52, 12, '#5c5256');
  // Carved stepped stone buttresses flanking furnace
  for (const sx of [cx - 28, cx + 22]) {
    pxRect(ctx, sx, baseY - 40, 6, 38, '#2b242c');
    pxRect(ctx, sx + 1, baseY - 39, 4, 36, '#655a5e');
    pxRect(ctx, sx, baseY - 40, 6, 2, '#d4a037');
    pxRect(ctx, sx, baseY - 4, 6, 2, '#d4a037');
  }

  // Forged-gold Royal Crown Crest atop furnace arch
  pxRect(ctx, cx - 16, baseY - 48, 32, 6, '#17141c');
  pxRect(ctx, cx - 15, baseY - 47, 30, 4, '#d4a037');
  pxRect(ctx, cx - 12, baseY - 52, 4, 5, '#f5c84c');
  pxRect(ctx, cx - 2, baseY - 54, 4, 7, '#fde047');
  pxRect(ctx, cx + 8, baseY - 52, 4, 5, '#f5c84c');
  pxRect(ctx, cx - 1, baseY - 46, 2, 2, '#dc2626');

  // Arched furnace combustion maw + wrought-iron grate bars + roaring layered dragonfire
  pxRect(ctx, cx - 18, baseY - 32, 36, 28, '#17141c');
  pxRect(ctx, cx - 16, baseY - 34, 32, 4, '#d4a037');
  pxRect(ctx, cx - 15, baseY - 30, 30, 26, '#3b0712');
  // Fire layers (1px sharp tongues)
  pxRect(ctx, cx - 14, baseY - 26, 28, 22, '#991b1b');
  pxRect(ctx, cx - 12, baseY - 23 + flicker, 24, 19 - flicker, '#ea580c');
  pxRect(ctx, cx - 10, baseY - 19 - flicker, 20, 15 + flicker, '#f97316');
  pxRect(ctx, cx - 7, baseY - 14 + flicker, 14, 10 - flicker, '#fbbf24');
  pxRect(ctx, cx - 4, baseY - 10, 8, 6, '#fef9c3');
  // Iron grate vertical bars across maw
  for (let gx = cx - 12; gx <= cx + 12; gx += 6) {
    pxRect(ctx, gx, baseY - 30, 2, 26, '#18151d');
    pxRect(ctx, gx, baseY - 30, 1, 26, '#3f3742');
  }
  pxRect(ctx, cx - 16, baseY - 16, 32, 2, '#18151d');
  // Glowing spill lip into North conduit
  pxRect(ctx, cx - 6, baseY - 4, 12, 4, '#f97316');
  pxRect(ctx, cx - 3, baseY - 3, 6, 3, '#fef08a');

  // Left Flank (tile x=9): Stone Coal & Iron-Ore Hopper Bin
  {
    const bx = 9 * T + 2;
    const by = 4 * T - 2;
    pxRect(ctx, bx, by + 2, 16, 13, '#17141c');
    pxRect(ctx, bx + 1, by + 3, 14, 11, '#362e32');
    // Glowing coal & iron ore lumps
    pxRect(ctx, bx + 2, by, 12, 5, '#1f1c24');
    pxRect(ctx, bx + 3, by + 1, 4, 3, '#ea580c');
    pxRect(ctx, bx + 8, by, 4, 3, '#38bdf8');
    pxRect(ctx, bx + 5, by + 2, 3, 2, '#fbbf24');
  }

  // Right Flank (tile x=13): Stacked Gold/Steel Ingots & Forge Tongs Rack
  {
    const ix = 13 * T;
    const iy = 4 * T - 2;
    pxRect(ctx, ix, iy + 2, 14, 13, '#17141c');
    pxRect(ctx, ix + 1, iy + 3, 12, 11, '#4f443d');
    // Gold & steel ingots
    pxRect(ctx, ix + 2, iy + 1, 5, 3, '#f5c84c');
    pxRect(ctx, ix + 7, iy + 1, 5, 3, '#94a3b8');
    pxRect(ctx, ix + 4, iy - 2, 6, 3, '#fde047');
    // Vertical forging tongs
    pxRect(ctx, ix + 11, iy + 4, 2, 9, '#cbd5e1');
  }
}

function drawRoyalAnvilAssembly(ctx: CanvasRenderingContext2D, tick: number): void {
  const T = TILE_SIZE;
  const cx = 11 * T + 8; // 184
  const cy = 11 * T + 8; // 184
  const glow = Math.sin(tick * 0.16) > 0;

  drawPixelRadialGlow(ctx, cx, cy - 6, 18, 12, 251, 146, 60, glow ? 0.24 : 0.15, 3);
  drawCastShadowRect(ctx, cx - 10, cy - 2, 20, 11, 3, 4, 0.35);

  // Carved Basalt & Gold Anvil Plinth + Seasoned Iron-Banded Oak Block
  pxRect(ctx, cx - 10, cy - 2, 20, 10, '#17141c');
  pxRect(ctx, cx - 9, cy - 1, 18, 8, '#6e3b1b');
  pxRect(ctx, cx - 8, cy, 16, 4, '#92400e');
  pxRect(ctx, cx - 9, cy + 4, 18, 2, '#d4a037');
  pxRect(ctx, cx - 9, cy + 1, 18, 1, '#334155');

  // Heavy Cel-Shaded Wrought-Steel Royal Anvil (horn right, heel left)
  pxRect(ctx, cx - 8, cy - 7, 16, 6, '#17141c');
  pxRect(ctx, cx - 7, cy - 11, 14, 5, '#17141c');
  pxRect(ctx, cx + 6, cy - 10, 5, 3, '#17141c');
  pxRect(ctx, cx - 9, cy - 10, 4, 2, '#17141c');
  pxRect(ctx, cx - 5, cy - 6, 10, 4, '#475569');
  pxRect(ctx, cx - 8, cy - 10, 18, 4, '#64748b');
  pxRect(ctx, cx - 7, cy - 10, 14, 2, '#cbd5e1');
  pxRect(ctx, cx + 7, cy - 9, 3, 2, '#94a3b8');

  // Half-forged glowing sword blade & enchanted hammer atop anvil
  pxRect(ctx, cx - 4, cy - 12, 9, 2, glow ? '#fbbf24' : '#f97316');
  pxRect(ctx, cx - 2, cy - 12, 5, 1, '#fef9c3');
  // Masterwork Hammer tilted on left shoulder
  pxRect(ctx, cx - 7, cy - 15, 5, 3, '#17141c');
  pxRect(ctx, cx - 6, cy - 14, 3, 2, '#f5c84c');
  pxRect(ctx, cx - 4, cy - 13, 2, 5, '#78350f');
  // Iron smithing tongs leaning right
  pxRect(ctx, cx + 7, cy - 1, 2, 7, '#94a3b8');
}

function drawStackArmoryGallery(ctx: CanvasRenderingContext2D, tick: number): void {
  const T = TILE_SIZE;
  const x = 3 * T + 2; // 50
  const y = 7 * T + 1; // 113
  const glint = tick % 28 < 7;

  // Oak Weapon & Trophy Display Backdrop
  pxRect(ctx, x + 2, y - 4, 24, 22, '#17141c');
  pxRect(ctx, x + 3, y - 3, 22, 20, '#593012');
  pxRect(ctx, x + 4, y - 2, 20, 18, '#78350f');
  pxRect(ctx, x + 3, y - 4, 22, 2, '#d4a037');

  // Center Gold-Framed Royal Heraldic Shield & Crossed Weapons
  pxRect(ctx, x + 10, y - 1, 8, 9, '#17141c');
  pxRect(ctx, x + 11, y, 6, 7, '#1d4ed8');
  pxRect(ctx, x + 14, y, 3, 4, '#9e1b24');
  pxRect(ctx, x + 11, y + 4, 3, 3, '#9e1b24');
  pxRect(ctx, x + 11, y + 3, 6, 1, '#f5c84c');
  pxRect(ctx, x + 13, y, 2, 7, '#f5c84c');

  // Broadsword, Halberd & Battleaxe along rack bars
  pxRect(ctx, x + 5, y + 2, 2, 11, '#e2e8f0');
  pxRect(ctx, x + 4, y + 11, 4, 1, '#f5c84c');
  pxRect(ctx, x + 21, y + 1, 2, 12, '#cbd5e1');
  pxRect(ctx, x + 19, y + 2, 3, 4, '#94a3b8');

  // Left & Right Full-Plate Armor Mannequins (Steel + Gold Trim + Crimson Plumes)
  for (const [mx, shimmer] of [
    [x + 1, glint],
    [x + 21, !glint && tick % 28 > 14],
  ] as const) {
    // Stand & armored torso + pauldrons + helm + crimson plume
    pxRect(ctx, mx, y + 8, 6, 13, '#17141c');
    pxRect(ctx, mx + 2, y + 6, 2, 2, '#dc2626'); // plume
    pxRect(ctx, mx + 1, y + 8, 4, 4, '#cbd5e1'); // helm
    pxRect(ctx, mx + 1, y + 12, 4, 5, '#94a3b8'); // breastplate
    pxRect(ctx, mx + 1, y + 13, 4, 1, '#f5c84c'); // gold belt/trim
    pxRect(ctx, mx + 2, y + 17, 2, 3, '#64748b'); // greaves
    if (shimmer) pxRect(ctx, mx + 1, y + 9, 2, 2, '#ffffff');
  }

  // Open Ingot Chest in front-center with Gold & Silver-Blue Mithril Bars
  pxRect(ctx, x + 8, y + 15, 12, 9, '#17141c');
  pxRect(ctx, x + 9, y + 16, 10, 7, '#6e3b1b');
  pxRect(ctx, x + 9, y + 15, 10, 2, '#d4a037');
  pxRect(ctx, x + 10, y + 17, 4, 2, '#fde047'); // gold bar
  pxRect(ctx, x + 14, y + 17, 4, 2, '#7dd3fc'); // mithril bar
}

function drawMechanicalBellowsAndGears(ctx: CanvasRenderingContext2D, tick: number): void {
  const T = TILE_SIZE;
  const x = 3 * T + 2;
  const y = 13 * T + 1;
  const cycle = Math.sin(tick * 0.14);
  const squeeze = Math.round((cycle + 1) * 1.5); // 0..3 px compression

  // Horizontal Wrought-Iron Waterwheel Drive Shaft Piercing West Wall (x = 1*T .. 3*T)
  const axleY = y + 12;
  pxRect(ctx, T + 4, axleY - 5, 28, 11, '#17141c');
  pxRect(ctx, T + 6, axleY - 3, 24, 7, '#475569');
  pxRect(ctx, T + 6, axleY - 2, 24, 2, '#94a3b8');

  // 2 Interlocking Rotating Cogwheels Driven by the Exterior Canal Waterwheel
  const drawCog = (gx: number, gy: number, r: number, phase: number) => {
    drawPixelEllipse(ctx, gx + 1, gy + 2, r + 1, r + 1, 'rgba(10, 8, 12, 0.38)');
    drawPixelEllipse(ctx, gx, gy, r + 1, r + 1, '#17141c');
    drawPixelEllipse(ctx, gx, gy, r - 1, r - 1, '#64748b');
    drawPixelEllipse(ctx, gx, gy, Math.max(2, r - 3), Math.max(2, r - 3), '#d4a037');
    drawPixelEllipse(ctx, gx, gy, 2, 2, '#17141c');
    const a = tick * 0.08 + phase;
    for (let k = 0; k < 6; k++) {
      const ang = a + (k * Math.PI) / 3;
      const tx = Math.round(gx + Math.cos(ang) * r);
      const ty = Math.round(gy + Math.sin(ang) * r);
      pxRect(ctx, tx - 1, ty - 1, 2, 2, '#cbd5e1');
    }
  };
  drawCog(T + 11, axleY - 1, 7, 0);
  drawCog(T + 22, axleY - 6, 5, 0.52);

  // Brass Eccentric Crank Linkage Pushing Upper Oak Paddle of Bellows
  const crankY = axleY - 2 + Math.round(cycle * 2);
  drawPixelLine(ctx, T + 22, crankY, x + 7, y + 6 + squeeze, '#f5c84c', 2);

  // Giant Pleated Oak, Crimson-Leather & Riveted-Brass Bellows
  drawCastShadowRect(ctx, x + 3, y + 18, 22, 6, 2, 2, 0.30);
  pxRect(ctx, x + 3, y + 3 + squeeze, 19, 17 - squeeze, '#17141c');
  // Bottom stationary oak board
  pxRect(ctx, x + 4, y + 16, 17, 4, '#593012');
  pxRect(ctx, x + 5, y + 16, 15, 2, '#92400e');
  // Pleated dark-crimson leather folds
  for (let p = 0; p < 3; p++) {
    const py = y + 7 + squeeze + p * 3;
    if (py < y + 16) {
      pxRect(ctx, x + 5, py, 14, 2, p % 2 === 0 ? '#7f1d1d' : '#450a0a');
    }
  }
  // Top oak paddle + riveted brass plate
  pxRect(ctx, x + 4, y + 3 + squeeze, 17, 4, '#78350f');
  pxRect(ctx, x + 5, y + 4 + squeeze, 15, 2, '#b45309');
  pxRect(ctx, x + 8, y + 4 + squeeze, 8, 2, '#f5c84c');
  // Tapered wrought-iron & brass nozzle blowing east toward Central Forge
  pxRect(ctx, x + 21, y + 10, 6, 6, '#17141c');
  pxRect(ctx, x + 21, y + 11, 5, 4, '#94a3b8');
  pxRect(ctx, x + 25, y + 11, 2, 4, '#d4a037');
  if (cycle > 0.2) {
    pxRect(ctx, x + 28, y + 12, 3, 2, '#fef08a');
  }
}

function drawQuenchBath25D(ctx: CanvasRenderingContext2D, tick: number): void {
  const T = TILE_SIZE;
  const x = 18 * T + 2;
  const y = 7 * T + 1;
  const claimed = Boolean(getRoyalCrests().steel);
  const pulse = Math.sin(tick * 0.12) > 0;

  drawPixelRadialGlow(ctx, x + 13, y + 11, 16, 11, 56, 189, 248, 0.20, 3);

  // Carved Dark-Limestone Basin + Gold Lion Crest
  pxRect(ctx, x + 1, y + 2, 24, 19, '#17141c');
  pxRect(ctx, x + 2, y + 3, 22, 17, '#7d706a');
  pxRect(ctx, x + 3, y + 4, 20, 14, '#5a504d');
  // Gold lion spout relief along back rim
  pxRect(ctx, x + 10, y + 1, 8, 5, '#17141c');
  pxRect(ctx, x + 11, y + 2, 6, 3, '#f5c84c');
  pxRect(ctx, x + 13, y + 4, 2, 3, '#38bdf8');
  // Clear layered azure mineral quench water + animated 1px ripples
  pxRect(ctx, x + 4, y + 6, 18, 10, '#0369a1');
  pxRect(ctx, x + 5, y + 7, 16, 8, '#0284c7');
  pxRect(ctx, x + 7, y + 8, 12, 5, '#38bdf8');
  const rx = x + 6 + (Math.floor(tick * 0.35) % 8);
  pxRect(ctx, rx, y + 9, 4, 1, '#e0f2fe');
  pxRect(ctx, x + 14 - (Math.floor(tick * 0.25) % 6), y + 12, 5, 1, '#bae6fd');

  // Royal Crest of Steel Front Seal
  pxRect(ctx, x + 11, y + 17, 6, 4, '#17141c');
  pxRect(ctx, x + 12, y + 18, 4, 2, claimed ? '#4ade80' : pulse ? '#fde047' : '#d4a037');

  // Side rack of freshly quenched steaming blades (top-right inside trough plinth)
  pxRect(ctx, x + 22, y + 4, 5, 16, '#17141c');
  pxRect(ctx, x + 23, y + 5, 3, 14, '#78350f');
  pxRect(ctx, x + 24, y + 2, 2, 9, '#e0f2fe');
  pxRect(ctx, x + 23, y + 10, 4, 1, '#f5c84c');
}

function drawMasterWhetstone25D(ctx: CanvasRenderingContext2D, tick: number): void {
  const T = TILE_SIZE;
  const x = 18 * T + 2;
  const y = 13 * T + 1;
  const spinStep = Math.floor(tick * 0.3) % 4;
  const pedal = Math.round(Math.sin(tick * 0.25));

  // Craftsman's Oak Bench + Iron Hammer & Files (right side)
  pxRect(ctx, x + 14, y + 4, 12, 16, '#17141c');
  pxRect(ctx, x + 15, y + 5, 10, 14, '#78350f');
  pxRect(ctx, x + 16, y + 6, 8, 9, '#a66734');
  pxRect(ctx, x + 17, y + 7, 3, 5, '#cbd5e1');
  pxRect(ctx, x + 21, y + 8, 2, 6, '#e5b84b');

  // Oak Grindstone A-Frame + Animated Treadle Foot Pedal
  pxRect(ctx, x + 1, y + 11, 14, 10, '#17141c');
  pxRect(ctx, x + 2, y + 12, 12, 8, '#593012');
  pxRect(ctx, x + 4, y + 19 + pedal, 7, 3, '#92400e');

  // Detailed Rotating Sandstone Wheel (1px pixel circle + spinning grain)
  const wx = x + 8;
  const wy = y + 8;
  drawPixelEllipse(ctx, wx, wy, 7, 7, '#17141c');
  drawPixelEllipse(ctx, wx, wy, 6, 6, '#a8a29e');
  drawPixelEllipse(ctx, wx, wy, 5, 5, '#cbd5e1');
  drawPixelEllipse(ctx, wx, wy, 2, 2, '#475569');
  pxRect(ctx, wx + (spinStep === 0 ? -3 : spinStep === 2 ? 2 : 0), wy - 3, 2, 2, '#e2e8f0');
  pxRect(ctx, wx + (spinStep === 1 ? 3 : -2), wy + 2, 2, 2, '#94a3b8');
  pxRect(ctx, wx - 1, wy - 1, 2, 2, '#d4a037');

  // Oak Water Cooling Bucket beside frame
  pxRect(ctx, x + 1, y + 16, 6, 6, '#17141c');
  pxRect(ctx, x + 2, y + 17, 4, 4, '#92400e');
  pxRect(ctx, x + 2, y + 17, 4, 2, '#38bdf8');

  // Crisp 1px animated sharpening sparks
  const sx = x + 11 + (tick % 3);
  const sy = y + 4 - (tick % 4);
  pxRect(ctx, sx, sy, 2, 2, '#fef08a');
  pxRect(ctx, sx + 2, sy + 2, 1, 1, '#fb923c');
}

function drawCarvedIronBrazier(ctx: CanvasRenderingContext2D, bx: number, by: number, tick: number): void {
  const T = TILE_SIZE;
  const cx = bx * T + 8;
  const baseY = by * T + 13;
  const flick = Math.round(Math.sin(tick * 0.24 + bx * 1.9 + by));

  // Crisp 3-ring pixel firelight (zero soft-blur circles)
  drawPixelRadialGlow(ctx, cx, baseY - 10, 16, 11, 249, 115, 22, 0.26, 3);
  drawPixelEllipse(ctx, cx + 1, baseY + 1, 6, 2, 'rgba(10, 8, 12, 0.36)');

  // Carved wrought-iron tripod feet & forged-gold bowl rim
  pxRect(ctx, cx - 5, baseY - 2, 2, 3, '#17141c');
  pxRect(ctx, cx + 3, baseY - 2, 2, 3, '#17141c');
  pxRect(ctx, cx - 1, baseY - 3, 2, 4, '#362e38');
  pxRect(ctx, cx - 6, baseY - 9, 12, 7, '#17141c');
  pxRect(ctx, cx - 5, baseY - 8, 10, 5, '#332c38');
  pxRect(ctx, cx - 6, baseY - 10, 12, 2, '#d4a037');
  pxRect(ctx, cx - 4, baseY - 10, 8, 1, '#f5c84c');

  // Layered 1px fire flame
  pxRect(ctx, cx - 4, baseY - 14 + flick, 8, 5, '#ea580c');
  pxRect(ctx, cx - 3, baseY - 17 + flick, 6, 7 - Math.max(0, flick), '#f97316');
  pxRect(ctx, cx - 2, baseY - 16, 4, 5, '#fbbf24');
  pxRect(ctx, cx - 1, baseY - 15 + flick, 2, 3, '#fef9c3');
}

function drawStoneIronPillar(ctx: CanvasRenderingContext2D, lx: number, ly: number): void {
  const T = TILE_SIZE;
  const cx = lx * T + 8;
  const by = ly * T + 14;
  drawPixelLine(ctx, cx + 4, by - 1, cx + 13, by + 5, 'rgba(10, 8, 12, 0.32)', 6);
  // Base plinth
  pxRect(ctx, cx - 7, by - 4, 14, 5, '#17141c');
  pxRect(ctx, cx - 6, by - 3, 12, 3, '#5a504d');
  pxRect(ctx, cx - 6, by - 5, 12, 2, '#d4a037');
  // Fluted basalt shaft + wrought-iron rings
  pxRect(ctx, cx - 5, by - 25, 10, 20, '#17141c');
  pxRect(ctx, cx - 4, by - 24, 8, 19, '#695e5a');
  pxRect(ctx, cx - 2, by - 24, 1, 19, '#463e3c');
  pxRect(ctx, cx + 1, by - 24, 1, 19, '#463e3c');
  pxRect(ctx, cx - 5, by - 16, 10, 2, '#27222b');
  pxRect(ctx, cx - 5, by - 15, 10, 1, '#f5c84c');
  // Carved forged-gold capital
  pxRect(ctx, cx - 7, by - 29, 14, 4, '#17141c');
  pxRect(ctx, cx - 6, by - 28, 12, 2, '#f5c84c');
  pxRect(ctx, cx - 7, by - 27, 2, 2, '#d4a037');
  pxRect(ctx, cx + 5, by - 27, 2, 2, '#d4a037');
  pxRect(ctx, cx - 5, by - 26, 10, 2, '#7d706a');
}

function drawFoundryProps25D(ctx: CanvasRenderingContext2D, tick: number): void {
  const T = TILE_SIZE;

  // 1. Stepped Diagonal Warm Amber Light Shafts Streaming from Arched Iron-Grated Windows
  for (let i = 0; i < 20; i++) {
    const sy = 3 * T + i * 3;
    pxRect(ctx, Math.round(7.4 * T) + i, sy, 12, 2, 'rgba(253, 224, 71, 0.08)');
    pxRect(ctx, Math.round(14.3 * T) + i, sy, 12, 2, 'rgba(253, 224, 71, 0.08)');
    pxRect(ctx, Math.round(2.8 * T) + Math.floor(i * 0.7), 7 * T + i * 3, 14, 2, 'rgba(251, 191, 36, 0.07)');
    pxRect(ctx, Math.round(19.0 * T) + Math.floor(i * 0.7), 7 * T + i * 3, 14, 2, 'rgba(251, 191, 36, 0.07)');
  }

  // 2. Animated Molten Conduits + Iron Grates Under Octagonal Dais
  drawGratedMoltenConduits(ctx, tick);

  // 3. Six Forged Basalt-Iron Pillars (draw upper row before central props for clean 3/4 layering)
  drawStoneIronPillar(ctx, HALL_PILLARS[0][0], HALL_PILLARS[0][1]);
  drawStoneIronPillar(ctx, HALL_PILLARS[2][0], HALL_PILLARS[2][1]);

  // 4. Grand Blast Hearth & 4 Wing Stations
  drawGrandBlastHearth(ctx, tick);
  drawStackArmoryGallery(ctx, tick);
  drawQuenchBath25D(ctx, tick);
  drawMechanicalBellowsAndGears(ctx, tick);
  drawMasterWhetstone25D(ctx, tick);

  // 5. Four Corner Carved Wrought-Iron Braziers & Central Royal Anvil
  drawCarvedIronBrazier(ctx, FOUNDRY_BRAZIERS[0][0], FOUNDRY_BRAZIERS[0][1], tick);
  drawCarvedIronBrazier(ctx, FOUNDRY_BRAZIERS[1][0], FOUNDRY_BRAZIERS[1][1], tick);
  drawRoyalAnvilAssembly(ctx, tick);
  drawCarvedIronBrazier(ctx, FOUNDRY_BRAZIERS[2][0], FOUNDRY_BRAZIERS[2][1], tick);
  drawCarvedIronBrazier(ctx, FOUNDRY_BRAZIERS[3][0], FOUNDRY_BRAZIERS[3][1], tick);

  // 6. Lower Foundry & Foyer Pillars
  drawStoneIronPillar(ctx, HALL_PILLARS[1][0], HALL_PILLARS[1][1]);
  drawStoneIronPillar(ctx, HALL_PILLARS[3][0], HALL_PILLARS[3][1]);
  drawStoneIronPillar(ctx, HALL_PILLARS[4][0], HALL_PILLARS[4][1]);
  drawStoneIronPillar(ctx, HALL_PILLARS[5][0], HALL_PILLARS[5][1]);

  // 7. Subtle Animated Golden Chevron Indicator inside Carved Exit Gatehouse (NO "EXIT" text)
  {
    const ex = BLACKSMITH_EXIT_TILE.x * T + 8;
    const bob = Math.round(Math.sin(tick * 0.12));
    const ey = BLACKSMITH_EXIT_TILE.y * T + 6 + bob;
    pxRect(ctx, ex - 3, ey, 6, 1, '#fef08a');
    pxRect(ctx, ex - 2, ey + 1, 4, 1, '#f5c84c');
    pxRect(ctx, ex - 1, ey + 2, 2, 1, '#d4a037');
  }
}

export function renderBlacksmithScene(
  ctx: CanvasRenderingContext2D,
  tick: number,
  pmdAnimator?: PokemonPMDAnimator,
  _playerTileY = 12,
): void {
  const W = BLACKSMITH_COLS * TILE_SIZE;
  const H = BLACKSMITH_ROWS * TILE_SIZE;
  if (typeof document !== 'undefined') {
    if (!bgCache) {
      bgCache = document.createElement('canvas');
      bgCache.width = W;
      bgCache.height = H;
      const octx = bgCache.getContext('2d');
      if (octx) drawStaticFoundryShell(octx);
    }
    ctx.drawImage(bgCache, 0, 0);
  } else {
    drawStaticFoundryShell(ctx);
  }

  drawFoundryProps25D(ctx, tick);
  drawKingdomGuardians(ctx, GUARDIANS, tick, pmdAnimator);
  renderKingdomWaves(ctx, 'kingdom-blacksmith', 11.5, 11.5);
}

export function renderBlacksmithOverhead(
  ctx: CanvasRenderingContext2D,
  tick: number,
  _playerTileY = 12,
): void {
  const T = TILE_SIZE;

  // 1. Rising 1px Forged Embers drifting cleanly above Blast Hearth & Royal Anvil
  for (let i = 0; i < 14; i++) {
    const isHearth = i < 8;
    const originX = isHearth ? 11.5 * T + ((i * 7) % 24) - 12 : 11.5 * T + ((i * 5) % 16) - 8;
    const spanY = isHearth ? 34 : 28;
    const progress = (tick * (0.35 + (i % 3) * 0.12) + i * 7) % spanY;
    const ex = Math.round(originX + Math.sin(tick * 0.08 + i) * 3);
    const ey = Math.round((isHearth ? 4.8 * T : 11.2 * T) - progress);
    if (!isWalkableFloorBase(Math.floor(ex / T), Math.floor(ey / T))) continue;
    const alpha = Math.max(0.2, 0.85 - progress / spanY);
    const col = i % 3 === 0 ? `rgba(254, 240, 138, ${alpha.toFixed(2)})` : `rgba(251, 146, 60, ${alpha.toFixed(2)})`;
    pxRect(ctx, ex, ey, i % 4 === 0 ? 2 : 1, i % 4 === 0 ? 2 : 1, col);
  }

  // 2. Periodic Rising 1px Mist-White Steam Wisps above East Wing Quench Bath (18..19, 7..8)
  for (let i = 0; i < 6; i++) {
    const progress = (tick * 0.25 + i * 5.5) % 22;
    const sx = Math.round(18.3 * T + ((i * 5) % 18) + Math.sin(tick * 0.07 + i) * 2);
    const sy = Math.round(7.6 * T - progress);
    const alpha = Math.max(0.12, 0.65 - progress / 24);
    pxRect(ctx, sx, sy, 2, 2, `rgba(224, 242, 254, ${alpha.toFixed(2)})`);
  }
}
