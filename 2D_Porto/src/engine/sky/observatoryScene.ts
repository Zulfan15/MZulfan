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
  drawGroundShadow,
  drawPixelEllipse,
  drawPixelLine,
  drawPixelRadialGlow,
  pxRect,
} from '../skyCastle/skyCastleArtHelpers';
import { drawArmillarySphere } from '../skyCastle/buildings/skyCastleBuildingKit';
import { TILE_SIZE } from '../sprites';
import { drawPixelText } from '../devScene';
import type { Dir } from '../types';

export const OBSERVATORY_COLS = 31;
export const OBSERVATORY_ROWS = 25;
export const OBSERVATORY_FRAME_BG = '#070A1C';
export const OBSERVATORY_SPAWN: { x: number; y: number; dir: Dir } = { x: 15, y: 22, dir: 'up' };
export const OBSERVATORY_EXIT_TILE = { x: 15, y: 24 };

export interface ObservatoryLabelSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  lift?: number;
  anchorBelow?: boolean;
  belowOffset?: number;
  proximity?: boolean;
}

export const OBSERVATORY_LABELS: Record<string, ObservatoryLabelSpec> = {
  'brass-telescope': { x: 13, y: 3, w: 5, h: 2, lift: 0.45, proximity: true },
  deoxys: { x: 15, y: 5, w: 1, h: 1, anchorBelow: true, belowOffset: 0.22, proximity: true },
  'nlp-lens-desk': { x: 4, y: 9, w: 2, h: 2, lift: 0.55, proximity: true },
  'amethyst-array': { x: 25, y: 9, w: 2, h: 2, lift: 0.55, proximity: true },
  gracenovamon: { x: 6, y: 13, w: 1, h: 1, anchorBelow: true, belowOffset: 0.22, proximity: true },
  amaterasumon: { x: 24, y: 13, w: 1, h: 1, anchorBelow: true, belowOffset: 0.22, proximity: true },
  'orrery-core': { x: 15, y: 13, w: 1, h: 1, lift: 1.0, proximity: true },
  'cv-plates': { x: 4, y: 16, w: 2, h: 2, lift: 0.55, proximity: true },
  'star-almanac': { x: 25, y: 16, w: 2, h: 2, lift: 0.55, proximity: true },
};

export const OBSERVATORY_PROPS: SkyInteriorProp[] = [
  {
    id: 'deoxys',
    kind: 'npc',
    x: 15,
    y: 5,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'sky:observatory:deoxys' },
    label: '🧬 Deoxys · Astral Sentinel',
    style: 'sky-observatory',
    scrollTarget: 'observatory-trial',
    hint: 'Align the 4 Amethyst Star-Lenses below until every mirror locks at 0° to earn the Plume of Starlight!',
  },
  {
    id: 'brass-telescope',
    kind: 'prop',
    x: 13,
    y: 3,
    w: 5,
    h: 2,
    target: { type: 'event', name: 'sky:observatory:telescope' },
    label: '🔭 Brass Telescope',
    style: 'sky-observatory',
    scrollTarget: 'observatory-lore',
    hint: 'Monumental brass refractor aimed through the starry dome vault, tracking falling meteor showers across Avalon.',
  },
  {
    id: 'nlp-lens-desk',
    kind: 'prop',
    x: 4,
    y: 9,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'sky:observatory:nlp' },
    label: '🗺️ Star-Map & Prism Table',
    style: 'sky-observatory',
    scrollTarget: 'observatory-lore',
    hint: 'Illuminated astral star-chart splitting starlight beams into violet spectrum bands for orbital prophecy.',
  },
  {
    id: 'amethyst-array',
    kind: 'prop',
    x: 25,
    y: 9,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'sky:observatory:amethyst' },
    label: '🔮 Armillary Lens Array',
    style: 'sky-observatory',
    scrollTarget: 'observatory-trial',
    hint: 'Golden astral armillary sphere housing four quartz focusing rings for Deoxys’ Starlight Lens trial.',
  },
  {
    id: 'gracenovamon',
    kind: 'npc',
    x: 6,
    y: 13,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'sky:observatory:gracenovamon' },
    label: '🌌 GraceNovamon',
    style: 'sky-observatory',
    scrollTarget: 'observatory-lore',
    hint: 'GraceNovamon charts lunar tides, eclipse cycles, and deep-nebula currents above Northeast Isle.',
  },
  {
    id: 'amaterasumon',
    kind: 'npc',
    x: 24,
    y: 13,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'sky:observatory:amaterasumon' },
    label: '☀️ Amaterasumon',
    style: 'sky-observatory',
    scrollTarget: 'observatory-lore',
    hint: 'Amaterasumon balances solar flare mirrors and prism refraction plates inside the Golden Observatory.',
  },
  {
    id: 'orrery-core',
    kind: 'prop',
    x: 15,
    y: 13,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'sky:observatory:orrery' },
    label: '🪐 Central Astral Orrery',
    style: 'sky-observatory',
    scrollTarget: 'observatory-trial',
    hint: 'Three-dimensional brass & amethyst celestial core orbiting above the Star-Chart Planetarium rotunda.',
  },
  {
    id: 'cv-plates',
    kind: 'prop',
    x: 4,
    y: 16,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'sky:observatory:plates' },
    label: '💎 Amethyst Prism Cabinet',
    style: 'sky-observatory',
    scrollTarget: 'observatory-lore',
    hint: 'Faceted amethyst glass cabinet storing starlight lenses and etched meteor-glass plates.',
  },
  {
    id: 'star-almanac',
    kind: 'prop',
    x: 25,
    y: 16,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'sky:observatory:almanac' },
    label: '📜 Constellation Scroll Rack',
    style: 'sky-observatory',
    scrollTarget: 'observatory-plumes-ledger',
    hint: 'Carved constellation scroll cabinet & golden codex tracking all 6 Celestial Plumes across Sky Castle Avalon.',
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
    style: 'sky-observatory',
    hideLabel: true,
  },
];

const GUARDIANS: SkyGuardianPlacement[] = [
  { kind: 'pmd', id: 'deoxys', tx: 15, ty: 5, facing: 'down', scaleFactor: 0.92, fallbackColor: '#a855f7' },
  { kind: 'digimon', id: 'gracenovamon', tx: 6, ty: 13, facing: 'right', scaleFactor: 0.85, fallbackColor: '#c084fc' },
  { kind: 'digimon', id: 'amaterasumon', tx: 24, ty: 13, facing: 'left', scaleFactor: 0.85, fallbackColor: '#fbbf24' },
];

// 6 Sturdy Marble-Brass Columns with Amethyst Finials framing Planetarium (3 Left, 3 Right)
const ROTUNDA_PILLARS: ReadonlyArray<readonly [number, number]> = [
  [10, 10],
  [20, 10],
  [10, 14],
  [20, 14],
  [10, 18],
  [20, 18],
];

const VIEWING_BENCHES: ReadonlyArray<{ x: number; y: number; w: number }> = [
  { x: 8, y: 19, w: 2 },
  { x: 21, y: 19, w: 2 },
];

const ENTRY_BRAZIERS: ReadonlyArray<readonly [number, number]> = [
  [13, 22],
  [17, 22],
];

function isWalkableFloorBase(x: number, y: number): boolean {
  // North Telescope Mezzanine Dais (y = 3..5, x = 10..20)
  if (y >= 3 && y <= 5 && x >= 10 && x <= 20) return true;
  // Carved Mezzanine Stairs (y = 6, x = 13..17)
  if (y === 6 && x >= 13 && x <= 17) return true;
  // Upper Rotunda Shoulder Transition (y = 7, x = 10..20; y = 8, x = 9..21)
  if (y === 7 && x >= 10 && x <= 20) return true;
  if (y === 8 && x >= 9 && x <= 21) return true;
  // Core Star-Chart Planetarium & Twin Wing Galleries (y = 9..17, x = 2..28)
  if (y >= 9 && y <= 17 && x >= 2 && x <= 28) return true;
  // Lower Chamfered Octagonal Viewing Gallery (y = 18..20)
  if (y === 18 && x >= 6 && x <= 24) return true;
  if (y === 19 && x >= 7 && x <= 23) return true;
  if (y === 20 && x >= 9 && x <= 21) return true;
  // South Entry Vestibule (y = 21..23, x = 12..18)
  if (y >= 21 && y <= 23 && x >= 12 && x <= 18) return true;
  // Exit threshold tile
  if (x === OBSERVATORY_EXIT_TILE.x && y === OBSERVATORY_EXIT_TILE.y) return true;
  return false;
}

function isInsideObservatoryShell(x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= OBSERVATORY_COLS || y >= OBSERVATORY_ROWS) return false;
  if (isWalkableFloorBase(x, y)) return true;
  // South Entry Portico thick jambs at y = 24
  if (y === 24 && x >= 10 && x <= 20) return true;
  // Thick 3/4 cutaway wall shell: 3 tiles north (dy=1..3), 2 tiles sides (dx=-2..2), 1 tile south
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

export function createObservatoryCollision(): Uint8Array {
  const coll = new Uint8Array(OBSERVATORY_COLS * OBSERVATORY_ROWS);
  coll.fill(1);
  const open = (x: number, y: number) => {
    if (x >= 0 && y >= 0 && x < OBSERVATORY_COLS && y < OBSERVATORY_ROWS) {
      coll[y * OBSERVATORY_COLS + x] = 0;
    }
  };
  const block = (x: number, y: number) => {
    if (x >= 0 && y >= 0 && x < OBSERVATORY_COLS && y < OBSERVATORY_ROWS) {
      coll[y * OBSERVATORY_COLS + x] = 1;
    }
  };

  for (let y = 0; y < OBSERVATORY_ROWS; y++) {
    for (let x = 0; x < OBSERVATORY_COLS; x++) {
      if (isWalkableFloorBase(x, y)) open(x, y);
    }
  }

  // Monumental Brass Telescope Platform (13..17, 3..4) & Guardians + Central Orrery
  for (let y = 3; y <= 4; y++) {
    for (let x = 13; x <= 17; x++) block(x, y);
  }
  block(15, 5);  // Deoxys
  block(6, 13);  // GraceNovamon
  block(24, 13); // Amaterasumon
  block(15, 13); // Central Astral Orrery

  // Four 2x2 Wing Instruments (cleanly clear of y=12..14 carpets and south gold wall border)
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

  // 6 Sturdy Marble-Brass-Amethyst Columns, 2 Viewing Benches & 2 Amethyst Entry Braziers
  for (const [lx, ly] of ROTUNDA_PILLARS) block(lx, ly);
  for (const bench of VIEWING_BENCHES) {
    for (let dx = 0; dx < bench.w; dx++) block(bench.x + dx, bench.y);
  }
  for (const [bx, by] of ENTRY_BRAZIERS) block(bx, by);

  return coll;
}

export const OBSERVATORY_COLLISION = createObservatoryCollision();

let bgCache: HTMLCanvasElement | null = null;

function drawArchedDomeSkyWindow(ctx: CanvasRenderingContext2D): void {
  const T = TILE_SIZE;
  const cx = Math.round(15.5 * T);
  const w = 6 * T + 8; // 104px wide arched dome window across Apse
  const left = cx - Math.floor(w / 2);
  const topY = 9;
  const botY = 40;
  const h = botY - topY;

  // Curved pixel-stepped gothic observatory arch silhouette
  for (let dy = 0; dy < h; dy++) {
    const t = dy < 10 ? dy / 10 : 1;
    const rowHalfW = Math.round((w / 2) * (dy < 10 ? 0.62 + 0.38 * Math.sin(t * (Math.PI / 2)) : 1));
    pxRect(ctx, cx - rowHalfW - 2, topY + dy, rowHalfW * 2 + 4, 1, '#121738');
    pxRect(ctx, cx - rowHalfW - 1, topY + dy, rowHalfW * 2 + 2, 1, '#d49b27');
    if (dy >= 2) {
      pxRect(ctx, cx - rowHalfW + 1, topY + dy, rowHalfW * 2 - 2, 1, '#050819');
    }
  }
  pxRect(ctx, left - 1, botY, w + 2, 2, '#f5c84c');

  // Subtle layered amethyst & indigo cosmic nebula wisps inside night sky dome
  drawPixelEllipse(ctx, cx - 18, topY + 19, 20, 7, 'rgba(109, 40, 217, 0.30)');
  drawPixelEllipse(ctx, cx + 16, topY + 15, 18, 6, 'rgba(30, 58, 138, 0.36)');
  drawPixelEllipse(ctx, cx, topY + 22, 28, 5, 'rgba(168, 85, 247, 0.18)');

  // Vertical brass observatory shutter rails flanking sky dome
  pxRect(ctx, left + 4, topY + 7, 2, h - 8, '#9a6510');
  pxRect(ctx, left + 5, topY + 7, 1, h - 8, '#f5c84c');
  pxRect(ctx, left + w - 6, topY + 7, 2, h - 8, '#9a6510');
  pxRect(ctx, left + w - 6, topY + 7, 1, h - 8, '#f5c84c');

  // Golden constellation lines + multi-hue pixel stars
  const stars: ReadonlyArray<readonly [number, number, string]> = [
    [cx - 34, topY + 14, '#fef08a'],
    [cx - 20, topY + 22, '#e0f2fe'],
    [cx - 6, topY + 12, '#c084fc'],
    [cx + 9, topY + 19, '#fef08a'],
    [cx + 24, topY + 11, '#38bdf8'],
    [cx + 36, topY + 21, '#f3e8ff'],
    [cx - 26, topY + 9, '#f5c84c'],
    [cx + 15, topY + 25, '#bae6fd'],
  ];
  drawPixelLine(ctx, cx - 34, topY + 14, cx - 20, topY + 22, 'rgba(245, 200, 76, 0.45)', 1);
  drawPixelLine(ctx, cx - 20, topY + 22, cx - 6, topY + 12, 'rgba(245, 200, 76, 0.45)', 1);
  drawPixelLine(ctx, cx - 6, topY + 12, cx + 9, topY + 19, 'rgba(192, 132, 252, 0.45)', 1);
  drawPixelLine(ctx, cx + 9, topY + 19, cx + 24, topY + 11, 'rgba(56, 189, 248, 0.45)', 1);
  drawPixelLine(ctx, cx + 24, topY + 11, cx + 36, topY + 21, 'rgba(56, 189, 248, 0.40)', 1);

  for (const [stx, sty, col] of stars) {
    pxRect(ctx, stx, sty, 2, 2, col);
    pxRect(ctx, stx - 1, sty, 1, 1, 'rgba(255, 255, 255, 0.5)');
  }
}

function drawArchedLancetWindow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  w: number,
  h: number,
  glassHex: string
): void {
  const hw = Math.floor(w / 2);
  pxRect(ctx, cx - 1, topY, 2, 2, '#4a2b06');
  pxRect(ctx, cx - 3, topY + 2, 6, 2, '#d49b27');
  pxRect(ctx, cx - hw + 1, topY + 4, w - 2, 2, '#121738');
  pxRect(ctx, cx - hw - 1, topY + 6, w + 2, h - 6, '#3b3228');
  pxRect(ctx, cx - hw, topY + 6, w, h - 7, '#121738');
  pxRect(ctx, cx - hw + 1, topY + 5, w - 2, h - 7, glassHex);
  pxRect(ctx, cx - 1, topY + 3, 2, 2, glassHex);
  pxRect(ctx, cx - hw + 2, topY + 6, Math.max(1, Math.floor(w / 3)), h - 9, '#fef9c3');
  pxRect(ctx, cx - hw + 1, topY + Math.floor(h * 0.48), w - 2, 1, '#121738');
  pxRect(ctx, cx - hw + 1, topY + Math.floor(h * 0.72), w - 2, 1, '#121738');
  pxRect(ctx, cx - hw - 1, topY + h - 1, w + 2, 2, '#d49b27');
}

function drawWallPilaster(ctx: CanvasRenderingContext2D, cx: number, topY: number, h: number): void {
  pxRect(ctx, cx - 2, topY, 4, h, '#bfb299');
  pxRect(ctx, cx - 1, topY + 1, 2, h - 2, '#efe6d4');
  pxRect(ctx, cx - 2, topY, 4, 2, '#d49b27');
  pxRect(ctx, cx - 2, topY + h - 2, 4, 2, '#d49b27');
}

function drawAstralBanner(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  variant: 'amethyst' | 'indigo'
): void {
  const h = 21;
  const pal =
    variant === 'amethyst'
      ? { edge: '#1e103c', dark: '#4c1d95', mid: '#7e22ce', emblem: '#e9d5ff' }
      : { edge: '#0d1333', dark: '#172554', mid: '#1e40af', emblem: '#fde047' };
  pxRect(ctx, cx - 5, topY, 10, 2, '#f5c84c');
  pxRect(ctx, cx - 4, topY + 2, 8, h, pal.edge);
  pxRect(ctx, cx - 3, topY + 2, 6, h - 2, pal.dark);
  pxRect(ctx, cx - 2, topY + 3, 4, h - 5, pal.mid);
  pxRect(ctx, cx - 1, topY + 5, 2, h - 8, '#f5c84c');
  pxRect(ctx, cx - 2, topY + 9, 4, 2, pal.emblem);
  pxRect(ctx, cx - 4, topY + h - 2, 3, 3, '#d49b27');
  pxRect(ctx, cx + 1, topY + h - 2, 3, 3, '#d49b27');
}

function drawBalustradeSpan(ctx: CanvasRenderingContext2D, xTiles: number[], yTile: number): void {
  const T = TILE_SIZE;
  for (const bx of xTiles) {
    const px = bx * T;
    const py = yTile * T;
    pxRect(ctx, px, py + T, T, 4, 'rgba(12, 17, 48, 0.24)');
    pxRect(ctx, px, py + 2, T, 14, '#121738');
    pxRect(ctx, px, py + 3, T, 12, '#e8dec9');
    pxRect(ctx, px, py + 2, T, 2, '#f5c84c');
    for (let cx = 2; cx < T; cx += 5) {
      pxRect(ctx, px + cx, py + 6, 2, 7, '#a6977e');
    }
  }
}

function drawStaticObservatoryShell(ctx: CanvasRenderingContext2D): void {
  const T = TILE_SIZE;
  const W = OBSERVATORY_COLS * T;
  const H = OBSERVATORY_ROWS * T;

  // 1. Deep Blue-Black Starlit Outer Void (#070A1C)
  pxRect(ctx, 0, 0, W, H, OBSERVATORY_FRAME_BG);
  for (let i = 0; i < 42; i++) {
    const bx = (i * 83 + 19) % W;
    const by = (i * 47 + 13) % H;
    if (!isInsideObservatoryShell(Math.floor(bx / T), Math.floor(by / T))) {
      pxRect(ctx, bx, by, 1, 1, i % 3 === 0 ? 'rgba(253, 224, 71, 0.42)' : 'rgba(192, 132, 252, 0.36)');
    }
  }

  // 2. Dark Indigo Cutaway Wall Caps (#121738-#1D2354), Warm Ivory North Walls & Calm Warm Marble Floor
  for (let y = 0; y < OBSERVATORY_ROWS; y++) {
    for (let x = 0; x < OBSERVATORY_COLS; x++) {
      if (!isInsideObservatoryShell(x, y)) continue;
      const px = x * T;
      const py = y * T;

      if (!isWalkableFloorBase(x, y)) {
        const floorAtY1 = y + 1 < OBSERVATORY_ROWS && isWalkableFloorBase(x, y + 1);
        const floorAtY2 = y + 2 < OBSERVATORY_ROWS && isWalkableFloorBase(x, y + 2);
        const isBalustradeTile = y === 6 && ((x >= 10 && x <= 12) || (x >= 18 && x <= 20));
        const isApseOuterShoulder = (y === 5 || y === 6) && (x === 9 || x === 21);

        if (floorAtY1 && !isBalustradeTile && !isApseOuterShoulder) {
          // Lower half of unified 32px Warm-Ivory Clerestory + Midnight Indigo Wainscot Plinth
          pxRect(ctx, px, py, T, T, '#ece2ce');
          pxRect(ctx, px, py + T - 8, T, 1, '#d49b27');
          pxRect(ctx, px, py + T - 7, T, 6, '#121738');
          pxRect(ctx, px, py + T - 6, T, 3, '#1D2354');
          pxRect(ctx, px, py + T - 1, T, 1, '#0A0E24');
        } else if (floorAtY2 && !isApseOuterShoulder) {
          // Upper half of unified 32px Warm-Ivory Clerestory
          pxRect(ctx, px, py, T, T, '#efe6d4');
          pxRect(ctx, px, py, T, 2, '#f5c84c');
          pxRect(ctx, px, py + 2, T, 1, 'rgba(12, 17, 48, 0.24)');
        } else {
          // Monolithic Dark Indigo Cutaway Wall Cap (zero 16x16 grid seams)
          pxRect(ctx, px, py, T, T, '#121738');
          const innerFloorN = y > 0 && isWalkableFloorBase(x, y - 1);
          const innerFloorS = y + 1 < OBSERVATORY_ROWS && isWalkableFloorBase(x, y + 1);
          const innerFloorW = x > 0 && isWalkableFloorBase(x - 1, y);
          const innerFloorE = x + 1 < OBSERVATORY_COLS && isWalkableFloorBase(x + 1, y);
          const innerClerestoryS =
            y + 1 < OBSERVATORY_ROWS &&
            isInsideObservatoryShell(x, y + 1) &&
            !isWalkableFloorBase(x, y + 1) &&
            y + 3 < OBSERVATORY_ROWS &&
            isWalkableFloorBase(x, y + 3) &&
            !((y + 1 === 5 || y + 1 === 6) && (x === 9 || x === 21));

          // Antique brass gold trim strictly along inner cutaway lip
          if (innerFloorN) {
            pxRect(ctx, px, py, T, 3, '#1D2354');
            pxRect(ctx, px, py, T, 1, '#d49b27');
          }
          if (innerFloorS || innerClerestoryS) {
            pxRect(ctx, px, py + T - 3, T, 3, '#1D2354');
            pxRect(ctx, px, py + T - 2, T, 1, '#f5c84c');
            pxRect(ctx, px, py + T - 1, T, 1, '#0A0E24');
          }
          if (innerFloorW) {
            pxRect(ctx, px, py, 3, T, '#1D2354');
            pxRect(ctx, px, py, 1, T, '#d49b27');
          }
          if (innerFloorE) {
            pxRect(ctx, px + T - 3, py, 3, T, '#1D2354');
            pxRect(ctx, px + T - 1, py, 1, T, '#d49b27');
          }

          // Subtle dark outer boundary against #070A1C void
          if (!isInsideObservatoryShell(x, y - 1)) pxRect(ctx, px, py, T, 2, '#0A0E24');
          if (!isInsideObservatoryShell(x, y + 1)) pxRect(ctx, px, py + T - 2, T, 2, '#0A0E24');
          if (!isInsideObservatoryShell(x - 1, y)) pxRect(ctx, px, py, 2, T, '#0A0E24');
          if (!isInsideObservatoryShell(x + 1, y)) pxRect(ctx, px + T - 2, py, 2, T, '#0A0E24');
        }
        continue;
      }

      // Uniform Calmer Warm-Ivory Marble Floor (NO blocky wing color rectangles!)
      const isDais = y <= 5;
      const checker = (x + y) % 2 === 0;
      const col = isDais
        ? checker
          ? '#e8dec9'
          : '#ddd0b7'
        : checker
          ? '#dfd5c2'
          : '#d4c8b2';

      pxRect(ctx, px, py, T, T, col);
      pxRect(ctx, px + 1, py + 1, T - 2, 1, 'rgba(255, 250, 240, 0.22)');
      pxRect(ctx, px, py + T - 1, T, 1, 'rgba(18, 23, 56, 0.14)');
      pxRect(ctx, px + T - 1, py, 1, T, 'rgba(18, 23, 56, 0.11)');

      // Soft Ambient Wall-Base Shadow & Midnight-Indigo / Gold Perimeter Floor Inlay
      if (!isWalkableFloorBase(x, y - 1)) {
        pxRect(ctx, px, py, T, 3, 'rgba(12, 17, 48, 0.28)');
        pxRect(ctx, px, py + 3, T, 2, 'rgba(12, 17, 48, 0.14)');
        pxRect(ctx, px, py + 5, T, 2, 'rgba(12, 17, 48, 0.06)');
      }
      if (!isWalkableFloorBase(x - 1, y)) {
        pxRect(ctx, px, py, 3, T, 'rgba(12, 17, 48, 0.20)');
        pxRect(ctx, px + 2, py, 1, T, '#121738');
        pxRect(ctx, px + 3, py, 1, T, '#d49b27');
      }
      if (!isWalkableFloorBase(x + 1, y)) {
        pxRect(ctx, px + T - 3, py, 3, T, 'rgba(12, 17, 48, 0.16)');
        pxRect(ctx, px + T - 3, py, 1, T, '#121738');
        pxRect(ctx, px + T - 4, py, 1, T, '#d49b27');
      }
      if (!isWalkableFloorBase(x, y + 1)) {
        pxRect(ctx, px, py + T - 2, T, 1, '#121738');
        pxRect(ctx, px, py + T - 3, T, 1, '#d49b27');
      }
    }
  }

  // Intentional Vertical Gold Marble Inlay Seams Separating Wing Aisles cleanly from Central Rotunda
  for (const seamX of [9 * T - 1, 22 * T]) {
    pxRect(ctx, seamX, 9 * T, 1, 9 * T - 3, '#d49b27');
    pxRect(ctx, seamX + (seamX < 15 * T ? 1 : -1), 9 * T, 1, 9 * T - 3, 'rgba(18, 23, 56, 0.34)');
  }

  // 3. Elevated Mezzanine Balustrades & 5-Tile Shaded Observatory Stairs (y = 6)
  drawBalustradeSpan(ctx, [10, 11, 12, 18, 19, 20], 6);
  for (let s = 0; s < 4; s++) {
    const sy = 6 * T + s * 4;
    pxRect(ctx, 13 * T, sy, 5 * T, 3, s % 2 === 0 ? '#e8dec9' : '#d2c4aa');
    pxRect(ctx, 13 * T, sy + 3, 5 * T, 1, 'rgba(12, 17, 48, 0.28)');
  }

  // 4. Wing Filigree Carpets (y = 12..14, 1 FULL TILE CLEAR of corner instruments!) + Central Runner
  // West Wing Amethyst-Gold Carpet (x = 4..8, y = 12..14)
  pxRect(ctx, 4 * T + 2, 12 * T + 2, 5 * T - 4, 3 * T - 4, '#1e103c');
  pxRect(ctx, 4 * T + 4, 12 * T + 4, 5 * T - 8, 3 * T - 8, '#4c1d95');
  pxRect(ctx, 4 * T + 6, 12 * T + 6, 5 * T - 12, 3 * T - 12, '#6d28d9');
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
  drawPixelEllipse(ctx, Math.round(6.5 * T), Math.round(13.5 * T), 16, 11, '#2e1065');
  drawPixelEllipse(ctx, Math.round(6.5 * T), Math.round(13.5 * T), 12, 8, '#5b21b6');

  // East Wing Midnight-Indigo & Antique Brass Carpet (x = 22..26, y = 12..14)
  pxRect(ctx, 22 * T + 2, 12 * T + 2, 5 * T - 4, 3 * T - 4, '#0d1333');
  pxRect(ctx, 22 * T + 4, 12 * T + 4, 5 * T - 8, 3 * T - 8, '#172554');
  pxRect(ctx, 22 * T + 6, 12 * T + 6, 5 * T - 12, 3 * T - 12, '#1e3a8a');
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
  drawPixelEllipse(ctx, Math.round(24.5 * T), Math.round(13.5 * T), 16, 11, '#121738');
  drawPixelEllipse(ctx, Math.round(24.5 * T), Math.round(13.5 * T), 12, 8, '#1d4ed8');

  // Continuous Central Violet-Indigo Runner (x: 14..16, y: 5..23) — NO interrupting south oval!
  {
    const cx = 14 * T + 4;
    const cw = 3 * T - 8;
    const cy = 5 * T;
    const ch = 19 * T;
    pxRect(ctx, cx - 1, cy, cw + 2, ch, '#121738');
    pxRect(ctx, cx, cy, cw, ch, '#2e1065');
    pxRect(ctx, cx + 3, cy, cw - 6, ch, '#4c1d95');
    pxRect(ctx, cx + 1, cy, 2, ch, '#f5c84c');
    pxRect(ctx, cx + cw - 3, cy, 2, ch, '#f5c84c');

    // Star-diamond woven pattern down the aisle
    for (let ry = 6 * T; ry <= 22 * T; ry += T) {
      if (ry >= 10 * T && ry <= 16 * T) continue;
      pxRect(ctx, Math.round(cx + cw / 2 - 2), ry + 6, 4, 4, '#d49b27');
      pxRect(ctx, Math.round(cx + cw / 2 - 1), ry + 7, 2, 2, '#fef08a');
    }
    for (let s = 0; s < 4; s++) {
      pxRect(ctx, cx - 1, 6 * T + s * 4 + 3, cw + 2, 1, 'rgba(7, 10, 28, 0.38)');
    }
    // Clean stitched antique-brass foyer fringe at y = 23 above EXIT
    pxRect(ctx, cx, 23 * T + 12, cw, 2, '#f5c84c');
    for (let fx = cx + 2; fx < cx + cw - 2; fx += 4) {
      pxRect(ctx, fx, 23 * T + 14, 2, 2, '#d49b27');
    }
  }

  // 5. Grand Circular Midnight-Indigo Star-Chart Planetarium Mosaic (centered at 15.5*T, 13.5*T)
  {
    const rx = Math.round(15.5 * T);
    const ry = Math.round(13.5 * T);
    // Stepped warm-ivory & antique brass outer curb enclosing planetarium disc
    drawPixelEllipse(ctx, rx, ry, 58, 46, '#121738');
    drawPixelEllipse(ctx, rx, ry, 56, 44, '#e8dec9');
    drawPixelEllipse(ctx, rx, ry, 53, 41, '#d49b27');
    drawPixelEllipse(ctx, rx, ry, 50, 39, '#080c24');
    // Glowing midnight-blue planetarium dome-mirror floor
    drawPixelEllipse(ctx, rx, ry, 47, 36, '#0d153b');
    drawPixelEllipse(ctx, rx, ry, 39, 30, '#141e4d');
    drawPixelEllipse(ctx, rx, ry, 28, 21, '#9a6510');
    drawPixelEllipse(ctx, rx, ry, 27, 20, '#101945');

    // Fine golden celestial equator & zodiac spokes
    drawPixelLine(ctx, rx - 46, ry, rx + 46, ry, 'rgba(212, 155, 39, 0.45)', 1);
    drawPixelLine(ctx, rx, ry - 35, rx, ry + 35, 'rgba(212, 155, 39, 0.45)', 1);
    drawPixelLine(ctx, rx - 32, ry - 24, rx + 32, ry + 24, 'rgba(245, 200, 76, 0.35)', 1);
    drawPixelLine(ctx, rx - 32, ry + 24, rx + 32, ry - 24, 'rgba(245, 200, 76, 0.35)', 1);

    // Golden pixel constellations etched across outer star-chart disc
    const pStars: ReadonlyArray<readonly [number, number, string]> = [
      [rx - 36, ry - 14, '#fef08a'], [rx - 28, ry - 22, '#e0f2fe'], [rx - 18, ry - 18, '#c084fc'],
      [rx + 22, ry - 20, '#fef08a'], [rx + 34, ry - 12, '#38bdf8'], [rx + 29, ry - 4, '#f5c84c'],
      [rx - 34, ry + 12, '#c084fc'], [rx - 21, ry + 20, '#fef08a'], [rx - 12, ry + 15, '#e0f2fe'],
      [rx + 18, ry + 18, '#38bdf8'], [rx + 32, ry + 13, '#fef08a'], [rx + 24, ry + 6, '#c084fc'],
    ];
    drawPixelLine(ctx, rx - 36, ry - 14, rx - 28, ry - 22, 'rgba(254, 240, 138, 0.50)', 1);
    drawPixelLine(ctx, rx - 28, ry - 22, rx - 18, ry - 18, 'rgba(254, 240, 138, 0.50)', 1);
    drawPixelLine(ctx, rx + 22, ry - 20, rx + 34, ry - 12, 'rgba(56, 189, 248, 0.50)', 1);
    drawPixelLine(ctx, rx + 34, ry - 12, rx + 29, ry - 4, 'rgba(56, 189, 248, 0.50)', 1);
    drawPixelLine(ctx, rx - 34, ry + 12, rx - 21, ry + 20, 'rgba(192, 132, 252, 0.50)', 1);
    drawPixelLine(ctx, rx - 21, ry + 20, rx - 12, ry + 15, 'rgba(192, 132, 252, 0.50)', 1);
    drawPixelLine(ctx, rx + 18, ry + 18, rx + 32, ry + 13, 'rgba(254, 240, 138, 0.50)', 1);
    drawPixelLine(ctx, rx + 32, ry + 13, rx + 24, ry + 6, 'rgba(254, 240, 138, 0.50)', 1);
    for (const [sx, sy, col] of pStars) {
      pxRect(ctx, sx, sy, 2, 2, col);
    }

    // 12 Antique brass degree ticks around outer marble-gold curb
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const tx = Math.round(rx + Math.cos(a) * 51);
      const ty = Math.round(ry + Math.sin(a) * 40);
      pxRect(ctx, tx - 1, ty - 1, 2, 2, i % 3 === 0 ? '#fef08a' : '#f5c84c');
    }
  }

  // 6. North Dome Facade: Wide Arched Night-Sky Dome Window, Pilots & Flank Lancets
  drawArchedDomeSkyWindow(ctx);
  drawWallPilaster(ctx, Math.round(12.0 * T), 17, 23);
  drawWallPilaster(ctx, Math.round(19.0 * T), 17, 23);
  drawArchedLancetWindow(ctx, Math.round(10.55 * T), 17, 10, 22, '#a855f7');
  drawArchedLancetWindow(ctx, Math.round(11.45 * T), 18, 9, 21, '#38bdf8');
  drawArchedLancetWindow(ctx, Math.round(19.55 * T), 18, 9, 21, '#38bdf8');
  drawArchedLancetWindow(ctx, Math.round(20.45 * T), 17, 10, 22, '#a855f7');

  // West Wing North Wall: Pilasters, 3 Arched Violet Lancets & 2 Amethyst Banners
  drawWallPilaster(ctx, Math.round(2.15 * T), 6 * T + 17, 23);
  drawWallPilaster(ctx, Math.round(8.85 * T), 6 * T + 17, 23);
  for (const [lx, col] of [
    [3.0, '#a855f7'],
    [5.5, '#c084fc'],
    [8.0, '#a855f7'],
  ] as const) {
    drawArchedLancetWindow(ctx, Math.round(lx * T), 6 * T + 17, 11, 22, col);
  }
  drawAstralBanner(ctx, Math.round(4.25 * T), 6 * T + 18, 'amethyst');
  drawAstralBanner(ctx, Math.round(6.75 * T), 6 * T + 18, 'amethyst');

  // East Wing North Wall: Pilasters, 3 Arched Azure-Gold Lancets & 2 Indigo Banners
  drawWallPilaster(ctx, Math.round(22.15 * T), 6 * T + 17, 23);
  drawWallPilaster(ctx, Math.round(28.85 * T), 6 * T + 17, 23);
  for (const [lx, col] of [
    [23.0, '#38bdf8'],
    [25.5, '#fde047'],
    [28.0, '#38bdf8'],
  ] as const) {
    drawArchedLancetWindow(ctx, Math.round(lx * T), 6 * T + 17, 11, 22, col);
  }
  drawAstralBanner(ctx, Math.round(24.25 * T), 6 * T + 18, 'indigo');
  drawAstralBanner(ctx, Math.round(26.75 * T), 6 * T + 18, 'indigo');

  // 7. Rounded Octagonal Marble-Brass Telescope Dais (13..17, 3..4 — lifted clear of Deoxys)
  {
    const tx = Math.round(15.5 * T);
    const ty = 3 * T + 11;
    drawPixelEllipse(ctx, tx + 3, ty + 3, 37, 15, 'rgba(12, 17, 48, 0.28)');
    drawPixelEllipse(ctx, tx, ty + 1, 36, 14, '#121738');
    drawPixelEllipse(ctx, tx, ty, 35, 13, '#d49b27');
    drawPixelEllipse(ctx, tx, ty, 33, 12, '#e8dec9');
    // Circular brass azimuth turntable ring base
    drawPixelEllipse(ctx, tx, ty, 24, 10, '#121738');
    drawPixelEllipse(ctx, tx, ty, 22, 9, '#d49b27');
    drawPixelEllipse(ctx, tx, ty, 19, 7, '#1D2354');
  }

  // 8. Four Carved 2x2 Wing Instrument Plinths (NE Armillary lowered 4px; lower plinths north of south gold border)
  for (const [bx, by, topBorder, faceTint] of [
    [4, 9, '#c084fc', '#2e1065'],
    [25, 9, '#f5c84c', '#172554'],
    [4, 16, '#a855f7', '#2e1065'],
    [25, 16, '#f5c84c', '#121738'],
  ] as const) {
    const isLower = by === 16;
    const isArmillary = bx === 25 && by === 9;
    const px = bx * T + 1;
    const py = isLower ? by * T - 5 : isArmillary ? by * T + 6 : by * T + 2;
    const pw = 2 * T - 2;
    const ph = isLower ? 2 * T - 4 : isArmillary ? 2 * T - 2 : 2 * T - 3;
    drawCastShadowRect(ctx, px, py + 4, pw, ph - 2, 3, isLower ? 2 : 4, 0.26);
    pxRect(ctx, px, py, pw, ph, '#121738');
    pxRect(ctx, px + 1, py + 1, pw - 2, ph - 2, topBorder);
    pxRect(ctx, px + 2, py + 2, pw - 4, ph - 5, '#e8dec9');
    pxRect(ctx, px + 2, py + ph - 5, pw - 4, 3, faceTint);
  }

  // 9. Two Tidy Indigo-Brass Viewing Benches (y = 19)
  for (const bench of VIEWING_BENCHES) {
    const px = bench.x * T;
    const py = bench.y * T;
    const pw = bench.w * T;
    drawCastShadowRect(ctx, px + 1, py + 4, pw - 2, 10, 3, 4, 0.24);
    pxRect(ctx, px, py + 2, pw, 12, '#121738');
    pxRect(ctx, px + 1, py + 3, pw - 2, 10, '#efe6d4');
    pxRect(ctx, px + 2, py + 5, pw - 4, 6, '#1D2354');
    pxRect(ctx, px + 3, py + 6, pw - 6, 4, '#5b21b6');
    pxRect(ctx, px, py + 2, 3, 11, '#f5c84c');
    pxRect(ctx, px + pw - 3, py + 2, 3, 11, '#f5c84c');
  }

  // 10. South Entry Vestibule Portico Archway (15, 24)
  const ex = OBSERVATORY_EXIT_TILE.x * T;
  const ey = OBSERVATORY_EXIT_TILE.y * T;
  pxRect(ctx, ex - 4, ey, 3, T, '#f5c84c');
  pxRect(ctx, ex + T + 1, ey, 3, T, '#f5c84c');
  pxRect(ctx, ex - 2, ey, T + 4, T, '#121738');
  pxRect(ctx, ex, ey + 1, T, T - 1, '#4c1d95');
  pxRect(ctx, ex + 2, ey + 2, T - 4, 2, '#f5c84c');
  drawPixelText(ctx, 'EXIT', ex + 8, ey + 8, '#faf5ff', 1, 'center');
}

function drawObservatoryProps25D(ctx: CanvasRenderingContext2D, tick: number): void {
  const T = TILE_SIZE;
  const pulse = Math.sin(tick * 0.1) > 0;
  const plumes = getSkyPlumes();

  // 1. Slanted Violet-Silver Starbeams Streaming from North Dome Window & Gallery Lancets
  for (let i = 0; i < 24; i++) {
    const sy = 3 * T + i * 3;
    pxRect(ctx, 13 * T + i, sy, 3 * T + 4, 3, 'rgba(216, 180, 254, 0.11)');
    pxRect(ctx, 2 * T + Math.floor(i * 0.7), 9 * T + i * 3, 28, 3, 'rgba(192, 132, 252, 0.09)');
    pxRect(ctx, 7 * T + Math.floor(i * 0.7), 9 * T + i * 3, 22, 3, 'rgba(186, 230, 253, 0.08)');
    pxRect(ctx, 22 * T + Math.floor(i * 0.7), 9 * T + i * 3, 28, 3, 'rgba(254, 240, 138, 0.09)');
    pxRect(ctx, 26 * T + Math.floor(i * 0.7), 9 * T + i * 3, 22, 3, 'rgba(186, 230, 253, 0.08)');
  }

  // 2. Monumental 2.5D Brushed-Brass Refractor Telescope lifted onto Rounded Dais (13..17, 3..4)
  {
    const cx = Math.round(15.5 * T);
    const by = 4 * T + 1;
    drawPixelRadialGlow(ctx, cx, by - 12, 30, 15, 192, 132, 252, pulse ? 0.24 : 0.17, 3);
    // Brass trunnion yoke + interlocking elevation gear wheels
    pxRect(ctx, cx - 10, by - 4, 20, 6, '#4a2b06');
    pxRect(ctx, cx - 9, by - 3, 18, 4, '#d49b27');
    drawPixelEllipse(ctx, cx - 8, by - 9, 5, 5, '#4a2b06');
    drawPixelEllipse(ctx, cx - 8, by - 9, 4, 4, '#f5c84c');
    drawPixelEllipse(ctx, cx + 6, by - 9, 4, 4, '#9a6510');
    drawPixelEllipse(ctx, cx + 6, by - 9, 3, 3, '#f5c84c');
    pxRect(ctx, cx - 3, by - 13, 6, 10, '#9a6510');
    pxRect(ctx, cx - 2, by - 13, 4, 9, '#f5c84c');

    // Heavy stepped brass optical barrel angled toward Dome Sky Slit + brass finder scope
    drawPixelLine(ctx, cx - 14, by - 6, cx + 16, by - 25, '#4a2b06', 8);
    drawPixelLine(ctx, cx - 14, by - 6, cx + 16, by - 25, '#d49b27', 6);
    drawPixelLine(ctx, cx - 13, by - 7, cx + 15, by - 26, '#fff3b0', 2);
    // Side brass finder tube
    drawPixelLine(ctx, cx - 4, by - 15, cx + 9, by - 24, '#9a6510', 3);
    // Objective violet-quartz lens & glowing eyepiece
    drawPixelEllipse(ctx, cx + 16, by - 25, 4, 3, '#121738');
    drawPixelEllipse(ctx, cx + 16, by - 25, 3, 2, '#c084fc');
    pxRect(ctx, cx + 15, by - 26, 2, 1, '#ffffff');
    pxRect(ctx, cx - 18, by - 6, 5, 3, '#38bdf8');
    // Flanking starlight tapers cleanly on rounded dais shoulders
    for (const tx of [cx - 27, cx + 25]) {
      pxRect(ctx, tx - 1, by - 2, 4, 3, '#d49b27');
      pxRect(ctx, tx, by - 9, 2, 7, '#efe6d4');
      pxRect(ctx, tx, by - 12, 2, 3, pulse ? '#fef08a' : '#c084fc');
    }
  }

  // 3. NW 2.5D Star-Map & Prism Research Table (4..5, 9..10)
  {
    const bx = 4 * T + 2;
    const by = 9 * T + 1;
    pxRect(ctx, bx + 2, by + 2, 24, 18, '#29150b');
    pxRect(ctx, bx + 3, by + 3, 22, 16, '#783f1d');
    // Unfurled midnight star-map sheet with golden constellation dots
    pxRect(ctx, bx + 5, by + 4, 18, 12, '#0d153b');
    pxRect(ctx, bx + 6, by + 5, 16, 10, '#172554');
    pxRect(ctx, bx + 8, by + 7, 2, 2, '#fef08a');
    pxRect(ctx, bx + 13, by + 6, 2, 2, '#38bdf8');
    pxRect(ctx, bx + 17, by + 10, 2, 2, '#c084fc');
    drawPixelLine(ctx, bx + 9, by + 8, bx + 14, by + 7, '#d49b27', 1);
    drawPixelLine(ctx, bx + 14, by + 7, bx + 18, by + 11, '#d49b27', 1);
    // Brass optical prism wedge resting on chart edge
    pxRect(ctx, bx + 7, by + 12, 5, 2, '#f5c84c');
    pxRect(ctx, bx + 5, by + 16, 18, 2, '#d49b27');
  }

  // 4. NE Golden Armillary Sphere Centered on Marble Pedestal (clear of north wall base)
  drawArmillarySphere(ctx, 26 * T, 10 * T + 20);
  if (plumes.starlight) {
    drawPixelRadialGlow(ctx, 26 * T, 10 * T - 2, 18, 12, 250, 204, 21, 0.24, 3);
  }

  // 5. SW 2.5D Amethyst Prism Lens Cabinet (4..5, 16..17 — clear of south gold wall border)
  {
    const lx = 4 * T + 2;
    const ly = 16 * T - 8;
    // Tall walnut & antique-brass glass optical prism cabinet
    pxRect(ctx, lx + 2, ly, 24, 22, '#121738');
    pxRect(ctx, lx + 3, ly + 1, 22, 20, '#783f1d');
    pxRect(ctx, lx + 4, ly - 2, 20, 3, '#f5c84c');
    // Double glass specimen shelves holding purple amethyst prisms & clinical star plates
    pxRect(ctx, lx + 5, ly + 3, 18, 7, '#0f172a');
    pxRect(ctx, lx + 7, ly + 4, 3, 5, '#a855f7');
    pxRect(ctx, lx + 12, ly + 4, 3, 5, '#c084fc');
    pxRect(ctx, lx + 17, ly + 4, 3, 5, '#38bdf8');
    pxRect(ctx, lx + 5, ly + 12, 18, 7, '#1e293b');
    pxRect(ctx, lx + 7, ly + 13, 6, 5, '#0284c7');
    pxRect(ctx, lx + 15, ly + 13, 6, 5, '#f8fafc');
    pxRect(ctx, lx + 17, ly + 15, 2, 2, '#4c1d95');
  }

  // 6. SE 2.5D Constellation Scroll Rack & Celestial Almanac (25..26, 16..17 — clear of south gold wall border)
  {
    const ax = 25 * T + 2;
    const ay = 16 * T - 8;
    pxRect(ctx, ax + 2, ay, 24, 22, '#121738');
    pxRect(ctx, ax + 3, ay + 1, 22, 20, '#172554');
    pxRect(ctx, ax + 3, ay - 2, 22, 3, '#f5c84c');
    // Upper rolled constellation parchment cubbies
    for (let sx = ax + 5; sx <= ax + 20; sx += 5) {
      pxRect(ctx, sx, ay + 3, 3, 4, '#fef9c3');
      pxRect(ctx, sx + 1, ay + 4, 1, 2, '#d49b27');
    }
    // Lower illuminated 6-Plume Almanac codex panel
    pxRect(ctx, ax + 5, ay + 9, 18, 10, '#0d153b');
    const plumeKeys = Object.keys(SKY_PLUMES_META) as SkyPlumeKey[];
    plumeKeys.forEach((key, idx) => {
      const rx = ax + 6 + (idx % 3) * 6;
      const ry = ay + 10 + Math.floor(idx / 3) * 4;
      const active = Boolean(plumes[key]);
      pxRect(ctx, rx, ry, 5, 3, '#121738');
      pxRect(ctx, rx + 1, ry + 1, 3, 1, active ? SKY_PLUMES_META[key].color : '#64748b');
    });
  }

  // 7. Six Sturdy Fluted Marble Columns with Brass Capitals & Glowing Amethyst Crystals (3 Left, 3 Right)
  for (const [lx, ly] of ROTUNDA_PILLARS) {
    const cx = lx * T + 8;
    const by = ly * T + 14;
    // Diagonal SE cast floor shadow
    drawPixelLine(ctx, cx + 4, by - 1, cx + 14, by + 6, 'rgba(12, 17, 48, 0.26)', 6);
    // Stepped marble-brass plinth
    pxRect(ctx, cx - 7, by - 4, 14, 5, '#121738');
    pxRect(ctx, cx - 6, by - 3, 12, 3, '#e8dec9');
    pxRect(ctx, cx - 6, by - 5, 12, 2, '#d49b27');
    // Fluted warm-ivory shaft
    pxRect(ctx, cx - 5, by - 25, 10, 20, '#121738');
    pxRect(ctx, cx - 4, by - 24, 8, 19, '#efe6d4');
    pxRect(ctx, cx - 2, by - 24, 1, 19, '#cbbca0');
    pxRect(ctx, cx, by - 24, 1, 19, '#cbbca0');
    pxRect(ctx, cx + 2, by - 24, 1, 19, '#b5a488');
    // Sculpted antique brass Corinthian capital + glowing faceted amethyst crystal finial
    pxRect(ctx, cx - 7, by - 29, 14, 4, '#121738');
    pxRect(ctx, cx - 6, by - 28, 12, 2, '#f5c84c');
    pxRect(ctx, cx - 7, by - 27, 2, 2, '#d49b27');
    pxRect(ctx, cx + 5, by - 27, 2, 2, '#d49b27');
    drawPixelRadialGlow(ctx, cx, by - 32, 12, 9, 168, 85, 247, pulse ? 0.24 : 0.16, 3);
    pxRect(ctx, cx - 3, by - 33, 6, 4, '#121738');
    pxRect(ctx, cx - 2, by - 33, 4, 3, '#a855f7');
    pxRect(ctx, cx - 1, by - 34, 2, 3, '#e9d5ff');
  }

  // 8. Elevated Central 3D Astral Orrery + Overhead Dome Soft Glow & Orbiting Planets (15, 13)
  {
    const fx = Math.round(15.5 * T);
    const fy = Math.round(13.5 * T);
    const bob = Math.round(Math.sin(tick * 0.08) * 1.5);
    // Soft dome starlight cone illuminating Central Orrery over the Planetarium disc
    drawPixelRadialGlow(ctx, fx, fy - 4, 34, 24, 168, 85, 247, 0.22, 4);
    drawPixelRadialGlow(ctx, fx, fy - 6, 22, 14, 254, 240, 138, 0.16, 3);

    // 3 orbiting celestial bodies gliding above the Star-Chart floor
    for (const [speed, radX, radY, col] of [
      [0.032, 34, 24, '#38bdf8'],
      [-0.024, 24, 16, '#fde047'],
      [0.044, 16, 10, '#e879f9'],
    ] as const) {
      const ang = tick * speed;
      const ox = Math.round(fx + Math.cos(ang) * radX);
      const oy = Math.round(fy - 4 + Math.sin(ang) * radY);
      pxRect(ctx, ox - 1, oy - 1, 3, 3, '#121738');
      pxRect(ctx, ox, oy, 2, 2, col);
    }

    // Raised 2-tier ivory-brass octagonal orrery pedestal & floating brass-amethyst core
    drawPixelEllipse(ctx, fx, fy + 4, 12, 8, '#121738');
    drawPixelEllipse(ctx, fx, fy + 3, 11, 7, '#efe6d4');
    drawPixelEllipse(ctx, fx, fy + 1, 8, 5, '#d49b27');
    drawPixelEllipse(ctx, fx, fy, 6, 4, '#2e1065');

    const cy = fy - 8 + bob;
    for (let i = 0; i < 6; i++) {
      const a = -tick * 0.05 + (i * Math.PI) / 3;
      const hx = Math.round(fx + Math.cos(a) * 12);
      const hy = Math.round(cy + Math.sin(a) * 5);
      pxRect(ctx, hx - 1, hy - 1, 2, 2, i % 2 === 0 ? '#f5c84c' : '#c084fc');
    }
    pxRect(ctx, fx - 4, cy - 4, 8, 9, '#121738');
    pxRect(ctx, fx - 3, cy - 3, 6, 7, '#7e22ce');
    pxRect(ctx, fx - 2, cy - 2, 4, 5, '#c084fc');
    pxRect(ctx, fx - 1, cy - 5, 2, 11, '#f5c84c');
    pxRect(ctx, fx - 1, cy - 1, 2, 2, '#ffffff');
  }

  // 9. Twin Gold-Framed Amethyst Crystal Braziers Flanking Entry Vestibule (13,22 & 17,22)
  for (const [bx, by] of ENTRY_BRAZIERS) {
    const cx = bx * T + 8;
    const py = by * T + 13;
    drawPixelRadialGlow(ctx, cx, py - 10, 18, 12, 168, 85, 247, pulse ? 0.25 : 0.17, 3);
    drawGroundShadow(ctx, cx + 2, py + 2, 6, 2.5, 0.28);
    pxRect(ctx, cx - 5, py - 3, 10, 4, '#121738');
    pxRect(ctx, cx - 4, py - 2, 8, 2, '#e5dac5');
    pxRect(ctx, cx - 3, py - 9, 6, 6, '#efe6d4');
    pxRect(ctx, cx - 5, py - 11, 10, 3, '#9a6510');
    pxRect(ctx, cx - 4, py - 11, 8, 2, '#f5c84c');
    // Glowing amethyst crystal flame spire in gold frame
    pxRect(ctx, cx - 3, py - 16, 6, 5, '#4c1d95');
    pxRect(ctx, cx - 2, py - 18 + (pulse ? -1 : 0), 4, 6, '#a855f7');
    pxRect(ctx, cx - 1, py - 17 + (pulse ? 0 : -1), 2, 5, '#e9d5ff');
    pxRect(ctx, cx - 1, py - 15, 2, 2, '#ffffff');
  }

  // 10. Guardian Aura Floor Sigils (Deoxys, GraceNovamon & Amaterasumon)
  drawPixelRadialGlow(ctx, 15 * T + 8, 5 * T + 10, 16, 10, 168, 85, 247, 0.24, 3);
  drawPixelEllipse(ctx, 15 * T + 8, 5 * T + 12, 11, 6, '#a855f7');
  drawPixelEllipse(ctx, 15 * T + 8, 5 * T + 12, 8, 4, '#f3e8ff');

  drawPixelRadialGlow(ctx, 6 * T + 8, 13 * T + 10, 15, 9, 192, 132, 252, 0.24, 3);
  drawPixelEllipse(ctx, 6 * T + 8, 13 * T + 12, 10, 5, '#c084fc');
  drawPixelEllipse(ctx, 6 * T + 8, 13 * T + 12, 7, 3, '#e0f2fe');

  drawPixelRadialGlow(ctx, 24 * T + 8, 13 * T + 10, 15, 9, 250, 204, 21, 0.24, 3);
  drawPixelEllipse(ctx, 24 * T + 8, 13 * T + 12, 10, 5, '#f5c84c');
  drawPixelEllipse(ctx, 24 * T + 8, 13 * T + 12, 7, 3, '#fef08a');
}

export function renderObservatoryScene(
  ctx: CanvasRenderingContext2D,
  tick: number,
  pmdAnimator?: PokemonPMDAnimator,
  _playerTileY = 12,
): void {
  const W = OBSERVATORY_COLS * TILE_SIZE;
  const H = OBSERVATORY_ROWS * TILE_SIZE;
  if (typeof document !== 'undefined') {
    if (!bgCache) {
      bgCache = document.createElement('canvas');
      bgCache.width = W;
      bgCache.height = H;
      const octx = bgCache.getContext('2d');
      if (octx) drawStaticObservatoryShell(octx);
    }
    ctx.drawImage(bgCache, 0, 0);
  } else {
    drawStaticObservatoryShell(ctx);
  }

  drawObservatoryProps25D(ctx, tick);
  drawSkyGuardians(ctx, GUARDIANS, tick, pmdAnimator);
  renderSkyWaves(ctx, 'sky-observatory', 15.5, 13.5);
}

export function renderObservatoryOverhead(
  ctx: CanvasRenderingContext2D,
  tick: number,
  _playerTileY = 12,
): void {
  // Subtle drifting astral starlight motes strictly inside walkable Planetarium floor
  const t = tick * 0.05;
  for (let i = 0; i < 16; i++) {
    const mx = Math.round(((i * 43 + tick * 0.35) % 384) + 48);
    const my = Math.round(((i * 29 + tick * 0.22) % 272) + 80);
    if (!isWalkableFloorBase(Math.floor(mx / TILE_SIZE), Math.floor(my / TILE_SIZE))) continue;
    const alpha = 0.26 + 0.22 * Math.sin(t + i);
    const rgb = i % 2 === 0 ? '233, 213, 255' : '254, 240, 138';
    pxRect(ctx, mx, my, 2, 2, `rgba(${rgb}, ${alpha.toFixed(2)})`);
  }
}
