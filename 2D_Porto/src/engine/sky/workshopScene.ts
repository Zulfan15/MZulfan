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

export const WORKSHOP_COLS = 31;
export const WORKSHOP_ROWS = 25;
export const WORKSHOP_FRAME_BG = '#0A1118';
export const WORKSHOP_SPAWN: { x: number; y: number; dir: Dir } = { x: 15, y: 22, dir: 'up' };
export const WORKSHOP_EXIT_TILE = { x: 15, y: 24 };

export interface WorkshopLabelSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  lift?: number;
  anchorBelow?: boolean;
  belowOffset?: number;
  proximity?: boolean;
}

export const WORKSHOP_LABELS: Record<string, WorkshopLabelSpec> = {
  'airship-rig': { x: 13, y: 3, w: 5, h: 2, lift: 0.45, proximity: true },
  reshiram: { x: 15, y: 5, w: 1, h: 1, anchorBelow: true, belowOffset: 0.22, proximity: true },
  'esp32-bench': { x: 4, y: 9, w: 2, h: 2, lift: 0.55, proximity: true },
  'robotics-rack': { x: 25, y: 9, w: 2, h: 2, lift: 0.55, proximity: true },
  plusiamon: { x: 6, y: 13, w: 1, h: 1, anchorBelow: true, belowOffset: 0.22, proximity: true },
  crossmon: { x: 24, y: 13, w: 1, h: 1, anchorBelow: true, belowOffset: 0.22, proximity: true },
  'circuit-core': { x: 15, y: 13, w: 1, h: 1, lift: 1.0, proximity: true },
  'flutter-console': { x: 4, y: 16, w: 2, h: 2, lift: 0.55, proximity: true },
  'sky-dock-log': { x: 25, y: 16, w: 2, h: 2, lift: 0.55, proximity: true },
};

export const WORKSHOP_PROPS: SkyInteriorProp[] = [
  {
    id: 'reshiram',
    kind: 'npc',
    x: 15,
    y: 5,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'sky:workshop:reshiram' },
    label: '🔥 Reshiram · Thrust Core',
    style: 'sky-workshop',
    scrollTarget: 'workshop-trial',
    hint: 'Reshiram powers the sky-pier airship turbines! Ignite all 4 Aether Propulsion Stages to claim the Plume of Thrust.',
  },
  {
    id: 'airship-rig',
    kind: 'prop',
    x: 13,
    y: 3,
    w: 5,
    h: 2,
    target: { type: 'event', name: 'sky:workshop:rig' },
    label: '⚙️ Aether Thruster Rig',
    style: 'sky-workshop',
    scrollTarget: 'workshop-lore',
    hint: 'Monumental copper-and-brass Aether turbine manifold channeling azure flame to launch Avalon’s fleet.',
  },
  {
    id: 'esp32-bench',
    kind: 'prop',
    x: 4,
    y: 9,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'sky:workshop:esp32' },
    label: '🔌 Rune-Wave Anvil Bench',
    style: 'sky-workshop',
    scrollTarget: 'workshop-lore',
    hint: 'Glowing turquoise oscilloscope & crystal rune workbench tuning sky-ship thrust manifolds.',
  },
  {
    id: 'robotics-rack',
    kind: 'prop',
    x: 25,
    y: 9,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'sky:workshop:rack' },
    label: '🦾 Automaton Servo Gantry',
    style: 'sky-workshop',
    scrollTarget: 'workshop-lore',
    hint: 'Articulated brass crane arm, reduction gears & riveted steel rigging tools for airship hull repair.',
  },
  {
    id: 'plusiamon',
    kind: 'npc',
    x: 6,
    y: 13,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'sky:workshop:plusiamon' },
    label: '🤖 Plusiamon · Dock Engineer',
    style: 'sky-workshop',
    scrollTarget: 'workshop-lore',
    hint: 'Plasma-thruster Cyborg Chief — inspects crystal conduits, brass manifold seals, and harmonic ignition timing.',
  },
  {
    id: 'crossmon',
    kind: 'npc',
    x: 24,
    y: 13,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'sky:workshop:crossmon' },
    label: '🦅 Crossmon · Wingman',
    style: 'sky-workshop',
    scrollTarget: 'workshop-trial',
    hint: 'Golden Sky-Frame Wingman — validates dock clearance and guides departing merchant airships into the clouds.',
  },
  {
    id: 'circuit-core',
    kind: 'prop',
    x: 15,
    y: 13,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'sky:workshop:core' },
    label: '🔋 Relay Core Turntable',
    style: 'sky-workshop',
    scrollTarget: 'workshop-trial',
    hint: 'Central Aether Relay Core — ignite all 4 propulsion stages below to unlock the Plume of Thrust!',
  },
  {
    id: 'flutter-console',
    kind: 'prop',
    x: 4,
    y: 16,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'sky:workshop:flutter' },
    label: '🧭 Dual-Helm Flight Cockpit',
    style: 'sky-workshop',
    scrollTarget: 'workshop-lore',
    hint: 'Twin illuminated glass navigation screens charting wind shear, hull integrity, and sky-dock headings.',
  },
  {
    id: 'sky-dock-log',
    kind: 'prop',
    x: 25,
    y: 16,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'sky:workshop:log' },
    label: '🪵 Sky-Dock Manifest & Log',
    style: 'sky-workshop',
    scrollTarget: 'workshop-plumes-ledger',
    hint: 'Flight manifest podium & logistics crate logging Sovereign Dirigible sorties and Six Plumes energy reserves.',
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
    style: 'sky-workshop',
    hideLabel: true,
  },
];

const GUARDIANS: SkyGuardianPlacement[] = [
  { kind: 'pmd', id: 'reshiram', tx: 15, ty: 5, facing: 'down', scaleFactor: 0.90, fallbackColor: '#f8fafc' },
  { kind: 'digimon', id: 'plusiamon', tx: 6, ty: 13, facing: 'right', scaleFactor: 0.84, fallbackColor: '#22d3ee' },
  { kind: 'digimon', id: 'crossmon', tx: 24, ty: 13, facing: 'left', scaleFactor: 0.84, fallbackColor: '#facc15' },
];

// Four Riveted Steel-Brass Gantry Pillars with Vertical Copper Conduits & Cyan Lanterns
const GANTRY_PILLARS: ReadonlyArray<readonly [number, number]> = [
  [10, 10],
  [20, 10],
  [10, 16],
  [20, 16],
];

// South Foyer Hangar Assemblies (left tool crate + coil drum, right auxiliary relay cabinet)
const FOYER_ASSEMBLIES: ReadonlyArray<{ x: number; y: number; w: number; kind: 'tools' | 'relay' }> = [
  { x: 10, y: 20, w: 2, kind: 'tools' },
  { x: 19, y: 20, w: 2, kind: 'relay' },
];

// Twin Entry Airlock Steel-Cyan Lantern Posts
const ENTRY_LANTERNS: ReadonlyArray<readonly [number, number]> = [
  [13, 22],
  [17, 22],
];

function isWalkableFloorBase(x: number, y: number): boolean {
  // Elevated North Propulsion Test Deck (y = 3..5, x = 10..20)
  if (y >= 3 && y <= 5 && x >= 10 && x <= 20) return true;
  // Wide 5-tile Steel Grating Staircase (y = 6, x = 13..17)
  if (y === 6 && x >= 13 && x <= 17) return true;
  // Propulsion Antechamber Neck (y = 7..8, x = 10..20)
  if (y >= 7 && y <= 8 && x >= 10 && x <= 20) return true;
  // Wide Hangar Bay + West & East Engineering Wings (y = 9..17, x = 2..28)
  if (y >= 9 && y <= 17 && x >= 2 && x <= 28) return true;
  // South Airship Hangar Foyer (y = 18..22, x = 8..22)
  if (y >= 18 && y <= 22 && x >= 8 && x <= 22) return true;
  // South Airlock Vestibule (y = 23, x = 13..17)
  if (y === 23 && x >= 13 && x <= 17) return true;
  // Exit threshold tile
  if (x === WORKSHOP_EXIT_TILE.x && y === WORKSHOP_EXIT_TILE.y) return true;
  return false;
}

function isInsideWorkshopShell(x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= WORKSHOP_COLS || y >= WORKSHOP_ROWS) return false;
  if (isWalkableFloorBase(x, y)) return true;
  // South Airlock Double Jambs at y = 24
  if (y === 24 && x >= 11 && x <= 19) return true;
  // Thick 3/4 cutaway steel-teal wall shell: 3 tiles north, 2 tiles sides, 1 tile south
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

export function createWorkshopCollision(): Uint8Array {
  const coll = new Uint8Array(WORKSHOP_COLS * WORKSHOP_ROWS);
  coll.fill(1);
  const open = (x: number, y: number) => {
    if (x >= 0 && y >= 0 && x < WORKSHOP_COLS && y < WORKSHOP_ROWS) {
      coll[y * WORKSHOP_COLS + x] = 0;
    }
  };
  const block = (x: number, y: number) => {
    if (x >= 0 && y >= 0 && x < WORKSHOP_COLS && y < WORKSHOP_ROWS) {
      coll[y * WORKSHOP_COLS + x] = 1;
    }
  };

  for (let y = 0; y < WORKSHOP_ROWS; y++) {
    for (let x = 0; x < WORKSHOP_COLS; x++) {
      if (isWalkableFloorBase(x, y)) open(x, y);
    }
  }

  // Monumental North Aether Thruster Rig (13..17, 3..4) & Guardians + Center Relay Core
  for (let y = 3; y <= 4; y++) {
    for (let x = 13; x <= 17; x++) block(x, y);
  }
  block(15, 5);  // Reshiram
  block(6, 13);  // Plusiamon
  block(24, 13); // Crossmon
  block(15, 13); // Relay Core Pedestal

  // Four 2x2 Engineering Stations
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

  // 4 Steel-Brass Gantry Pillars, 2 South Foyer Assemblies & Twin Entry Lanterns
  for (const [px, py] of GANTRY_PILLARS) block(px, py);
  for (const fa of FOYER_ASSEMBLIES) {
    for (let dx = 0; dx < fa.w; dx++) block(fa.x + dx, fa.y);
  }
  for (const [lx, ly] of ENTRY_LANTERNS) block(lx, ly);

  return coll;
}

export const WORKSHOP_COLLISION = createWorkshopCollision();

let bgCache: HTMLCanvasElement | null = null;

function drawHangarArchedWindow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  w: number,
  h: number
): void {
  const hw = Math.floor(w / 2);
  // Riveted steel & brass skylight window frame
  pxRect(ctx, cx - 1, topY, 2, 2, '#0A1118');
  pxRect(ctx, cx - 3, topY + 2, 6, 2, '#d49b27');
  pxRect(ctx, cx - hw + 1, topY + 4, w - 2, 2, '#132630');
  pxRect(ctx, cx - hw - 1, topY + 6, w + 2, h - 6, '#1D3947');
  pxRect(ctx, cx - hw, topY + 6, w, h - 7, '#0f172a');
  // Bright sunlit azure sky + soft cloud glint inside window panes
  pxRect(ctx, cx - hw + 1, topY + 5, w - 2, h - 7, '#38bdf8');
  pxRect(ctx, cx - hw + 2, topY + 6, w - 4, h - 11, '#bae6fd');
  pxRect(ctx, cx - 1, topY + 3, 2, 2, '#bae6fd');
  pxRect(ctx, cx - hw + 2, topY + 7, Math.max(2, Math.floor(w / 3)), 4, '#f0f9ff');
  // Dark steel mullions & horizontal transom bars
  pxRect(ctx, cx, topY + 5, 1, h - 7, '#132630');
  pxRect(ctx, cx - hw + 1, topY + Math.floor(h * 0.48), w - 2, 1, '#132630');
  pxRect(ctx, cx - hw + 1, topY + Math.floor(h * 0.74), w - 2, 1, '#132630');
  // Brass sill
  pxRect(ctx, cx - hw - 1, topY + h - 1, w + 2, 2, '#d49b27');
}

function drawSteelIBeamPilaster(ctx: CanvasRenderingContext2D, cx: number, topY: number, h: number): void {
  pxRect(ctx, cx - 2, topY, 4, h, '#132630');
  pxRect(ctx, cx - 1, topY + 1, 2, h - 2, '#475569');
  pxRect(ctx, cx - 2, topY, 4, 2, '#d49b27');
  pxRect(ctx, cx - 2, topY + h - 2, 4, 2, '#d49b27');
}

function drawHangarPennant(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  emblem: 'gear' | 'wing'
): void {
  const h = 21;
  pxRect(ctx, cx - 5, topY, 10, 2, '#f5c84c');
  pxRect(ctx, cx - 4, topY + 2, 8, h, '#0d2e33');
  pxRect(ctx, cx - 3, topY + 2, 6, h - 2, '#155e63');
  pxRect(ctx, cx - 2, topY + 3, 4, h - 5, '#1f8a8a');
  if (emblem === 'gear') {
    // Golden interlocking cogwheel emblem
    pxRect(ctx, cx - 2, topY + 8, 4, 4, '#f5c84c');
    pxRect(ctx, cx - 1, topY + 7, 2, 6, '#fde047');
    pxRect(ctx, cx - 3, topY + 9, 6, 2, '#fde047');
    pxRect(ctx, cx - 1, topY + 9, 2, 2, '#132630');
  } else {
    // Golden sky-ship wing emblem
    pxRect(ctx, cx - 3, topY + 8, 6, 2, '#fde047');
    pxRect(ctx, cx - 2, topY + 10, 4, 2, '#f5c84c');
    pxRect(ctx, cx - 1, topY + 12, 2, 2, '#38bdf8');
  }
  pxRect(ctx, cx - 4, topY + h - 2, 3, 3, '#d49b27');
  pxRect(ctx, cx + 1, topY + h - 2, 3, 3, '#d49b27');
}

function drawSafetyRailingSpan(ctx: CanvasRenderingContext2D, xTiles: number[], yTile: number): void {
  const T = TILE_SIZE;
  for (const bx of xTiles) {
    const px = bx * T;
    const py = yTile * T;
    pxRect(ctx, px, py + T, T, 4, 'rgba(10, 17, 24, 0.28)');
    pxRect(ctx, px, py + 2, T, 14, '#0A1118');
    pxRect(ctx, px, py + 3, T, 12, '#334155');
    pxRect(ctx, px, py + 2, T, 2, '#f5c84c');
    for (let cx = 2; cx < T; cx += 5) {
      pxRect(ctx, px + cx, py + 6, 2, 7, '#64748b');
    }
  }
}

function drawStaticWorkshopShell(ctx: CanvasRenderingContext2D): void {
  const T = TILE_SIZE;
  const W = WORKSHOP_COLS * T;
  const H = WORKSHOP_ROWS * T;

  // 1. Dark Gunmetal Sky-Hangar Void (#0A1118)
  pxRect(ctx, 0, 0, W, H, WORKSHOP_FRAME_BG);

  // 2. Monolithic Steel-Teal Cutaway Wall Caps (#132630-#1D3947), Riveted Hangar Walls & Calm Light-Neutral Steel Plates
  for (let y = 0; y < WORKSHOP_ROWS; y++) {
    for (let x = 0; x < WORKSHOP_COLS; x++) {
      if (!isInsideWorkshopShell(x, y)) continue;
      const px = x * T;
      const py = y * T;

      if (!isWalkableFloorBase(x, y)) {
        const floorAtY1 = y + 1 < WORKSHOP_ROWS && isWalkableFloorBase(x, y + 1);
        const floorAtY2 = y + 2 < WORKSHOP_ROWS && isWalkableFloorBase(x, y + 2);
        const isRailTile = y === 6 && ((x >= 10 && x <= 12) || (x >= 18 && x <= 20));
        const isDeckOuterShoulder = (y === 5 || y === 6) && (x === 9 || x === 21);

        if (floorAtY1 && !isRailTile && !isDeckOuterShoulder) {
          // Lower half of unified 32px Riveted Steel Bulkhead + Verdigris Teal Wainscoting & Brass Conduit Trim
          pxRect(ctx, px, py, T, T, '#c3d0d8');
          pxRect(ctx, px, py + T - 9, T, 1, '#d49b27');
          pxRect(ctx, px, py + T - 8, T, 7, '#155e63');
          pxRect(ctx, px + 2, py + T - 6, T - 4, 4, '#132630');
          pxRect(ctx, px, py + T - 1, T, 1, '#070E14');
        } else if (floorAtY2 && !isDeckOuterShoulder) {
          // Upper half of unified 32px Riveted Steel Hangar Wall with Top Brass Cornice
          pxRect(ctx, px, py, T, T, '#d6e0e6');
          pxRect(ctx, px, py, T, 2, '#f5c84c');
          pxRect(ctx, px, py + 2, T, 1, 'rgba(19, 38, 48, 0.25)');
          pxRect(ctx, px + 2, py + 4, 1, 1, 'rgba(19, 38, 48, 0.28)');
          pxRect(ctx, px + T - 3, py + 4, 1, 1, 'rgba(19, 38, 48, 0.28)');
        } else {
          // Monolithic Steel-Teal Cutaway Wall Cap (#132630-#1D3947)
          pxRect(ctx, px, py, T, T, '#132630');
          const innerFloorN = y > 0 && isWalkableFloorBase(x, y - 1);
          const innerFloorS = y + 1 < WORKSHOP_ROWS && isWalkableFloorBase(x, y + 1);
          const innerFloorW = x > 0 && isWalkableFloorBase(x - 1, y);
          const innerFloorE = x + 1 < WORKSHOP_COLS && isWalkableFloorBase(x + 1, y);
          const innerWallS =
            y + 1 < WORKSHOP_ROWS &&
            isInsideWorkshopShell(x, y + 1) &&
            !isWalkableFloorBase(x, y + 1) &&
            y + 3 < WORKSHOP_ROWS &&
            isWalkableFloorBase(x, y + 3) &&
            !((y + 1 === 5 || y + 1 === 6) && (x === 9 || x === 21));

          if (innerFloorN) {
            pxRect(ctx, px, py, T, 3, '#1D3947');
            pxRect(ctx, px, py, T, 1, '#d49b27');
          }
          if (innerFloorS || innerWallS) {
            pxRect(ctx, px, py + T - 3, T, 3, '#1D3947');
            pxRect(ctx, px, py + T - 2, T, 1, '#f5c84c');
            pxRect(ctx, px, py + T - 1, T, 1, '#070E14');
          }
          if (innerFloorW) {
            pxRect(ctx, px, py, 3, T, '#1D3947');
            pxRect(ctx, px, py, 1, T, '#d49b27');
          }
          if (innerFloorE) {
            pxRect(ctx, px + T - 3, py, 3, T, '#1D3947');
            pxRect(ctx, px + T - 1, py, 1, T, '#d49b27');
          }

          if (!isInsideWorkshopShell(x, y - 1)) pxRect(ctx, px, py, T, 2, '#070E14');
          if (!isInsideWorkshopShell(x, y + 1)) pxRect(ctx, px, py + T - 2, T, 2, '#070E14');
          if (!isInsideWorkshopShell(x - 1, y)) pxRect(ctx, px, py, 2, T, '#070E14');
          if (!isInsideWorkshopShell(x + 1, y)) pxRect(ctx, px + T - 2, py, 2, T, '#070E14');
        }
        continue;
      }

      // Light-Neutral Brushed Steel Hangar Floor Plates (Reshiram, Plusiamon & Crossmon pop cleanly!)
      const isTestDeck = y <= 5;
      const checker = (x + y) % 2 === 0;
      const baseSteel = isTestDeck
        ? checker
          ? '#82919f'
          : '#778694'
        : checker
          ? '#a3b0bc'
          : '#97a4b0';

      pxRect(ctx, px, py, T, T, baseSteel);
      // Subtle top highlight, calm plate seam joint & corner micro-rivets
      pxRect(ctx, px + 1, py + 1, T - 2, 1, 'rgba(241, 245, 249, 0.24)');
      pxRect(ctx, px, py + T - 1, T, 1, 'rgba(19, 38, 48, 0.14)');
      pxRect(ctx, px + T - 1, py, 1, T, 'rgba(19, 38, 48, 0.12)');
      pxRect(ctx, px + 2, py + 2, 1, 1, 'rgba(19, 38, 48, 0.16)');
      pxRect(ctx, px + T - 3, py + T - 3, 1, 1, 'rgba(19, 38, 48, 0.16)');

      // Soft Ambient Wall-Base Shadow & Gunmetal / Antique-Brass Perimeter Trim
      if (!isWalkableFloorBase(x, y - 1)) {
        pxRect(ctx, px, py, T, 3, 'rgba(10, 17, 24, 0.30)');
        pxRect(ctx, px, py + 3, T, 2, 'rgba(10, 17, 24, 0.14)');
        pxRect(ctx, px, py + 5, T, 2, 'rgba(10, 17, 24, 0.05)');
      }
      if (!isWalkableFloorBase(x - 1, y)) {
        pxRect(ctx, px, py, 3, T, 'rgba(10, 17, 24, 0.20)');
        pxRect(ctx, px + 2, py, 1, T, '#132630');
        pxRect(ctx, px + 3, py, 1, T, '#d49b27');
      }
      if (!isWalkableFloorBase(x + 1, y)) {
        pxRect(ctx, px + T - 3, py, 3, T, 'rgba(10, 17, 24, 0.16)');
        pxRect(ctx, px + T - 3, py, 1, T, '#132630');
        pxRect(ctx, px + T - 4, py, 1, T, '#d49b27');
      }
      if (!isWalkableFloorBase(x, y + 1)) {
        pxRect(ctx, px, py + T - 2, T, 1, '#132630');
        pxRect(ctx, px, py + T - 3, T, 1, '#d49b27');
      }
    }
  }

  // Intentional Vertical Brass Conduit Floor Seams Separating West & East Wings from Center Hangar Bay
  for (const seamX of [9 * T - 1, 22 * T]) {
    pxRect(ctx, seamX, 9 * T, 1, 9 * T - 3, '#d49b27');
    pxRect(ctx, seamX + (seamX < 15 * T ? 1 : -1), 9 * T, 1, 9 * T - 3, 'rgba(19, 38, 48, 0.34)');
  }

  // 3. Elevated Steel Test Deck Railings & 5-Tile Non-Slip Grating Stairs (y = 6)
  drawSafetyRailingSpan(ctx, [10, 11, 12, 18, 19, 20], 6);
  for (let s = 0; s < 4; s++) {
    const sy = 6 * T + s * 4;
    pxRect(ctx, 13 * T, sy, 5 * T, 3, s % 2 === 0 ? '#94a3b8' : '#64748b');
    pxRect(ctx, 13 * T, sy + 3, 5 * T, 1, 'rgba(10, 17, 24, 0.34)');
  }

  // 4. Twin Wing Anti-Static Brass-Framed Work Mats (Plusiamon Verdigris & Crossmon Slate-Copper)
  // West Wing Verdigris-Teal Work Mat framing Plusiamon (x = 4..8, y = 12..14)
  pxRect(ctx, 4 * T + 2, 12 * T + 2, 5 * T - 4, 3 * T - 4, '#0f2d2e');
  pxRect(ctx, 4 * T + 4, 12 * T + 4, 5 * T - 8, 3 * T - 8, '#155e63');
  pxRect(ctx, 4 * T + 6, 12 * T + 6, 5 * T - 12, 3 * T - 12, '#1f8a8a');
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
  drawPixelEllipse(ctx, Math.round(6.5 * T), Math.round(13.5 * T), 16, 11, '#0d3b3e');
  drawPixelEllipse(ctx, Math.round(6.5 * T), Math.round(13.5 * T), 12, 8, '#0284c7');

  // East Wing Slate-Copper Work Mat framing Crossmon (x = 22..26, y = 12..14)
  pxRect(ctx, 22 * T + 2, 12 * T + 2, 5 * T - 4, 3 * T - 4, '#132630');
  pxRect(ctx, 22 * T + 4, 12 * T + 4, 5 * T - 8, 3 * T - 8, '#334155');
  pxRect(ctx, 22 * T + 6, 12 * T + 6, 5 * T - 12, 3 * T - 12, '#475569');
  pxRect(ctx, 22 * T + 3, 12 * T + 3, 5 * T - 6, 1, '#f5c84c');
  pxRect(ctx, 22 * T + 3, 15 * T - 4, 5 * T - 6, 1, '#f5c84c');
  pxRect(ctx, 22 * T + 5, 12 * T + 5, 5 * T - 10, 1, '#d9643a');
  pxRect(ctx, 22 * T + 5, 15 * T - 6, 5 * T - 10, 1, '#d9643a');
  for (const [cx, cy] of [
    [22 * T + 5, 12 * T + 5],
    [27 * T - 8, 12 * T + 5],
    [22 * T + 5, 15 * T - 8],
    [27 * T - 8, 15 * T - 8],
  ] as const) {
    pxRect(ctx, cx, cy, 3, 3, '#f5c84c');
  }
  drawPixelEllipse(ctx, Math.round(24.5 * T), Math.round(13.5 * T), 16, 11, '#3b1810');
  drawPixelEllipse(ctx, Math.round(24.5 * T), Math.round(13.5 * T), 12, 8, '#b45309');

  // Continuous Verdigris-Teal & Brass Hangar Main Corridor Runner (x: 14..16, y: 5..23)
  {
    const cx = 14 * T + 4;
    const cw = 3 * T - 8;
    const cy = 5 * T;
    const ch = 19 * T;
    pxRect(ctx, cx - 1, cy, cw + 2, ch, '#0f2d2e');
    pxRect(ctx, cx, cy, cw, ch, '#155e63');
    pxRect(ctx, cx + 3, cy, cw - 6, ch, '#1f8a8a');
    pxRect(ctx, cx + 1, cy, 2, ch, '#f5c84c');
    pxRect(ctx, cx + cw - 3, cy, 2, ch, '#f5c84c');

    for (let ry = 6 * T; ry <= 22 * T; ry += T) {
      if (ry >= 11 * T && ry <= 15 * T) continue;
      pxRect(ctx, Math.round(cx + cw / 2 - 2), ry + 6, 4, 4, '#0c4a6e');
      pxRect(ctx, Math.round(cx + cw / 2 - 1), ry + 7, 2, 2, '#38bdf8');
    }
    for (let s = 0; s < 4; s++) {
      pxRect(ctx, cx - 1, 6 * T + s * 4 + 3, cw + 2, 1, 'rgba(10, 17, 24, 0.42)');
    }
    // Stitched brass airlock threshold fringe above EXIT
    pxRect(ctx, cx, 23 * T + 12, cw, 2, '#f5c84c');
    for (let fx = cx + 2; fx < cx + cw - 2; fx += 4) {
      pxRect(ctx, fx, 23 * T + 14, 2, 2, '#d49b27');
    }
  }

  // 5. Center Circular Relay Core Turntable Platform (15.5*T, 13.5*T — zero stiff crosshairs!)
  {
    const rx = Math.round(15.5 * T);
    const ry = Math.round(13.5 * T);
    drawPixelEllipse(ctx, rx, ry + 2, 43, 33, 'rgba(10, 17, 24, 0.28)');
    drawPixelEllipse(ctx, rx, ry, 42, 32, '#132630');
    drawPixelEllipse(ctx, rx, ry, 40, 30, '#d49b27');
    drawPixelEllipse(ctx, rx, ry, 37, 27, '#155e63');
    drawPixelEllipse(ctx, rx, ry, 32, 23, '#1e293b');
    drawPixelEllipse(ctx, rx, ry, 26, 19, '#334155');
    // Glowing cyan circuit bus rings & 4 cardinal power conduits leading into Relay Core
    drawPixelLine(ctx, rx - 35, ry, rx + 35, ry, '#0ea5e9', 2);
    drawPixelLine(ctx, rx, ry - 25, rx, ry + 25, '#0ea5e9', 2);
    drawPixelEllipse(ctx, rx, ry, 20, 14, '#0f172a');
    drawPixelEllipse(ctx, rx, ry, 18, 12, '#155e63');
    for (const [dx, dy] of [[-26, -18], [26, -18], [-26, 18], [26, 18]] as const) {
      pxRect(ctx, rx + dx - 1, ry + dy - 1, 3, 3, '#f5c84c');
    }
  }

  // 6. North Hangar Bulkhead Arched Windows, Thruster Conduit Frame & Cog/Wing Pennants (NO + banners!)
  {
    const bx = 13 * T + 3;
    const bw = 5 * T - 6;
    pxRect(ctx, bx, 0, bw, 3 * T + 2, '#132630');
    pxRect(ctx, bx + 2, 2, bw - 4, 3 * T, '#1D3947');
    pxRect(ctx, bx + 4, 4, bw - 8, 3 * T - 4, '#334155');
    for (let cxPipe = bx + 10; cxPipe <= bx + bw - 14; cxPipe += 16) {
      pxRect(ctx, cxPipe, 4, 4, 3 * T - 4, '#b44322');
      pxRect(ctx, cxPipe + 1, 4, 2, 3 * T - 4, '#d9643a');
    }
    // Horizontal riveted steel cross-bracing bands & central brass turbine pressure dial
    for (const bandY of [13, 29]) {
      pxRect(ctx, bx + 4, bandY, bw - 8, 3, '#132630');
      pxRect(ctx, bx + 5, bandY + 1, bw - 10, 1, '#64748b');
    }
    const dcx = Math.round(15.5 * T);
    drawPixelEllipse(ctx, dcx, 21, 7, 6, '#0A1118');
    drawPixelEllipse(ctx, dcx, 21, 6, 5, '#d49b27');
    drawPixelEllipse(ctx, dcx, 21, 4, 3, '#0c4a6e');
    pxRect(ctx, dcx - 1, 20, 3, 2, '#38bdf8');
    pxRect(ctx, bx, 2, bw, 2, '#f5c84c');
  }
  drawSteelIBeamPilaster(ctx, Math.round(11.15 * T), 17, 23);
  drawSteelIBeamPilaster(ctx, Math.round(19.85 * T), 17, 23);
  drawHangarArchedWindow(ctx, Math.round(10.5 * T), 17, 11, 22);
  drawHangarArchedWindow(ctx, Math.round(12.0 * T), 18, 11, 21);
  drawHangarArchedWindow(ctx, Math.round(19.0 * T), 18, 11, 21);
  drawHangarArchedWindow(ctx, Math.round(20.5 * T), 17, 11, 22);

  // West & East Wing North Walls: Hangar Skylight Windows & Gear/Wing Pennants
  drawSteelIBeamPilaster(ctx, Math.round(2.15 * T), 6 * T + 17, 23);
  drawSteelIBeamPilaster(ctx, Math.round(8.85 * T), 6 * T + 17, 23);
  for (const lx of [3.0, 5.5, 8.0]) {
    drawHangarArchedWindow(ctx, Math.round(lx * T), 6 * T + 17, 11, 22);
  }
  drawHangarPennant(ctx, Math.round(4.25 * T), 6 * T + 18, 'gear');
  drawHangarPennant(ctx, Math.round(6.75 * T), 6 * T + 18, 'wing');

  drawSteelIBeamPilaster(ctx, Math.round(22.15 * T), 6 * T + 17, 23);
  drawSteelIBeamPilaster(ctx, Math.round(28.85 * T), 6 * T + 17, 23);
  for (const lx of [23.0, 25.5, 28.0]) {
    drawHangarArchedWindow(ctx, Math.round(lx * T), 6 * T + 17, 11, 22);
  }
  drawHangarPennant(ctx, Math.round(24.25 * T), 6 * T + 18, 'wing');
  drawHangarPennant(ctx, Math.round(26.75 * T), 6 * T + 18, 'gear');

  // 7. Four Steel-Brass 2x2 Engineering Station Plinths (SW/SE lifted -6px clear of south gold wall border)
  for (const [bx, by, topBorder, faceTint] of [
    [4, 9, '#f5c84c', '#155e63'],
    [25, 9, '#f5c84c', '#334155'],
    [4, 16, '#fbbf24', '#0e7490'],
    [25, 16, '#fbbf24', '#4a2511'],
  ] as const) {
    const isLower = by === 16;
    const px = bx * T + 1;
    const py = isLower ? by * T - 6 : by * T + 3;
    const pw = 2 * T - 2;
    const ph = isLower ? 2 * T - 4 : 2 * T - 3;
    drawCastShadowRect(ctx, px, py + 4, pw, ph - 2, 3, isLower ? 2 : 4, 0.28);
    pxRect(ctx, px, py, pw, ph, '#0A1118');
    pxRect(ctx, px + 1, py + 1, pw - 2, ph - 2, topBorder);
    pxRect(ctx, px + 2, py + 2, pw - 4, ph - 5, '#475569');
    pxRect(ctx, px + 2, py + ph - 5, pw - 4, 3, faceTint);
  }

  // 8. South Foyer Hangar Assemblies (Grounded 2.5D clusters with heavy SE shadows matching pillars)
  for (const fa of FOYER_ASSEMBLIES) {
    const fx = fa.x * T;
    const fy = fa.y * T;
    // Grounded SE cast shadow & dark steel floor pallet strip
    drawCastShadowRect(ctx, fx + 1, fy + 3, 30, 13, 4, 5, 0.34);
    pxRect(ctx, fx, fy + 10, 32, 6, '#0A1118');
    pxRect(ctx, fx + 1, fy + 11, 30, 4, '#334155');
    if (fa.kind === 'tools') {
      // Strapped timber-and-brass tool chest (left) + upright teal oil drum (mid) + copper coil crate (right)
      pxRect(ctx, fx + 1, fy - 2, 15, 15, '#1A0D07');
      pxRect(ctx, fx + 2, fy - 1, 13, 13, '#874c2b');
      pxRect(ctx, fx + 2, fy - 1, 13, 3, '#b4713c');
      pxRect(ctx, fx + 1, fy + 3, 15, 2, '#f5c84c');
      pxRect(ctx, fx + 7, fy + 2, 3, 4, '#cbd5e1');
      pxRect(ctx, fx + 3, fy + 6, 3, 5, '#4a2511');
      pxRect(ctx, fx + 11, fy + 6, 3, 5, '#4a2511');
      // Upright banded teal-iron oil drum
      pxRect(ctx, fx + 17, fy - 1, 8, 14, '#0A1118');
      pxRect(ctx, fx + 18, fy, 6, 12, '#155e63');
      pxRect(ctx, fx + 18, fy, 2, 12, '#3eb5ad');
      pxRect(ctx, fx + 17, fy + 3, 8, 1, '#94a3b8');
      pxRect(ctx, fx + 17, fy + 8, 8, 1, '#94a3b8');
      pxRect(ctx, fx + 20, fy - 1, 2, 1, '#f5c84c');
      // Stacked copper cable coil crate beside drum
      pxRect(ctx, fx + 25, fy + 4, 7, 9, '#0A1118');
      pxRect(ctx, fx + 26, fy + 5, 5, 7, '#b44322');
      pxRect(ctx, fx + 26, fy + 6, 5, 2, '#d9643a');
      pxRect(ctx, fx + 25, fy + 4, 7, 1, '#f5c84c');
    } else {
      // 2.5D Auxiliary steel-brass power relay cabinet (left) + copper Aether coolant canister (right)
      pxRect(ctx, fx + 1, fy - 3, 19, 17, '#0A1118');
      pxRect(ctx, fx + 2, fy - 2, 17, 15, '#1e293b');
      pxRect(ctx, fx + 2, fy - 2, 17, 2, '#f5c84c');
      pxRect(ctx, fx + 4, fy + 1, 8, 6, '#0f172a');
      pxRect(ctx, fx + 5, fy + 2, 6, 4, '#38bdf8');
      pxRect(ctx, fx + 14, fy + 1, 4, 4, '#334155');
      pxRect(ctx, fx + 15, fy + 2, 2, 2, '#fbbf24');
      pxRect(ctx, fx + 4, fy + 8, 13, 3, '#334155');
      pxRect(ctx, fx + 5, fy + 9, 2, 2, '#22d3ee');
      pxRect(ctx, fx + 9, fy + 9, 2, 2, '#f97316');
      pxRect(ctx, fx + 13, fy + 9, 2, 2, '#f5c84c');
      // Companion copper & brass Aether coolant canister with glowing cyan sight-glass
      pxRect(ctx, fx + 22, fy, 9, 14, '#0A1118');
      pxRect(ctx, fx + 23, fy + 1, 7, 12, '#b44322');
      pxRect(ctx, fx + 22, fy + 1, 9, 2, '#f5c84c');
      pxRect(ctx, fx + 22, fy + 10, 9, 2, '#d49b27');
      pxRect(ctx, fx + 25, fy + 4, 3, 5, '#0c4a6e');
      pxRect(ctx, fx + 26, fy + 5, 1, 3, '#38bdf8');
    }
  }

  // 9. Proportional Steel-Teal Airlock EXIT Doorway & Verdigris-Brass Mat (15, 24)
  const ex = WORKSHOP_EXIT_TILE.x * T;
  const ey = WORKSHOP_EXIT_TILE.y * T;
  pxRect(ctx, ex - 10, ey, 36, T, '#070E14');
  pxRect(ctx, ex - 9, ey + 1, 3, T - 2, '#475569');
  pxRect(ctx, ex + T + 6, ey + 1, 3, T - 2, '#475569');
  pxRect(ctx, ex - 9, ey + 1, 3, 2, '#f5c84c');
  pxRect(ctx, ex + T + 6, ey + 1, 3, 2, '#f5c84c');
  // Verdigris-teal airlock threshold mat bordered cleanly in brass (zero text clipping!)
  pxRect(ctx, ex - 6, ey + 1, T + 12, T - 2, '#f5c84c');
  pxRect(ctx, ex - 5, ey + 2, T + 10, T - 4, '#132630');
  pxRect(ctx, ex - 4, ey + 3, T + 8, T - 6, '#155e63');
  drawPixelText(ctx, 'EXIT', ex + 8, ey + 6, '#e0f2fe', 1, 'center');
}

function drawWorkshopProps25D(ctx: CanvasRenderingContext2D, tick: number): void {
  const T = TILE_SIZE;
  const pulse = Math.sin(tick * 0.1) > 0;
  const plumes = getSkyPlumes();

  // 1. Slanted Cool Daylight Beams Streaming from North & Wing Hangar Windows
  for (let i = 0; i < 24; i++) {
    const sy = 3 * T + i * 3;
    pxRect(ctx, 10 * T + i, sy, 36, 3, 'rgba(186, 230, 253, 0.08)');
    pxRect(ctx, 18 * T + i, sy, 36, 3, 'rgba(186, 230, 253, 0.08)');
    pxRect(ctx, 3 * T + Math.floor(i * 0.7), 9 * T + i * 3, 28, 3, 'rgba(125, 211, 252, 0.08)');
    pxRect(ctx, 7 * T + Math.floor(i * 0.7), 9 * T + i * 3, 22, 3, 'rgba(254, 240, 138, 0.06)');
    pxRect(ctx, 23 * T + Math.floor(i * 0.7), 9 * T + i * 3, 28, 3, 'rgba(125, 211, 252, 0.08)');
    pxRect(ctx, 26 * T + Math.floor(i * 0.7), 9 * T + i * 3, 22, 3, 'rgba(254, 240, 138, 0.06)');
  }

  // 2. Monumental 5-Tile Aether Thruster Rig (13..17, 3..4 — framing Reshiram cleanly!)
  {
    const cx = Math.round(15.5 * T);
    const by = 4 * T + 4;
    // Rich 3-layer animated cyan & amber propulsion wash behind Reshiram across north test deck
    drawPixelRadialGlow(
      ctx,
      cx,
      by + 12,
      82,
      46,
      34,
      211,
      238,
      plumes.thrust ? (pulse ? 0.42 : 0.34) : (pulse ? 0.34 : 0.26),
      5
    );
    drawPixelRadialGlow(
      ctx,
      cx,
      by + 3,
      50,
      28,
      249,
      115,
      22,
      plumes.thrust ? 0.36 : (pulse ? 0.30 : 0.23),
      4
    );
    drawPixelRadialGlow(ctx, cx, by - 6, 30, 16, 125, 211, 252, pulse ? 0.34 : 0.26, 3);
    // Subtle live cyan-amber glow on South Foyer power relay cabinet (right foyer assembly)
    drawPixelRadialGlow(ctx, 19 * T + 18, 20 * T + 4, 18, 11, 56, 189, 248, pulse ? 0.20 : 0.14, 3);
    // Steel engine bedplate
    pxRect(ctx, cx - 34, by, 68, 6, '#0A1118');
    pxRect(ctx, cx - 33, by + 1, 66, 4, '#334155');
    pxRect(ctx, cx - 33, by + 1, 66, 1, '#94a3b8');
    // Main riveted gunmetal turbine housing + copper side manifolds & pressure gauges
    pxRect(ctx, cx - 30, by - 22, 60, 23, '#0A1118');
    pxRect(ctx, cx - 29, by - 21, 58, 21, '#1D3947');
    pxRect(ctx, cx - 29, by - 21, 58, 3, '#f5c84c');
    // Side copper steam/fuel manifold pipes + brass flange collars & gauges
    for (const sx of [cx - 26, cx + 18]) {
      pxRect(ctx, sx, by - 18, 8, 17, '#0A1118');
      pxRect(ctx, sx + 1, by - 17, 6, 15, '#b44322');
      pxRect(ctx, sx + 2, by - 17, 2, 15, '#d9643a');
      pxRect(ctx, sx, by - 11, 8, 2, '#f5c84c');
      pxRect(ctx, sx + 2, by - 15, 4, 3, '#0f172a');
      pxRect(ctx, sx + 3, by - 14, 2, 1, '#fef08a');
    }
    // Central Aether Turbine Chamber + Heavy Brass Thrust Nozzle & Cyan-Amber Ignition Core
    pxRect(ctx, cx - 14, by - 18, 28, 19, '#0f172a');
    pxRect(ctx, cx - 12, by - 16, 24, 15, '#1e293b');
    pxRect(ctx, cx - 10, by - 19, 20, 4, '#92400e');
    pxRect(ctx, cx - 9, by - 18, 18, 2, '#f5c84c');
    // Glowing Aether core window & brass nozzle bell
    pxRect(ctx, cx - 8, by - 13, 16, 8, '#0284c7');
    pxRect(ctx, cx - 6, by - 12, 12, 6, pulse ? '#38bdf8' : '#22d3ee');
    pxRect(ctx, cx - 3, by - 11, 6, 4, '#fef08a');
    pxRect(ctx, cx - 1, by - 10, 2, 2, '#ffffff');
    // Nozzle bell bottom lip with animated exhaust shimmer
    pxRect(ctx, cx - 11, by - 4, 22, 4, '#b45309');
    pxRect(ctx, cx - 10, by - 4, 20, 2, '#f5c84c');
    pxRect(ctx, cx - 6, by, 12, 2, pulse ? '#38bdf8' : '#f97316');
  }

  // 3. Center 3D Relay Core Pedestal & Animated Aether Cell (15, 13)
  {
    const fx = Math.round(15.5 * T);
    const fy = Math.round(13.5 * T);
    const bob = Math.round(Math.sin(tick * 0.09) * 1.5);
    const pulseRad = 0.24 + 0.10 * Math.sin(tick * 0.12);
    // Vertical soft aether light shaft & pulsing circuit ring glow
    pxRect(ctx, fx - 4, 5 * T, 8, fy - 5 * T, 'rgba(56, 189, 248, 0.09)');
    drawPixelRadialGlow(ctx, fx, fy - 2, 26, 17, 34, 211, 238, pulseRad, 3);
    // Solid 2.5D steel-and-brass octagonal pedestal base
    drawPixelEllipse(ctx, fx, fy + 6, 12, 8, 'rgba(10, 17, 24, 0.34)');
    drawPixelEllipse(ctx, fx, fy + 3, 11, 7, '#0A1118');
    drawPixelEllipse(ctx, fx, fy + 2, 10, 6, '#334155');
    drawPixelEllipse(ctx, fx, fy + 1, 8, 5, '#d49b27');
    pxRect(ctx, fx - 6, fy - 6, 12, 7, '#1D3947');
    pxRect(ctx, fx - 5, fy - 5, 10, 5, '#155e63');
    pxRect(ctx, fx - 6, fy - 6, 12, 1, '#f5c84c');
    // Levitating cyan-gold Aether Relay Crystal cell
    pxRect(ctx, fx - 4, fy - 12 + bob, 8, 8, '#0A1118');
    pxRect(ctx, fx - 3, fy - 11 + bob, 6, 6, '#0284c7');
    pxRect(ctx, fx - 2, fy - 10 + bob, 4, 4, '#38bdf8');
    pxRect(ctx, fx - 1, fy - 11 + bob, 2, 6, '#e0f2fe');
    pxRect(ctx, fx - 1, fy - 9 + bob, 2, 2, '#ffffff');
    // Cardinal conduit spark pips traveling along turntable tracks
    const sparkDist = 14 + Math.floor((tick * 0.6) % 18);
    pxRect(ctx, fx - sparkDist, fy, 2, 1, '#bae6fd');
    pxRect(ctx, fx + sparkDist - 1, fy, 2, 1, '#bae6fd');
    pxRect(ctx, fx, fy - Math.round(sparkDist * 0.68), 1, 2, '#fde047');
    pxRect(ctx, fx, fy + Math.round(sparkDist * 0.68), 1, 2, '#fde047');
  }

  // 4. NW 2.5D ESP32 & Cyan Oscilloscope Workbench (4..5, 9..10)
  {
    const ex = 4 * T + 2;
    const ey = 9 * T + 1;
    drawPixelRadialGlow(ctx, ex + 18, ey + 6, 14, 10, 56, 189, 248, 0.16, 2);
    // Steel & timber workbench cabinet
    pxRect(ctx, ex + 1, ey + 2, 26, 21, '#0A1118');
    pxRect(ctx, ex + 2, ey + 3, 24, 15, '#64748b');
    pxRect(ctx, ex + 2, ey + 3, 24, 2, '#f5c84c');
    // Green ESP32 PCB + black MCU chip + blinking telemetry pins
    pxRect(ctx, ex + 4, ey + 6, 11, 10, '#064e3b');
    pxRect(ctx, ex + 6, ey + 8, 5, 5, '#0f172a');
    pxRect(ctx, ex + 5, ey + 6, 2, 2, pulse ? '#22d3ee' : '#38bdf8');
    pxRect(ctx, ex + 12, ey + 13, 2, 2, pulse ? '#fbbf24' : '#f97316');
    // Glowing cyan oscilloscope CRT monitor + waveform
    pxRect(ctx, ex + 16, ey + 4, 9, 9, '#0f172a');
    pxRect(ctx, ex + 17, ey + 5, 7, 6, '#0c4a6e');
    pxRect(ctx, ex + 18, ey + 8, 2, 1, '#38bdf8');
    pxRect(ctx, ex + 20, ey + 6, 2, 3, '#bae6fd');
    pxRect(ctx, ex + 22, ey + 8, 2, 1, '#38bdf8');
    // Front steel drawer & copper wire coil
    pxRect(ctx, ex + 2, ey + 18, 24, 4, '#334155');
    pxRect(ctx, ex + 6, ey + 19, 6, 2, '#d9643a');
    pxRect(ctx, ex + 17, ey + 19, 5, 2, '#f5c84c');
  }

  // 5. SW 2.5D Flutter Dual-Monitor Control Console (4..5, 16..17 — clear of south border)
  {
    const fx = 4 * T + 2;
    const fy = 16 * T - 7;
    drawPixelRadialGlow(ctx, fx + 14, fy + 6, 16, 10, 56, 189, 248, 0.18, 2);
    pxRect(ctx, fx + 1, fy, 26, 23, '#0A1118');
    pxRect(ctx, fx + 2, fy + 1, 24, 15, '#1e293b');
    pxRect(ctx, fx + 2, fy - 1, 24, 2, '#f5c84c');
    // Twin glowing cyan-blue telemetry monitors (left mobile helm UI, right telemetry graph)
    pxRect(ctx, fx + 4, fy + 2, 9, 9, '#0c4a6e');
    pxRect(ctx, fx + 5, fy + 3, 7, 7, '#0284c7');
    pxRect(ctx, fx + 6, fy + 5, 3, 3, '#bae6fd');
    pxRect(ctx, fx + 15, fy + 2, 9, 9, '#0c4a6e');
    pxRect(ctx, fx + 16, fy + 3, 7, 7, '#155e63');
    pxRect(ctx, fx + 17, fy + 7, 2, 2, pulse ? '#22d3ee' : '#38bdf8');
    pxRect(ctx, fx + 20, fy + 5, 2, 4, '#fde047');
    // Brass-trimmed keyboard & throttle lever deck
    pxRect(ctx, fx + 3, fy + 12, 22, 4, '#334155');
    pxRect(ctx, fx + 5, fy + 13, 12, 2, '#cbd5e1');
    pxRect(ctx, fx + 20, fy + 12, 3, 3, '#f97316');
    pxRect(ctx, fx + 2, fy + 16, 24, 6, '#132630');
    pxRect(ctx, fx + 6, fy + 18, 16, 2, '#d49b27');
  }

  // 6. NE 2.5D Robotics Assembly Rig & Brass Articulated Arm (25..26, 9..10)
  {
    const rx = 25 * T + 2;
    const ry = 9 * T + 1;
    drawPixelRadialGlow(ctx, rx + 14, ry + 8, 14, 10, 250, 204, 21, 0.14, 2);
    pxRect(ctx, rx + 1, ry + 2, 26, 21, '#0A1118');
    pxRect(ctx, rx + 2, ry + 3, 24, 15, '#475569');
    pxRect(ctx, rx + 2, ry + 3, 24, 2, '#f5c84c');
    // Blueprint schematic card & brass cogwheels on bench left
    pxRect(ctx, rx + 4, ry + 7, 10, 8, '#0c4a6e');
    pxRect(ctx, rx + 5, ry + 8, 8, 1, '#bae6fd');
    pxRect(ctx, rx + 5, ry + 11, 5, 2, '#f5c84c');
    // Articulated 2.5D brass-and-steel robotic arm on bench right
    pxRect(ctx, rx + 17, ry + 11, 7, 5, '#0f172a');
    pxRect(ctx, rx + 18, ry + 12, 5, 3, '#d49b27');
    drawPixelLine(ctx, rx + 20, ry + 12, rx + 22, ry + 5, '#f5c84c', 2);
    drawPixelLine(ctx, rx + 22, ry + 5, rx + 16, ry + 4, '#cbd5e1', 2);
    pxRect(ctx, rx + 14, ry + 3, 3, 3, pulse ? '#22d3ee' : '#38bdf8');
    // Steel cabinet front drawers
    pxRect(ctx, rx + 2, ry + 18, 24, 4, '#334155');
    pxRect(ctx, rx + 5, ry + 19, 6, 2, '#f5c84c');
    pxRect(ctx, rx + 17, ry + 19, 6, 2, '#f5c84c');
  }

  // 7. SE 2.5D Sky-Dock Manifest Podium & Logistics Crate (25..26, 16..17 — clear of south border)
  {
    const sx = 25 * T + 2;
    const sy = 16 * T - 7;
    pxRect(ctx, sx + 1, sy, 26, 23, '#0A1118');
    pxRect(ctx, sx + 2, sy + 1, 24, 21, '#334155');
    pxRect(ctx, sx + 2, sy - 1, 24, 2, '#f5c84c');
    // Open cream flight manifest ledger on left + strapped logistics cargo crate on right
    pxRect(ctx, sx + 4, sy + 2, 13, 10, '#fffdf5');
    pxRect(ctx, sx + 10, sy + 2, 1, 10, '#d49b27');
    pxRect(ctx, sx + 5, sy + 4, 4, 1, '#0c4a6e');
    pxRect(ctx, sx + 5, sy + 6, 4, 1, '#0284c7');
    pxRect(ctx, sx + 12, sy + 4, 4, 1, '#0c4a6e');
    pxRect(ctx, sx + 12, sy + 6, 4, 1, '#b45309');
    // Compact brass-strapped logistics box on podium top right
    pxRect(ctx, sx + 18, sy + 3, 6, 7, '#5c3317');
    pxRect(ctx, sx + 19, sy + 4, 4, 5, '#874c2b');
    pxRect(ctx, sx + 18, sy + 6, 6, 1, '#f5c84c');
    // Lower illuminated Six Plumes thrust reserve bar
    pxRect(ctx, sx + 4, sy + 13, 20, 8, '#0f172a');
    const plumeKeys = Object.keys(SKY_PLUMES_META) as SkyPlumeKey[];
    plumeKeys.forEach((key, idx) => {
      const px = sx + 5 + (idx % 3) * 6;
      const py = sy + 14 + Math.floor(idx / 3) * 3;
      const active = Boolean(plumes[key]);
      pxRect(ctx, px, py, 5, 2, active ? SKY_PLUMES_META[key].color : '#64748b');
    });
  }

  // 8. Four Steel-Brass Gantry Pillars with Copper Conduits & Glowing Cyan Lanterns
  for (const [pxTile, pyTile] of GANTRY_PILLARS) {
    const cx = pxTile * T + 8;
    const by = pyTile * T + 14;
    drawPixelLine(ctx, cx + 4, by - 1, cx + 14, by + 6, 'rgba(10, 17, 24, 0.30)', 6);
    drawPixelRadialGlow(ctx, cx, by - 20, 18, 12, 56, 189, 248, pulse ? 0.24 : 0.16, 3);
    pxRect(ctx, cx - 7, by - 4, 14, 5, '#0A1118');
    pxRect(ctx, cx - 6, by - 3, 12, 3, '#475569');
    pxRect(ctx, cx - 6, by - 5, 12, 2, '#d49b27');
    pxRect(ctx, cx - 5, by - 25, 10, 20, '#0f172a');
    pxRect(ctx, cx - 4, by - 24, 8, 19, '#64748b');
    pxRect(ctx, cx - 3, by - 24, 2, 19, '#94a3b8');
    // Vertical copper conduit pipe bolted along side of gantry column
    pxRect(ctx, cx + 1, by - 24, 2, 19, '#d9643a');
    pxRect(ctx, cx - 7, by - 29, 14, 4, '#0f172a');
    pxRect(ctx, cx - 6, by - 28, 12, 2, '#f5c84c');
    // Hanging cyan workshop lantern off inner capital bracket
    const inwardDir = pxTile < 15 ? 1 : -1;
    const lx = cx + inwardDir * 7;
    pxRect(ctx, cx + (inwardDir > 0 ? 5 : -8), by - 26, 4, 2, '#0A1118');
    pxRect(ctx, lx - 2, by - 24, 5, 6, '#0A1118');
    pxRect(ctx, lx - 1, by - 23, 3, 4, '#0284c7');
    pxRect(ctx, lx - 1, by - 22, 2, 2, '#bae6fd');
  }

  // 9. Twin Steel-Cyan Entry Lantern Pedestals (13, 22 & 17, 22)
  for (const [cxTile, cyTile] of ENTRY_LANTERNS) {
    const cx = cxTile * T + 8;
    const py = cyTile * T + 13;
    drawPixelRadialGlow(ctx, cx, py - 11, 16, 11, 56, 189, 248, pulse ? 0.24 : 0.17, 3);
    pxRect(ctx, cx - 4, py - 3, 8, 4, '#0A1118');
    pxRect(ctx, cx - 3, py - 2, 6, 2, '#64748b');
    pxRect(ctx, cx - 2, py - 10, 4, 8, '#334155');
    pxRect(ctx, cx - 4, py - 12, 8, 2, '#d49b27');
    pxRect(ctx, cx - 3, py - 16, 6, 4, '#0A1118');
    pxRect(ctx, cx - 2, py - 15, 4, 3, '#0284c7');
    pxRect(ctx, cx - 1, py - 15, 2, 2, '#bae6fd');
  }

  // 10. Guardian Aura Floor Sigils (Reshiram deep sapphire-cyan pad for crisp white contrast, Plusiamon & Crossmon)
  drawPixelRadialGlow(ctx, 15 * T + 8, 5 * T + 10, 16, 10, 249, 115, 22, 0.22, 3);
  drawPixelEllipse(ctx, 15 * T + 8, 5 * T + 12, 11, 6, '#f5c84c');
  drawPixelEllipse(ctx, 15 * T + 8, 5 * T + 12, 8, 4, '#0c4a6e');
  drawPixelEllipse(ctx, 15 * T + 8, 5 * T + 12, 5, 2, '#38bdf8');

  drawPixelRadialGlow(ctx, 6 * T + 8, 13 * T + 10, 15, 9, 56, 189, 248, 0.24, 3);
  drawPixelEllipse(ctx, 6 * T + 8, 13 * T + 12, 10, 5, '#38bdf8');
  drawPixelEllipse(ctx, 6 * T + 8, 13 * T + 12, 7, 3, '#e0f2fe');

  drawPixelRadialGlow(ctx, 24 * T + 8, 13 * T + 10, 15, 9, 250, 204, 21, 0.22, 3);
  drawPixelEllipse(ctx, 24 * T + 8, 13 * T + 12, 10, 5, '#f5c84c');
  drawPixelEllipse(ctx, 24 * T + 8, 13 * T + 12, 7, 3, '#fef3c7');
}

export function renderWorkshopScene(
  ctx: CanvasRenderingContext2D,
  tick: number,
  pmdAnimator?: PokemonPMDAnimator,
  _playerTileY = 12,
): void {
  const W = WORKSHOP_COLS * TILE_SIZE;
  const H = WORKSHOP_ROWS * TILE_SIZE;
  if (typeof document !== 'undefined') {
    if (!bgCache) {
      bgCache = document.createElement('canvas');
      bgCache.width = W;
      bgCache.height = H;
      const octx = bgCache.getContext('2d');
      if (octx) drawStaticWorkshopShell(octx);
    }
    ctx.drawImage(bgCache, 0, 0);
  } else {
    drawStaticWorkshopShell(ctx);
  }

  drawWorkshopProps25D(ctx, tick);
  drawSkyGuardians(ctx, GUARDIANS, tick, pmdAnimator);
  renderSkyWaves(ctx, 'sky-workshop', 15.5, 13.5);
}

export function renderWorkshopOverhead(
  ctx: CanvasRenderingContext2D,
  tick: number,
  _playerTileY = 12,
): void {
  // Subtle drifting cyan aether sparks & warm brass dust motes strictly inside walkable steel floor
  const t = tick * 0.05;
  for (let i = 0; i < 16; i++) {
    const mx = Math.round(((i * 41 + tick * 0.32) % 384) + 48);
    const my = Math.round(((i * 31 + tick * 0.22) % 288) + 64);
    if (!isWalkableFloorBase(Math.floor(mx / TILE_SIZE), Math.floor(my / TILE_SIZE))) continue;
    const alpha = 0.22 + 0.18 * Math.sin(t + i);
    const col = i % 2 === 0 ? `rgba(56, 189, 248, ${alpha.toFixed(2)})` : `rgba(254, 240, 138, ${alpha.toFixed(2)})`;
    pxRect(ctx, mx, my, 2, 2, col);
  }
}
