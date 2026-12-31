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

export const WINDMILL_COLS = 31;
export const WINDMILL_ROWS = 25;
export const WINDMILL_FRAME_BG = '#0B121E';
export const WINDMILL_SPAWN: { x: number; y: number; dir: Dir } = { x: 15, y: 22, dir: 'up' };
export const WINDMILL_EXIT_TILE = { x: 15, y: 24 };

export interface WindmillLabelSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  lift?: number;
  anchorBelow?: boolean;
  belowOffset?: number;
  proximity?: boolean;
}

export const WINDMILL_LABELS: Record<string, WindmillLabelSpec> = {
  'wind-shaft': { x: 13, y: 3, w: 5, h: 2, lift: 0.45, proximity: true },
  latios: { x: 15, y: 5, w: 1, h: 1, anchorBelow: true, belowOffset: 0.22, proximity: true },
  'aeroscan-radar': { x: 4, y: 9, w: 2, h: 2, lift: 0.55, proximity: true },
  'tensorrt-bench': { x: 25, y: 9, w: 2, h: 2, lift: 0.55, proximity: true },
  vortexdramon: { x: 6, y: 13, w: 1, h: 1, anchorBelow: true, belowOffset: 0.22, proximity: true },
  varodurumon: { x: 24, y: 13, w: 1, h: 1, anchorBelow: true, belowOffset: 0.22, proximity: true },
  'turbine-dial': { x: 15, y: 13, w: 1, h: 1, lift: 1.0, proximity: true },
  'dataset-crates': { x: 4, y: 16, w: 2, h: 2, lift: 0.55, proximity: true },
  anemometer: { x: 25, y: 16, w: 2, h: 2, lift: 0.55, proximity: true },
};

export const WINDMILL_PROPS: SkyInteriorProp[] = [
  {
    id: 'latios',
    kind: 'npc',
    x: 15,
    y: 5,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'sky:windmill:latios' },
    label: '💙 Latios · Jetstream Lead',
    style: 'sky-windmill',
    scrollTarget: 'windmill-trial',
    hint: 'Latios glides along Avalon’s fastest jetstreams! Align all 4 Windmill Turbine Pitches to unlock the Plume of Gale.',
  },
  {
    id: 'wind-shaft',
    kind: 'prop',
    x: 13,
    y: 3,
    w: 5,
    h: 2,
    target: { type: 'event', name: 'sky:windmill:shaft' },
    label: '🌬️ Oak Rotor Gear Shaft',
    style: 'sky-windmill',
    scrollTarget: 'windmill-lore',
    hint: 'Monumental brass-and-oak bevel turbine converting high-altitude gale force into uplifting Aether currents.',
  },
  {
    id: 'aeroscan-radar',
    kind: 'prop',
    x: 4,
    y: 9,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'sky:windmill:radar' },
    label: '🧭 Horizon Wind-Scope',
    style: 'sky-windmill',
    scrollTarget: 'windmill-lore',
    hint: 'Brass sky-sweeping dome radar tracking incoming cloud-skiffs, storm fronts, and soaring flock formations.',
  },
  {
    id: 'tensorrt-bench',
    kind: 'prop',
    x: 25,
    y: 9,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'sky:windmill:tensorrt' },
    label: '⚡ Sky-Forge Coil Rack',
    style: 'sky-windmill',
    scrollTarget: 'windmill-lore',
    hint: 'Crystal capacitor columns storing lightning-pure kinetic wind charge for the west island blades.',
  },
  {
    id: 'vortexdramon',
    kind: 'npc',
    x: 6,
    y: 13,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'sky:windmill:vortexdramon' },
    label: '🌪️ Vortexdramon · Wing Guard',
    style: 'sky-windmill',
    scrollTarget: 'windmill-lore',
    hint: 'Wind-dragon sentinel patrolling the outer cloud rim and keeping gale turbines perfectly balanced.',
  },
  {
    id: 'varodurumon',
    kind: 'npc',
    x: 24,
    y: 13,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'sky:windmill:varodurumon' },
    label: '🕊️ Varodurumon · Six-Wing Sage',
    style: 'sky-windmill',
    scrollTarget: 'windmill-trial',
    hint: 'Six luminous wings calm swirling squalls before every high-speed turbine calibration.',
  },
  {
    id: 'turbine-dial',
    kind: 'prop',
    x: 15,
    y: 13,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'sky:windmill:dial' },
    label: '⚙️ Pitch Dial Wind-Compass',
    style: 'sky-windmill',
    scrollTarget: 'windmill-trial',
    hint: 'Central brass helm & wind-rose compass — zero all 4 rotor pitches below to claim the Plume of Gale!',
  },
  {
    id: 'dataset-crates',
    kind: 'prop',
    x: 4,
    y: 16,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'sky:windmill:crates' },
    label: '📦 Millhouse Sail & Cargo Crates',
    style: 'sky-windmill',
    scrollTarget: 'windmill-lore',
    hint: 'Reinforced cedar crates packed with spare canvas sails, brass counterweights, and sky-pier rope coils.',
  },
  {
    id: 'anemometer',
    kind: 'prop',
    x: 25,
    y: 16,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'sky:windmill:anemometer' },
    label: '💨 Jet Anemometer & Plumes',
    style: 'sky-windmill',
    scrollTarget: 'windmill-plumes',
    hint: 'Dual brass wind-cup vane and glowing Six Plumes atmospheric telemetry ledger.',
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
    style: 'sky-windmill',
    hideLabel: true,
  },
];

const GUARDIANS: SkyGuardianPlacement[] = [
  { kind: 'pmd', id: 'latios', tx: 15, ty: 5, facing: 'down', scaleFactor: 0.90, fallbackColor: '#38bdf8' },
  { kind: 'digimon', id: 'vortexdramon', tx: 6, ty: 13, facing: 'right', scaleFactor: 0.84, fallbackColor: '#22d3ee' },
  { kind: 'digimon', id: 'varodurumon', tx: 24, ty: 13, facing: 'left', scaleFactor: 0.84, fallbackColor: '#fef08a' },
];

// Four Carved Cedar-Brass Mill Pillars with Blue-Gold Hanging Wind Lanterns
const MILL_PILLARS: ReadonlyArray<readonly [number, number]> = [
  [10, 10],
  [20, 10],
  [10, 16],
  [20, 16],
];

// South Foyer Grounded Burlap Flour Sack & Oak Grain Keg Clusters
const FOYER_GRAIN_CLUSTERS: ReadonlyArray<{ x: number; y: number; w: number; kind: 'sacks' | 'kegs' }> = [
  { x: 10, y: 20, w: 2, kind: 'sacks' },
  { x: 19, y: 20, w: 2, kind: 'kegs' },
];

// Twin Sky-Azure Entry Wind Lantern Posts
const ENTRY_LANTERNS: ReadonlyArray<readonly [number, number]> = [
  [13, 22],
  [17, 22],
];

function isWalkableFloorBase(x: number, y: number): boolean {
  // Elevated North Turbine Gear Deck (y = 3..5, x = 10..20)
  if (y >= 3 && y <= 5 && x >= 10 && x <= 20) return true;
  // Wide 5-tile Cedar-and-Brass Staircase (y = 6, x = 13..17)
  if (y === 6 && x >= 13 && x <= 17) return true;
  // Millhouse Upper Antechamber Neck (y = 7..8, x = 10..20)
  if (y >= 7 && y <= 8 && x >= 10 && x <= 20) return true;
  // Wide Central Mill Hall + West & East Turbine Wings (y = 9..17, x = 2..28)
  if (y >= 9 && y <= 17 && x >= 2 && x <= 28) return true;
  // South Granary & Vestibule Foyer (y = 18..22, x = 8..22)
  if (y >= 18 && y <= 22 && x >= 8 && x <= 22) return true;
  // South Double-Door Air-Lock Entryway (y = 23, x = 13..17)
  if (y === 23 && x >= 13 && x <= 17) return true;
  // Exit threshold tile
  if (x === WINDMILL_EXIT_TILE.x && y === WINDMILL_EXIT_TILE.y) return true;
  return false;
}

function isInsideWindmillShell(x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= WINDMILL_COLS || y >= WINDMILL_ROWS) return false;
  if (isWalkableFloorBase(x, y)) return true;
  // South Doorway Timber Jambs at y = 24
  if (y === 24 && x >= 11 && x <= 19) return true;
  // Thick 3/4 cutaway sky-slate navy wall shell: 3 tiles north, 2 tiles sides, 1 tile south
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

export function createWindmillCollision(): Uint8Array {
  const coll = new Uint8Array(WINDMILL_COLS * WINDMILL_ROWS);
  coll.fill(1);
  const open = (x: number, y: number) => {
    if (x >= 0 && y >= 0 && x < WINDMILL_COLS && y < WINDMILL_ROWS) {
      coll[y * WINDMILL_COLS + x] = 0;
    }
  };
  const block = (x: number, y: number) => {
    if (x >= 0 && y >= 0 && x < WINDMILL_COLS && y < WINDMILL_ROWS) {
      coll[y * WINDMILL_COLS + x] = 1;
    }
  };

  for (let y = 0; y < WINDMILL_ROWS; y++) {
    for (let x = 0; x < WINDMILL_COLS; x++) {
      if (isWalkableFloorBase(x, y)) open(x, y);
    }
  }

  // Monumental North Oak Rotor Gear Shaft (13..17, 3..4) & Guardians + Pitch Dial Compass
  for (let y = 3; y <= 4; y++) {
    for (let x = 13; x <= 17; x++) block(x, y);
  }
  block(15, 5);  // Latios
  block(6, 13);  // Vortexdramon
  block(24, 13); // Varodurumon
  block(15, 13); // Central Pitch Dial Helm

  // Four 2x2 Wing Stations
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

  // 4 Carved Cedar-Brass Pillars, 2 South Foyer Grain Clusters & Twin Entry Lanterns
  for (const [px, py] of MILL_PILLARS) block(px, py);
  for (const fg of FOYER_GRAIN_CLUSTERS) {
    for (let dx = 0; dx < fg.w; dx++) block(fg.x + dx, fg.y);
  }
  for (const [lx, ly] of ENTRY_LANTERNS) block(lx, ly);

  return coll;
}

export const WINDMILL_COLLISION = createWindmillCollision();

let bgCache: HTMLCanvasElement | null = null;

function drawArchedWindWindow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  w: number,
  h: number
): void {
  const hw = Math.floor(w / 2);
  // Dark sky-slate & brass arched casement window looking out onto crisp daylight clouds
  pxRect(ctx, cx - hw + 1, topY - 1, w - 2, h + 1, '#070C14');
  pxRect(ctx, cx - hw, topY + 2, w, h - 2, '#070C14');
  pxRect(ctx, cx - hw + 2, topY, w - 4, 2, '#d49b27');
  pxRect(ctx, cx - hw + 1, topY + 2, w - 2, h - 4, '#f5c84c');
  // Daylight sky-blue stained glass panes + passing cloud glints
  pxRect(ctx, cx - hw + 2, topY + 2, w - 4, h - 6, '#38bdf8');
  pxRect(ctx, cx - hw + 2, topY + 2, w - 4, 4, '#0ea5e9');
  pxRect(ctx, cx - hw + 3, topY + 7, w - 6, 3, '#e0f2fe');
  pxRect(ctx, cx - hw + 2, topY + 12, w - 4, 4, '#7dd3fc');
  // Cedar cross mullions
  pxRect(ctx, cx, topY + 1, 1, h - 5, '#1F3452');
  pxRect(ctx, cx - hw + 1, topY + 8, w - 2, 1, '#1F3452');
  // Stone-and-brass sill
  pxRect(ctx, cx - hw - 1, topY + h - 3, w + 2, 2, '#d49b27');
  pxRect(ctx, cx - hw - 1, topY + h - 1, w + 2, 1, '#5c3317');

  // Soft crisp daylight shaft cascading onto upper cedar floorboards
  const shaftX = cx - hw + 1;
  pxRect(ctx, shaftX, topY + h + 1, w - 1, 5, 'rgba(186, 230, 253, 0.14)');
  pxRect(ctx, shaftX + 2, topY + h + 6, w, 7, 'rgba(224, 242, 254, 0.10)');
  pxRect(ctx, shaftX + 5, topY + h + 13, w - 1, 6, 'rgba(224, 242, 254, 0.06)');
}

function drawWindPennant(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  variant: 'sky' | 'crimson'
): void {
  pxRect(ctx, cx - 5, topY, 10, 2, '#f5c84c');
  pxRect(ctx, cx - 4, topY + 2, 8, 13, '#0B121E');
  if (variant === 'sky') {
    // Crisp blue-and-white striped wind guild banner
    pxRect(ctx, cx - 3, topY + 2, 6, 11, '#0284c7');
    pxRect(ctx, cx - 2, topY + 4, 4, 2, '#e0f2fe');
    pxRect(ctx, cx - 2, topY + 8, 4, 2, '#e0f2fe');
    pxRect(ctx, cx - 1, topY + 11, 2, 2, '#fef08a');
  } else {
    // Red-and-white mill vane banner echoing exterior lattice sails
    pxRect(ctx, cx - 3, topY + 2, 6, 11, '#b91c1c');
    pxRect(ctx, cx - 2, topY + 4, 4, 2, '#fffbeb');
    pxRect(ctx, cx - 2, topY + 8, 4, 2, '#fffbeb');
    pxRect(ctx, cx - 1, topY + 11, 2, 2, '#f5c84c');
  }
  pxRect(ctx, cx - 1, topY + 15, 2, 2, '#f5c84c');
}

function drawCedarWallPilaster(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  h: number
): void {
  pxRect(ctx, cx - 3, topY - 1, 6, h + 1, '#0B121E');
  pxRect(ctx, cx - 2, topY, 4, h - 1, '#7c4724');
  pxRect(ctx, cx - 2, topY, 1, h - 1, '#a96839');
  pxRect(ctx, cx - 3, topY, 6, 2, '#f5c84c');
  pxRect(ctx, cx - 3, topY + h - 3, 6, 2, '#d49b27');
}

function drawCedarSafetyRailing(ctx: CanvasRenderingContext2D, tilesX: number[], tileY: number): void {
  for (const tx of tilesX) {
    const px = tx * TILE_SIZE;
    const py = tileY * TILE_SIZE;
    pxRect(ctx, px, py, T, 7, 'rgba(11, 18, 30, 0.28)');
    pxRect(ctx, px, py - 5, T, 2, '#f5c84c');
    pxRect(ctx, px, py - 3, T, 3, '#5c3317');
    pxRect(ctx, px, py, T, 1, '#241409');
    for (let bx = 2; bx < T; bx += 5) {
      pxRect(ctx, px + bx, py - 2, 2, 4, '#d49b27');
      pxRect(ctx, px + bx + 1, py - 2, 1, 3, '#a96839');
    }
  }
}

const T = TILE_SIZE;

function drawStaticWindmillShell(ctx: CanvasRenderingContext2D): void {
  const W = WINDMILL_COLS * T;
  const H = WINDMILL_ROWS * T;

  // 1. Calm Deep Sky-Slate Night Void Background (clean void without diagonal dots)
  pxRect(ctx, 0, 0, W, H, WINDMILL_FRAME_BG);

  // 2. Winged Hall Cutaway Walls (#142236–#1F3452 Sky-Slate Navy + Brass Rim) & Warm Bright Cedar Floor
  for (let y = 0; y < WINDMILL_ROWS; y++) {
    for (let x = 0; x < WINDMILL_COLS; x++) {
      if (!isInsideWindmillShell(x, y)) continue;
      const px = x * T;
      const py = y * T;

      if (!isWalkableFloorBase(x, y)) {
        const isNorthFace =
          y + 1 < WINDMILL_ROWS &&
          isWalkableFloorBase(x, y + 1) &&
          !((y === 6 || y === 7) && (x === 9 || x === 21));
        const isUpperWallCourse =
          !isNorthFace &&
          y + 2 < WINDMILL_ROWS &&
          isWalkableFloorBase(x, y + 2) &&
          !((y === 6 || y === 7) && (x === 9 || x === 21));

        if (isNorthFace) {
          // Warm slate-indigo wainscoting & plaster upper course inside mill tower
          pxRect(ctx, px, py, T, T, '#1D324D');
          pxRect(ctx, px, py + 1, T, 2, '#f5c84c');
          pxRect(ctx, px, py + 4, T, 8, '#284163');
          pxRect(ctx, px, py + 12, T, 4, '#472a18');
          pxRect(ctx, px, py + 12, T, 1, '#d49b27');
          pxRect(ctx, px, py + T - 1, T, 1, '#080E18');
        } else if (isUpperWallCourse) {
          pxRect(ctx, px, py, T, T, '#192C45');
          pxRect(ctx, px, py + 2, T, 1, '#263F61');
          pxRect(ctx, px, py + 9, T, 1, '#101D2E');
          pxRect(ctx, px, py + 14, T, 2, '#0E1929');
        } else {
          // Clean Monolithic Sky-Slate Navy Cutaway Wall Cap (#142236–#1F3452)
          pxRect(ctx, px, py, T, T, '#142236');
          pxRect(ctx, px + 1, py + 1, T - 2, T - 2, '#1A2C46');

          const innerFloorN = y > 0 && isWalkableFloorBase(x, y - 1);
          const innerFloorS =
            (y + 1 < WINDMILL_ROWS && isWalkableFloorBase(x, y + 1) && isNorthFace) ||
            ((y === 7 || y === 8) && (x === 9 || x === 21));
          const innerFloorW = x > 0 && isWalkableFloorBase(x - 1, y);
          const innerFloorE = x + 1 < WINDMILL_COLS && isWalkableFloorBase(x + 1, y);
          const innerWallS =
            y + 1 < WINDMILL_ROWS &&
            isInsideWindmillShell(x, y + 1) &&
            !isWalkableFloorBase(x, y + 1) &&
            y + 3 < WINDMILL_ROWS &&
            isWalkableFloorBase(x, y + 3) &&
            !((y + 1 === 5 || y + 1 === 6) && (x === 9 || x === 21));

          if (innerFloorN) {
            pxRect(ctx, px, py, T, 3, '#1F3452');
            pxRect(ctx, px, py, T, 1, '#d49b27');
          }
          if (innerFloorS || innerWallS) {
            pxRect(ctx, px, py + T - 3, T, 3, '#1F3452');
            pxRect(ctx, px, py + T - 2, T, 1, '#f5c84c');
            pxRect(ctx, px, py + T - 1, T, 1, '#080E18');
          }
          if (innerFloorW) {
            pxRect(ctx, px, py, 3, T, '#1F3452');
            pxRect(ctx, px, py, 1, T, '#d49b27');
          }
          if (innerFloorE) {
            pxRect(ctx, px + T - 3, py, 3, T, '#1F3452');
            pxRect(ctx, px + T - 1, py, 1, T, '#d49b27');
          }

          if (!isInsideWindmillShell(x, y - 1)) pxRect(ctx, px, py, T, 2, '#080E18');
          if (!isInsideWindmillShell(x, y + 1)) pxRect(ctx, px, py + T - 2, T, 2, '#080E18');
          if (!isInsideWindmillShell(x - 1, y)) pxRect(ctx, px, py, 2, T, '#080E18');
          if (!isInsideWindmillShell(x + 1, y)) pxRect(ctx, px + T - 2, py, 2, T, '#080E18');
        }
        continue;
      }

      // Warm Bright Cedar Planks with Subtle Calm Seam Contrast (keeps Latios, Vortexdramon & Varodurumon vibrant!)
      const isNorthDeck = y <= 5;
      const band = (x + Math.floor(y / 2)) % 2 === 0;
      const baseWood = isNorthDeck
        ? band
          ? '#a97b52'
          : '#9d7049'
        : band
          ? '#cfa575'
          : '#c49867';

      pxRect(ctx, px, py, T, T, baseWood);
      // Warm plank grain highlights & calm 12% plank joint lines (never dark noisy checkerboard!)
      pxRect(ctx, px, py + 1, T, 1, 'rgba(255, 248, 231, 0.22)');
      pxRect(ctx, px, py + 7, T, 1, 'rgba(92, 51, 23, 0.13)');
      pxRect(ctx, px, py + 15, T, 1, 'rgba(92, 51, 23, 0.15)');
      const staggerX = (y % 2 === 0) ? 7 : 12;
      pxRect(ctx, px + staggerX, py, 1, 8, 'rgba(92, 51, 23, 0.13)');
      pxRect(ctx, px + ((staggerX + 6) % T), py + 8, 1, 8, 'rgba(92, 51, 23, 0.13)');

      // Soft Ambient Wall-Base Shadow & Deep Navy / Antique-Brass Perimeter Trim
      if (!isWalkableFloorBase(x, y - 1)) {
        pxRect(ctx, px, py, T, 3, 'rgba(11, 18, 30, 0.30)');
        pxRect(ctx, px, py + 3, T, 2, 'rgba(11, 18, 30, 0.14)');
        pxRect(ctx, px, py + 5, T, 2, 'rgba(11, 18, 30, 0.05)');
      }
      if (!isWalkableFloorBase(x - 1, y)) {
        pxRect(ctx, px, py, 3, T, 'rgba(11, 18, 30, 0.20)');
        pxRect(ctx, px + 2, py, 1, T, '#142236');
        pxRect(ctx, px + 3, py, 1, T, '#d49b27');
      }
      if (!isWalkableFloorBase(x + 1, y)) {
        pxRect(ctx, px + T - 3, py, 3, T, 'rgba(11, 18, 30, 0.16)');
        pxRect(ctx, px + T - 3, py, 1, T, '#142236');
        pxRect(ctx, px + T - 4, py, 1, T, '#d49b27');
      }
      if (!isWalkableFloorBase(x, y + 1)) {
        pxRect(ctx, px, py + T - 2, T, 1, '#142236');
        pxRect(ctx, px, py + T - 3, T, 1, '#d49b27');
      }
    }
  }

  // Intentional Vertical Gold-Trimmed Floor Inlays Separating West & East Turbine Wings
  for (const seamX of [9 * T - 1, 22 * T]) {
    pxRect(ctx, seamX, 9 * T, 1, 9 * T - 3, '#d49b27');
    pxRect(ctx, seamX + (seamX < 15 * T ? 1 : -1), 9 * T, 1, 9 * T - 3, 'rgba(20, 34, 54, 0.30)');
  }

  // 3. Elevated North Turbine Deck Railings & 5-Tile Cedar-Brass Staircase (y = 6)
  drawCedarSafetyRailing(ctx, [10, 11, 12, 18, 19, 20], 6);
  for (let s = 0; s < 4; s++) {
    const sy = 6 * T + s * 4;
    pxRect(ctx, 13 * T, sy, 5 * T, 3, s % 2 === 0 ? '#b88558' : '#96653d');
    pxRect(ctx, 13 * T, sy, 5 * T, 1, '#f5c84c');
    pxRect(ctx, 13 * T, sy + 3, 5 * T, 1, 'rgba(11, 18, 30, 0.34)');
  }

  // 4. Twin Wing Contrasting Woven Guild Carpets (Vortexdramon Steel-Sapphire & Varodurumon Royal-Slate + Gold Trim)
  // West Wing Deep Sapphire-Navy Woven Carpet framing green-teal Vortexdramon (x = 4..8, y = 12..14)
  pxRect(ctx, 4 * T + 2, 12 * T + 2, 5 * T - 4, 3 * T - 4, '#0c1e36');
  pxRect(ctx, 4 * T + 4, 12 * T + 4, 5 * T - 8, 3 * T - 8, '#163d66');
  pxRect(ctx, 4 * T + 6, 12 * T + 6, 5 * T - 12, 3 * T - 12, '#1e5288');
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
  drawPixelEllipse(ctx, Math.round(6.5 * T), Math.round(13.5 * T), 16, 11, '#0c1e36');
  drawPixelEllipse(ctx, Math.round(6.5 * T), Math.round(13.5 * T), 12, 8, '#0284c7');

  // East Wing Deep Slate-Crimson Woven Carpet framing bright white-gold Varodurumon (x = 22..26, y = 12..14)
  pxRect(ctx, 22 * T + 2, 12 * T + 2, 5 * T - 4, 3 * T - 4, '#241428');
  pxRect(ctx, 22 * T + 4, 12 * T + 4, 5 * T - 8, 3 * T - 8, '#4c1d3d');
  pxRect(ctx, 22 * T + 6, 12 * T + 6, 5 * T - 12, 3 * T - 12, '#6b254f');
  pxRect(ctx, 22 * T + 3, 12 * T + 3, 5 * T - 6, 1, '#f5c84c');
  pxRect(ctx, 22 * T + 3, 15 * T - 4, 5 * T - 6, 1, '#f5c84c');
  for (const [cx, cy] of [
    [22 * T + 5, 12 * T + 5],
    [27 * T - 8, 12 * T + 5],
    [22 * T + 5, 15 * T - 8],
    [27 * T - 8, 15 * T - 8],
  ] as const) {
    pxRect(ctx, cx, cy, 3, 3, '#f5c84c');
  }
  drawPixelEllipse(ctx, Math.round(24.5 * T), Math.round(13.5 * T), 16, 11, '#142236');
  drawPixelEllipse(ctx, Math.round(24.5 * T), Math.round(13.5 * T), 12, 8, '#1e3a8a');

  // Continuous Sky-Azure & Antique-Gold Main Processional Runner (x: 14..16, y: 5..23)
  {
    const cx = 14 * T + 4;
    const cw = 3 * T - 8;
    const cy = 5 * T;
    const ch = 19 * T;
    pxRect(ctx, cx - 1, cy, cw + 2, ch, '#0c2340');
    pxRect(ctx, cx, cy, cw, ch, '#0369a1');
    pxRect(ctx, cx + 3, cy, cw - 6, ch, '#0284c7');
    pxRect(ctx, cx + 1, cy, 2, ch, '#f5c84c');
    pxRect(ctx, cx + cw - 3, cy, 2, ch, '#f5c84c');

    for (let ry = 6 * T; ry <= 22 * T; ry += T) {
      if (ry >= 11 * T && ry <= 15 * T) continue;
      pxRect(ctx, Math.round(cx + cw / 2 - 2), ry + 6, 4, 4, '#0c4a6e');
      pxRect(ctx, Math.round(cx + cw / 2 - 1), ry + 7, 2, 2, '#fde047');
    }
    for (let s = 0; s < 4; s++) {
      pxRect(ctx, cx - 1, 6 * T + s * 4 + 3, cw + 2, 1, 'rgba(11, 18, 30, 0.42)');
    }
    // Stitched antique-gold fringe at EXIT landing
    pxRect(ctx, cx, 23 * T + 12, cw, 2, '#f5c84c');
    for (let fx = cx + 2; fx < cx + cw - 2; fx += 4) {
      pxRect(ctx, fx, 23 * T + 14, 2, 2, '#d49b27');
    }
  }

  // 5. Center Circular Wind-Rose Pitch Dial Platform (15.5*T, 13.5*T — zero radar crosshairs!)
  {
    const rx = Math.round(15.5 * T);
    const ry = Math.round(13.5 * T);
    drawPixelEllipse(ctx, rx, ry + 2, 43, 33, 'rgba(11, 18, 30, 0.28)');
    drawPixelEllipse(ctx, rx, ry, 42, 32, '#142236');
    drawPixelEllipse(ctx, rx, ry, 40, 30, '#d49b27');
    drawPixelEllipse(ctx, rx, ry, 37, 27, '#0c4a6e');
    drawPixelEllipse(ctx, rx, ry, 32, 23, '#0284c7');
    drawPixelEllipse(ctx, rx, ry, 26, 19, '#1e3a8a');
    // Compass wind-rose cardinal & diagonal star spokes inlaid cleanly into marble-brass ring
    drawPixelLine(ctx, rx - 34, ry, rx + 34, ry, '#f5c84c', 1);
    drawPixelLine(ctx, rx, ry - 24, rx, ry + 24, '#f5c84c', 1);
    drawPixelLine(ctx, rx - 22, ry - 16, rx + 22, ry + 16, 'rgba(245, 200, 76, 0.65)', 1);
    drawPixelLine(ctx, rx - 22, ry + 16, rx + 22, ry - 16, 'rgba(245, 200, 76, 0.65)', 1);
    drawPixelEllipse(ctx, rx, ry, 19, 13, '#0f172a');
    drawPixelEllipse(ctx, rx, ry, 17, 11, '#0369a1');
    for (const [dx, dy] of [[-25, -17], [25, -17], [-25, 17], [25, 17]] as const) {
      pxRect(ctx, rx + dx - 1, ry + dy - 1, 3, 3, '#fde047');
    }
  }

  // 6. North Turbine Loft Timber Framing, Arched Sky-Wind Windows & Wind Pennants (ZERO + banners!)
  {
    const bx = 13 * T + 3;
    const bw = 5 * T - 6;
    pxRect(ctx, bx, 0, bw, 3 * T + 2, '#142236');
    pxRect(ctx, bx + 2, 2, bw - 4, 3 * T, '#1F3452');
    pxRect(ctx, bx + 4, 4, bw - 8, 3 * T - 4, '#2a4160');
    // Twin vertical oak turbine king-posts flanking the brass bevel housing
    for (const postX of [bx + 8, bx + bw - 13]) {
      pxRect(ctx, postX, 4, 5, 3 * T - 4, '#472a18');
      pxRect(ctx, postX + 1, 4, 2, 3 * T - 4, '#874c2b');
    }
    pxRect(ctx, bx + 4, 16, bw - 8, 3, '#472a18');
    pxRect(ctx, bx + 4, 16, bw - 8, 1, '#f5c84c');
    // Carved brass anemometer barometer rosette centered above Rotor Shaft
    const dcx = Math.round(15.5 * T);
    drawPixelEllipse(ctx, dcx, 18, 7, 6, '#0B121E');
    drawPixelEllipse(ctx, dcx, 18, 6, 5, '#f5c84c');
    drawPixelEllipse(ctx, dcx, 18, 4, 3, '#0c4a6e');
    pxRect(ctx, dcx - 1, 17, 3, 2, '#38bdf8');
    pxRect(ctx, bx, 2, bw, 2, '#f5c84c');
  }
  drawCedarWallPilaster(ctx, Math.round(11.15 * T), 17, 23);
  drawCedarWallPilaster(ctx, Math.round(19.85 * T), 17, 23);
  drawArchedWindWindow(ctx, Math.round(10.5 * T), 17, 11, 22);
  drawArchedWindWindow(ctx, Math.round(12.0 * T), 18, 11, 21);
  drawArchedWindWindow(ctx, Math.round(19.0 * T), 18, 11, 21);
  drawArchedWindWindow(ctx, Math.round(20.5 * T), 17, 11, 22);

  // West & East Wing North Walls: Sky-Wind Arched Windows & Blue-White / Red-White Wind Pennants
  drawCedarWallPilaster(ctx, Math.round(2.15 * T), 6 * T + 17, 23);
  drawCedarWallPilaster(ctx, Math.round(8.85 * T), 6 * T + 17, 23);
  for (const lx of [3.0, 5.5, 8.0]) {
    drawArchedWindWindow(ctx, Math.round(lx * T), 6 * T + 17, 11, 22);
  }
  drawWindPennant(ctx, Math.round(4.25 * T), 6 * T + 18, 'sky');
  drawWindPennant(ctx, Math.round(6.75 * T), 6 * T + 18, 'crimson');

  drawCedarWallPilaster(ctx, Math.round(22.15 * T), 6 * T + 17, 23);
  drawCedarWallPilaster(ctx, Math.round(28.85 * T), 6 * T + 17, 23);
  for (const lx of [23.0, 25.5, 28.0]) {
    drawArchedWindWindow(ctx, Math.round(lx * T), 6 * T + 17, 11, 22);
  }
  drawWindPennant(ctx, Math.round(24.25 * T), 6 * T + 18, 'crimson');
  drawWindPennant(ctx, Math.round(26.75 * T), 6 * T + 18, 'sky');

  // 7. Four Cedar-and-Brass 2x2 Wing Station Plinths (SW/SE lifted -6px cleanly inside south gold trim)
  for (const [bx, by, topBorder, faceTint] of [
    [4, 9, '#f5c84c', '#0369a1'],
    [25, 9, '#f5c84c', '#472a18'],
    [4, 16, '#fbbf24', '#0e7490'],
    [25, 16, '#fbbf24', '#1e3a8a'],
  ] as const) {
    const isLower = by === 16;
    const px = bx * T + 1;
    const py = isLower ? by * T - 6 : by * T + 3;
    const pw = 2 * T - 2;
    const ph = isLower ? 2 * T - 4 : 2 * T - 3;
    drawCastShadowRect(ctx, px, py + 4, pw, ph - 2, 3, isLower ? 2 : 4, 0.28);
    pxRect(ctx, px, py, pw, ph, '#0B121E');
    pxRect(ctx, px + 1, py + 1, pw - 2, ph - 2, topBorder);
    pxRect(ctx, px + 2, py + 2, pw - 4, ph - 5, '#784421');
    pxRect(ctx, px + 2, py + ph - 5, pw - 4, 3, faceTint);
  }

  // 8. South Foyer Grounded Burlap Flour Sack & Banded Oak Grain Keg Clusters (individual contoured drop shadows directly on cedar planks)
  for (const fg of FOYER_GRAIN_CLUSTERS) {
    const fx = fg.x * T;
    const fy = fg.y * T;
    if (fg.kind === 'sacks') {
      // Soft contoured SE floor drop shadows under each sack & seed crate
      drawPixelEllipse(ctx, fx + 7, fy + 13, 6, 3, 'rgba(11, 18, 30, 0.16)');
      drawPixelEllipse(ctx, fx + 6, fy + 12, 5, 2, 'rgba(11, 18, 30, 0.28)');
      drawPixelEllipse(ctx, fx + 17, fy + 13, 5, 3, 'rgba(11, 18, 30, 0.16)');
      drawPixelEllipse(ctx, fx + 16, fy + 12, 4, 2, 'rgba(11, 18, 30, 0.28)');
      pxRect(ctx, fx + 22, fy + 12, 11, 3, 'rgba(11, 18, 30, 0.16)');
      pxRect(ctx, fx + 21, fy + 12, 10, 2, 'rgba(11, 18, 30, 0.28)');

      // Three tied creamy-burlap flour sacks + oak seed crate
      pxRect(ctx, fx + 1, fy - 1, 11, 14, '#241409');
      pxRect(ctx, fx + 2, fy, 9, 12, '#e7d8b9');
      pxRect(ctx, fx + 3, fy + 1, 4, 10, '#faf3e6');
      pxRect(ctx, fx + 4, fy - 2, 5, 2, '#b45309');
      pxRect(ctx, fx + 5, fy, 3, 1, '#f5c84c');

      pxRect(ctx, fx + 11, fy + 2, 10, 11, '#241409');
      pxRect(ctx, fx + 12, fy + 3, 8, 9, '#d6c39c');
      pxRect(ctx, fx + 13, fy + 4, 3, 7, '#f5ebd6');
      pxRect(ctx, fx + 14, fy + 1, 4, 2, '#92400e');

      // Strapped oak seed crate beside sacks
      pxRect(ctx, fx + 21, fy + 3, 10, 10, '#0B121E');
      pxRect(ctx, fx + 22, fy + 4, 8, 8, '#874c2b');
      pxRect(ctx, fx + 21, fy + 6, 10, 1, '#f5c84c');
      pxRect(ctx, fx + 24, fy + 7, 4, 3, '#fde047');
    } else {
      // Soft contoured SE floor drop shadows under each oak grain keg & bushel pot
      drawPixelEllipse(ctx, fx + 7, fy + 13, 6, 3, 'rgba(11, 18, 30, 0.16)');
      drawPixelEllipse(ctx, fx + 6, fy + 12, 5, 2, 'rgba(11, 18, 30, 0.28)');
      drawPixelEllipse(ctx, fx + 18, fy + 13, 6, 3, 'rgba(11, 18, 30, 0.16)');
      drawPixelEllipse(ctx, fx + 17, fy + 12, 5, 2, 'rgba(11, 18, 30, 0.28)');
      drawPixelEllipse(ctx, fx + 27, fy + 13, 5, 3, 'rgba(11, 18, 30, 0.16)');
      drawPixelEllipse(ctx, fx + 26, fy + 12, 4, 2, 'rgba(11, 18, 30, 0.28)');

      // Twin upright brass-banded oak grain kegs + open wheat bushel pot
      for (const [kx, ky, kw, kh] of [
        [fx + 1, fy - 2, 11, 15],
        [fx + 12, fy, 10, 13],
      ] as const) {
        pxRect(ctx, kx, ky, kw, kh, '#0B121E');
        pxRect(ctx, kx + 1, ky + 1, kw - 2, kh - 2, '#784421');
        pxRect(ctx, kx + 2, ky + 1, 3, kh - 2, '#a96839');
        pxRect(ctx, kx, ky + 4, kw, 1, '#f5c84c');
        pxRect(ctx, kx, ky + kh - 4, kw, 1, '#d49b27');
        pxRect(ctx, kx + 2, ky + 1, kw - 4, 2, '#5c3317');
      }
      // Golden grain bushel pot on right
      pxRect(ctx, fx + 22, fy + 3, 9, 10, '#0B121E');
      pxRect(ctx, fx + 23, fy + 4, 7, 8, '#874c2b');
      pxRect(ctx, fx + 24, fy + 4, 5, 3, '#facc15');
      pxRect(ctx, fx + 22, fy + 8, 9, 1, '#f5c84c');
    }
  }

  // 9. Proportional Sky-Azure Double-Door EXIT Threshold Mat (15, 24)
  const ex = WINDMILL_EXIT_TILE.x * T;
  const ey = WINDMILL_EXIT_TILE.y * T;
  pxRect(ctx, ex - 10, ey, 36, T, '#080E18');
  pxRect(ctx, ex - 9, ey + 1, 3, T - 2, '#5c3317');
  pxRect(ctx, ex + T + 6, ey + 1, 3, T - 2, '#5c3317');
  pxRect(ctx, ex - 9, ey + 1, 3, 2, '#f5c84c');
  pxRect(ctx, ex + T + 6, ey + 1, 3, 2, '#f5c84c');
  // Sky-azure entryway mat bordered cleanly in antique brass (never clips text!)
  pxRect(ctx, ex - 6, ey + 1, T + 12, T - 2, '#f5c84c');
  pxRect(ctx, ex - 5, ey + 2, T + 10, T - 4, '#0369a1');
  pxRect(ctx, ex - 4, ey + 3, T + 8, 1, '#bae6fd');
  drawPixelText(ctx, 'EXIT', ex + 1, ey + 6, '#fffbeb');
}

function drawWindmillProps25D(ctx: CanvasRenderingContext2D, tick: number): void {
  const plumes = getSkyPlumes();
  const pulse = Math.floor(tick / 16) % 2 === 0;
  const phase = tick * 0.08;

  // 1. Monumental 5-Tile Oak Rotor Gear Shaft & Wind Turbine behind Latios (13..17, 3..4)
  {
    const rx = 13 * T + 3;
    const ry = 3 * T - 6;
    const rw = 5 * T - 6;
    const cx = Math.round(15.5 * T);
    const cy = ry + 18;
    // 3-layer luminous cyan-gold turbine glow washing behind Latios
    drawPixelRadialGlow(ctx, cx, cy + 4, 48, 30, 56, 189, 248, 0.20, 4);
    drawPixelRadialGlow(ctx, cx, cy + 6, 32, 22, 250, 204, 21, 0.16, 3);
    drawPixelRadialGlow(ctx, cx, cy + 8, 18, 14, 224, 242, 254, pulse ? 0.24 : 0.16, 3);
    drawCastShadowRect(ctx, rx, ry + 18, rw, 16, 0, 5, 0.34);

    // Massive horizontal dark-oak rotor axle & brass journal bearings
    pxRect(ctx, rx, ry + 10, rw, 16, '#0B121E');
    pxRect(ctx, rx + 2, ry + 11, rw - 4, 14, '#5c3317');
    pxRect(ctx, rx + 3, ry + 12, rw - 6, 4, '#874c2b');
    pxRect(ctx, rx + 1, ry + 9, 8, 18, '#f5c84c');
    pxRect(ctx, rx + 2, ry + 11, 6, 14, '#1e293b');
    pxRect(ctx, rx + rw - 9, ry + 9, 8, 18, '#f5c84c');
    pxRect(ctx, rx + rw - 8, ry + 11, 6, 14, '#1e293b');

    // Giant Central Carved Brass-Oak Bevel Bull-Gear & Glowing Cyan Turbine Core
    drawPixelEllipse(ctx, cx, cy, 20, 17, '#0B121E');
    drawPixelEllipse(ctx, cx, cy, 18, 15, '#b45309');
    drawPixelEllipse(ctx, cx, cy, 16, 13, '#f5c84c');
    // Animated bevel gear teeth around rim
    for (let deg = 0; deg < 12; deg++) {
      const a = (deg / 12) * Math.PI * 2 + phase * 0.25;
      const gx = Math.round(cx + Math.cos(a) * 16);
      const gy = Math.round(cy + Math.sin(a) * 13);
      pxRect(ctx, gx - 1, gy - 1, 3, 3, deg % 2 === 0 ? '#fef08a' : '#d49b27');
    }
    drawPixelEllipse(ctx, cx, cy, 11, 9, '#1F3452');
    drawPixelEllipse(ctx, cx, cy, 7, 5, '#0284c7');
    pxRect(ctx, cx - 3, cy - 2, 6, 4, pulse ? '#a5f3fc' : '#38bdf8');
    pxRect(ctx, cx - 1, cy - 1, 2, 2, '#ffffff');

    // Twin copper-and-steel tachometer needles flanking main bevel gear
    for (const gx of [rx + 12, rx + rw - 17]) {
      pxRect(ctx, gx, ry + 6, 6, 18, '#0B121E');
      pxRect(ctx, gx + 1, ry + 7, 4, 16, '#0284c7');
      pxRect(ctx, gx + 2, ry + 9, 2, 12, pulse ? '#bae6fd' : '#38bdf8');
      pxRect(ctx, gx, ry + 5, 6, 2, '#f5c84c');
    }
  }

  // 2. Center 3D Brass Helm & Pitch Dial Wind-Compass Pedestal (15, 13)
  {
    const cx = 15 * T + 8;
    const cy = 13 * T + 10;
    drawPixelRadialGlow(ctx, cx, cy - 6, 16, 12, 56, 189, 248, plumes.gale ? 0.34 : 0.20, 3);
    pxRect(ctx, cx - 7, cy - 1, 14, 7, '#0B121E');
    pxRect(ctx, cx - 6, cy, 12, 5, '#5c3317');
    pxRect(ctx, cx - 5, cy - 8, 10, 8, '#1e293b');
    pxRect(ctx, cx - 6, cy - 10, 12, 2, '#f5c84c');
    // Rotating brass wind-helm spokes & cyan compass crystal
    drawPixelEllipse(ctx, cx, cy - 13, 7, 6, '#0B121E');
    drawPixelEllipse(ctx, cx, cy - 13, 6, 5, '#d49b27');
    drawPixelEllipse(ctx, cx, cy - 13, 4, 3, '#0c4a6e');
    for (let i = 0; i < 4; i++) {
      const a = phase * 0.4 + i * (Math.PI / 2);
      pxRect(ctx, Math.round(cx + Math.cos(a) * 6) - 1, Math.round(cy - 13 + Math.sin(a) * 5) - 1, 2, 2, '#fef08a');
    }
    pxRect(ctx, cx - 2, cy - 14, 4, 3, plumes.gale ? '#fde047' : '#38bdf8');
    pxRect(ctx, cx - 1, cy - 14, 2, 2, '#ffffff');
  }

  // 3. NW 2.5D AeroScan Edge CV Dome Console & Radar Sweep Screen (4..5, 9..10)
  {
    const ax = 4 * T + 2;
    const ay = 9 * T - 2;
    pxRect(ctx, ax + 1, ay + 2, 26, 20, '#0B121E');
    pxRect(ctx, ax + 2, ay + 3, 24, 17, '#1e293b');
    pxRect(ctx, ax + 2, ay + 3, 24, 2, '#f5c84c');
    // Brass radar dome display on left
    drawPixelEllipse(ctx, ax + 10, ay + 12, 7, 6, '#0c4a6e');
    drawPixelEllipse(ctx, ax + 10, ay + 12, 5, 4, '#0284c7');
    pxRect(ctx, ax + 9, ay + 11, 2, 2, '#bae6fd');
    const sx = Math.round(Math.cos(phase) * 4);
    const sy = Math.round(Math.sin(phase) * 3);
    drawPixelLine(ctx, ax + 10, ay + 12, ax + 10 + sx, ay + 12 + sy, '#4ade80', 1);
    pxRect(ctx, ax + 13, ay + 10, 2, 2, pulse ? '#f97316' : '#fbbf24');
    // Twin vertical YOLO spectrum bars on right
    pxRect(ctx, ax + 19, ay + 6, 5, 11, '#0f172a');
    pxRect(ctx, ax + 20, ay + 7, 3, 4, '#22d3ee');
    pxRect(ctx, ax + 20, ay + 12, 3, 4, '#4ade80');
  }

  // 4. SW 2.5D VOC -> YOLO Dataset Crates & Split Stencil Cart (4..5, 16..17 — clear of south gold trim!)
  {
    const fx = 4 * T + 2;
    const fy = 16 * T - 7;
    pxRect(ctx, fx + 1, fy, 26, 23, '#0B121E');
    pxRect(ctx, fx + 2, fy + 1, 24, 21, '#5c3317');
    pxRect(ctx, fx + 2, fy - 1, 24, 2, '#f5c84c');
    // Stacked upper timber crate with 80/15/5 VOC badge
    pxRect(ctx, fx + 4, fy + 2, 11, 10, '#3b2514');
    pxRect(ctx, fx + 5, fy + 3, 9, 8, '#874c2b');
    pxRect(ctx, fx + 4, fy + 6, 11, 1, '#f5c84c');
    pxRect(ctx, fx + 7, fy + 4, 5, 2, '#bae6fd');
    // Upper azure blueprint scroll box beside crate
    pxRect(ctx, fx + 16, fy + 3, 8, 9, '#0c4a6e');
    pxRect(ctx, fx + 17, fy + 4, 6, 7, '#0284c7');
    pxRect(ctx, fx + 18, fy + 5, 4, 2, '#fef08a');
    // Lower drawer rail & golden latch plate
    pxRect(ctx, fx + 4, fy + 14, 20, 6, '#3b2514');
    pxRect(ctx, fx + 6, fy + 16, 6, 2, '#f5c84c');
    pxRect(ctx, fx + 16, fy + 16, 6, 2, '#4ade80');
  }

  // 5. NE 2.5D TensorRT 10 FP16 Compute Rack & Optical Heat-Pipe Array (25..26, 9..10)
  {
    const rx = 25 * T + 2;
    const ry = 9 * T - 2;
    pxRect(ctx, rx + 1, ry + 2, 26, 20, '#0B121E');
    pxRect(ctx, rx + 2, ry + 3, 24, 17, '#1e293b');
    pxRect(ctx, rx + 2, ry + 3, 24, 2, '#f5c84c');
    // Three upright GPU TensorRT compute blades with glowing cyan/gold FP16 LEDs
    for (let bi = 0; bi < 3; bi++) {
      const bx = rx + 4 + bi * 7;
      pxRect(ctx, bx, ry + 6, 6, 11, '#0f172a');
      pxRect(ctx, bx + 1, ry + 7, 4, 9, '#334155');
      pxRect(ctx, bx + 2, ry + 8, 2, 3, bi === 1 && pulse ? '#fef08a' : '#22d3ee');
      pxRect(ctx, bx + 2, ry + 13, 2, 2, '#4ade80');
    }
    // Front copper heatsink bus bar
    pxRect(ctx, rx + 3, ry + 17, 22, 3, '#b45309');
    pxRect(ctx, rx + 4, ry + 18, 20, 1, '#f5c84c');
  }

  // 6. SE 2.5D Jet Anemometer Brass Mast, High-Contrast Circular Dial & Six Plumes Telemetry Bench (25..26, 16..17 — clear of south gold trim!)
  {
    const sx = 25 * T + 2;
    const sy = 16 * T - 7;
    pxRect(ctx, sx + 1, sy, 26, 23, '#0B121E');
    pxRect(ctx, sx + 2, sy + 1, 24, 21, '#1e293b');
    pxRect(ctx, sx + 2, sy - 1, 24, 2, '#f5c84c');
    // Left circular illuminated Jet Gauge dial with brass bezel, bright cyan/gold scale pips & crisp pointer needle
    const dcx = sx + 9;
    const dcy = sy + 7;
    drawPixelEllipse(ctx, dcx, dcy, 6, 5, '#0B121E');
    drawPixelEllipse(ctx, dcx, dcy, 5, 4, '#f5c84c');
    drawPixelEllipse(ctx, dcx, dcy, 4, 3, '#0c4a6e');
    pxRect(ctx, dcx - 3, dcy - 1, 1, 1, '#e0f2fe');
    pxRect(ctx, dcx, dcy - 2, 1, 1, '#fde047');
    pxRect(ctx, dcx + 3, dcy - 1, 1, 1, '#4ade80');
    const needleA = -Math.PI * 0.72 + Math.sin(phase) * 0.45;
    drawPixelLine(
      ctx,
      dcx,
      dcy,
      Math.round(dcx + Math.cos(needleA) * 3),
      Math.round(dcy + Math.sin(needleA) * 3),
      '#fef08a',
      1,
    );
    pxRect(ctx, dcx, dcy, 1, 1, '#ffffff');

    // Right spinning 3-cup brass anemometer vane cleanly beside the circular dial
    pxRect(ctx, sx + 18, sy + 3, 4, 9, '#0f172a');
    pxRect(ctx, sx + 19, sy + 4, 2, 7, '#f5c84c');
    const offX = Math.round(Math.cos(phase * 1.4) * 4);
    pxRect(ctx, sx + 15, sy + 3, 10, 1, '#cbd5e1');
    pxRect(ctx, sx + 19 + offX, sy + 1, 3, 3, '#38bdf8');
    pxRect(ctx, sx + 19 - offX, sy + 1, 3, 3, '#fde047');
    // Lower illuminated Six Plumes telemetry bar
    pxRect(ctx, sx + 4, sy + 13, 20, 8, '#0f172a');
    const plumeKeys = Object.keys(SKY_PLUMES_META) as SkyPlumeKey[];
    plumeKeys.forEach((key, idx) => {
      const px = sx + 5 + (idx % 3) * 6;
      const py = sy + 14 + Math.floor(idx / 3) * 3;
      const active = Boolean(plumes[key]);
      pxRect(ctx, px, py, 5, 2, active ? SKY_PLUMES_META[key].color : '#64748b');
    });
  }

  // 7. Four Carved Cedar-Brass Mill Pillars with Blue-Gold Hanging Wind Lanterns
  for (const [pxTile, pyTile] of MILL_PILLARS) {
    const cx = pxTile * T + 8;
    const by = pyTile * T + 14;
    drawPixelLine(ctx, cx + 4, by - 1, cx + 14, by + 6, 'rgba(11, 18, 30, 0.30)', 6);
    drawPixelRadialGlow(ctx, cx, by - 20, 18, 12, 250, 204, 21, pulse ? 0.22 : 0.15, 3);
    pxRect(ctx, cx - 7, by - 4, 14, 5, '#0B121E');
    pxRect(ctx, cx - 6, by - 3, 12, 3, '#5c3317');
    pxRect(ctx, cx - 6, by - 5, 12, 2, '#f5c84c');
    pxRect(ctx, cx - 5, by - 25, 10, 20, '#241409');
    pxRect(ctx, cx - 4, by - 24, 8, 19, '#784421');
    pxRect(ctx, cx - 3, by - 24, 2, 19, '#a96839');
    pxRect(ctx, cx - 7, by - 29, 14, 4, '#241409');
    pxRect(ctx, cx - 6, by - 28, 12, 2, '#f5c84c');
    // Hanging blue-gold wind lantern off inner bracket
    const inwardDir = pxTile < 15 ? 1 : -1;
    const lx = cx + inwardDir * 7;
    pxRect(ctx, cx + (inwardDir > 0 ? 5 : -8), by - 26, 4, 2, '#0B121E');
    pxRect(ctx, lx - 2, by - 24, 5, 6, '#0B121E');
    pxRect(ctx, lx - 1, by - 23, 3, 4, '#0284c7');
    pxRect(ctx, lx - 1, by - 22, 2, 2, '#fde047');
  }

  // 8. Twin Sky-Azure Entry Wind Lantern Pedestals (13, 22 & 17, 22)
  for (const [cxTile, cyTile] of ENTRY_LANTERNS) {
    const cx = cxTile * T + 8;
    const py = cyTile * T + 13;
    drawPixelRadialGlow(ctx, cx, py - 11, 16, 11, 56, 189, 248, pulse ? 0.24 : 0.17, 3);
    pxRect(ctx, cx - 4, py - 3, 8, 4, '#0B121E');
    pxRect(ctx, cx - 3, py - 2, 6, 2, '#5c3317');
    pxRect(ctx, cx - 2, py - 10, 4, 8, '#784421');
    pxRect(ctx, cx - 4, py - 12, 8, 2, '#f5c84c');
    pxRect(ctx, cx - 3, py - 16, 6, 4, '#0B121E');
    pxRect(ctx, cx - 2, py - 15, 4, 3, '#0284c7');
    pxRect(ctx, cx - 1, py - 15, 2, 2, '#fde047');
  }

  // 9. Guardian Aura Floor Sigils (Latios azure-gold, Vortexdramon jet-cyan, Varodurumon radiant-indigo)
  drawPixelRadialGlow(ctx, 15 * T + 8, 5 * T + 10, 16, 10, 56, 189, 248, 0.24, 3);
  drawPixelEllipse(ctx, 15 * T + 8, 5 * T + 12, 11, 6, '#f5c84c');
  drawPixelEllipse(ctx, 15 * T + 8, 5 * T + 12, 8, 4, '#0369a1');
  drawPixelEllipse(ctx, 15 * T + 8, 5 * T + 12, 5, 2, '#bae6fd');

  drawPixelRadialGlow(ctx, 6 * T + 8, 13 * T + 10, 15, 9, 56, 189, 248, 0.22, 3);
  drawPixelEllipse(ctx, 6 * T + 8, 13 * T + 12, 10, 5, '#38bdf8');
  drawPixelEllipse(ctx, 6 * T + 8, 13 * T + 12, 7, 3, '#e0f2fe');

  drawPixelRadialGlow(ctx, 24 * T + 8, 13 * T + 10, 15, 9, 250, 204, 21, 0.22, 3);
  drawPixelEllipse(ctx, 24 * T + 8, 13 * T + 12, 10, 5, '#f5c84c');
  drawPixelEllipse(ctx, 24 * T + 8, 13 * T + 12, 7, 3, '#fef3c7');
}

export function renderWindmillScene(
  ctx: CanvasRenderingContext2D,
  tick: number,
  pmdAnimator?: PokemonPMDAnimator,
  _playerTileY = 12,
): void {
  const W = WINDMILL_COLS * TILE_SIZE;
  const H = WINDMILL_ROWS * TILE_SIZE;
  if (typeof document !== 'undefined') {
    if (!bgCache) {
      bgCache = document.createElement('canvas');
      bgCache.width = W;
      bgCache.height = H;
      const octx = bgCache.getContext('2d');
      if (octx) drawStaticWindmillShell(octx);
    }
    ctx.drawImage(bgCache, 0, 0);
  } else {
    drawStaticWindmillShell(ctx);
  }

  drawWindmillProps25D(ctx, tick);
  drawSkyGuardians(ctx, GUARDIANS, tick, pmdAnimator);
  renderSkyWaves(ctx, 'sky-windmill', 15.5, 13.5);
}

export function renderWindmillOverhead(
  ctx: CanvasRenderingContext2D,
  tick: number,
  _playerTileY = 12,
): void {
  // Drifting sunlit sky-breeze dust motes & pale cerulean sparkles strictly inside walkable cedar floor
  const t = tick * 0.05;
  for (let i = 0; i < 16; i++) {
    const mx = Math.round(((i * 43 + tick * 0.36) % 384) + 48);
    const my = Math.round(((i * 29 + tick * 0.20) % 288) + 64);
    if (!isWalkableFloorBase(Math.floor(mx / TILE_SIZE), Math.floor(my / TILE_SIZE))) continue;
    const alpha = 0.22 + 0.18 * Math.sin(t + i);
    const col = i % 2 === 0 ? `rgba(186, 230, 253, ${alpha.toFixed(2)})` : `rgba(254, 240, 138, ${alpha.toFixed(2)})`;
    pxRect(ctx, mx, my, 2, 2, col);
  }
}
