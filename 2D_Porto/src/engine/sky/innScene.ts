import type { PokemonPMDAnimator } from '../pokemonPMDAnimator';
import {
  SKY_PLUMES_META,
  getSkyPlumes,
  type SkyInteriorProp,
  type SkyPlumeKey,
} from '../skyInteriorShared';
import {
  drawSkyGuardians,
  renderSkyWaves,
  type SkyGuardianPlacement,
} from './skySceneBase';
import {
  drawCastShadowRect,
  drawPixelEllipse,
  drawPixelLine,
  drawPixelRadialGlow,
  pxRect,
} from '../skyCastle/skyCastleArtHelpers';
import { TILE_SIZE } from '../sprites';
import { drawPixelText } from '../devScene';
import type { Dir } from '../types';

export const INN_COLS = 31;
export const INN_ROWS = 25;
export const INN_FRAME_BG = '#120B08';
export const INN_SPAWN: { x: number; y: number; dir: Dir } = { x: 15, y: 22, dir: 'up' };
export const INN_EXIT_TILE = { x: 15, y: 24 };

export interface InnLabelSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  lift?: number;
  anchorBelow?: boolean;
  belowOffset?: number;
  proximity?: boolean;
}

export const INN_LABELS: Record<string, InnLabelSpec> = {
  'hearth-fireplace': { x: 13, y: 3, w: 5, h: 2, lift: 0.45, proximity: true },
  latias: { x: 15, y: 5, w: 1, h: 1, anchorBelow: true, belowOffset: 0.22, proximity: true },
  'tea-counter': { x: 4, y: 9, w: 2, h: 2, lift: 0.55, proximity: true },
  'mentoring-board': { x: 25, y: 9, w: 2, h: 2, lift: 0.55, proximity: true },
  phoenixmon: { x: 6, y: 13, w: 1, h: 1, anchorBelow: true, belowOffset: 0.22, proximity: true },
  zhuqiaomon: { x: 24, y: 13, w: 1, h: 1, anchorBelow: true, belowOffset: 0.22, proximity: true },
  'tea-kettle-pedestal': { x: 15, y: 13, w: 1, h: 1, lift: 1.0, proximity: true },
  'fellowship-table': { x: 4, y: 16, w: 2, h: 2, lift: 0.55, proximity: true },
  'inn-guestbook': { x: 25, y: 16, w: 2, h: 2, lift: 0.55, proximity: true },
};

export const INN_PROPS: SkyInteriorProp[] = [
  {
    id: 'latias',
    kind: 'npc',
    x: 15,
    y: 5,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'sky:inn:latias' },
    label: '💖 Latias · Hearth Host',
    style: 'sky-inn',
    scrollTarget: 'inn-trial',
    hint: 'Latias welcomes travellers across the clouds! Serve all 3 Sky-Berry Tavern Orders below to claim the Plume of Hearth.',
  },
  {
    id: 'hearth-fireplace',
    kind: 'prop',
    x: 13,
    y: 3,
    w: 5,
    h: 2,
    target: { type: 'event', name: 'sky:inn:hearth' },
    label: '🔥 Oak Hearth & Sky-Kettle',
    style: 'sky-inn',
    scrollTarget: 'inn-trial',
    hint: 'Monumental brick Oak Hearth warming spiced sky-berry tea and cloud pastries beside Avalon’s southwest waterfall.',
  },
  {
    id: 'tea-counter',
    kind: 'prop',
    x: 4,
    y: 9,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'sky:inn:tea' },
    label: '🍵 Sky-Berry Tea Bar',
    style: 'sky-inn',
    scrollTarget: 'inn-trial',
    hint: 'Carved oak tea counter steeping aromatic sky-berry infusions that restore weary travelers to 100% vitality.',
  },
  {
    id: 'mentoring-board',
    kind: 'prop',
    x: 25,
    y: 9,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'sky:inn:mentoring' },
    label: '📋 Writing Desk & Sky Map',
    style: 'sky-inn',
    scrollTarget: 'inn-lore',
    hint: 'Lodge parchment desk inscribed with scenic flight routes, harvest dates, and sky-ship captain logs.',
  },
  {
    id: 'phoenixmon',
    kind: 'npc',
    x: 6,
    y: 13,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'sky:inn:phoenixmon' },
    label: '🦅 Phoenixmon · Hearth Sage',
    style: 'sky-inn',
    scrollTarget: 'inn-lore',
    hint: 'Four golden wings radiate gentle hearth warmth — guarding travellers resting before Citadel challenges.',
  },
  {
    id: 'zhuqiaomon',
    kind: 'npc',
    x: 24,
    y: 13,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'sky:inn:zhuqiaomon' },
    label: '🔥 Zhuqiaomon · Crimson Host',
    style: 'sky-inn',
    scrollTarget: 'inn-lore',
    hint: 'Sovereign Crimson Bird tending eternal hearth embers so no explorer in Avalon ventures out cold.',
  },
  {
    id: 'tea-kettle-pedestal',
    kind: 'prop',
    x: 15,
    y: 13,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'sky:inn:kettle' },
    label: '🫖 Brass Samovar Lounge',
    style: 'sky-inn',
    scrollTarget: 'inn-trial',
    hint: 'Serve every hearth order in sequence (01 → 03) around the brass Samovar to unlock the Plume of Hearth.',
  },
  {
    id: 'fellowship-table',
    kind: 'prop',
    x: 4,
    y: 16,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'sky:inn:table' },
    label: '🥐 Glass Pastry Showcase',
    style: 'sky-inn',
    scrollTarget: 'inn-lore',
    hint: 'Warm illuminated glass showcase filled with toasted brioche, croissants & sky-berry tarts for hungry adventurers.',
  },
  {
    id: 'inn-guestbook',
    kind: 'prop',
    x: 25,
    y: 16,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'sky:inn:guestbook' },
    label: '📖 Avalon Guestbook Podium',
    style: 'sky-inn',
    scrollTarget: 'inn-plumes-ledger',
    hint: 'Open parchment ledger with brass quill tracking all 6 Celestial Plumes earned across Sky Castle Avalon.',
  },
  {
    id: 'exit',
    kind: 'exit',
    x: 15,
    y: 24,
    w: 1,
    h: 1,
    target: { type: 'place', id: 'sky-castle' },
    label: 'Exit',
    style: 'sky-inn',
    hideLabel: true,
  },
];

const GUARDIANS: SkyGuardianPlacement[] = [
  { kind: 'pmd', id: 'latias', tx: 15, ty: 5, facing: 'down', scaleFactor: 0.90, fallbackColor: '#f43f5e' },
  { kind: 'digimon', id: 'phoenixmon', tx: 6, ty: 13, facing: 'right', scaleFactor: 0.85, fallbackColor: '#fbbf24' },
  { kind: 'digimon', id: 'zhuqiaomon', tx: 24, ty: 13, facing: 'left', scaleFactor: 0.85, fallbackColor: '#ef4444' },
];

// Four Carved Tudor Oak Beams / Posts with Brass Capitals & Warm Hanging Lanterns
const TUDOR_POSTS: ReadonlyArray<readonly [number, number]> = [
  [10, 10],
  [20, 10],
  [10, 16],
  [20, 16],
];

// Twin South Café Foyer Round Oak Tables (extending Sky Café ambiance indoors)
const CAFE_TABLES: ReadonlyArray<{ x: number; y: number; w: number; cloth: 'cream' | 'crimson' }> = [
  { x: 10, y: 20, w: 2, cloth: 'cream' },
  { x: 19, y: 20, w: 2, cloth: 'crimson' },
];

// Twin Entry Vestibule Brass Lantern Pedestals
const ENTRY_LANTERNS: ReadonlyArray<readonly [number, number]> = [
  [13, 22],
  [17, 22],
];

function isWalkableFloorBase(x: number, y: number): boolean {
  // Raised North Hearth Dais (y = 3..5, x = 10..20)
  if (y >= 3 && y <= 5 && x >= 10 && x <= 20) return true;
  // Wide 5-tile Wooden Hearth Staircase (y = 6, x = 13..17)
  if (y === 6 && x >= 13 && x <= 17) return true;
  // Hearth Antechamber Neck (y = 7..8, x = 10..20)
  if (y >= 7 && y <= 8 && x >= 10 && x <= 20) return true;
  // Wide Main Tudor Timber Hall + West & East Parlor Wings (y = 9..17, x = 2..28)
  if (y >= 9 && y <= 17 && x >= 2 && x <= 28) return true;
  // Cozy South Café Foyer Lounge (y = 18..22, x = 8..22)
  if (y >= 18 && y <= 22 && x >= 8 && x <= 22) return true;
  // South Entry Vestibule (y = 23, x = 13..17)
  if (y === 23 && x >= 13 && x <= 17) return true;
  // Exit threshold tile
  if (x === INN_EXIT_TILE.x && y === INN_EXIT_TILE.y) return true;
  return false;
}

function isInsideInnShell(x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= INN_COLS || y >= INN_ROWS) return false;
  if (isWalkableFloorBase(x, y)) return true;
  // South Entry Double-Door Jambs at y = 24
  if (y === 24 && x >= 11 && x <= 19) return true;
  // Thick 3/4 cutaway mahogany wall shell: 3 tiles north (dy=1..3), 2 tiles sides (dx=-2..2), 1 tile south
  for (let dy = -1; dy <= 3; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      if (isWalkableFloorBase(x + dx, y + dy)) {
        if (y === 0 && (x <= 8 || x >= 22)) return false;
        if (y === 6 && (x === 0 || x === 30)) return false;
        return true;
      }
    }
  }
  return false;
}

export function createInnCollision(): Uint8Array {
  const coll = new Uint8Array(INN_COLS * INN_ROWS);
  coll.fill(1);
  const open = (x: number, y: number) => {
    if (x >= 0 && y >= 0 && x < INN_COLS && y < INN_ROWS) {
      coll[y * INN_COLS + x] = 0;
    }
  };
  const block = (x: number, y: number) => {
    if (x >= 0 && y >= 0 && x < INN_COLS && y < INN_ROWS) {
      coll[y * INN_COLS + x] = 1;
    }
  };

  for (let y = 0; y < INN_ROWS; y++) {
    for (let x = 0; x < INN_COLS; x++) {
      if (isWalkableFloorBase(x, y)) open(x, y);
    }
  }

  // Monumental North Brick Oak Hearth (13..17, 3..4) & Guardians + Center Samovar
  for (let y = 3; y <= 4; y++) {
    for (let x = 13; x <= 17; x++) block(x, y);
  }
  block(15, 5);  // Latias
  block(6, 13);  // Phoenixmon
  block(24, 13); // Zhuqiaomon
  block(15, 13); // Brass Samovar Lounge Table

  // Four 2x2 Parlor Wing Stations
  for (const [bx, by] of [
    [4, 9],
    [25, 9],
    [4, 16],
    [25, 16],
  ] as const) {
    for (let dy = 0; dy < 2; dy++) {
      for (let dx = 0; dx < 2; dx++) block(bx + dx, by + dy);
    }
  }

  // 4 Carved Tudor Oak Columns & Twin Café Foyer Tables + Entry Lanterns
  for (const [px, py] of TUDOR_POSTS) block(px, py);
  for (const tb of CAFE_TABLES) {
    for (let dx = 0; dx < tb.w; dx++) block(tb.x + dx, tb.y);
  }
  for (const [lx, ly] of ENTRY_LANTERNS) block(lx, ly);

  return coll;
}

export const INN_COLLISION = createInnCollision();

let bgCache: HTMLCanvasElement | null = null;

function drawTudorArchedWindow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  w: number,
  h: number
): void {
  const hw = Math.floor(w / 2);
  // Carved timber architrave & gilded header pin
  pxRect(ctx, cx - 1, topY, 2, 2, '#1A0D07');
  pxRect(ctx, cx - 3, topY + 2, 6, 2, '#d49b27');
  pxRect(ctx, cx - hw + 1, topY + 4, w - 2, 2, '#24130C');
  pxRect(ctx, cx - hw - 1, topY + 6, w + 2, h - 6, '#3b1f12');
  pxRect(ctx, cx - hw, topY + 6, w, h - 7, '#24130C');
  // Warm amber backlit leaded glass
  pxRect(ctx, cx - hw + 1, topY + 5, w - 2, h - 7, '#f59e0b');
  pxRect(ctx, cx - hw + 2, topY + 6, w - 4, h - 9, '#fde047');
  pxRect(ctx, cx - 1, topY + 3, 2, 2, '#fde047');
  pxRect(ctx, cx - hw + 2, topY + 6, Math.max(2, Math.floor(w / 3)), h - 10, '#fff9c3');
  // Dark lead Tudor cross-mullions
  pxRect(ctx, cx, topY + 5, 1, h - 7, '#24130C');
  pxRect(ctx, cx - hw + 1, topY + Math.floor(h * 0.45), w - 2, 1, '#24130C');
  pxRect(ctx, cx - hw + 1, topY + Math.floor(h * 0.72), w - 2, 1, '#24130C');
  // Wooden window sill with brass trim
  pxRect(ctx, cx - hw - 1, topY + h - 1, w + 2, 2, '#d49b27');
}

function drawTudorTimberBeam(ctx: CanvasRenderingContext2D, cx: number, topY: number, h: number): void {
  pxRect(ctx, cx - 2, topY, 4, h, '#24130C');
  pxRect(ctx, cx - 1, topY + 1, 2, h - 2, '#5c3317');
  pxRect(ctx, cx - 2, topY, 4, 2, '#d49b27');
  pxRect(ctx, cx - 2, topY + h - 2, 4, 2, '#d49b27');
}

function drawInnPennant(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  emblem: 'mug' | 'star'
): void {
  const h = 21;
  pxRect(ctx, cx - 5, topY, 10, 2, '#f5c84c');
  pxRect(ctx, cx - 4, topY + 2, 8, h, '#24130C');
  pxRect(ctx, cx - 3, topY + 2, 6, h - 2, '#7f1d1d');
  pxRect(ctx, cx - 2, topY + 3, 4, h - 5, '#991b1b');
  if (emblem === 'mug') {
    // Crisp golden foaming mug emblem (zero + signs!)
    pxRect(ctx, cx - 2, topY + 8, 4, 5, '#f5c84c');
    pxRect(ctx, cx + 2, topY + 9, 1, 3, '#d49b27');
    pxRect(ctx, cx - 2, topY + 7, 4, 1, '#fffdf5');
    pxRect(ctx, cx, topY + 5, 1, 1, '#fde047');
  } else {
    // Carved golden compass/hearth star emblem
    pxRect(ctx, cx - 2, topY + 8, 4, 4, '#f5c84c');
    pxRect(ctx, cx - 1, topY + 6, 2, 8, '#fde047');
    pxRect(ctx, cx - 3, topY + 9, 6, 2, '#fde047');
    pxRect(ctx, cx - 1, topY + 9, 2, 2, '#fffdf5');
  }
  pxRect(ctx, cx - 4, topY + h - 2, 3, 3, '#d49b27');
  pxRect(ctx, cx + 1, topY + h - 2, 3, 3, '#d49b27');
}

function drawOakShieldTrophy(ctx: CanvasRenderingContext2D, cx: number, topY: number): void {
  pxRect(ctx, cx - 5, topY, 10, 11, '#24130C');
  pxRect(ctx, cx - 4, topY + 1, 8, 9, '#874c2b');
  pxRect(ctx, cx - 3, topY + 2, 6, 6, '#f5c84c');
  pxRect(ctx, cx - 2, topY + 3, 4, 4, '#991b1b');
  pxRect(ctx, cx - 1, topY + 4, 2, 2, '#fde047');
}

function drawOakBalustradeSpan(ctx: CanvasRenderingContext2D, xTiles: number[], yTile: number): void {
  const T = TILE_SIZE;
  for (const bx of xTiles) {
    const px = bx * T;
    const py = yTile * T;
    pxRect(ctx, px, py + T, T, 4, 'rgba(18, 11, 8, 0.30)');
    pxRect(ctx, px, py + 2, T, 14, '#24130C');
    pxRect(ctx, px, py + 3, T, 12, '#6e3819');
    pxRect(ctx, px, py + 2, T, 2, '#d49b27');
    for (let cx = 2; cx < T; cx += 5) {
      pxRect(ctx, px + cx, py + 6, 2, 7, '#a46a3c');
    }
  }
}

function drawStaticInnShell(ctx: CanvasRenderingContext2D): void {
  const T = TILE_SIZE;
  const W = INN_COLS * T;
  const H = INN_ROWS * T;

  // 1. Warm Espresso Void (#120B08)
  pxRect(ctx, 0, 0, W, H, INN_FRAME_BG);

  // 2. Dark Mahogany Cutaway Wall Caps (#24130C–#381E14), Tudor Plaster/Timber North Walls & Warm Oak Plank Floor
  for (let y = 0; y < INN_ROWS; y++) {
    for (let x = 0; x < INN_COLS; x++) {
      if (!isInsideInnShell(x, y)) continue;
      const px = x * T;
      const py = y * T;

      if (!isWalkableFloorBase(x, y)) {
        const floorAtY1 = y + 1 < INN_ROWS && isWalkableFloorBase(x, y + 1);
        const floorAtY2 = y + 2 < INN_ROWS && isWalkableFloorBase(x, y + 2);
        const isBalustradeTile = y === 6 && ((x >= 10 && x <= 12) || (x >= 18 && x <= 20));
        const isDaisOuterShoulder = (y === 5 || y === 6) && (x === 9 || x === 21);

        if (floorAtY1 && !isBalustradeTile && !isDaisOuterShoulder) {
          // Lower half of unified 32px Tudor Plaster + Dark Oak Wainscoting & Brass Dado Trim
          pxRect(ctx, px, py, T, T, '#e3d3b6');
          pxRect(ctx, px, py + T - 9, T, 1, '#d49b27');
          pxRect(ctx, px, py + T - 8, T, 7, '#4a2511');
          pxRect(ctx, px + 2, py + T - 6, T - 4, 4, '#6e3819');
          pxRect(ctx, px, py + T - 1, T, 1, '#1A0D07');
        } else if (floorAtY2 && !isDaisOuterShoulder) {
          // Upper half of unified 32px Tudor Plaster Wall with Top Brass Molding
          pxRect(ctx, px, py, T, T, '#efe3cc');
          pxRect(ctx, px, py, T, 2, '#f5c84c');
          pxRect(ctx, px, py + 2, T, 1, 'rgba(36, 19, 12, 0.28)');
        } else {
          // Monolithic Dark Mahogany Cutaway Wall Cap (#24130C–#381E14)
          pxRect(ctx, px, py, T, T, '#24130C');
          const innerFloorN = y > 0 && isWalkableFloorBase(x, y - 1);
          const innerFloorS = y + 1 < INN_ROWS && isWalkableFloorBase(x, y + 1);
          const innerFloorW = x > 0 && isWalkableFloorBase(x - 1, y);
          const innerFloorE = x + 1 < INN_COLS && isWalkableFloorBase(x + 1, y);
          const innerTudorWallS =
            y + 1 < INN_ROWS &&
            isInsideInnShell(x, y + 1) &&
            !isWalkableFloorBase(x, y + 1) &&
            y + 3 < INN_ROWS &&
            isWalkableFloorBase(x, y + 3) &&
            !((y + 1 === 5 || y + 1 === 6) && (x === 9 || x === 21));

          if (innerFloorN) {
            pxRect(ctx, px, py, T, 3, '#381E14');
            pxRect(ctx, px, py, T, 1, '#d49b27');
          }
          if (innerFloorS || innerTudorWallS) {
            pxRect(ctx, px, py + T - 3, T, 3, '#381E14');
            pxRect(ctx, px, py + T - 2, T, 1, '#f5c84c');
            pxRect(ctx, px, py + T - 1, T, 1, '#1A0D07');
          }
          if (innerFloorW) {
            pxRect(ctx, px, py, 3, T, '#381E14');
            pxRect(ctx, px, py, 1, T, '#d49b27');
          }
          if (innerFloorE) {
            pxRect(ctx, px + T - 3, py, 3, T, '#381E14');
            pxRect(ctx, px + T - 1, py, 1, T, '#d49b27');
          }

          if (!isInsideInnShell(x, y - 1)) pxRect(ctx, px, py, T, 2, '#0D0705');
          if (!isInsideInnShell(x, y + 1)) pxRect(ctx, px, py + T - 2, T, 2, '#0D0705');
          if (!isInsideInnShell(x - 1, y)) pxRect(ctx, px, py, 2, T, '#0D0705');
          if (!isInsideInnShell(x + 1, y)) pxRect(ctx, px + T - 2, py, 2, T, '#0D0705');
        }
        continue;
      }

      // Warm Honey-Oak Plank Floorboards (4 horizontal 4px oak boards per tile, subtle calmed seams)
      const isDais = y <= 5;
      const plankPalette = isDais
        ? ['#89542d', '#814e29', '#8f5931', '#85512b']
        : ['#986137', '#8f5931', '#9e663c', '#8b552e'];
      for (let b = 0; b < 4; b++) {
        const by = py + b * 4;
        const tone = plankPalette[(x + y + b) % plankPalette.length];
        pxRect(ctx, px, by, T, 3, tone);
        pxRect(ctx, px, by + 3, T, 1, 'rgba(36, 19, 12, 0.14)');
        const seamX = ((x * 5 + y * 7 + b * 6) % 12) + 2;
        pxRect(ctx, px + seamX, by, 1, 3, 'rgba(36, 19, 12, 0.15)');
        pxRect(ctx, px + ((seamX + 2) % (T - 2)), by + 1, 1, 1, 'rgba(36, 19, 12, 0.11)');
      }

      // Soft Warm Ambient Wall-Base Shadow & Deep-Mahogany / Brass Perimeter Floor Trim
      if (!isWalkableFloorBase(x, y - 1)) {
        pxRect(ctx, px, py, T, 3, 'rgba(18, 11, 8, 0.34)');
        pxRect(ctx, px, py + 3, T, 2, 'rgba(18, 11, 8, 0.16)');
        pxRect(ctx, px, py + 5, T, 2, 'rgba(18, 11, 8, 0.06)');
      }
      if (!isWalkableFloorBase(x - 1, y)) {
        pxRect(ctx, px, py, 3, T, 'rgba(18, 11, 8, 0.24)');
        pxRect(ctx, px + 2, py, 1, T, '#24130C');
        pxRect(ctx, px + 3, py, 1, T, '#d49b27');
      }
      if (!isWalkableFloorBase(x + 1, y)) {
        pxRect(ctx, px + T - 3, py, 3, T, 'rgba(18, 11, 8, 0.18)');
        pxRect(ctx, px + T - 3, py, 1, T, '#24130C');
        pxRect(ctx, px + T - 4, py, 1, T, '#d49b27');
      }
      if (!isWalkableFloorBase(x, y + 1)) {
        pxRect(ctx, px, py + T - 2, T, 1, '#24130C');
        pxRect(ctx, px, py + T - 3, T, 1, '#d49b27');
      }
    }
  }

  // Intentional Vertical Brass Floor Inlay Seams Separating West & East Parlor Wings from Center Hall
  for (const seamX of [9 * T - 1, 22 * T]) {
    pxRect(ctx, seamX, 9 * T, 1, 9 * T - 3, '#d49b27');
    pxRect(ctx, seamX + (seamX < 15 * T ? 1 : -1), 9 * T, 1, 9 * T - 3, 'rgba(36, 19, 12, 0.36)');
  }

  // 3. Raised North Oak Hearth Dais Balustrades & Wide 5-Tile Oak Stairs (y = 6)
  drawOakBalustradeSpan(ctx, [10, 11, 12, 18, 19, 20], 6);
  for (let s = 0; s < 4; s++) {
    const sy = 6 * T + s * 4;
    pxRect(ctx, 13 * T, sy, 5 * T, 3, s % 2 === 0 ? '#a46a3c' : '#855027');
    pxRect(ctx, 13 * T, sy + 3, 5 * T, 1, 'rgba(18, 11, 8, 0.34)');
  }

  // 4. Twin Warm Woven Carpets under Phoenixmon & Zhuqiaomon + Continuous Burgundy-Terracotta Runner
  // West Parlor Wing Warm Burgundy-Gold Woven Carpet framing Phoenixmon (x = 4..8, y = 12..14)
  pxRect(ctx, 4 * T + 2, 12 * T + 2, 5 * T - 4, 3 * T - 4, '#24130C');
  pxRect(ctx, 4 * T + 4, 12 * T + 4, 5 * T - 8, 3 * T - 8, '#7f1d1d');
  pxRect(ctx, 4 * T + 6, 12 * T + 6, 5 * T - 12, 3 * T - 12, '#991b1b');
  pxRect(ctx, 4 * T + 3, 12 * T + 3, 5 * T - 6, 1, '#f5c84c');
  pxRect(ctx, 4 * T + 3, 15 * T - 4, 5 * T - 6, 1, '#f5c84c');
  for (const [cx, cy] of [
    [4 * T + 5, 12 * T + 5],
    [9 * T - 8, 12 * T + 5],
    [4 * T + 5, 15 * T - 8],
    [9 * T - 8, 15 * T - 8],
  ] as const) {
    pxRect(ctx, cx, cy, 3, 3, '#f5c84c');
  }
  drawPixelEllipse(ctx, Math.round(6.5 * T), Math.round(13.5 * T), 16, 11, '#3b1810');
  drawPixelEllipse(ctx, Math.round(6.5 * T), Math.round(13.5 * T), 12, 8, '#b45309');

  // East Parlor Wing Deep Espresso-Crimson & Gold Woven Carpet framing Zhuqiaomon (x = 22..26, y = 12..14)
  pxRect(ctx, 22 * T + 2, 12 * T + 2, 5 * T - 4, 3 * T - 4, '#1A0D07');
  pxRect(ctx, 22 * T + 4, 12 * T + 4, 5 * T - 8, 3 * T - 8, '#5b1224');
  pxRect(ctx, 22 * T + 6, 12 * T + 6, 5 * T - 12, 3 * T - 12, '#7e1931');
  pxRect(ctx, 22 * T + 3, 12 * T + 3, 5 * T - 6, 1, '#fde047');
  pxRect(ctx, 22 * T + 3, 15 * T - 4, 5 * T - 6, 1, '#fde047');
  for (const [cx, cy] of [
    [22 * T + 5, 12 * T + 5],
    [27 * T - 8, 12 * T + 5],
    [22 * T + 5, 15 * T - 8],
    [27 * T - 8, 15 * T - 8],
  ] as const) {
    pxRect(ctx, cx, cy, 3, 3, '#fde047');
  }
  drawPixelEllipse(ctx, Math.round(24.5 * T), Math.round(13.5 * T), 16, 11, '#3b1810');
  drawPixelEllipse(ctx, Math.round(24.5 * T), Math.round(13.5 * T), 12, 8, '#9a3412');

  // Continuous Woven Burgundy-Terracotta & Gold Center Runner (x: 14..16, y: 5..23)
  {
    const cx = 14 * T + 4;
    const cw = 3 * T - 8;
    const cy = 5 * T;
    const ch = 19 * T;
    pxRect(ctx, cx - 1, cy, cw + 2, ch, '#24130C');
    pxRect(ctx, cx, cy, cw, ch, '#7f1d1d');
    pxRect(ctx, cx + 3, cy, cw - 6, ch, '#a63424');
    pxRect(ctx, cx + 1, cy, 2, ch, '#f5c84c');
    pxRect(ctx, cx + cw - 3, cy, 2, ch, '#f5c84c');

    for (let ry = 6 * T; ry <= 22 * T; ry += T) {
      if (ry >= 11 * T && ry <= 15 * T) continue;
      pxRect(ctx, Math.round(cx + cw / 2 - 2), ry + 6, 4, 4, '#d49b27');
      pxRect(ctx, Math.round(cx + cw / 2 - 1), ry + 7, 2, 2, '#fef08a');
    }
    for (let s = 0; s < 4; s++) {
      pxRect(ctx, cx - 1, 6 * T + s * 4 + 3, cw + 2, 1, 'rgba(18, 11, 8, 0.42)');
    }
    // Stitched antique-gold fringe resting cleanly before EXIT welcome mat
    pxRect(ctx, cx, 23 * T + 12, cw, 2, '#f5c84c');
    for (let fx = cx + 2; fx < cx + cw - 2; fx += 4) {
      pxRect(ctx, fx, 23 * T + 14, 2, 2, '#d49b27');
    }
  }

  // 5. Central Samovar Lounge Round/Octagonal Burgundy-Gold Woven Rug (15.5*T, 13.5*T — zero radar crosshairs!)
  {
    const rx = Math.round(15.5 * T);
    const ry = Math.round(13.5 * T);
    drawPixelEllipse(ctx, rx, ry + 2, 43, 33, 'rgba(18, 11, 8, 0.24)');
    drawPixelEllipse(ctx, rx, ry, 42, 32, '#24130C');
    drawPixelEllipse(ctx, rx, ry, 40, 30, '#f5c84c');
    drawPixelEllipse(ctx, rx, ry, 37, 27, '#7f1d1d');
    drawPixelEllipse(ctx, rx, ry, 30, 22, '#a63424');
    drawPixelEllipse(ctx, rx, ry, 25, 18, '#d49b27');
    drawPixelEllipse(ctx, rx, ry, 22, 16, '#991b1b');
    // Subtle woven corner tassels on outer rug rim
    for (const [dx, dy] of [[-26, -18], [26, -18], [-26, 18], [26, 18]] as const) {
      pxRect(ctx, rx + dx - 1, ry + dy - 1, 3, 3, '#fde047');
    }
  }

  // 6. North Wall Brickwork Chimney Breast, Arched Amber Tudor Windows & Oak Shields (NO + banners!)
  // Red-brown brick chimney breast climbing cleanly behind Hearth (x: 13..17, y: 0..2)
  {
    const bx = 13 * T + 3;
    const bw = 5 * T - 6;
    pxRect(ctx, bx, 0, bw, 3 * T + 2, '#24130C');
    pxRect(ctx, bx + 2, 2, bw - 4, 3 * T, '#6e2c1b');
    for (let row = 0; row < 11; row++) {
      const ry = 4 + row * 4;
      pxRect(ctx, bx + 2, ry, bw - 4, 1, '#3b1810');
      const offset = row % 2 === 0 ? 4 : 8;
      for (let jx = bx + offset; jx < bx + bw - 4; jx += 10) {
        pxRect(ctx, jx, ry - 3, 1, 3, '#3b1810');
        pxRect(ctx, jx + 2, ry - 2, 4, 1, row % 3 === 0 ? '#a64e30' : '#8b3d26');
      }
    }
    pxRect(ctx, bx, 2, bw, 2, '#f5c84c');
    drawOakShieldTrophy(ctx, Math.round(15.5 * T), 16);
  }
  drawTudorTimberBeam(ctx, Math.round(11.15 * T), 17, 23);
  drawTudorTimberBeam(ctx, Math.round(19.85 * T), 17, 23);
  drawTudorArchedWindow(ctx, Math.round(10.5 * T), 17, 11, 22);
  drawTudorArchedWindow(ctx, Math.round(12.0 * T), 18, 11, 21);
  drawTudorArchedWindow(ctx, Math.round(19.0 * T), 18, 11, 21);
  drawTudorArchedWindow(ctx, Math.round(20.5 * T), 17, 11, 22);

  // West & East Parlor Wing North Walls: Glowing Amber Tudor Windows, Inn Pennants & Oak Shields
  drawTudorTimberBeam(ctx, Math.round(2.15 * T), 6 * T + 17, 23);
  drawTudorTimberBeam(ctx, Math.round(8.85 * T), 6 * T + 17, 23);
  for (const lx of [3.0, 5.5, 8.0]) {
    drawTudorArchedWindow(ctx, Math.round(lx * T), 6 * T + 17, 11, 22);
  }
  drawInnPennant(ctx, Math.round(4.25 * T), 6 * T + 18, 'mug');
  drawInnPennant(ctx, Math.round(6.75 * T), 6 * T + 18, 'star');

  drawTudorTimberBeam(ctx, Math.round(22.15 * T), 6 * T + 17, 23);
  drawTudorTimberBeam(ctx, Math.round(28.85 * T), 6 * T + 17, 23);
  for (const lx of [23.0, 25.5, 28.0]) {
    drawTudorArchedWindow(ctx, Math.round(lx * T), 6 * T + 17, 11, 22);
  }
  drawInnPennant(ctx, Math.round(24.25 * T), 6 * T + 18, 'star');
  drawInnPennant(ctx, Math.round(26.75 * T), 6 * T + 18, 'mug');

  // 7. Four Carved 2x2 Wing Station Timber Plinths (SW/SE raised -6px clear of south gold border)
  for (const [bx, by, topBorder, faceTint] of [
    [4, 9, '#f5c84c', '#4a2511'],
    [25, 9, '#f5c84c', '#4a2511'],
    [4, 16, '#fbbf24', '#381E14'],
    [25, 16, '#fbbf24', '#381E14'],
  ] as const) {
    const isLower = by === 16;
    const px = bx * T + 1;
    const py = isLower ? by * T - 6 : by * T + 3;
    const pw = 2 * T - 2;
    const ph = isLower ? 2 * T - 4 : 2 * T - 3;
    drawCastShadowRect(ctx, px, py + 4, pw, ph - 2, 3, isLower ? 2 : 4, 0.28);
    pxRect(ctx, px, py, pw, ph, '#1A0D07');
    pxRect(ctx, px + 1, py + 1, pw - 2, ph - 2, topBorder);
    pxRect(ctx, px + 2, py + 2, pw - 4, ph - 5, '#8c562c');
    pxRect(ctx, px + 2, py + ph - 5, pw - 4, 3, faceTint);
  }

  // 8. Twin South Café Foyer Round Wooden Tables + Cushioned Chairs (x: 10..11 & 19..20, y: 20)
  for (const tb of CAFE_TABLES) {
    const cx = (tb.x + 1) * T;
    const cy = tb.y * T + 7;
    // Left & right cushioned oak bistro chairs cleanly inside 2-tile width
    for (const chx of [cx - 11, cx + 10]) {
      pxRect(ctx, chx - 3, cy - 2, 6, 7, 'rgba(18, 11, 8, 0.26)');
      pxRect(ctx, chx - 3, cy - 4, 5, 7, '#24130C');
      pxRect(ctx, chx - 2, cy - 3, 3, 5, '#874c2b');
      pxRect(ctx, chx - 2, cy - 1, 3, 3, tb.cloth === 'cream' ? '#991b1b' : '#d97706');
    }
    // Sculpted round oak table + table runner + mug & candle
    drawPixelEllipse(ctx, cx, cy + 4, 9, 5, 'rgba(18, 11, 8, 0.30)');
    pxRect(ctx, cx - 2, cy + 1, 4, 5, '#3b1f12');
    drawPixelEllipse(ctx, cx, cy, 9, 6, '#24130C');
    drawPixelEllipse(ctx, cx, cy - 1, 8, 5, '#b4713c');
    drawPixelEllipse(ctx, cx, cy - 1, 6, 4, tb.cloth === 'cream' ? '#fffdf5' : '#991b1b');
    if (tb.cloth === 'crimson') {
      pxRect(ctx, cx - 5, cy - 2, 10, 2, '#fef3c7');
      pxRect(ctx, cx - 4, cy + 1, 8, 1, '#f5c84c');
    }
    pxRect(ctx, cx - 4, cy - 2, 2, 2, '#c88a4b');
    pxRect(ctx, cx - 4, cy - 3, 2, 1, '#fffdf5');
    pxRect(ctx, cx + 1, cy - 3, 2, 3, '#f5c84c');
    pxRect(ctx, cx + 1, cy - 4, 2, 1, '#fef08a');
  }

  // 9. Proportional Double-Door Oak EXIT Frame & Burgundy-Gold Welcome Mat (15, 24)
  const ex = INN_EXIT_TILE.x * T;
  const ey = INN_EXIT_TILE.y * T;
  // Carved oak double-door timber jambs & brass hinges framing welcome mat
  pxRect(ctx, ex - 10, ey, 36, T, '#1A0D07');
  pxRect(ctx, ex - 9, ey + 1, 3, T - 2, '#874c2b');
  pxRect(ctx, ex + T + 6, ey + 1, 3, T - 2, '#874c2b');
  pxRect(ctx, ex - 9, ey + 1, 3, 2, '#f5c84c');
  pxRect(ctx, ex + T + 6, ey + 1, 3, 2, '#f5c84c');
  // Burgundy woven welcome mat with double gold trim (wide enough so EXIT sits cleanly centered!)
  pxRect(ctx, ex - 6, ey + 1, T + 12, T - 2, '#f5c84c');
  pxRect(ctx, ex - 5, ey + 2, T + 10, T - 4, '#7f1d1d');
  pxRect(ctx, ex - 4, ey + 3, T + 8, T - 6, '#991b1b');
  drawPixelText(ctx, 'EXIT', ex + 8, ey + 6, '#fef3c7', 1, 'center');
}

function drawInnProps25D(ctx: CanvasRenderingContext2D, tick: number): void {
  const T = TILE_SIZE;
  const pulse = Math.sin(tick * 0.1) > 0;
  const plumes = getSkyPlumes();

  // 1. Slanted Warm Amber Daylight Beams Streaming from North & Wing Tudor Windows
  for (let i = 0; i < 24; i++) {
    const sy = 3 * T + i * 3;
    pxRect(ctx, 10 * T + i, sy, 36, 3, 'rgba(253, 224, 71, 0.08)');
    pxRect(ctx, 18 * T + i, sy, 36, 3, 'rgba(253, 224, 71, 0.08)');
    pxRect(ctx, 3 * T + Math.floor(i * 0.7), 9 * T + i * 3, 28, 3, 'rgba(251, 191, 36, 0.08)');
    pxRect(ctx, 7 * T + Math.floor(i * 0.7), 9 * T + i * 3, 22, 3, 'rgba(251, 191, 36, 0.07)');
    pxRect(ctx, 23 * T + Math.floor(i * 0.7), 9 * T + i * 3, 28, 3, 'rgba(251, 191, 36, 0.08)');
    pxRect(ctx, 26 * T + Math.floor(i * 0.7), 9 * T + i * 3, 22, 3, 'rgba(251, 191, 36, 0.07)');
  }

  // 2. Monumental Brick & Oak Hearth (13..17, 3..4 — warm glow spills toward Latias!)
  {
    const cx = Math.round(15.5 * T);
    const by = 4 * T + 5;
    const flick = Math.round(Math.sin(tick * 0.22));
    // Strong multi-layered orange-amber hearth firelight washing south behind Latias onto carpet
    drawPixelRadialGlow(
      ctx,
      cx,
      by + 12,
      74,
      44,
      249,
      115,
      22,
      plumes.hearth ? (pulse ? 0.38 : 0.30) : (pulse ? 0.32 : 0.24),
      5
    );
    drawPixelRadialGlow(
      ctx,
      cx,
      by + 2,
      46,
      26,
      251,
      146,
      60,
      plumes.hearth ? 0.34 : (pulse ? 0.30 : 0.23),
      4
    );
    drawPixelRadialGlow(ctx, cx, by - 6, 28, 15, 253, 224, 71, 0.26, 3);
    // Stone hearth slab protruding cleanly beneath firebox
    pxRect(ctx, cx - 34, by, 68, 7, '#24130C');
    pxRect(ctx, cx - 33, by + 1, 66, 5, '#8c7a6b');
    pxRect(ctx, cx - 33, by + 1, 66, 1, '#cbbba8');
    // Heavy brick masonry hearth frame + oak mantelpiece
    pxRect(ctx, cx - 32, by - 22, 64, 23, '#24130C');
    pxRect(ctx, cx - 31, by - 21, 62, 21, '#7c321e');
    pxRect(ctx, cx - 31, by - 16, 62, 1, '#3b1810');
    pxRect(ctx, cx - 31, by - 10, 62, 1, '#3b1810');
    // Carved heavy oak mantelpiece shelf with brass trim + candlesticks, teapot & hearth lantern
    pxRect(ctx, cx - 35, by - 25, 70, 5, '#24130C');
    pxRect(ctx, cx - 34, by - 24, 68, 3, '#6e3819');
    pxRect(ctx, cx - 34, by - 24, 68, 1, '#f5c84c');
    // Mantel brass candlesticks & sky-berry ceramic teapot
    for (const mx of [cx - 25, cx + 23]) {
      pxRect(ctx, mx - 1, by - 27, 4, 3, '#d49b27');
      pxRect(ctx, mx, by - 32, 2, 5, '#fffdf5');
      pxRect(ctx, mx, by - 35 + (pulse ? 0 : -1), 2, 3, '#fef08a');
    }
    pxRect(ctx, cx - 10, by - 30, 8, 6, '#3b1810');
    pxRect(ctx, cx - 9, by - 29, 6, 4, '#f5c84c');
    pxRect(ctx, cx + 4, by - 30, 6, 6, '#1e3a8a');
    pxRect(ctx, cx + 5, by - 29, 4, 4, '#38bdf8');
    // Recessed charred stone firebox arch with stacked logs & crackling multi-layer fire
    pxRect(ctx, cx - 18, by - 16, 36, 17, '#140b07');
    pxRect(ctx, cx - 16, by - 14, 32, 15, '#29150b');
    // Stacked oak firewood logs & glowing red charcoal embers
    pxRect(ctx, cx - 13, by - 5, 26, 4, '#5c3317');
    pxRect(ctx, cx - 11, by - 6, 22, 2, '#9a3412');
    pxRect(ctx, cx - 10, by - 3, 20, 2, '#ef4444');
    // Animated crackling orange, amber & white-hot inner flames
    pxRect(ctx, cx - 12, by - 11 + (flick > 0 ? 0 : -1), 24, 7, '#ea580c');
    pxRect(ctx, cx - 9, by - 13 - (flick < 0 ? 1 : 0), 18, 8, '#f59e0b');
    pxRect(ctx, cx - 5, by - 11 + flick, 10, 6, '#fde047');
    pxRect(ctx, cx - 2, by - 9, 4, 4, '#fffdf5');
  }

  // 3. Center 2.5D Round Oak Table + Golden Brass Samovar & Rising Steam Wisps (15, 13)
  {
    const fx = Math.round(15.5 * T);
    const fy = Math.round(13.5 * T);
    drawPixelRadialGlow(ctx, fx, fy - 4, 22, 14, 245, 158, 11, 0.20, 3);
    // Round carved oak table with cream runner cloth
    drawPixelEllipse(ctx, fx, fy + 6, 15, 10, 'rgba(18, 11, 8, 0.34)');
    pxRect(ctx, fx - 4, fy + 2, 8, 7, '#3b1f12');
    drawPixelEllipse(ctx, fx, fy + 1, 14, 10, '#24130C');
    drawPixelEllipse(ctx, fx, fy, 13, 9, '#b4713c');
    drawPixelEllipse(ctx, fx, fy, 10, 7, '#d99b66');
    pxRect(ctx, fx - 6, fy - 5, 12, 10, '#fffdf5');
    pxRect(ctx, fx - 6, fy - 5, 12, 1, '#f5c84c');
    pxRect(ctx, fx - 6, fy + 4, 12, 1, '#f5c84c');
    // Gleaming tall brass Samovar urn with tap spigot, handles & sky-berry teacups
    pxRect(ctx, fx - 4, fy - 9, 8, 10, '#3b2514');
    pxRect(ctx, fx - 3, fy - 8, 6, 8, '#d49b27');
    pxRect(ctx, fx - 2, fy - 8, 3, 7, '#fef08a');
    pxRect(ctx, fx - 5, fy - 6, 1, 3, '#f5c84c');
    pxRect(ctx, fx + 4, fy - 6, 1, 3, '#f5c84c');
    pxRect(ctx, fx - 2, fy - 11, 4, 2, '#f5c84c');
    pxRect(ctx, fx - 1, fy - 12, 2, 1, '#fffdf5');
    // Flanking miniature ceramic teacups
    pxRect(ctx, fx - 9, fy, 3, 3, '#38bdf8');
    pxRect(ctx, fx - 8, fy, 1, 1, '#fffdf5');
    pxRect(ctx, fx + 6, fy, 3, 3, '#fb7185');
    pxRect(ctx, fx + 7, fy, 1, 1, '#fffdf5');
    // Soft animated Samovar tea steam wisps
    for (let i = 0; i < 3; i++) {
      const life = ((tick * 0.48 + i * 24) % 72) / 72;
      const sx = Math.round(fx + Math.sin(tick * 0.08 + i) * 3);
      const sy = Math.round(fy - 14 - life * 16);
      const sa = (1 - life) * 0.48;
      if (sa > 0.06) {
        drawPixelEllipse(ctx, sx, sy, 2 + life * 2.5, 1.5 + life * 1.5, `rgba(255, 251, 235, ${sa.toFixed(2)})`);
      }
    }
  }

  // 4. NW 2.5D Sky-Berry Tea Bar Counter (4..5, 9..10)
  {
    const bx = 4 * T + 2;
    const by = 9 * T + 1;
    drawPixelRadialGlow(ctx, bx + 14, by + 10, 14, 10, 251, 191, 36, 0.16, 2);
    // Warm timber counter body + cream stone marble serving bar top
    pxRect(ctx, bx + 1, by + 3, 26, 20, '#1A0D07');
    pxRect(ctx, bx + 2, by + 4, 24, 18, '#6e3819');
    pxRect(ctx, bx + 2, by + 4, 24, 6, '#f4ecdc');
    pxRect(ctx, bx + 2, by + 9, 24, 2, '#f5c84c');
    // Gleaming copper tea kettle, azure sky-berry jar & pair of warm ceramic mugs
    pxRect(ctx, bx + 4, by + 1, 7, 6, '#3b1810');
    pxRect(ctx, bx + 5, by + 2, 5, 4, '#d9643a');
    pxRect(ctx, bx + 6, by + 2, 2, 2, '#fef08a');
    pxRect(ctx, bx + 13, by + 2, 5, 5, '#0369a1');
    pxRect(ctx, bx + 14, by + 3, 3, 3, '#38bdf8');
    pxRect(ctx, bx + 20, by + 3, 4, 4, '#991b1b');
    pxRect(ctx, bx + 21, by + 3, 2, 2, '#fffdf5');
    // Front oak counter panels & glowing warm under-counter lamp shelf
    pxRect(ctx, bx + 4, by + 13, 8, 7, '#4a2511');
    pxRect(ctx, bx + 16, by + 13, 8, 7, '#4a2511');
    pxRect(ctx, bx + 6, by + 15, 4, 3, '#fbbf24');
    pxRect(ctx, bx + 18, by + 15, 4, 3, '#fb7185');
  }

  // 5. SW 2.5D Glass Bread & Pastry Display Case (4..5, 16..17 — clear of south gold border)
  {
    const lx = 4 * T + 2;
    const ly = 16 * T - 7;
    drawPixelRadialGlow(ctx, lx + 14, ly + 8, 15, 10, 250, 204, 21, 0.16, 2);
    // Brass-trimmed sloped glass bakery case over carved oak lower cabinet
    pxRect(ctx, lx + 2, ly, 24, 23, '#1A0D07');
    pxRect(ctx, lx + 3, ly + 1, 22, 11, '#7dd3fc');
    pxRect(ctx, lx + 4, ly + 2, 20, 9, '#fef9c3');
    // Slanted glass reflection gleam + brass ribs
    pxRect(ctx, lx + 3, ly + 1, 22, 1, '#f5c84c');
    pxRect(ctx, lx + 13, ly + 1, 2, 11, '#d49b27');
    pxRect(ctx, lx + 5, ly + 2, 4, 2, '#ffffff');
    // Inside pastries: golden brioche loaves, croissants & pink sky-berry tarts
    pxRect(ctx, lx + 5, ly + 4, 6, 3, '#d97706');
    pxRect(ctx, lx + 6, ly + 4, 4, 2, '#fbbf24');
    pxRect(ctx, lx + 16, ly + 4, 6, 3, '#b45309');
    pxRect(ctx, lx + 17, ly + 4, 4, 2, '#fde047');
    pxRect(ctx, lx + 6, ly + 8, 4, 2, '#f43f5e');
    pxRect(ctx, lx + 17, ly + 8, 4, 2, '#fb7185');
    // Warm oak cabinet base below display glass
    pxRect(ctx, lx + 3, ly + 12, 22, 2, '#f5c84c');
    pxRect(ctx, lx + 3, ly + 14, 22, 8, '#6e3819');
    pxRect(ctx, lx + 6, ly + 16, 16, 4, '#4a2511');
  }

  // 6. NE 2.5D Scholar's Writing Desk & Sky Castle Map (25..26, 9..10)
  {
    const mx = 25 * T + 2;
    const my = 9 * T + 1;
    drawPixelRadialGlow(ctx, mx + 22, my + 5, 12, 9, 250, 204, 21, 0.18, 2);
    // Rich oak writing desk with brass corner mounts
    pxRect(ctx, mx + 1, my + 2, 26, 21, '#1A0D07');
    pxRect(ctx, mx + 2, my + 3, 24, 14, '#874c2b');
    pxRect(ctx, mx + 2, my + 3, 24, 2, '#f5c84c');
    // Unfurled cream parchment Sky Castle Map + brass weights & azure archipelago outline
    pxRect(ctx, mx + 4, my + 5, 14, 10, '#fffdf5');
    pxRect(ctx, mx + 6, my + 7, 10, 6, '#bae6fd');
    pxRect(ctx, mx + 8, my + 8, 3, 3, '#468f36');
    pxRect(ctx, mx + 12, my + 10, 3, 2, '#f59e0b');
    // Stacked mentoring notebooks + compact outlined brass & warm amber desk lamp seated inside desktop
    pxRect(ctx, mx + 19, my + 11, 5, 4, '#1e3a8a');
    pxRect(ctx, mx + 19, my + 9, 5, 2, '#f5c84c');
    pxRect(ctx, mx + 20, my + 3, 4, 5, '#24130C');
    pxRect(ctx, mx + 21, my + 4, 2, 3, '#b45309');
    pxRect(ctx, mx + 19, my + 3, 6, 2, '#f5c84c');
    pxRect(ctx, mx + 20, my + 5, 4, 2, '#fef08a');
    // Desk front drawers
    pxRect(ctx, mx + 2, my + 17, 24, 5, '#5c3317');
    pxRect(ctx, mx + 5, my + 19, 6, 2, '#f5c84c');
    pxRect(ctx, mx + 17, my + 19, 6, 2, '#f5c84c');
  }

  // 7. SE 2.5D Open Guestbook Podium with Feather Quill & 6-Plume Seal Bar (25..26, 16..17 — clear south)
  {
    const sx = 25 * T + 2;
    const sy = 16 * T - 7;
    pxRect(ctx, sx + 2, sy, 24, 23, '#1A0D07');
    pxRect(ctx, sx + 3, sy + 1, 22, 21, '#6e3819');
    pxRect(ctx, sx + 3, sy - 2, 22, 3, '#f5c84c');
    // Open cream parchment Avalon Guestbook spread with gilded script & angled quill
    pxRect(ctx, sx + 5, sy + 2, 18, 10, '#fffdf5');
    pxRect(ctx, sx + 13, sy + 2, 2, 10, '#d49b27');
    pxRect(ctx, sx + 7, sy + 4, 4, 1, '#7c2d12');
    pxRect(ctx, sx + 7, sy + 6, 5, 1, '#92400e');
    pxRect(ctx, sx + 7, sy + 8, 4, 1, '#7c2d12');
    pxRect(ctx, sx + 16, sy + 4, 5, 1, '#7c2d12');
    pxRect(ctx, sx + 16, sy + 6, 4, 1, '#92400e');
    // Angled white-and-gold feather quill resting in brass inkwell
    pxRect(ctx, sx + 20, sy + 7, 3, 3, '#1e293b');
    drawPixelLine(ctx, sx + 21, sy + 7, sx + 25, sy - 1, '#fffdf5', 1);
    pxRect(ctx, sx + 24, sy - 1, 2, 2, '#fde047');
    // Lower illuminated 6-Plume Wax-Seal Tracker on podium front
    pxRect(ctx, sx + 5, sy + 13, 18, 8, '#24130C');
    const plumeKeys = Object.keys(SKY_PLUMES_META) as SkyPlumeKey[];
    plumeKeys.forEach((key, idx) => {
      const px = sx + 6 + (idx % 3) * 6;
      const py = sy + 14 + Math.floor(idx / 3) * 3;
      const active = Boolean(plumes[key]);
      pxRect(ctx, px, py, 5, 2, active ? SKY_PLUMES_META[key].color : '#64748b');
    });
  }

  // 8. Four Carved Tudor Oak Columns with Brass Capitals & Warm Hanging Lanterns
  for (const [pxTile, pyTile] of TUDOR_POSTS) {
    const cx = pxTile * T + 8;
    const by = pyTile * T + 14;
    drawPixelLine(ctx, cx + 4, by - 1, cx + 14, by + 6, 'rgba(18, 11, 8, 0.34)', 6);
    drawPixelRadialGlow(ctx, cx, by - 20, 18, 12, 251, 191, 36, pulse ? 0.24 : 0.17, 3);
    pxRect(ctx, cx - 7, by - 4, 14, 5, '#1A0D07');
    pxRect(ctx, cx - 6, by - 3, 12, 3, '#6e3819');
    pxRect(ctx, cx - 6, by - 5, 12, 2, '#d49b27');
    pxRect(ctx, cx - 5, by - 25, 10, 20, '#24130C');
    pxRect(ctx, cx - 4, by - 24, 8, 19, '#7c3f1d');
    pxRect(ctx, cx - 3, by - 24, 2, 19, '#a46a3c');
    pxRect(ctx, cx + 2, by - 24, 2, 19, '#4a2511');
    pxRect(ctx, cx - 7, by - 29, 14, 4, '#24130C');
    pxRect(ctx, cx - 6, by - 28, 12, 2, '#f5c84c');
    // Hanging forged-iron brass lantern off inner capital bracket
    const inwardDir = pxTile < 15 ? 1 : -1;
    const lx = cx + inwardDir * 7;
    pxRect(ctx, cx + (inwardDir > 0 ? 5 : -8), by - 26, 4, 2, '#1A0D07');
    pxRect(ctx, lx - 2, by - 24, 5, 6, '#1A0D07');
    pxRect(ctx, lx - 1, by - 23, 3, 4, '#f59e0b');
    pxRect(ctx, lx - 1, by - 22, 2, 2, '#fef08a');
  }

  // 9. Twin Brass Entry Foyer Lantern Pedestals (13, 22 & 17, 22)
  for (const [cxTile, cyTile] of ENTRY_LANTERNS) {
    const cx = cxTile * T + 8;
    const py = cyTile * T + 13;
    drawPixelRadialGlow(ctx, cx, py - 11, 16, 11, 251, 191, 36, pulse ? 0.25 : 0.17, 3);
    pxRect(ctx, cx - 4, py - 3, 8, 4, '#1A0D07');
    pxRect(ctx, cx - 3, py - 2, 6, 2, '#874c2b');
    pxRect(ctx, cx - 2, py - 10, 4, 8, '#5c3317');
    pxRect(ctx, cx - 4, py - 12, 8, 2, '#d49b27');
    pxRect(ctx, cx - 3, py - 16, 6, 4, '#1A0D07');
    pxRect(ctx, cx - 2, py - 15, 4, 3, '#f59e0b');
    pxRect(ctx, cx - 1, py - 15, 2, 2, '#fef08a');
  }

  // 10. Warm Guardian Floor Aura Sigils (Latias, Phoenixmon & Zhuqiaomon)
  drawPixelRadialGlow(ctx, 15 * T + 8, 5 * T + 10, 16, 10, 251, 113, 133, 0.24, 3);
  drawPixelEllipse(ctx, 15 * T + 8, 5 * T + 12, 11, 6, '#f5c84c');
  drawPixelEllipse(ctx, 15 * T + 8, 5 * T + 12, 8, 4, '#fff1f2');

  drawPixelRadialGlow(ctx, 6 * T + 8, 13 * T + 10, 15, 9, 251, 191, 36, 0.24, 3);
  drawPixelEllipse(ctx, 6 * T + 8, 13 * T + 12, 10, 5, '#fbbf24');
  drawPixelEllipse(ctx, 6 * T + 8, 13 * T + 12, 7, 3, '#fef3c7');

  drawPixelRadialGlow(ctx, 24 * T + 8, 13 * T + 10, 15, 9, 249, 115, 22, 0.24, 3);
  drawPixelEllipse(ctx, 24 * T + 8, 13 * T + 12, 10, 5, '#f97316');
  drawPixelEllipse(ctx, 24 * T + 8, 13 * T + 12, 7, 3, '#ffedd5');
}

export function renderInnScene(
  ctx: CanvasRenderingContext2D,
  tick: number,
  pmdAnimator?: PokemonPMDAnimator,
  _playerTileY = 12,
): void {
  const W = INN_COLS * TILE_SIZE;
  const H = INN_ROWS * TILE_SIZE;
  if (typeof document !== 'undefined') {
    if (!bgCache) {
      bgCache = document.createElement('canvas');
      bgCache.width = W;
      bgCache.height = H;
      const octx = bgCache.getContext('2d');
      if (octx) drawStaticInnShell(octx);
    }
    ctx.drawImage(bgCache, 0, 0);
  } else {
    drawStaticInnShell(ctx);
  }

  drawInnProps25D(ctx, tick);
  drawSkyGuardians(ctx, GUARDIANS, tick, pmdAnimator);
  renderSkyWaves(ctx, 'sky-inn', 15.5, 13.5);
}

export function renderInnOverhead(
  ctx: CanvasRenderingContext2D,
  tick: number,
  _playerTileY = 12,
): void {
  // Warm floating hearth embers & golden tavern dust motes strictly inside walkable Tudor floor
  const t = tick * 0.05;
  for (let i = 0; i < 16; i++) {
    const mx = Math.round(((i * 43 + tick * 0.30) % 384) + 48);
    const my = Math.round(((i * 29 + tick * 0.20) % 288) + 64);
    if (!isWalkableFloorBase(Math.floor(mx / TILE_SIZE), Math.floor(my / TILE_SIZE))) continue;
    const alpha = 0.24 + 0.20 * Math.sin(t + i);
    const col = i % 3 === 0 ? `rgba(251, 146, 60, ${alpha.toFixed(2)})` : `rgba(254, 240, 138, ${alpha.toFixed(2)})`;
    pxRect(ctx, mx, my, 2, 2, col);
  }
}
