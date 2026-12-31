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
import {
  drawRayquazaDragonStatue,
  drawRoseWindow,
} from '../skyCastle/buildings/skyCastleBuildingKit';
import { TILE_SIZE } from '../sprites';
import { drawPixelText } from '../devScene';
import type { Dir } from '../types';

export const CITADEL_COLS = 31;
export const CITADEL_ROWS = 27;
export const CITADEL_FRAME_BG = '#0B1226';
export const CITADEL_SPAWN: { x: number; y: number; dir: Dir } = { x: 15, y: 24, dir: 'up' };
export const CITADEL_EXIT_TILE = { x: 15, y: 26 };

export interface CitadelLabelSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  lift?: number;
  anchorBelow?: boolean;
  belowOffset?: number;
  proximity?: boolean;
}

export const CITADEL_LABELS: Record<string, CitadelLabelSpec> = {
  'sky-throne': { x: 13, y: 3, w: 5, h: 2, lift: 0.45, proximity: true },
  rayquaza: { x: 15, y: 5, w: 1, h: 1, anchorBelow: true, belowOffset: 0.22, proximity: true },
  'arch-blueprint': { x: 4, y: 9, w: 2, h: 2, lift: 0.55, proximity: true },
  'twin-console': { x: 25, y: 9, w: 2, h: 2, lift: 0.55, proximity: true },
  imp_paladin: { x: 6, y: 13, w: 1, h: 1, anchorBelow: true, belowOffset: 0.22, proximity: true },
  valkyrimon: { x: 24, y: 13, w: 1, h: 1, anchorBelow: true, belowOffset: 0.22, proximity: true },
  'firmament-orb': { x: 15, y: 13, w: 1, h: 1, lift: 1.0, proximity: true },
  'flagship-ledger': { x: 4, y: 16, w: 2, h: 2, lift: 0.55, proximity: true },
  'envoy-banner': { x: 25, y: 16, w: 2, h: 2, lift: 0.55, proximity: true },
};

export const CITADEL_PROPS: SkyInteriorProp[] = [
  {
    id: 'rayquaza',
    kind: 'npc',
    x: 15,
    y: 5,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'sky:citadel:rayquaza' },
    label: '🐉 Rayquaza · Sky Sovereign',
    style: 'sky-citadel',
    scrollTarget: 'citadel-trial',
    hint: 'Rayquaza guards the upper stratosphere of Avalon! Synchronize all 3 Sovereign Aether Pillars to earn the Plume of Sovereignty.',
  },
  {
    id: 'sky-throne',
    kind: 'prop',
    x: 13,
    y: 3,
    w: 5,
    h: 2,
    target: { type: 'event', name: 'sky:citadel:throne' },
    label: '👑 Marble Sky Throne',
    style: 'sky-citadel',
    scrollTarget: 'citadel-lore',
    hint: 'White Marble Sovereign Seat crowned in sapphire & gold — the ancient seat of Sky Castle Archipelago’s high rulers.',
  },
  {
    id: 'arch-blueprint',
    kind: 'prop',
    x: 4,
    y: 9,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'sky:citadel:blueprint' },
    label: '📐 Star-Bridge Astrolabe Desk',
    style: 'sky-citadel',
    scrollTarget: 'citadel-lore',
    hint: 'Gilded marble table engraving the marble sky-bridges linking Citadel Hall to Crystal Plaza and the outer isles.',
  },
  {
    id: 'twin-console',
    kind: 'prop',
    x: 25,
    y: 9,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'sky:citadel:twin' },
    label: '🔮 Aether Sovereign Reliquary',
    style: 'sky-citadel',
    scrollTarget: 'citadel-lore',
    hint: 'Domed azure prism housing the Crown Seal of Avalon and resonance harmonics across the six sky sanctums.',
  },
  {
    id: 'imp_paladin',
    kind: 'npc',
    x: 6,
    y: 13,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'sky:citadel:imp_paladin' },
    label: '⚔️ Imperialdramon PM',
    style: 'sky-citadel',
    scrollTarget: 'citadel-lore',
    hint: 'Founder & Sovereign Knight of the Order of Sapphire — defends Avalon’s northern ramparts with radiant Omni Blade discipline.',
  },
  {
    id: 'valkyrimon',
    kind: 'npc',
    x: 24,
    y: 13,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'sky:citadel:valkyrimon' },
    label: '🦅 Valkyrimon',
    style: 'sky-citadel',
    scrollTarget: 'citadel-trial',
    hint: 'Winged Sentinel of the Order of Crimson — keeps watch over golden cloud currents and tests fearless champions.',
  },
  {
    id: 'firmament-orb',
    kind: 'prop',
    x: 15,
    y: 13,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'sky:citadel:orb' },
    label: '💎 Firmament Astrolabe Orb',
    style: 'sky-citadel',
    scrollTarget: 'citadel-trial',
    hint: 'Levitating Azure Prism & 3D golden astrolabe synced with the exterior dome crown — align the 3 Pillars below to awaken the Plume of Sovereignty!',
  },
  {
    id: 'flagship-ledger',
    kind: 'prop',
    x: 4,
    y: 16,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'sky:citadel:ledger' },
    label: '📜 Royal Charter Archive',
    style: 'sky-citadel',
    scrollTarget: 'citadel-lore',
    hint: 'Gilded Charter Monument preserving the ancient Treaties of the Cloud-Sea, Citadel Knights, and Crystal Fountain.',
  },
  {
    id: 'envoy-banner',
    kind: 'prop',
    x: 25,
    y: 16,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'sky:citadel:envoy' },
    label: '☁️ Sky-Chart Monolith',
    style: 'sky-citadel',
    scrollTarget: 'citadel-plumes-ledger',
    hint: 'Celestial Artifact Rack & Monolith tracking all 6 Sanctums across Sky Castle Archipelago.',
  },
  {
    id: 'exit',
    kind: 'exit',
    x: 15,
    y: 26,
    w: 1,
    h: 1,
    target: { type: 'place', id: 'sky-castle' },
    label: 'Exit',
    style: 'sky-citadel',
    hideLabel: true,
  },
];

const GUARDIANS: SkyGuardianPlacement[] = [
  { kind: 'pmd', id: 'rayquaza', tx: 15, ty: 5, facing: 'down', scaleFactor: 0.92, fallbackColor: '#10b981' },
  { kind: 'digimon', id: 'imp_paladin', tx: 6, ty: 13, facing: 'right', scaleFactor: 0.85, fallbackColor: '#f8fafc' },
  { kind: 'digimon', id: 'valkyrimon', tx: 24, ty: 13, facing: 'left', scaleFactor: 0.85, fallbackColor: '#38bdf8' },
];

// 6 Spacious, Sturdy Fluted Marble Colonnade Pillars (3 Left, 3 Right)
const COLONNADE_PILLARS: ReadonlyArray<readonly [number, number]> = [
  [11, 10],
  [19, 10],
  [11, 14],
  [19, 14],
  [11, 18],
  [19, 18],
];

const FOUNTAIN_BASINS: ReadonlyArray<{ x: number; y: number }> = [
  { x: 7, y: 19 },
  { x: 22, y: 19 },
];

const DRAGON_STATUES: ReadonlyArray<{ x: number; y: number; facing: -1 | 1 }> = [
  { x: 12, y: 21, facing: 1 },
  { x: 18, y: 21, facing: -1 },
];

const FOYER_BRAZIERS: ReadonlyArray<readonly [number, number]> = [
  [12, 24],
  [18, 24],
];

function isWalkableFloorBase(x: number, y: number): boolean {
  // Tier 2 High Sovereign Dais (y = 3..5, x = 10..20)
  if (y >= 3 && y <= 5 && x >= 10 && x <= 20) return true;
  // Tier 2 Upper Marble Stairs (y = 6, x = 13..17)
  if (y === 6 && x >= 13 && x <= 17) return true;
  // Tier 1 Sovereign Mezzanine Landing (y = 7, x = 9..21)
  if (y === 7 && x >= 9 && x <= 21) return true;
  // Tier 1 Wide Grand Stairs (y = 8, x = 12..18)
  if (y === 8 && x >= 12 && x <= 18) return true;
  // Main Basilica Hall & Twin Order Galleries (y = 9..17, x = 2..28)
  if (y >= 9 && y <= 17 && x >= 2 && x <= 28) return true;
  // Lower Palace Courtyard Atrium (y = 18..22, x = 5..25)
  if (y >= 18 && y <= 22 && x >= 5 && x <= 25) return true;
  // South Entry Foyer (y = 23..25, x = 11..19)
  if (y >= 23 && y <= 25 && x >= 11 && x <= 19) return true;
  // Exit portal threshold
  if (x === CITADEL_EXIT_TILE.x && y === CITADEL_EXIT_TILE.y) return true;
  return false;
}

function isInsideCitadelShell(x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= CITADEL_COLS || y >= CITADEL_ROWS) return false;
  if (isWalkableFloorBase(x, y)) return true;
  // South Entry Portico thick jambs at y = 26
  if (y === 26 && x >= 9 && x <= 21) return true;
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

export function createCitadelCollision(): Uint8Array {
  const coll = new Uint8Array(CITADEL_COLS * CITADEL_ROWS);
  coll.fill(1);
  const open = (x: number, y: number) => {
    if (x >= 0 && y >= 0 && x < CITADEL_COLS && y < CITADEL_ROWS) {
      coll[y * CITADEL_COLS + x] = 0;
    }
  };
  const block = (x: number, y: number) => {
    if (x >= 0 && y >= 0 && x < CITADEL_COLS && y < CITADEL_ROWS) {
      coll[y * CITADEL_COLS + x] = 1;
    }
  };

  for (let y = 0; y < CITADEL_ROWS; y++) {
    for (let x = 0; x < CITADEL_COLS; x++) {
      if (isWalkableFloorBase(x, y)) open(x, y);
    }
  }

  // Expanded Arched Sky Throne (13..17, 3..4) & Guardians + Firmament Astrolabe Orb
  for (let y = 3; y <= 4; y++) {
    for (let x = 13; x <= 17; x++) block(x, y);
  }
  block(15, 5);  // Rayquaza
  block(6, 13);  // Imperialdramon PM
  block(24, 13); // Valkyrimon
  block(15, 13); // Firmament Astrolabe Orb

  // Four 2x2 Wing Gallery Monuments (shifted clear of carpets!)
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

  // 6 Sturdy Fluted Marble Columns flanking Central Carpet
  for (const [px, py] of COLONNADE_PILLARS) block(px, py);

  // Twin Sculpted Tiered Marble Fountains (7..8,19..20 & 22..23,19..20)
  for (const basin of FOUNTAIN_BASINS) {
    for (let dy = 0; dy < 2; dy++) {
      for (let dx = 0; dx < 2; dx++) block(basin.x + dx, basin.y + dy);
    }
  }

  // Twin Emerald Dragon-Guardian Statues (12,21 & 18,21) & Twin Foyer Braziers (12,24 & 18,24)
  for (const st of DRAGON_STATUES) block(st.x, st.y);
  for (const [bx, by] of FOYER_BRAZIERS) block(bx, by);

  return coll;
}

export const CITADEL_COLLISION = createCitadelCollision();

let bgCache: HTMLCanvasElement | null = null;

function drawArchedLancetWindow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  w: number,
  h: number,
  glassHex: string
): void {
  const hw = Math.floor(w / 2);
  // Pointed pixel-stepped gothic arch crown
  pxRect(ctx, cx - 1, topY, 2, 2, '#4a2b06');
  pxRect(ctx, cx - 3, topY + 2, 6, 2, '#d49b27');
  pxRect(ctx, cx - hw + 1, topY + 4, w - 2, 2, '#0f1f44');
  // Outer stone+gold frame
  pxRect(ctx, cx - hw - 1, topY + 6, w + 2, h - 6, '#3b3228');
  pxRect(ctx, cx - hw, topY + 6, w, h - 7, '#0f1f44');
  // Stained glass fill + warm sunlit highlight + leaded tracery mullions
  pxRect(ctx, cx - hw + 1, topY + 5, w - 2, h - 7, glassHex);
  pxRect(ctx, cx - 1, topY + 3, 2, 2, glassHex);
  pxRect(ctx, cx - hw + 2, topY + 6, Math.max(1, Math.floor(w / 3)), h - 9, '#fef9c3');
  pxRect(ctx, cx - hw + 1, topY + Math.floor(h * 0.48), w - 2, 1, '#0f1f44');
  pxRect(ctx, cx - hw + 1, topY + Math.floor(h * 0.72), w - 2, 1, '#0f1f44');
  // Gilded sill
  pxRect(ctx, cx - hw - 1, topY + h - 1, w + 2, 2, '#d49b27');
}

function drawWallPilaster(ctx: CanvasRenderingContext2D, cx: number, topY: number, h: number): void {
  pxRect(ctx, cx - 2, topY, 4, h, '#bfb299');
  pxRect(ctx, cx - 1, topY + 1, 2, h - 2, '#efe6d4');
  pxRect(ctx, cx - 2, topY, 4, 2, '#d49b27');
  pxRect(ctx, cx - 2, topY + h - 2, 4, 2, '#d49b27');
}

function drawOrderBanner(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  variant: 'sapphire' | 'crimson'
): void {
  const h = 21;
  const pal =
    variant === 'sapphire'
      ? { edge: '#0f1f44', dark: '#172b69', mid: '#1d4ed8', emblem: '#38bdf8' }
      : { edge: '#2c0a14', dark: '#6e1424', mid: '#9f1d35', emblem: '#fde047' };
  pxRect(ctx, cx - 5, topY, 10, 2, '#f5c84c');
  pxRect(ctx, cx - 4, topY + 2, 8, h, pal.edge);
  pxRect(ctx, cx - 3, topY + 2, 6, h - 2, pal.dark);
  pxRect(ctx, cx - 2, topY + 3, 4, h - 5, pal.mid);
  pxRect(ctx, cx - 1, topY + 5, 2, h - 8, '#f5c84c');
  pxRect(ctx, cx - 2, topY + 9, 4, 2, pal.emblem);
  pxRect(ctx, cx - 4, topY + h - 2, 3, 3, '#d49b27');
  pxRect(ctx, cx + 1, topY + h - 2, 3, 3, '#d49b27');
}

function drawCrimsonVelvetCurtain(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  h: number
): void {
  // Swagged broad crimson-gold velvet drapery framing Rose Window & expanded Sky Throne
  pxRect(ctx, cx - 6, topY, 12, 3, '#f5c84c');
  pxRect(ctx, cx - 5, topY + 3, 10, h - 5, '#2c0a14');
  pxRect(ctx, cx - 4, topY + 3, 8, h - 6, '#6e1424');
  pxRect(ctx, cx - 3, topY + 4, 3, h - 8, '#9f1d35');
  pxRect(ctx, cx + 1, topY + 4, 2, h - 8, '#4a0d19');
  const tieY = topY + Math.floor(h * 0.62);
  pxRect(ctx, cx - 5, tieY, 10, 2, '#f5c84c');
  pxRect(ctx, cx - 5, topY + h - 3, 10, 2, '#d49b27');
}

function drawBalustradeSpan(ctx: CanvasRenderingContext2D, xTiles: number[], yTile: number): void {
  const T = TILE_SIZE;
  for (const bx of xTiles) {
    const px = bx * T;
    const py = yTile * T;
    pxRect(ctx, px, py + T, T, 4, 'rgba(15, 28, 60, 0.24)');
    pxRect(ctx, px, py + 2, T, 14, '#0f1f44');
    pxRect(ctx, px, py + 3, T, 12, '#e8dec9');
    pxRect(ctx, px, py + 2, T, 2, '#f5c84c');
    for (let cx = 2; cx < T; cx += 5) {
      pxRect(ctx, px + cx, py + 6, 2, 7, '#a6977e');
    }
  }
}

function drawStaticCitadelShell(ctx: CanvasRenderingContext2D): void {
  const T = TILE_SIZE;
  const W = CITADEL_COLS * T;
  const H = CITADEL_ROWS * T;

  // 1. Clean Midnight-Sapphire Exterior Void (zero bright sky patches or cut clouds)
  pxRect(ctx, 0, 0, W, H, CITADEL_FRAME_BG);

  // 2. Dark Sapphire Cutaway Wall Caps (#16264D-#1E3468), Warm Ivory North Walls & Muted Marble Floor
  for (let y = 0; y < CITADEL_ROWS; y++) {
    for (let x = 0; x < CITADEL_COLS; x++) {
      if (!isInsideCitadelShell(x, y)) continue;
      const px = x * T;
      const py = y * T;

      if (!isWalkableFloorBase(x, y)) {
        const floorAtY1 = y + 1 < CITADEL_ROWS && isWalkableFloorBase(x, y + 1);
        const floorAtY2 = y + 2 < CITADEL_ROWS && isWalkableFloorBase(x, y + 2);
        const isBalustradeTile =
          (y === 6 && ((x >= 10 && x <= 12) || (x >= 18 && x <= 20))) ||
          (y === 8 && ((x >= 9 && x <= 11) || (x >= 19 && x <= 21)));

        const isTier2OuterShoulder = (y === 5 || y === 6) && (x === 9 || x === 21);

        if (floorAtY1 && !isBalustradeTile && !isTier2OuterShoulder) {
          // Lower half of unified 32px Warm-Ivory Marble Clerestory + Dark Sapphire Plinth
          pxRect(ctx, px, py, T, T, '#ece2ce');
          pxRect(ctx, px, py + T - 8, T, 1, '#d49b27');
          pxRect(ctx, px, py + T - 7, T, 6, '#16264D');
          pxRect(ctx, px, py + T - 6, T, 3, '#1E3468');
          pxRect(ctx, px, py + T - 1, T, 1, '#0E1833');
        } else if (floorAtY2 && !isTier2OuterShoulder) {
          // Upper half of unified 32px Warm-Ivory Marble Clerestory
          pxRect(ctx, px, py, T, T, '#efe6d4');
          pxRect(ctx, px, py, T, 2, '#f5c84c');
          pxRect(ctx, px, py + 2, T, 1, 'rgba(15, 28, 60, 0.24)');
        } else {
          // Monolithic Dark Sapphire Cutaway Wall Cap (zero 16x16 grid seams!)
          pxRect(ctx, px, py, T, T, '#16264D');
          const innerFloorN = y > 0 && isWalkableFloorBase(x, y - 1);
          const innerFloorS = y + 1 < CITADEL_ROWS && isWalkableFloorBase(x, y + 1);
          const innerFloorW = x > 0 && isWalkableFloorBase(x - 1, y);
          const innerFloorE = x + 1 < CITADEL_COLS && isWalkableFloorBase(x + 1, y);
          const innerClerestoryS =
            y + 1 < CITADEL_ROWS &&
            isInsideCitadelShell(x, y + 1) &&
            !isWalkableFloorBase(x, y + 1) &&
            y + 3 < CITADEL_ROWS &&
            isWalkableFloorBase(x, y + 3) &&
            !((y + 1 === 5 || y + 1 === 6) && (x === 9 || x === 21));

          // Inner cutaway gold lip strictly where cutaway cap borders interior room/walls
          if (innerFloorN) {
            pxRect(ctx, px, py, T, 3, '#1E3468');
            pxRect(ctx, px, py, T, 1, '#d49b27');
          }
          if (innerFloorS || innerClerestoryS) {
            pxRect(ctx, px, py + T - 3, T, 3, '#1E3468');
            pxRect(ctx, px, py + T - 2, T, 1, '#f5c84c');
            pxRect(ctx, px, py + T - 1, T, 1, '#0E1833');
          }
          if (innerFloorW) {
            pxRect(ctx, px, py, 3, T, '#1E3468');
            pxRect(ctx, px, py, 1, T, '#d49b27');
          }
          if (innerFloorE) {
            pxRect(ctx, px + T - 3, py, 3, T, '#1E3468');
            pxRect(ctx, px + T - 1, py, 1, T, '#d49b27');
          }

          // Subtle dark outer cutaway boundary bordering #0B1226 void
          if (!isInsideCitadelShell(x, y - 1)) pxRect(ctx, px, py, T, 2, '#0E1833');
          if (!isInsideCitadelShell(x, y + 1)) pxRect(ctx, px, py + T - 2, T, 2, '#0E1833');
          if (!isInsideCitadelShell(x - 1, y)) pxRect(ctx, px, py, 2, T, '#0E1833');
          if (!isInsideCitadelShell(x + 1, y)) pxRect(ctx, px + T - 2, py, 2, T, '#0E1833');
        }
        continue;
      }

      // Calmer Muted Warm-Ivory Marble Floor (allowing sunbeams to pop sharply!)
      const isDais = y <= 5;
      const isTier1 = y === 7;
      const isWestWing = x <= 9 && y >= 9 && y <= 17;
      const isEastWing = x >= 21 && y >= 9 && y <= 17;
      const checker = (x + y) % 2 === 0;

      let col = checker ? '#dfd4be' : '#d4c7ae';
      if (isDais || isTier1) {
        col = checker ? '#e8dec9' : '#ddd0b7';
      } else if (isWestWing) {
        col = checker ? '#d6e0ec' : '#cbd7e6';
      } else if (isEastWing) {
        col = checker ? '#e5d7da' : '#d9c8cc';
      }

      pxRect(ctx, px, py, T, T, col);
      pxRect(ctx, px + 1, py + 1, T - 2, 1, 'rgba(255, 250, 240, 0.24)');
      pxRect(ctx, px, py + T - 1, T, 1, 'rgba(22, 38, 77, 0.14)');
      pxRect(ctx, px + T - 1, py, 1, T, 'rgba(22, 38, 77, 0.11)');

      // Soft Ambient Wall-Base Shadow & Delicate Sapphire-Gold Floor Border Inlay
      if (!isWalkableFloorBase(x, y - 1)) {
        pxRect(ctx, px, py, T, 3, 'rgba(15, 28, 60, 0.28)');
        pxRect(ctx, px, py + 3, T, 2, 'rgba(15, 28, 60, 0.14)');
        pxRect(ctx, px, py + 5, T, 2, 'rgba(15, 28, 60, 0.06)');
      }
      if (!isWalkableFloorBase(x - 1, y)) {
        pxRect(ctx, px, py, 3, T, 'rgba(15, 28, 60, 0.20)');
        pxRect(ctx, px + 2, py, 1, T, '#16264D');
        pxRect(ctx, px + 3, py, 1, T, '#d49b27');
      }
      if (!isWalkableFloorBase(x + 1, y)) {
        pxRect(ctx, px + T - 3, py, 3, T, 'rgba(15, 28, 60, 0.16)');
        pxRect(ctx, px + T - 3, py, 1, T, '#16264D');
        pxRect(ctx, px + T - 4, py, 1, T, '#d49b27');
      }
      if (!isWalkableFloorBase(x, y + 1)) {
        pxRect(ctx, px, py + T - 2, T, 1, '#16264D');
        pxRect(ctx, px, py + T - 3, T, 1, '#d49b27');
      }
    }
  }

  // Intentional gilded mosaic borders separating West Sapphire & East Crimson wings from Central Ivory Nave
  for (const seamX of [10 * T - 1, 21 * T]) {
    pxRect(ctx, seamX, 9 * T + 5, 1, 9 * T - 8, '#d49b27');
    pxRect(ctx, seamX + (seamX < 15 * T ? 1 : -1), 9 * T + 5, 1, 9 * T - 8, 'rgba(22, 38, 77, 0.34)');
  }

  // 3. 2-Tier Sovereign Dais Balustrades & Wide Shaded Marble Stairs (y = 6 & y = 8)
  drawBalustradeSpan(ctx, [10, 11, 12, 18, 19, 20], 6);
  drawBalustradeSpan(ctx, [9, 10, 11, 19, 20, 21], 8);
  for (const [yTile, xStart, span] of [
    [6, 13, 5],
    [8, 12, 7],
  ] as const) {
    for (let s = 0; s < 4; s++) {
      const sy = yTile * T + s * 4;
      pxRect(ctx, xStart * T, sy, span * T, 3, s % 2 === 0 ? '#e8dec9' : '#d2c4aa');
      pxRect(ctx, xStart * T, sy + 3, span * T, 1, 'rgba(15, 28, 60, 0.28)');
    }
  }

  // 4. Trimmed Galleries Carpets (y = 12..14, 1 FULL TILE CLEAR of corner props!) + Central Crimson Runner
  // Order of Sapphire Gallery Filigree Carpet (x = 4..8, y = 12..14)
  pxRect(ctx, 4 * T + 2, 12 * T + 2, 5 * T - 4, 3 * T - 4, '#0f1f44');
  pxRect(ctx, 4 * T + 4, 12 * T + 4, 5 * T - 8, 3 * T - 8, '#16264D');
  pxRect(ctx, 4 * T + 6, 12 * T + 6, 5 * T - 12, 3 * T - 12, '#1d4ed8');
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
  drawPixelEllipse(ctx, Math.round(6.5 * T), Math.round(13.5 * T), 16, 11, '#172554');
  drawPixelEllipse(ctx, Math.round(6.5 * T), Math.round(13.5 * T), 12, 8, '#1E3468');

  // Order of Crimson Gallery Filigree Carpet (x = 22..26, y = 12..14)
  pxRect(ctx, 22 * T + 2, 12 * T + 2, 5 * T - 4, 3 * T - 4, '#2c0a14');
  pxRect(ctx, 22 * T + 4, 12 * T + 4, 5 * T - 8, 3 * T - 8, '#6e1424');
  pxRect(ctx, 22 * T + 6, 12 * T + 6, 5 * T - 12, 3 * T - 12, '#8f1c32');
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
  drawPixelEllipse(ctx, Math.round(24.5 * T), Math.round(13.5 * T), 16, 11, '#4a0d19');
  drawPixelEllipse(ctx, Math.round(24.5 * T), Math.round(13.5 * T), 12, 8, '#781729');

  // Continuous Central Royal Burgundy-Crimson Runner (x: 14..16, y: 5..25) — NO lower oval interruption
  {
    const cx = 14 * T + 4;
    const cw = 3 * T - 8;
    const cy = 5 * T;
    const ch = 21 * T;
    pxRect(ctx, cx - 1, cy, cw + 2, ch, '#2c0a14');
    pxRect(ctx, cx, cy, cw, ch, '#6e1424');
    pxRect(ctx, cx + 3, cy, cw - 6, ch, '#9f1d35');
    pxRect(ctx, cx + 1, cy, 2, ch, '#f5c84c');
    pxRect(ctx, cx + cw - 3, cy, 2, ch, '#f5c84c');

    for (let ry = 6 * T; ry <= 24 * T; ry += T) {
      if (ry >= 11 * T && ry <= 16 * T) continue;
      pxRect(ctx, Math.round(cx + cw / 2 - 2), ry + 6, 4, 4, '#f5c84c');
      pxRect(ctx, Math.round(cx + cw / 2 - 1), ry + 7, 2, 2, '#fff3b0');
    }
    for (const sY of [6 * T, 8 * T]) {
      for (let s = 0; s < 4; s++) {
        pxRect(ctx, cx - 1, sY + s * 4 + 3, cw + 2, 1, 'rgba(9, 13, 36, 0.36)');
      }
    }
    // Stitched gold foyer hem cleanly above EXIT
    pxRect(ctx, cx, 25 * T + 12, cw, 2, '#f5c84c');
    for (let fx = cx + 2; fx < cx + cw - 2; fx += 4) {
      pxRect(ctx, fx, 25 * T + 14, 2, 2, '#d49b27');
    }
  }

  // 5. Grand Central Sovereign Audience Compass Mosaic (15.5*T, 13.5*T)
  {
    const rx = Math.round(15.5 * T);
    const ry = Math.round(13.5 * T);
    drawPixelEllipse(ctx, rx, ry, 46, 36, '#0f1f44');
    drawPixelEllipse(ctx, rx, ry, 44, 34, '#f5c84c');
    drawPixelEllipse(ctx, rx, ry, 41, 31, '#16264D');
    drawPixelEllipse(ctx, rx, ry, 34, 25, '#6e1424');
    drawPixelEllipse(ctx, rx, ry, 26, 19, '#f5c84c');
    drawPixelEllipse(ctx, rx, ry, 24, 17, '#0f1f44');

    drawPixelLine(ctx, rx - 40, ry, rx + 40, ry, '#d49b27', 2);
    drawPixelLine(ctx, rx, ry - 30, rx, ry + 30, '#d49b27', 2);
    drawPixelLine(ctx, rx - 28, ry - 21, rx + 28, ry + 21, '#f5c84c', 1);
    drawPixelLine(ctx, rx - 28, ry + 21, rx + 28, ry - 21, '#f5c84c', 1);

    const jewelCols = ['#38bdf8', '#fde047', '#22c55e', '#f5c84c', '#a855f7', '#38bdf8', '#ef4444', '#f5c84c'];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const tx = Math.round(rx + Math.cos(a) * 37);
      const ty = Math.round(ry + Math.sin(a) * 27);
      pxRect(ctx, tx - 2, ty - 2, 4, 4, '#0f1f44');
      pxRect(ctx, tx - 1, ty - 1, 2, 2, jewelCols[i]);
    }
    drawPixelEllipse(ctx, rx, ry, 15, 11, '#dfd4be');
    drawPixelEllipse(ctx, rx, ry, 11, 8, '#16264D');
  }

  // 6. North Apse Facade: Soft Rose Window Sky Glow, Pilasters, Velvet Curtains & Arched Lancets
  drawPixelRadialGlow(ctx, Math.round(15.5 * T), 34, 48, 28, 186, 230, 253, 0.22, 4);
  drawRoseWindow(ctx, Math.round(15.5 * T), 26, 12, 'sovereign');
  drawCrimsonVelvetCurtain(ctx, Math.round(12.6 * T), 16, 30);
  drawCrimsonVelvetCurtain(ctx, Math.round(18.4 * T), 16, 30);
  drawWallPilaster(ctx, Math.round(11.15 * T), 17, 23);
  drawWallPilaster(ctx, Math.round(19.85 * T), 17, 23);
  drawArchedLancetWindow(ctx, Math.round(10.45 * T), 17, 11, 23, '#22c55e');
  drawArchedLancetWindow(ctx, Math.round(11.75 * T), 18, 10, 22, '#38bdf8');
  drawArchedLancetWindow(ctx, Math.round(19.25 * T), 18, 10, 22, '#38bdf8');
  drawArchedLancetWindow(ctx, Math.round(20.55 * T), 17, 11, 23, '#22c55e');

  // West Order of Sapphire North Wall: Pilasters, 3 Arched Lancets & 2 Sapphire Banners
  drawWallPilaster(ctx, Math.round(2.15 * T), 6 * T + 17, 23);
  drawWallPilaster(ctx, Math.round(8.85 * T), 6 * T + 17, 23);
  for (const [lx, col] of [
    [3.0, '#38bdf8'],
    [5.5, '#22c55e'],
    [8.0, '#38bdf8'],
  ] as const) {
    drawArchedLancetWindow(ctx, Math.round(lx * T), 6 * T + 17, 11, 22, col);
  }
  drawOrderBanner(ctx, Math.round(4.25 * T), 6 * T + 18, 'sapphire');
  drawOrderBanner(ctx, Math.round(6.75 * T), 6 * T + 18, 'sapphire');

  // East Order of Crimson North Wall: Pilasters, 3 Arched Lancets & 2 Crimson Banners
  drawWallPilaster(ctx, Math.round(22.15 * T), 6 * T + 17, 23);
  drawWallPilaster(ctx, Math.round(28.85 * T), 6 * T + 17, 23);
  for (const [lx, col] of [
    [23.0, '#38bdf8'],
    [25.5, '#fde047'],
    [28.0, '#38bdf8'],
  ] as const) {
    drawArchedLancetWindow(ctx, Math.round(lx * T), 6 * T + 17, 11, 22, col);
  }
  drawOrderBanner(ctx, Math.round(24.25 * T), 6 * T + 18, 'crimson');
  drawOrderBanner(ctx, Math.round(26.75 * T), 6 * T + 18, 'crimson');

  // 7. Expanded Monumental Sky Throne Dais Base (13..17, 3..4)
  {
    const ax = 13 * T + 1;
    const ay = 3 * T + 2;
    const aw = 5 * T - 2;
    const ah = 2 * T - 4;
    drawCastShadowRect(ctx, ax, ay + 4, aw, ah - 2, 4, 4, 0.28);
    pxRect(ctx, ax, ay, aw, ah, '#0f1f44');
    pxRect(ctx, ax + 1, ay + 1, aw - 2, ah - 2, '#f5c84c');
    pxRect(ctx, ax + 2, ay + 2, aw - 4, ah - 6, '#efe6d4');
    pxRect(ctx, ax + 8, ay + 4, aw - 16, ah - 6, '#6e1424');
    pxRect(ctx, ax + 10, ay + 5, aw - 20, ah - 8, '#16264D');
  }

  // 8. Four Carved 2x2 Gallery Monument Plinths (lower plinths shifted cleanly north of south gold border)
  for (const [bx, by, topBorder, faceTint] of [
    [4, 9, '#38bdf8', '#16264D'],
    [25, 9, '#a855f7', '#1e1b4b'],
    [4, 16, '#f5c84c', '#16264D'],
    [25, 16, '#f5c84c', '#6e1424'],
  ] as const) {
    const isLower = by === 16;
    const px = bx * T + 1;
    const py = isLower ? by * T - 5 : by * T + 2;
    const pw = 2 * T - 2;
    const ph = isLower ? 2 * T - 4 : 2 * T - 3;
    drawCastShadowRect(ctx, px, py + 4, pw, ph - 2, 3, isLower ? 2 : 4, 0.25);
    pxRect(ctx, px, py, pw, ph, '#0f1f44');
    pxRect(ctx, px + 1, py + 1, pw - 2, ph - 2, topBorder);
    pxRect(ctx, px + 2, py + 2, pw - 4, ph - 5, '#e8dec9');
    pxRect(ctx, px + 2, py + ph - 5, pw - 4, 3, faceTint);
  }

  // 9. Twin Sculpted Tiered Marble Courtyard Fountains (7..8,19..20 & 22..23,19..20)
  for (const basin of FOUNTAIN_BASINS) {
    const cx = (basin.x + 1) * T;
    const cy = (basin.y + 1) * T;
    drawPixelEllipse(ctx, cx + 3, cy + 4, 16, 13, 'rgba(15, 28, 60, 0.28)');
    drawPixelEllipse(ctx, cx, cy + 1, 15, 12, '#0f1f44');
    drawPixelEllipse(ctx, cx, cy, 14, 11, '#efe6d4');
    drawPixelEllipse(ctx, cx, cy, 11, 8, '#0f1f44');
    drawPixelEllipse(ctx, cx, cy, 10, 7, '#0369a1');
    drawPixelEllipse(ctx, cx, cy, 7, 5, '#0284c7');
    drawPixelEllipse(ctx, cx, cy - 2, 5, 4, '#0f1f44');
    drawPixelEllipse(ctx, cx, cy - 3, 4, 3, '#efe6d4');
    pxRect(ctx, cx - 2, cy - 4, 4, 1, '#f5c84c');
  }

  // 10. Twin Emerald Dragon-Guardian Statues atop Taller Stepped Ivory-Gold Plinths (12,21 & 18,21)
  for (const st of DRAGON_STATUES) {
    const sx = st.x * T + 8;
    const sy = st.y * T + 14;
    pxRect(ctx, sx - 12, sy - 4, 24, 6, '#0f1f44');
    pxRect(ctx, sx - 11, sy - 3, 22, 4, '#dfd4be');
    pxRect(ctx, sx - 11, sy - 4, 22, 1, '#f5c84c');
    drawRayquazaDragonStatue(ctx, sx, sy - 2, st.facing);
  }

  // 11. South Entry Foyer Threshold & Carved Marble Gateposts (15, 26)
  const ex = CITADEL_EXIT_TILE.x * T;
  const ey = CITADEL_EXIT_TILE.y * T;
  pxRect(ctx, ex - 4, ey, 3, T, '#f5c84c');
  pxRect(ctx, ex + T + 1, ey, 3, T, '#f5c84c');
  pxRect(ctx, ex - 2, ey, T + 4, T, '#0f1f44');
  pxRect(ctx, ex, ey + 1, T, T - 1, '#6e1424');
  pxRect(ctx, ex + 2, ey + 2, T - 4, 2, '#f5c84c');
  drawPixelText(ctx, 'EXIT', ex + 8, ey + 8, '#fffdf5', 1, 'center');
}

function drawCitadelProps25D(ctx: CanvasRenderingContext2D, tick: number): void {
  const T = TILE_SIZE;
  const pulse = Math.sin(tick * 0.1) > 0;
  const plumes = getSkyPlumes();

  // 1. Vivid Diagonal Golden & Sky-Azure Sunbeams Sweeping Across Calmer Marble Floor
  for (let i = 0; i < 24; i++) {
    const sy = 3 * T + i * 3;
    pxRect(ctx, 13 * T + i, sy, 3 * T + 4, 3, 'rgba(254, 240, 138, 0.14)');
    pxRect(ctx, 2 * T + Math.floor(i * 0.7), 9 * T + i * 3, 28, 3, 'rgba(254, 240, 138, 0.11)');
    pxRect(ctx, 7 * T + Math.floor(i * 0.7), 9 * T + i * 3, 22, 3, 'rgba(125, 211, 252, 0.10)');
    pxRect(ctx, 22 * T + Math.floor(i * 0.7), 9 * T + i * 3, 28, 3, 'rgba(254, 240, 138, 0.11)');
    pxRect(ctx, 26 * T + Math.floor(i * 0.7), 9 * T + i * 3, 22, 3, 'rgba(125, 211, 252, 0.10)');
  }

  // 2. Expanded Monumental Arched Ivory-Sapphire-Gold Sky Throne (13..17, 3..4)
  {
    const cx = Math.round(15.5 * T);
    const by = 4 * T + 6;
    drawPixelRadialGlow(ctx, cx, by - 12, 34, 18, 253, 224, 71, pulse ? 0.24 : 0.17, 3);
    drawPixelRadialGlow(ctx, cx, by - 10, 26, 14, 56, 189, 248, 0.16, 3);
    // Broadened triple-bay sovereign backrest & side wing scrolls
    pxRect(ctx, cx - 20, by - 18, 40, 14, '#0f1f44');
    pxRect(ctx, cx - 19, by - 17, 38, 12, '#efe6d4');
    pxRect(ctx, cx - 17, by - 15, 34, 9, '#6e1424');
    // Central high gothic royal crown arch
    pxRect(ctx, cx - 11, by - 23, 22, 19, '#0f1f44');
    pxRect(ctx, cx - 10, by - 22, 20, 17, '#f3ebd8');
    pxRect(ctx, cx - 8, by - 26, 16, 4, '#0f1f44');
    pxRect(ctx, cx - 7, by - 25, 14, 3, '#f5c84c');
    pxRect(ctx, cx - 7, by - 19, 14, 11, '#16264D');
    pxRect(ctx, cx - 3, by - 16, 6, 6, '#f5c84c');
    pxRect(ctx, cx - 1, by - 15, 2, 4, pulse ? '#fef08a' : '#38bdf8');
    // Sculpted gilded dragon-wing armrests & tall sanctuary flanking candelabra
    pxRect(ctx, cx - 21, by - 10, 5, 8, '#f5c84c');
    pxRect(ctx, cx + 16, by - 10, 5, 8, '#f5c84c');
    for (const tx of [cx - 31, cx + 29]) {
      pxRect(ctx, tx - 1, by - 2, 4, 3, '#d49b27');
      pxRect(ctx, tx, by - 10, 2, 8, '#f5eedc');
      pxRect(ctx, tx, by - 13, 2, 3, pulse ? '#fef08a' : '#38bdf8');
    }
  }

  // 3. NW Sky Strategy Map & Architectural Blueprint Podium 2.5D (4..5, 9..10)
  {
    const bx = 4 * T + 2;
    const by = 9 * T + 1;
    pxRect(ctx, bx + 2, by + 2, 24, 18, '#29150b');
    pxRect(ctx, bx + 3, by + 3, 22, 16, '#874c2b');
    pxRect(ctx, bx + 5, by + 4, 18, 12, '#0369a1');
    pxRect(ctx, bx + 6, by + 5, 16, 10, '#0284c7');
    pxRect(ctx, bx + 7, by + 6, 4, 3, '#e0f2fe');
    pxRect(ctx, bx + 16, by + 6, 4, 3, '#e0f2fe');
    pxRect(ctx, bx + 11, by + 7, 5, 1, '#f5c84c');
    pxRect(ctx, bx + 8, by + 11, 12, 2, '#bae6fd');
    pxRect(ctx, bx + 19, by + 10, 2, 2, '#fde047');
    pxRect(ctx, bx + 5, by + 16, 18, 2, '#f5c84c');
  }

  // 4. NE Domed Glass Aether Crystal Reliquary Pedestal 2.5D (25..26, 9..10)
  {
    const nx = 25 * T + 2;
    const ny = 9 * T + 1;
    const bob = pulse ? -1 : 0;
    drawPixelRadialGlow(ctx, nx + 14, ny + 8, 16, 12, 168, 85, 247, 0.22, 3);
    pxRect(ctx, nx + 3, ny + 12, 22, 8, '#0f1f44');
    pxRect(ctx, nx + 4, ny + 13, 20, 6, '#e5dac5');
    pxRect(ctx, nx + 4, ny + 12, 20, 2, '#f5c84c');
    drawPixelEllipse(ctx, nx + 14, ny + 6, 9, 9, '#0f1f44');
    drawPixelEllipse(ctx, nx + 14, ny + 7, 8, 8, '#1E3468');
    pxRect(ctx, nx + 11, ny + 4 + bob, 6, 7, pulse ? '#38bdf8' : '#a855f7');
    pxRect(ctx, nx + 13, ny + 6 + bob, 2, 3, '#ffffff');
    pxRect(ctx, nx + 8, ny + 2, 2, 5, 'rgba(224, 242, 254, 0.72)');
    pxRect(ctx, nx + 12, ny - 3, 4, 2, '#f5c84c');
  }

  // 5. SW Royal Charter Monument & Archive Cabinet 2.5D (4..5, 16..17 — clear of south gold border)
  {
    const lx = 4 * T + 2;
    const ly = 16 * T - 8;
    pxRect(ctx, lx + 2, ly, 24, 22, '#0f1f44');
    pxRect(ctx, lx + 3, ly + 1, 22, 20, '#874c2b');
    pxRect(ctx, lx + 4, ly - 2, 20, 3, '#f5c84c');
    for (let sx = lx + 5; sx <= lx + 20; sx += 5) {
      pxRect(ctx, sx, ly + 3, 3, 3, '#e5dac5');
      pxRect(ctx, sx + 1, ly + 4, 1, 1, '#f5c84c');
    }
    pxRect(ctx, lx + 5, ly + 8, 18, 11, '#fef9c3');
    pxRect(ctx, lx + 7, ly + 10, 14, 2, '#9f1d35');
    pxRect(ctx, lx + 7, ly + 13, 10, 2, '#1e293b');
    pxRect(ctx, lx + 18, ly + 14, 3, 3, '#b91c1c');
  }

  // 6. SE Sky-Chart Artifact Rack & Celestial Monolith Panel 2.5D (25..26, 16..17 — clear of south gold border)
  {
    const cx = 25 * T + 2;
    const cy = 16 * T - 8;
    pxRect(ctx, cx + 2, cy, 24, 22, '#0f1f44');
    pxRect(ctx, cx + 3, cy + 1, 22, 20, '#16264D');
    pxRect(ctx, cx + 3, cy - 2, 22, 3, '#f5c84c');
    pxRect(ctx, cx + 5, cy + 3, 18, 15, '#0284c7');
    pxRect(ctx, cx + 9, cy + 5, 10, 3, '#86efac');
    const plumeKeys = Object.keys(SKY_PLUMES_META) as SkyPlumeKey[];
    plumeKeys.forEach((key, idx) => {
      const px = cx + 6 + (idx % 3) * 6;
      const py = cy + 9 + Math.floor(idx / 3) * 5;
      const active = Boolean(plumes[key]);
      pxRect(ctx, px, py, 5, 4, '#0f1f44');
      pxRect(ctx, px + 1, py + 1, 3, 2, active ? SKY_PLUMES_META[key].color : '#475569');
      if (active) pxRect(ctx, px + 2, py + 1, 1, 1, '#ffffff');
    });
  }

  // 7. Six Sturdy Fluted Marble Colonnade Pillars (3 Left, 3 Right — NO side blue boxes!)
  for (const [lx, ly] of COLONNADE_PILLARS) {
    const cx = lx * T + 8;
    const by = ly * T + 14;
    // Diagonal SE cast floor shadow from tall sturdy marble column
    drawPixelLine(ctx, cx + 4, by - 1, cx + 14, by + 6, 'rgba(15, 28, 60, 0.26)', 6);
    // Broad 2-tier stepped marble plinth base
    pxRect(ctx, cx - 7, by - 4, 14, 5, '#0f1f44');
    pxRect(ctx, cx - 6, by - 3, 12, 3, '#e8dec9');
    pxRect(ctx, cx - 6, by - 5, 12, 2, '#d49b27');
    // Sturdy 10px fluted warm-ivory column shaft
    pxRect(ctx, cx - 5, by - 25, 10, 20, '#0f1f44');
    pxRect(ctx, cx - 4, by - 24, 8, 19, '#efe6d4');
    pxRect(ctx, cx - 2, by - 24, 1, 19, '#cbbca0');
    pxRect(ctx, cx, by - 24, 1, 19, '#cbbca0');
    pxRect(ctx, cx + 2, by - 24, 1, 19, '#b5a488');
    // Sculpted gilded Corinthian capital & corner volute scrolls
    pxRect(ctx, cx - 7, by - 29, 14, 4, '#0f1f44');
    pxRect(ctx, cx - 6, by - 28, 12, 2, '#f5c84c');
    pxRect(ctx, cx - 7, by - 27, 2, 2, '#d49b27');
    pxRect(ctx, cx + 5, by - 27, 2, 2, '#d49b27');
    pxRect(ctx, cx - 5, by - 26, 10, 2, '#e8dec9');
  }

  // 8. Elevated 3D Astrolabe Firmament Control Orb & Vertical Roof-Dome Light Shaft (15, 13)
  {
    const fx = Math.round(15.5 * T);
    const fy = Math.round(13.5 * T);
    const bob = Math.round(Math.sin(tick * 0.08) * 1.5);
    pxRect(ctx, fx - 6, 5 * T, 12, fy - 5 * T, 'rgba(186, 230, 253, 0.11)');
    pxRect(ctx, fx - 3, 5 * T, 6, fy - 5 * T, 'rgba(254, 240, 138, 0.10)');
    drawPixelRadialGlow(ctx, fx, fy - 6, 24, 16, 56, 189, 248, 0.26, 3);

    drawPixelEllipse(ctx, fx, fy + 4, 12, 8, '#0f1f44');
    drawPixelEllipse(ctx, fx, fy + 3, 11, 7, '#efe6d4');
    drawPixelEllipse(ctx, fx, fy + 1, 8, 5, '#d49b27');
    drawPixelEllipse(ctx, fx, fy, 6, 4, '#16264D');

    const cy = fy - 8 + bob;
    for (let i = 0; i < 6; i++) {
      const a = tick * 0.045 + (i * Math.PI) / 3;
      const hx = Math.round(fx + Math.cos(a) * 13);
      const hy = Math.round(cy + Math.sin(a) * 5);
      pxRect(ctx, hx - 1, hy - 1, 2, 2, i % 2 === 0 ? '#fde047' : '#38bdf8');
    }
    pxRect(ctx, fx - 4, cy - 4, 8, 9, '#0f1f44');
    pxRect(ctx, fx - 3, cy - 3, 6, 7, '#0284c7');
    pxRect(ctx, fx - 2, cy - 2, 4, 5, '#38bdf8');
    pxRect(ctx, fx - 1, cy - 5, 2, 11, '#e0f2fe');
    pxRect(ctx, fx - 1, cy - 1, 2, 2, '#ffffff');
  }

  // 9. Twin Courtyard Fountains Live Animated Water Jets & Soft Azure Glow
  for (const basin of FOUNTAIN_BASINS) {
    const jx = (basin.x + 1) * T;
    const jy = (basin.y + 1) * T;
    drawPixelRadialGlow(ctx, jx, jy - 3, 18, 13, 56, 189, 248, 0.22, 3);
    pxRect(ctx, jx - 1, jy - 9 - (pulse ? 1 : 0), 2, 7, '#e0f2fe');
    pxRect(ctx, jx - 4 - (pulse ? 1 : 0), jy - 6, 3, 2, '#bae6fd');
    pxRect(ctx, jx + 2 + (pulse ? 1 : 0), jy - 6, 3, 2, '#bae6fd');
    pxRect(ctx, jx - 6, jy + 1 + (pulse ? 1 : 0), 3, 1, '#e0f2fe');
    pxRect(ctx, jx + 4, jy + 2 - (pulse ? 1 : 0), 3, 1, '#e0f2fe');
  }

  // 10. Twin Marble-Gold Entry Foyer Flame Braziers Burning Blue-and-Gold Fire (12,24 & 18,24)
  for (const [bx, by] of FOYER_BRAZIERS) {
    const cx = bx * T + 8;
    const py = by * T + 13;
    drawPixelRadialGlow(ctx, cx, py - 10, 18, 12, 56, 189, 248, pulse ? 0.24 : 0.16, 3);
    drawGroundShadow(ctx, cx + 2, py + 2, 6, 2.5, 0.26);
    pxRect(ctx, cx - 5, py - 3, 10, 4, '#0f1f44');
    pxRect(ctx, cx - 4, py - 2, 8, 2, '#e5dac5');
    pxRect(ctx, cx - 3, py - 9, 6, 6, '#efe6d4');
    pxRect(ctx, cx - 5, py - 11, 10, 3, '#9a6510');
    pxRect(ctx, cx - 4, py - 11, 8, 2, '#f5c84c');
    pxRect(ctx, cx - 3, py - 15, 6, 4, '#0284c7');
    pxRect(ctx, cx - 2, py - 17 + (pulse ? -1 : 0), 4, 5, '#38bdf8');
    pxRect(ctx, cx - 1, py - 16 + (pulse ? 0 : -1), 2, 4, '#fde047');
    pxRect(ctx, cx - 1, py - 14, 2, 2, '#ffffff');
  }

  // 11. Guardian Aura Floor Sigils (Rayquaza, Imperialdramon PM & Valkyrimon)
  drawPixelRadialGlow(ctx, 15 * T + 8, 5 * T + 10, 16, 10, 16, 185, 129, 0.24, 3);
  drawPixelEllipse(ctx, 15 * T + 8, 5 * T + 12, 11, 6, '#10b981');
  drawPixelEllipse(ctx, 15 * T + 8, 5 * T + 12, 8, 4, '#fef08a');

  drawPixelRadialGlow(ctx, 6 * T + 8, 13 * T + 10, 15, 9, 56, 189, 248, 0.24, 3);
  drawPixelEllipse(ctx, 6 * T + 8, 13 * T + 12, 10, 5, '#38bdf8');
  drawPixelEllipse(ctx, 6 * T + 8, 13 * T + 12, 7, 3, '#fffdf5');

  drawPixelRadialGlow(ctx, 24 * T + 8, 13 * T + 10, 15, 9, 244, 114, 182, 0.22, 3);
  drawPixelEllipse(ctx, 24 * T + 8, 13 * T + 12, 10, 5, '#f5c84c');
  drawPixelEllipse(ctx, 24 * T + 8, 13 * T + 12, 7, 3, '#ffe4e6');
}

export function renderCitadelScene(
  ctx: CanvasRenderingContext2D,
  tick: number,
  pmdAnimator?: PokemonPMDAnimator,
  _playerTileY = 12,
): void {
  const W = CITADEL_COLS * TILE_SIZE;
  const H = CITADEL_ROWS * TILE_SIZE;
  if (typeof document !== 'undefined') {
    if (!bgCache) {
      bgCache = document.createElement('canvas');
      bgCache.width = W;
      bgCache.height = H;
      const octx = bgCache.getContext('2d');
      if (octx) drawStaticCitadelShell(octx);
    }
    ctx.drawImage(bgCache, 0, 0);
  } else {
    drawStaticCitadelShell(ctx);
  }

  drawCitadelProps25D(ctx, tick);
  drawSkyGuardians(ctx, GUARDIANS, tick, pmdAnimator);
  renderSkyWaves(ctx, 'sky-citadel', 15.5, 13.5);
}

export function renderCitadelOverhead(
  ctx: CanvasRenderingContext2D,
  tick: number,
  _playerTileY = 12,
): void {
  // Subtle drifting golden & azure sunlit motes strictly inside walkable Basilica floor
  const t = tick * 0.05;
  for (let i = 0; i < 16; i++) {
    const mx = Math.round(((i * 47 + tick * 0.35) % 384) + 48);
    const my = Math.round(((i * 31 + tick * 0.22) % 304) + 80);
    if (!isWalkableFloorBase(Math.floor(mx / TILE_SIZE), Math.floor(my / TILE_SIZE))) continue;
    const alpha = 0.26 + 0.22 * Math.sin(t + i);
    const rgb = i % 2 === 0 ? '254, 240, 138' : '186, 230, 253';
    pxRect(ctx, mx, my, 2, 2, `rgba(${rgb}, ${alpha.toFixed(2)})`);
  }
}
