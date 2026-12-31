import {
  SKY_CASTLE_PROPS,
} from '../skyCastleMap';
import {
  drawAmethystCluster,
  drawBarrel,
  drawCrossroadsSignpost,
  drawFloweringBush,
  drawGoldenSanctuaryTree,
  drawGroundShadow,
  drawMarbleBench,
  drawMarketBooth,
  drawMossyBoulder,
  drawOakTree,
  drawPedestalAmethyst,
  drawPineTree,
  drawPixelEllipse,
  drawPixelLine,
  drawPixelRadialGlow,
  drawSakuraTree,
  drawSkyBanner,
  drawSpyglass,
  drawStoneLamp,
  drawTallSanctuaryLantern,
  drawWoodenBench,
  drawWoodenSign,
  pxRect,
  T,
} from './skyCastleArtHelpers';
import { drawRadiantChapel } from './buildings/chapelBuilding';
import { drawSkyCitadel } from './buildings/citadelBuilding';
import { drawCloudhavenInn } from './buildings/innBuilding';
import { drawGoldenObservatory } from './buildings/observatoryBuilding';
import {
  drawSculptedMarbleWing,
  SKY_BUILDING_FX_ANCHORS,
} from './buildings/skyCastleBuildingKit';
import { drawUpperWindmill } from './buildings/windmillBuilding';
import { drawSkyWorkshop } from './buildings/workshopBuilding';

export { SKY_BUILDING_FX_ANCHORS };

// ── Grand Celestial Azure Crystal Fountain (Enlarged + Glow + Astrolabe Ring) ──
function drawAstrolabeRingArc(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  tilt: number,
  frontHalf: boolean
): void {
  const steps = 96;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    if ((Math.sin(a) >= 0) !== frontHalf) continue;
    const lx = Math.cos(a) * rx;
    const ly = Math.sin(a) * ry;
    const x = Math.round(cx + lx * Math.cos(tilt) - ly * Math.sin(tilt));
    const y = Math.round(cy + lx * Math.sin(tilt) + ly * Math.cos(tilt));
    pxRect(ctx, x - 1, y - 1, 3, 3, frontHalf ? '#4a2b06' : '#3b240b');
    pxRect(ctx, x, y, 2, 2, frontHalf ? '#f5c84c' : '#9a6510');
  }
}

function drawFountainRimPylon(ctx: CanvasRenderingContext2D, px: number, py: number): void {
  drawGroundShadow(ctx, px + 2, py + 2, 4, 2, 0.28);
  pxRect(ctx, px - 3, py - 10, 6, 11, '#3b3228');
  pxRect(ctx, px - 2, py - 9, 4, 9, '#ddd2be');
  pxRect(ctx, px - 2, py - 9, 2, 9, '#fffdf5');
  pxRect(ctx, px - 3, py - 11, 6, 2, '#d49b27');
  // Glowing azure crystal tip crowning marble pylon
  pxRect(ctx, px - 2, py - 14, 4, 3, '#0f1738');
  pxRect(ctx, px - 1, py - 15, 2, 4, '#38bdf8');
  pxRect(ctx, px - 1, py - 15, 1, 2, '#e0f2fe');
}

function drawCrystalFountain(ctx: CanvasRenderingContext2D): void {
  const cx = 40 * T;
  const cy = 40 * T;

  drawPixelRadialGlow(ctx, cx, cy, 86, 58, 250, 204, 21, 0.16, 4);
  drawPixelRadialGlow(ctx, cx, cy - 8, 54, 36, 56, 189, 248, 0.24, 4);
  drawGroundShadow(ctx, cx + 6, cy + 10, 45, 27, 0.30);

  // Back pair of diagonal marble-and-gold crystal rim pylons
  drawFountainRimPylon(ctx, cx - 28, cy - 16);
  drawFountainRimPylon(ctx, cx + 28, cy - 16);

  drawPixelEllipse(ctx, cx, cy + 5, 42, 27, '#3b3228');
  drawPixelEllipse(ctx, cx, cy + 3, 40, 25, '#d49b27');
  drawPixelEllipse(ctx, cx, cy, 38, 23, '#f4ecdc');
  drawPixelEllipse(ctx, cx, cy + 1, 31, 18, '#0c4a6e');
  drawPixelEllipse(ctx, cx, cy + 1, 28, 16, '#0284c7');
  drawPixelEllipse(ctx, cx, cy + 1, 24, 13, '#38bdf8');
  drawPixelEllipse(ctx, cx - 4, cy - 1, 17, 9, '#bae6fd');
  pxRect(ctx, cx - 20, cy + 5, 10, 1, '#e0f2fe');
  pxRect(ctx, cx + 8, cy + 7, 11, 1, '#e0f2fe');
  pxRect(ctx, cx - 14, cy - 6, 9, 1, '#ffffff');

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const ox = Math.round(cx + Math.cos(a) * 32);
    const oy = Math.round(cy + Math.sin(a) * 19);
    const ix = Math.round(cx + Math.cos(a) * 18);
    const iy = Math.round(cy + Math.sin(a) * 11 - 6);
    pxRect(ctx, ox - 1, oy - 1, 2, 2, '#f5c84c');
    drawPixelLine(ctx, ox, oy - 1, ix, iy, '#bae6fd', 1);
  }
  for (const [ox, oy] of [[-21, -2], [21, -2], [-10, 10], [10, 10]] as const) {
    drawPixelLine(ctx, cx + Math.round(ox * 0.42), cy - 10, cx + ox, cy + oy, '#e0f2fe', 2);
    pxRect(ctx, cx + ox - 1, cy + oy, 3, 2, '#ffffff');
  }

  drawPixelEllipse(ctx, cx, cy + 1, 15, 9, '#4a2b06');
  drawPixelEllipse(ctx, cx, cy - 2, 13, 7, '#f4ecdc');
  drawPixelEllipse(ctx, cx, cy - 2, 11, 6, '#f5c84c');
  pxRect(ctx, cx - 7, cy - 14, 14, 12, '#ddd2be');
  pxRect(ctx, cx - 5, cy - 14, 4, 11, '#fffdf5');
  drawGroundShadow(ctx, cx + 1, cy - 13, 8, 3, 0.30);

  // Twin crossed golden astrolabe rings circling the central Azure Crystal
  const cryY = SKY_BUILDING_FX_ANCHORS.fountainCrystal.y;
  drawAstrolabeRingArc(ctx, cx, cryY, 22, 8, -0.22, false);
  drawAstrolabeRingArc(ctx, cx, cryY, 20, 7, 0.28, false);
  for (let dy = -24; dy <= 24; dy++) {
    const hw = Math.max(0, Math.round(15 * (1 - Math.abs(dy) / 25)));
    pxRect(ctx, cx - hw - 1, cryY + dy, hw * 2 + 2, 1, '#0f1738');
    if (hw > 0) {
      pxRect(ctx, cx - hw, cryY + dy, hw * 2, 1, dy < 0 ? '#38bdf8' : '#0284c7');
      pxRect(ctx, cx - hw, cryY + dy, hw, 1, dy < 0 ? '#bae6fd' : '#38bdf8');
      if (dy < 2 && hw >= 4) {
        pxRect(ctx, cx - hw + 2, cryY + dy, Math.max(2, Math.floor(hw * 0.48)), 1, '#ffffff');
      }
    }
  }
  drawAstrolabeRingArc(ctx, cx, cryY, 20, 7, 0.28, true);
  drawAstrolabeRingArc(ctx, cx, cryY, 22, 8, -0.22, true);
  for (const [sx, sy] of [[-24, -14], [25, -10], [-19, 10], [22, 12], [-8, -28], [10, -25]] as const) {
    pxRect(ctx, cx + sx, cryY + sy, 2, 2, '#fff3b0');
  }

  // Front pair of diagonal marble-and-gold crystal rim pylons
  drawFountainRimPylon(ctx, cx - 28, cy + 16);
  drawFountainRimPylon(ctx, cx + 28, cy + 16);
}

// ── Monumental Sovereign Triumphal Sky-Arch Return Gate (x: 37..42, y: 71..74 — raised cleanly inside canvas) ──
function drawSouthReturnGate(ctx: CanvasRenderingContext2D): void {
  const x = 37 * T;
  const y = 71 * T;
  const cx = 40 * T;
  const baseY = 75 * T;

  // 1. Luminous Celestial Portal Basin (center walkable corridor x: 38..41)
  drawPixelRadialGlow(ctx, cx, 74 * T, 50, 24, 56, 189, 248, 0.30, 4);
  drawPixelEllipse(ctx, cx, 74 * T, 33, 15, '#9a6510');
  drawPixelEllipse(ctx, cx, 74 * T, 31, 14, '#f5c84c');
  drawPixelEllipse(ctx, cx, 74 * T, 28, 12, '#0369a1');
  drawPixelEllipse(ctx, cx, 74 * T, 21, 9, '#38bdf8');
  drawPixelEllipse(ctx, cx, 74 * T, 14, 6, '#bae6fd');
  drawPixelEllipse(ctx, cx, 74 * T, 7, 3, '#ffffff');
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rx = Math.round(cx + Math.cos(a) * 30);
    const ry = Math.round(74 * T + Math.sin(a) * 13);
    pxRect(ctx, rx - 1, ry - 1, 2, 2, '#fff3b0');
  }

  // 2. Double-Tiered Sweeping Feathered Marble Wings flaring cleanly left & right
  drawSculptedMarbleWing(ctx, x + 2, y + 28, -1, 1.05);
  drawSculptedMarbleWing(ctx, x + 6 * T - 2, y + 28, 1, 1.05);
  drawSculptedMarbleWing(ctx, x, y + 12, -1, 1.42);
  drawSculptedMarbleWing(ctx, x + 6 * T, y + 12, 1, 1.42);
  // Delicate gilded pinion accents along upper wing tips
  pxRect(ctx, x - 34, y + 5, 8, 2, '#f5c84c');
  pxRect(ctx, x + 6 * T + 26, y + 5, 8, 2, '#f5c84c');

  // 3. Recessed Sapphire Archway Soffit spanning between Piers (drawn behind pier columns)
  for (let ay = y - 14; ay <= y + 4; ay++) {
    const t = Math.max(0, (ay - (y - 14)) / 18);
    const span = ay < y - 6 ? 88 : 92;
    const archX = cx - Math.floor(span / 2);
    pxRect(ctx, archX, ay, span, 1, t < 0.25 ? '#0f1738' : '#172b69');
  }
  // Recessed dark arched soffit opening framed by burnished gold arch ring
  for (let row = 0; row < 10; row++) {
    const archOpenW = Math.round(52 - Math.pow(row / 9, 1.6) * 16);
    pxRect(ctx, cx - Math.floor(archOpenW / 2) - 1, y + 4 - row, archOpenW + 2, 1, '#f5c84c');
    pxRect(ctx, cx - Math.floor(archOpenW / 2), y + 4 - row, archOpenW, 1, 'rgba(15, 23, 42, 0.42)');
  }

  // 4. Twin Monumental Fluted Marble & Sapphire Pylon Piers (x: 590..608 & 670..688)
  for (const [px, isEast] of [[x - 2, false], [x + 5 * T - 2, true]] as const) {
    drawGroundShadow(ctx, px + 12, baseY - 1, 14, 4, 0.30);
    // Stepped stone pier plinth & shaft
    pxRect(ctx, px - 1, baseY - 8, 20, 8, '#3b3228');
    pxRect(ctx, px, baseY - 7, 18, 6, '#8a7c68');
    pxRect(ctx, px, baseY - 7, 18, 2, '#ddd2be');
    pxRect(ctx, px, y - 10, 18, 68, '#3b3228');
    pxRect(ctx, px + 1, y - 9, 16, 66, isEast ? '#ddd2be' : '#f4ecdc');
    pxRect(ctx, px + 2, y - 9, 6, 66, '#fffdf5');
    pxRect(ctx, px + 13, y - 9, 4, 66, '#b8ab96');
    // Vertical flutes + gilded base & capital moldings
    pxRect(ctx, px + 6, y + 4, 1, 46, '#a6977e');
    pxRect(ctx, px + 10, y + 4, 1, 46, '#a6977e');
    pxRect(ctx, px - 2, y - 12, 22, 5, '#9a6510');
    pxRect(ctx, px - 1, y - 11, 20, 3, '#f5c84c');
    // Recessed sapphire-gold lantern niche + heraldic royal pennant strip
    pxRect(ctx, px + 5, y + 12, 8, 12, '#0f1738');
    pxRect(ctx, px + 6, y + 13, 6, 10, '#1d387d');
    pxRect(ctx, px + 7, y + 14, 4, 7, '#38bdf8');
    pxRect(ctx, px + 6, y + 26, 6, 12, '#1d387d');
    pxRect(ctx, px + 8, y + 28, 2, 7, '#f5c84c');

    // Crowning Twin Sapphire-and-Gold Spire Lanterns atop piers (y - 28 .. y - 11)
    const bcx = px + 9;
    pxRect(ctx, bcx - 5, y - 20, 10, 9, '#0f1738');
    pxRect(ctx, bcx - 4, y - 19, 8, 7, '#38bdf8');
    pxRect(ctx, bcx - 2, y - 18, 4, 4, '#e0f2fe');
    for (let dy = 0; dy < 7; dy++) {
      const rw = Math.max(1, 6 - dy);
      pxRect(ctx, bcx - rw - 1, y - 21 - dy, rw * 2 + 2, 1, '#0f1738');
      pxRect(ctx, bcx - rw, y - 21 - dy, rw * 2, 1, dy % 2 === 0 ? '#22408f' : '#3b67ba');
    }
    pxRect(ctx, bcx - 1, y - 29, 2, 3, '#f5c84c');
  }

  // 5. Grand Ribbed Sapphire & Gold Entablature Frieze + 6 Plume Star Studs
  pxRect(ctx, x - 2, y - 18, 6 * T + 4, 14, '#0f1738');
  pxRect(ctx, x - 1, y - 17, 6 * T + 2, 12, '#1d387d');
  pxRect(ctx, x + 2, y - 14, 6 * T - 4, 6, '#2b55a8');
  pxRect(ctx, x - 3, y - 19, 6 * T + 6, 3, '#9a6510');
  pxRect(ctx, x - 2, y - 18, 6 * T + 4, 1, '#f5c84c');
  pxRect(ctx, x - 3, y - 6, 6 * T + 6, 3, '#9a6510');
  pxRect(ctx, x - 2, y - 5, 6 * T + 4, 1, '#f5c84c');
  for (const sx of [cx - 32, cx - 22, cx - 14, cx + 14, cx + 22, cx + 32]) {
    pxRect(ctx, sx - 1, y - 12, 2, 2, '#fff3b0');
  }

  // 6. Central Sovereign Starlight Medallion & 8-Point Celestial Crown Crest (peaks ~1155 px)
  drawPixelEllipse(ctx, cx, y - 12, 12, 9, '#4a2b06');
  drawPixelEllipse(ctx, cx, y - 12, 10, 7, '#f5c84c');
  drawPixelEllipse(ctx, cx, y - 12, 7, 5, '#0f1738');
  drawPixelEllipse(ctx, cx, y - 12, 5, 4, '#38bdf8');
  pxRect(ctx, cx - 2, y - 13, 4, 2, '#ffffff');
  // 8-point sovereign crown spire above frieze (top at y - 29 = 1155 px, safely below portal capsule)
  pxRect(ctx, cx - 5, y - 23, 10, 5, '#0f1738');
  pxRect(ctx, cx - 4, y - 22, 8, 4, '#d49b27');
  pxRect(ctx, cx - 2, y - 27, 4, 7, '#f5c84c');
  pxRect(ctx, cx - 1, y - 29, 2, 9, '#fff3b0');
  pxRect(ctx, cx - 4, y - 26, 8, 2, '#f5c84c');
  pxRect(ctx, cx - 1, y - 27, 2, 2, '#ffffff');
}

/** Proportional ~72x56 px Royal Sky-Skiff cleanly moored at Main Upper Sky-Dock Pier (x: 1..5, y: 35..37). */
function drawMooredSkySkiff(ctx: CanvasRenderingContext2D): void {
  const cx = 42;
  const cy = 536;

  drawGroundShadow(ctx, cx + 3, cy + 20, 28, 7, 0.20);

  pxRect(ctx, cx + 30, cy + 1, 7, 10, '#361b0e');
  pxRect(ctx, cx + 36, cy - 4, 2, 18, '#9a6510');
  pxRect(ctx, cx + 37, cy - 2, 2, 14, '#f5c84c');

  drawPixelEllipse(ctx, cx, cy + 7, 33, 11, '#29150b');
  drawPixelEllipse(ctx, cx, cy + 5, 31, 9, '#63341b');
  drawPixelEllipse(ctx, cx, cy + 2, 28, 7, '#874c2b');
  drawPixelEllipse(ctx, cx - 1, cy, 24, 4, '#b06d38');
  pxRect(ctx, cx - 27, cy + 4, 54, 2, '#f5c84c');
  pxRect(ctx, cx - 35, cy + 1, 10, 3, '#63341b');
  pxRect(ctx, cx - 37, cy - 1, 4, 4, '#f5c84c');

  pxRect(ctx, cx + 6, cy - 9, 17, 10, '#361b0e');
  pxRect(ctx, cx + 7, cy - 8, 15, 8, '#874c2b');
  pxRect(ctx, cx + 9, cy - 5, 4, 3, '#38bdf8');
  pxRect(ctx, cx + 15, cy - 5, 4, 3, '#38bdf8');
  pxRect(ctx, cx + 5, cy - 10, 19, 2, '#f5c84c');

  pxRect(ctx, cx - 5, cy - 33, 3, 34, '#29150b');
  pxRect(ctx, cx - 4, cy - 33, 1, 33, '#9a6510');
  drawPixelLine(ctx, cx - 4, cy - 31, cx - 30, cy + 2, '#e2e8f0', 1);
  drawPixelLine(ctx, cx - 3, cy - 31, cx + 21, cy - 3, '#e2e8f0', 1);
  pxRect(ctx, cx - 3, cy - 29, 22, 22, '#0f1738');
  pxRect(ctx, cx - 2, cy - 28, 20, 20, '#f6efe1');
  pxRect(ctx, cx + 1, cy - 20, 15, 6, '#1d387d');
  pxRect(ctx, cx + 2, cy - 19, 13, 2, '#f5c84c');
  pxRect(ctx, cx + 15, cy - 27, 2, 18, '#ddd2be');
  drawPixelLine(ctx, cx - 5, cy - 25, cx - 20, cy - 3, '#f6efe1', 4);
  drawPixelLine(ctx, cx - 6, cy - 21, cx - 15, cy - 3, '#ddd2be', 3);
  pxRect(ctx, cx - 3, cy - 36, 12, 4, '#7e1931');
  pxRect(ctx, cx + 7, cy - 35, 5, 2, '#f5c84c');

  // Twin taut cream mooring lines tied directly to Main Sky-Dock pier bollards (34, 562) & (66, 562)
  drawPixelLine(ctx, cx - 12, cy + 8, 34, 562, '#fde68a', 1);
  drawPixelLine(ctx, cx + 20, cy + 7, 66, 562, '#fde68a', 1);
}

export function drawSkyCastleStructuresBase(ctx: CanvasRenderingContext2D): void {
  drawSkyCitadel(ctx);
  drawUpperWindmill(ctx);
  drawGoldenObservatory(ctx);
  drawCrystalFountain(ctx);
  drawSkyWorkshop(ctx);
  drawCloudhavenInn(ctx);
  drawMooredSkySkiff(ctx);
  drawRadiantChapel(ctx);
  drawSouthReturnGate(ctx);
}

export function drawSkyCastleForegroundFraming(_ctx: CanvasRenderingContext2D): void {
  // Chapel framing now sits cleanly on marble pedestals via SKY_CASTLE_PROPS (57,63) & (74,62).
}

export function drawSkyCastleProps(ctx: CanvasRenderingContext2D): void {
  const sorted = [...SKY_CASTLE_PROPS].sort((a, b) => a.y - b.y);
  for (const p of sorted) {
    switch (p.kind) {
      case 'sakura':
        drawSakuraTree(ctx, p.x, p.y);
        break;
      case 'oak_tree':
        drawOakTree(ctx, p.x, p.y);
        break;
      case 'pine_tree':
        drawPineTree(ctx, p.x, p.y);
        break;
      case 'gold_tree':
        drawGoldenSanctuaryTree(ctx, p.x, p.y);
        break;
      case 'bush':
        drawFloweringBush(ctx, p.x, p.y, p.x * 7 + p.y * 13);
        break;
      case 'rock':
        drawMossyBoulder(ctx, p.x, p.y, p.x * 5 + p.y * 11);
        break;
      case 'booth_red':
        drawMarketBooth(ctx, p.x, p.y, 'red');
        break;
      case 'booth_blue':
        drawMarketBooth(ctx, p.x, p.y, 'blue');
        break;
      case 'bench':
        drawMarbleBench(ctx, p.x, p.y);
        break;
      case 'lamp':
        if (p.x >= 63 && p.y >= 62) {
          drawTallSanctuaryLantern(ctx, p.x, p.y);
        } else {
          drawStoneLamp(ctx, p.x, p.y);
        }
        break;
      case 'banner_blue':
        drawSkyBanner(ctx, p.x, p.y, 'blue');
        break;
      case 'banner_gold':
        drawSkyBanner(ctx, p.x, p.y, 'gold');
        break;
      case 'amethyst':
        if ((p.x === 56 && p.y === 67) || (p.x === 75 && p.y === 67)) {
          drawPedestalAmethyst(ctx, p.x, p.y);
        } else {
          drawAmethystCluster(ctx, p.x * T + 8, p.y * T + 13, 1.05);
        }
        break;
      case 'barrel':
        drawBarrel(ctx, p.x, p.y);
        break;
      case 'spyglass':
        drawSpyglass(ctx, p.x, p.y);
        break;
      case 'sign':
        if (p.x === 13 && p.y === 38) {
          drawCrossroadsSignpost(ctx, p.x, p.y);
        } else {
          drawWoodenSign(ctx, p.x, p.y);
        }
        break;
      case 'wood_bench':
        drawWoodenBench(ctx, p.x, p.y);
        break;
      default:
        break;
    }
  }
}

/**
 * Pure pixel-stepped atmospheric sky lighting pass: subtle diagonal golden
 * sunbeams slanting NW->SE plus warm sunlit dome crown & portal glows.
 */
export function drawSkyCastleAtmospherePass(
  ctx: CanvasRenderingContext2D,
  _W: number,
  H: number
): void {
  const beams: ReadonlyArray<{ x0: number; y0: number; w: number; len: number }> = [
    { x0: 40, y0: 0, w: 96, len: 520 },
    { x0: 360, y0: 0, w: 120, len: 620 },
    { x0: 660, y0: 0, w: 110, len: 560 },
    { x0: 940, y0: 110, w: 90, len: 480 },
  ];
  for (const b of beams) {
    for (let dy = 0; dy < b.len; dy += 4) {
      const py = b.y0 + dy;
      if (py >= H) break;
      const sx = b.x0 + Math.round(dy * 0.55);
      const fade = 1 - dy / b.len;
      const outerA = +(0.045 * fade).toFixed(3);
      const coreA = +(0.035 * fade).toFixed(3);
      if (outerA >= 0.008) pxRect(ctx, sx, py, b.w, 4, `rgba(255, 251, 224, ${outerA})`);
      if (coreA >= 0.008) {
        pxRect(ctx, sx + Math.floor(b.w * 0.25), py, Math.floor(b.w * 0.45), 4, `rgba(255, 253, 238, ${coreA})`);
      }
    }
  }

  // Crown sunlit gleams highlighting Floating Crown Spire, Observatory dome & Return Portal
  drawPixelRadialGlow(
    ctx,
    SKY_BUILDING_FX_ANCHORS.citadelCrown.x,
    SKY_BUILDING_FX_ANCHORS.citadelCrown.y,
    68,
    38,
    56,
    189,
    248,
    0.16,
    4
  );
  drawPixelRadialGlow(
    ctx,
    SKY_BUILDING_FX_ANCHORS.citadelCrown.x,
    SKY_BUILDING_FX_ANCHORS.citadelCrown.y - 16,
    54,
    28,
    255,
    243,
    176,
    0.18,
    4
  );
  // Starlight amethyst glow around Observatory dome & armillary, gold radiance at Chapel halo & Inn hearth
  drawPixelRadialGlow(ctx, 1040, 404, 68, 42, 192, 132, 252, 0.18, 4);
  drawPixelRadialGlow(
    ctx,
    SKY_BUILDING_FX_ANCHORS.chapelHalo.x,
    SKY_BUILDING_FX_ANCHORS.chapelHalo.y,
    38,
    24,
    250,
    204,
    21,
    0.18,
    4
  );
  drawPixelRadialGlow(ctx, 290, 876, 48, 22, 245, 158, 11, 0.14, 3);
  drawPixelRadialGlow(ctx, 640, 74 * T, 48, 24, 56, 189, 248, 0.20, 4);
}
