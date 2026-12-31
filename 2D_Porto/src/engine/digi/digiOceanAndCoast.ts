import {
  classifyDigiLandAt,
  DIGI_HYDROLOGY,
  tileKey,
} from '../digiMap';
import { TILE_SIZE } from '../sprites';
import { Tile, type TownMap } from '../types';

function hashTile(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function isMainOceanTile(map: TownMap, x: number, y: number): boolean {
  if (x < 0 || x >= map.w || y < 0 || y >= map.h) return true;
  if (map.ground[y * map.w + x] !== Tile.WATER) return false;
  const k = tileKey(x, y);
  if (
    DIGI_HYDROLOGY.mirrorLakeTiles.has(k) ||
    DIGI_HYDROLOGY.frozenLakeTiles.has(k) ||
    DIGI_HYDROLOGY.lotusRiverTiles.has(k)
  ) {
    return false;
  }
  return true;
}

function isNeSkyDockTile(x: number, y: number): boolean {
  return x >= 91 && x <= 94 && y >= 26 && y <= 28;
}

function isSeBeachPierTile(x: number, y: number): boolean {
  // x = 86 is natural golden beach land; x = 87..90 juts over seBayCut water
  return x >= 87 && x <= 90 && y >= 83 && y <= 84;
}

function isOverwaterPierTile(x: number, y: number): boolean {
  return isNeSkyDockTile(x, y) || isSeBeachPierTile(x, y);
}

function isSwArcticSea(x: number, y: number): boolean {
  return x <= 43 && y >= 55;
}

function isSeTropicalSea(x: number, y: number): boolean {
  return x >= 57 && y >= 55;
}

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  col: string
): void {
  ctx.fillStyle = col;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function coastPaletteFor(x: number, y: number): {
  biome: 'flame' | 'aqua' | 'cyber' | 'holy' | 'city';
  top: string;
  lip: string;
  cliff: string;
  cliffDark: string;
  foam: string;
} {
  const cls = classifyDigiLandAt(x, y);
  if (!cls) {
    return {
      biome: 'city',
      top: '#63b240',
      lip: '#488f2e',
      cliff: '#27612d',
      cliffDark: '#173d1b',
      foam: 'rgba(240, 249, 255, 0.72)',
    };
  }
  if (cls.isBeachSand) {
    return {
      biome: 'holy',
      top: '#f5dfa2',
      lip: '#edd598',
      cliff: '#c49a52',
      cliffDark: '#8c6831',
      foam: 'rgba(240, 253, 255, 0.80)',
    };
  }
  if (cls.region === 'flame') {
    return {
      biome: 'flame',
      top: '#4a2b20',
      lip: '#693d2e',
      cliff: '#2d1610',
      cliffDark: '#140806',
      foam: 'rgba(203, 213, 225, 0.56)',
    };
  }
  if (cls.region === 'cyber') {
    return {
      biome: 'cyber',
      top: '#f0fdfa',
      lip: '#dbece8',
      cliff: '#94a3b8',
      cliffDark: '#475569',
      foam: 'rgba(204, 251, 241, 0.74)',
    };
  }
  if (cls.region === 'aqua') {
    return {
      biome: 'aqua',
      top: '#e8f5ff',
      lip: '#bae6fd',
      cliff: '#38bdf8',
      cliffDark: '#0c4a6e',
      foam: 'rgba(240, 249, 255, 0.86)',
    };
  }
  if (cls.region === 'holy') {
    return {
      biome: 'holy',
      top: '#70bf48',
      lip: '#edd598',
      cliff: '#b3894c',
      cliffDark: '#785626',
      foam: 'rgba(240, 253, 255, 0.76)',
    };
  }
  return {
    biome: 'city',
    top: '#63b240',
    lip: '#4d9632',
    cliff: '#27612d',
    cliffDark: '#173d1b',
    foam: 'rgba(240, 249, 255, 0.74)',
  };
}

/**
 * 1. Renders sunlit Bathymetric Digital Ocean (Deep Sapphire -> Cerulean -> Crystal Reef)
 *    with 2px dithered depth transitions, 4-way smooth curved headland fillets,
 *    drifting Arctic pack ice, pixel-art rocky sea stacks, and coral reefs.
 */
export function drawDigiOceanAndCoast(ctx: CanvasRenderingContext2D, map: TownMap): void {
  const w = map.w;
  const h = map.h;

  ctx.fillStyle = '#0e3d6b';
  ctx.fillRect(0, 0, w * TILE_SIZE, h * TILE_SIZE);

  const distToLand = new Uint8Array(w * h);
  distToLand.fill(99);
  const queue = new Int32Array(w * h);
  let tail = 0;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      if (!isMainOceanTile(map, x, y) && !isOverwaterPierTile(x, y)) {
        distToLand[idx] = 0;
        queue[tail++] = idx;
      }
    }
  }

  let head = 0;
  while (head < tail) {
    const curr = queue[head++];
    const cd = distToLand[curr];
    if (cd >= 6) continue;
    const cx = curr % w;
    const cy = (curr - cx) / w;
    const pushN = (nx: number, ny: number) => {
      if (nx < 0 || nx >= w || ny < 0 || ny >= h) return;
      const nIdx = ny * w + nx;
      if (distToLand[nIdx] > cd + 1) {
        distToLand[nIdx] = cd + 1;
        queue[tail++] = nIdx;
      }
    };
    pushN(cx + 1, cy);
    pushN(cx - 1, cy);
    pushN(cx, cy + 1);
    pushN(cx, cy - 1);
  }

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const isDockUnder = isOverwaterPierTile(x, y);
      if (!isMainOceanTile(map, x, y) && !isDockUnder) continue;
      const idx = y * w + x;
      const d = distToLand[idx];
      const px0 = x * TILE_SIZE;
      const py0 = y * TILE_SIZE;

      const isArctic = isSwArcticSea(x, y);
      const isTrop = isSeTropicalSea(x, y);
      const isNwVolcanic = x <= 43 && y <= 46;
      const isNeWind = x >= 57 && y <= 46;

      const shallowCol = isTrop
        ? '#3ec7c4'
        : isArctic
          ? '#3b9cd1'
          : isNwVolcanic
            ? '#1c4d66'
            : isNeWind
              ? '#3cb5c4'
              : '#34a3d9';
      const midCol = isTrop
        ? '#1b7bb3'
        : isArctic
          ? '#1e66a3'
          : isNwVolcanic
            ? '#133b5c'
            : isNeWind
              ? '#1b719e'
              : '#1b6bad';
      const deepCol = isArctic ? '#113f73' : isNwVolcanic ? '#0d2e52' : isTrop ? '#0e4273' : '#0f4270';

      if (d <= 5) {
        // Bilinear bathymetry with crisp 2x2px Bayer dither in transition bands
        const dC = distToLand[idx];
        const dE = x < w - 1 ? distToLand[idx + 1] : dC;
        const dS = y < h - 1 ? distToLand[idx + w] : dC;
        const dSE = x < w - 1 && y < h - 1 ? distToLand[idx + w + 1] : dC;
        const bayer2 = [0.2, 0.7, 0.85, 0.4];
        for (let sy = 0; sy < TILE_SIZE; sy += 4) {
          const v = (sy + 2) / TILE_SIZE;
          for (let sx = 0; sx < TILE_SIZE; sx += 4) {
            const u = (sx + 2) / TILE_SIZE;
            const dSub =
              dC * (1 - u) * (1 - v) +
              dE * u * (1 - v) +
              dS * (1 - u) * v +
              dSE * u * v;
            const subSwell = Math.sin((x + u) * 0.42 + (y + v) * 0.31) * 0.36;
            const effSub = dSub + subSwell;
            if (effSub <= 1.85) {
              ctx.fillStyle = shallowCol;
              ctx.fillRect(px0 + sx, py0 + sy, 4, 4);
            } else if (effSub <= 2.45) {
              const t = (effSub - 1.85) / 0.6;
              for (let subY = 0; subY < 2; subY++) {
                for (let subX = 0; subX < 2; subX++) {
                  const thr = bayer2[(subY << 1) | subX];
                  ctx.fillStyle = t >= thr ? midCol : shallowCol;
                  ctx.fillRect(px0 + sx + subX * 2, py0 + sy + subY * 2, 2, 2);
                }
              }
            } else if (effSub <= 3.75) {
              ctx.fillStyle = midCol;
              ctx.fillRect(px0 + sx, py0 + sy, 4, 4);
            } else if (effSub <= 4.45) {
              const t = (effSub - 3.75) / 0.7;
              for (let subY = 0; subY < 2; subY++) {
                for (let subX = 0; subX < 2; subX++) {
                  const thr = bayer2[(subY << 1) | subX];
                  ctx.fillStyle = t >= thr ? deepCol : midCol;
                  ctx.fillRect(px0 + sx + subX * 2, py0 + sy + subY * 2, 2, 2);
                }
              }
            } else {
              ctx.fillStyle = deepCol;
              ctx.fillRect(px0 + sx, py0 + sy, 4, 4);
            }
          }
        }
      } else {
        ctx.fillStyle = deepCol;
        ctx.fillRect(px0, py0, TILE_SIZE, TILE_SIZE);
      }

      if (isDockUnder) continue;

      // Biome-distinct outer coastal shelf details breaking up uniform sea edges
      const nearNeSkyDock = x >= 90 && x <= 96 && y >= 25 && y <= 29;
      const nearSeBeachPier = x >= 86 && x <= 93 && y >= 82 && y <= 86;
      if (d === 1) {
        if (isNwVolcanic) {
          px(ctx, px0 + ((x * 5) % 4), py0 + ((y * 3) % 5), 6, 4, '#1c0f0c');
          px(ctx, px0 + 8, py0 + 7, 5, 4, '#381e17');
        } else if (isArctic) {
          px(ctx, px0 + 1, py0 + 2, 11, 3, '#bae6fd');
          px(ctx, px0 + 3, py0 + 1, 7, 2, '#e0f2fe');
        } else if (isTrop && !nearSeBeachPier) {
          px(ctx, px0 + 2 + ((x * 3) % 4), py0 + 4, 7, 1, 'rgba(245, 223, 162, 0.30)');
          px(ctx, px0 + 4 + ((y * 5) % 3), py0 + 5, 5, 1, 'rgba(253, 243, 215, 0.24)');
        } else if (isNeWind && !nearNeSkyDock) {
          px(ctx, px0 + 3, py0 + 4, 8, 1, 'rgba(240, 253, 250, 0.24)');
          px(ctx, px0 + 2, py0 + 5, 10, 1, 'rgba(204, 251, 241, 0.20)');
          px(ctx, px0 + 4, py0 + 6, 6, 1, 'rgba(240, 253, 250, 0.16)');
        }
      } else if (isNeWind && !nearNeSkyDock && d === 2 && hashTile(x * 7, y * 3) > 0.72) {
        px(ctx, px0 + 3, py0 + 6, 8, 1, 'rgba(240, 253, 250, 0.20)');
        px(ctx, px0 + 5, py0 + 7, 5, 1, 'rgba(204, 251, 241, 0.16)');
      }

      const n = hashTile(x, y);
      if (d <= 2 && n > 0.46) {
        px(ctx, px0 + 2 + Math.floor((n * 19) % 6), py0 + 6, 5, 1, 'rgba(224, 247, 255, 0.34)');
        if (n > 0.80) {
          px(
            ctx,
            px0 + 4,
            py0 + 11,
            4,
            2,
            isTrop ? 'rgba(237, 213, 152, 0.32)' : 'rgba(56, 189, 248, 0.22)'
          );
        }
      } else if (n > 0.935) {
        px(ctx, px0 + 5, py0 + 7, 5, 1, 'rgba(186, 230, 253, 0.16)');
      } else if (n < 0.04) {
        px(ctx, px0 + 7, py0 + 7, 2, 2, 'rgba(56, 189, 248, 0.16)');
      }

      if (isArctic && ((d >= 2 && d <= 6 && hashTile(x * 3, y * 5) > 0.93) || (d > 6 && hashTile(x * 3, y * 5) > 0.978))) {
        // Floating tabular ice floes & brash ice balanced around Frostspire coast
        px(ctx, px0 + 3, py0 + 10, 10, 2, '#0c4a6e');
        px(ctx, px0 + 3, py0 + 6, 10, 5, '#7dd3fc');
        px(ctx, px0 + 4, py0 + 5, 8, 4, '#e0f2fe');
        px(ctx, px0 + 5, py0 + 5, 5, 2, '#ffffff');
      } else if (isNwVolcanic && ((d >= 2 && d <= 6 && hashTile(x * 5, y * 3) > 0.925) || (d > 6 && hashTile(x * 5, y * 3) > 0.978))) {
        // Jagged black basalt sea crags & geothermal steam foam around Obsidian Keep coast
        px(ctx, px0 + 2, py0 + 10, 12, 3, 'rgba(224, 247, 255, 0.56)');
        px(ctx, px0 + 3, py0 + 5, 10, 7, '#120806');
        px(ctx, px0 + 5, py0 + 3, 6, 6, '#2d1712');
        px(ctx, px0 + 7, py0 + 4, 3, 4, '#5e3326');
        if (hashTile(x * 9, y * 7) > 0.65) {
          px(ctx, px0 + 4, py0 + 1, 7, 2, 'rgba(241, 245, 249, 0.42)');
        }
      } else if (x >= 54 && y <= 46 && d >= 2 && d <= 8 && !nearNeSkyDock) {
        // Skywind wind-rippled eddies & soft translucent sky-cloud shadows across NE sea
        const nh = hashTile(x * 7, y * 11);
        if (nh > 0.915) {
          px(ctx, px0 + 2, py0 + 5, 10, 1, 'rgba(240, 253, 250, 0.44)');
          px(ctx, px0 + 4, py0 + 8, 7, 1, 'rgba(153, 246, 228, 0.46)');
          px(ctx, px0 + 6, py0 + 11, 5, 1, 'rgba(224, 247, 255, 0.36)');
        } else if (nh < 0.10) {
          px(ctx, px0 + 4, py0 + 3, 8, 1, 'rgba(15, 23, 42, 0.08)');
          px(ctx, px0 + 2, py0 + 4, 12, 5, 'rgba(15, 23, 42, 0.10)');
          px(ctx, px0 + 4, py0 + 9, 8, 1, 'rgba(15, 23, 42, 0.08)');
        }
      } else if (isTrop && d >= 1 && d <= 6) {
        // Cohesive organic branching coral fans & sparse drifting petals near Celestia cove
        const th = hashTile(x * 11, y * 7);
        if (d <= 3 && th > 0.915) {
          px(ctx, px0 + 3, py0 + 8, 10, 4, 'rgba(12, 68, 94, 0.30)');
          px(ctx, px0 + 5, py0 + 7, 6, 6, 'rgba(12, 68, 94, 0.26)');
          // Branching staghorn rose coral
          px(ctx, px0 + 4, py0 + 8, 4, 3, '#e11d48');
          px(ctx, px0 + 3, py0 + 6, 2, 3, '#fb7185');
          px(ctx, px0 + 6, py0 + 6, 2, 2, '#fb7185');
          px(ctx, px0 + 3, py0 + 5, 1, 1, '#fda4af');
          px(ctx, px0 + 7, py0 + 5, 1, 1, '#fda4af');
          // Seafoam teal coral fan & polyp buds
          px(ctx, px0 + 9, py0 + 9, 4, 3, '#0d9488');
          px(ctx, px0 + 8, py0 + 8, 2, 2, '#2dd4bf');
          px(ctx, px0 + 11, py0 + 7, 2, 2, '#5eead4');
          px(ctx, px0 + 12, py0 + 6, 1, 1, '#99f6e4');
          px(ctx, px0 + 5, py0 + 9, 1, 1, '#fde68a');
          px(ctx, px0 + 10, py0 + 9, 1, 1, '#fde68a');
        } else if (th < 0.075 && !nearSeBeachPier) {
          px(ctx, px0 + 3, py0 + 8, 9, 2, 'rgba(237, 213, 152, 0.26)');
          px(ctx, px0 + 5, py0 + 9, 5, 2, 'rgba(153, 246, 228, 0.30)');
        } else if (x >= 80 && y >= 78 && hashTile(x * 13, y * 5) > 0.925) {
          px(ctx, px0 + 6, py0 + 7, 2, 1, '#fbcfe8');
          px(ctx, px0 + 9, py0 + 10, 2, 1, '#f9a8d4');
        }
      }

      const isNaturalCoast = (nx: number, ny: number) =>
        !isMainOceanTile(map, nx, ny) && !isOverwaterPierTile(nx, ny);
      const landN = y > 0 && isNaturalCoast(x, y - 1);
      const landS = y < h - 1 && isNaturalCoast(x, y + 1);
      const landW = x > 0 && isNaturalCoast(x - 1, y);
      const landE = x < w - 1 && isNaturalCoast(x + 1, y);
      const notch = Math.floor(hashTile(x * 7, y * 13) * 3);

      if (landN) {
        const cp = coastPaletteFor(x, y - 1);
        // Sculpted 8px biome-tailored coastal cliff escarpment with micro-bevel teeth breaking 16px grid lines
        px(ctx, px0, py0, TILE_SIZE, 2, cp.lip);
        px(ctx, px0, py0 + 2, TILE_SIZE, 6, cp.cliff);
        px(ctx, px0 + 1 + notch, py0 + 3, 5, 4, 'rgba(255, 255, 255, 0.16)');
        px(ctx, px0 + 8 - notch, py0 + 3, 5, 5, cp.cliffDark);
        if (cp.biome === 'aqua' && (x + y) % 2 === 0) {
          px(ctx, px0 + 3 + notch, py0 + 8, 2, 2, '#bae6fd');
          px(ctx, px0 + 10, py0 + 8, 2, 2, '#e0f2fe');
        } else if (cp.biome === 'flame' && (x + y) % 3 === 0) {
          px(ctx, px0 + 6, py0 + 4, 2, 4, '#ea580c');
        } else if (cp.biome === 'cyber' && (x + y) % 2 === 0) {
          px(ctx, px0 + 4, py0 + 3, 4, 2, '#5eead4');
        } else if (cp.biome === 'holy') {
          px(ctx, px0 + 2, py0 + 8, 12, 1, 'rgba(237, 213, 152, 0.48)');
        }
        px(ctx, px0, py0 + 8, TILE_SIZE, 2, 'rgba(8, 47, 73, 0.36)');
        px(ctx, px0 + ((x * 3) % 3), py0 + 10 + (notch % 2), 11, 1, cp.foam);
      }
      if (landS) {
        const cp = coastPaletteFor(x, y + 1);
        px(ctx, px0, py0 + TILE_SIZE - 2, TILE_SIZE, 2, cp.cliffDark);
        px(ctx, px0 + notch, py0 + TILE_SIZE - 3, 11, 1, cp.foam);
      }
      if (landW) {
        const cp = coastPaletteFor(x - 1, y);
        px(ctx, px0, py0, 2, TILE_SIZE, cp.cliff);
        px(ctx, px0 + 1, py0 + 2 + notch, 1, 7, cp.cliffDark);
        px(ctx, px0 + 2, py0 + 2 + (notch % 2), 1, 11, cp.foam);
      }
      if (landE) {
        const cp = coastPaletteFor(x + 1, y);
        px(ctx, px0 + TILE_SIZE - 2, py0, 2, TILE_SIZE, cp.cliff);
        px(ctx, px0 + TILE_SIZE - 2, py0 + 4 + notch, 1, 6, cp.cliffDark);
        px(ctx, px0 + TILE_SIZE - 3, py0 + 2 + (notch % 2), 1, 11, cp.foam);
      }

      // 4-Way Curved Diagonal Shoreline Fillets eliminating staircase bay corners!
      const drawCoastCornerFillet = (
        flipX: boolean,
        flipY: boolean,
        sampleX: number,
        sampleY: number
      ) => {
        const cp = coastPaletteFor(sampleX, sampleY);
        const rows = [7, 5, 4, 3, 2, 1, 1];
        ctx.fillStyle = 'rgba(240, 249, 255, 0.78)';
        for (let r = 0; r < rows.length; r++) {
          const len = rows[r] + 2;
          const rx = flipX ? px0 + TILE_SIZE - len : px0;
          const ry = flipY ? py0 + TILE_SIZE - 1 - r : py0 + r;
          ctx.fillRect(rx, ry, len, 1);
        }
        ctx.fillStyle = cp.cliff;
        for (let r = 0; r < rows.length; r++) {
          const len = rows[r] + 1;
          const rx = flipX ? px0 + TILE_SIZE - len : px0;
          const ry = flipY ? py0 + TILE_SIZE - 1 - r : py0 + r;
          ctx.fillRect(rx, ry, len, 1);
        }
        ctx.fillStyle = cp.top;
        for (let r = 0; r < rows.length - 1; r++) {
          const len = Math.max(1, rows[r] - 1);
          const rx = flipX ? px0 + TILE_SIZE - len : px0;
          const ry = flipY ? py0 + TILE_SIZE - 1 - r : py0 + r;
          ctx.fillRect(rx, ry, len, 1);
        }
      };

      if (landN && landW) drawCoastCornerFillet(false, false, x - 1, y - 1);
      if (landN && landE) drawCoastCornerFillet(true, false, x + 1, y - 1);
      if (landS && landW) drawCoastCornerFillet(false, true, x - 1, y + 1);
      if (landS && landE) drawCoastCornerFillet(true, true, x + 1, y + 1);
    }
  }

  // Soft quadrant atmospheric ocean gradient glows binding each island biome to surrounding waters
  const atmoGlows: ReadonlyArray<{ cx: number; cy: number; rx: number; ry: number; col: string }> = [
    { cx: 360, cy: 420, rx: 380, ry: 340, col: 'rgba(234, 88, 12, 0.032)' },
    { cx: 1230, cy: 420, rx: 380, ry: 340, col: 'rgba(45, 212, 191, 0.028)' },
    { cx: 370, cy: 1180, rx: 390, ry: 340, col: 'rgba(56, 189, 248, 0.030)' },
    { cx: 370, cy: 1180, rx: 300, ry: 260, col: 'rgba(168, 85, 247, 0.018)' },
    { cx: 1230, cy: 1180, rx: 380, ry: 340, col: 'rgba(251, 191, 36, 0.026)' },
    { cx: 1230, cy: 1180, rx: 280, ry: 250, col: 'rgba(244, 114, 182, 0.014)' },
  ];
  for (const g of atmoGlows) {
    ctx.fillStyle = g.col;
    for (let ring = 5; ring >= 1; ring--) {
      const f = ring / 5;
      ctx.beginPath();
      ctx.ellipse(g.cx, g.cy, Math.round(g.rx * f), Math.round(g.ry * f), 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawOffshoreSeaStacksAndIslets(ctx);
}

function drawOrganicSanctuaryIsletBase(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  lobeDx: number,
  lobeDy: number,
  top: string,
  cliff: string,
  highlight: string,
  reefHalo: string
): void {
  // 1. Shallow turquoise/elemental reef halo & curved coastal foam surf ring
  ctx.fillStyle = reefHalo;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 2, rx + 9, ry + 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx + lobeDx, cy + lobeDy + 2, Math.round(rx * 0.58) + 6, Math.round(ry * 0.56) + 5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(240, 249, 255, 0.56)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 1, rx + 3, ry + 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx + lobeDx, cy + lobeDy + 1, Math.round(rx * 0.54) + 2, Math.round(ry * 0.52) + 2, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Sculpted stepped cliff walls (main island + asymmetric outer shoulder lobe)
  ctx.fillStyle = cliff;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 2, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx + lobeDx, cy + lobeDy + 2, Math.round(rx * 0.52), Math.round(ry * 0.5), 0, 0, Math.PI * 2);
  ctx.fill();

  // 3. Elevated islet top plateau + sunlit upper crest highlight
  ctx.fillStyle = top;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 1, rx - 3, ry - 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx + lobeDx, cy + lobeDy - 1, Math.round(rx * 0.48) - 2, Math.round(ry * 0.46) - 2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = highlight;
  ctx.fillRect(Math.round(cx - rx * 0.45), Math.round(cy - ry * 0.68), Math.round(rx * 0.9), 3);
}

function drawOffshoreSeaStacksAndIslets(ctx: CanvasRenderingContext2D): void {
  // 1. NW Volcanic Magma-Dragon Islet (6, 7.5): obsidian dual-lobe crag + twin dragon-horn pillars + blazing caldera brazier
  const nwX = 6 * TILE_SIZE;
  const nwY = 7.5 * TILE_SIZE;
  drawOrganicSanctuaryIsletBase(
    ctx,
    nwX,
    nwY,
    36,
    23,
    -20,
    7,
    '#4a2b20',
    '#24120c',
    '#693d2e',
    'rgba(234, 88, 12, 0.22)'
  );
  // Basalt terrace plinth & twin curved dragon horns
  px(ctx, nwX - 18, nwY - 5, 36, 13, '#1c0f0b');
  px(ctx, nwX - 15, nwY - 4, 30, 10, '#3e2219');
  px(ctx, nwX - 14, nwY - 19, 5, 16, '#1c0f0b');
  px(ctx, nwX - 17, nwY - 23, 5, 6, '#5c3326');
  px(ctx, nwX + 9, nwY - 19, 5, 16, '#1c0f0b');
  px(ctx, nwX + 12, nwY - 23, 5, 6, '#5c3326');
  // Central blazing crimson-gold magma brazier cauldron
  px(ctx, nwX - 7, nwY - 10, 14, 9, '#090606');
  px(ctx, nwX - 5, nwY - 12, 10, 7, '#ea580c');
  px(ctx, nwX - 3, nwY - 14, 6, 5, '#fde047');
  // Side volcanic crag boulder on west shoulder
  px(ctx, nwX - 27, nwY - 2, 10, 8, '#2d1712');
  px(ctx, nwX - 24, nwY - 4, 6, 5, '#5c3326');

  // 2. NE Aether Sky-Beacon Islet (93.5, 7.5): sunlit seafoam plateau + alabaster dome tower + mini alpine cypresses
  const neX = 93.5 * TILE_SIZE;
  const neY = 7.5 * TILE_SIZE;
  drawOrganicSanctuaryIsletBase(
    ctx,
    neX,
    neY,
    36,
    23,
    19,
    7,
    '#67c79b',
    '#477a78',
    '#a7f3d0',
    'rgba(45, 212, 191, 0.25)'
  );
  // Marble sanctuary plinth & alabaster dome tower (cross sails animated in digiLiveFx.ts)
  px(ctx, neX - 15, neY - 3, 30, 10, '#94a3b8');
  px(ctx, neX - 13, neY - 2, 26, 7, '#f8fafc');
  px(ctx, neX - 9, neY - 16, 18, 16, '#0f766e');
  px(ctx, neX - 7, neY - 15, 14, 14, '#fefce8');
  px(ctx, neX - 10, neY - 21, 20, 6, '#14b8a6');
  px(ctx, neX - 6, neY - 24, 12, 4, '#5eead4');
  px(ctx, neX - 2, neY - 26, 4, 2, '#fbbf24');
  // Static cross sail guide (live rotation overdraws cleanly)
  px(ctx, neX - 10, neY - 11, 20, 2, '#ffffff');
  px(ctx, neX - 1, neY - 20, 2, 20, '#ffffff');
  px(ctx, neX - 2, neY - 12, 4, 4, '#f59e0b');
  // Twin mini alpine cypress trees
  for (const cxOff of [-22, 21]) {
    px(ctx, neX + cxOff - 1, neY + 2, 3, 5, '#78350f');
    px(ctx, neX + cxOff - 4, neY - 5, 9, 8, '#0f766e');
    px(ctx, neX + cxOff - 3, neY - 8, 7, 5, '#2dd4bf');
  }

  // 3. SW Glacial Star-Crystal Islet (6, 91.5): arctic shelf + triple translucent crystal obelisks + North-Star orb + snow pines
  const swX = 6 * TILE_SIZE;
  const swY = 91.5 * TILE_SIZE;
  drawOrganicSanctuaryIsletBase(
    ctx,
    swX,
    swY,
    37,
    24,
    -20,
    -6,
    '#bae6fd',
    '#0369a1',
    '#f0f9ff',
    'rgba(103, 232, 249, 0.28)'
  );
  // Triple frost cathedral crystal obelisks cradling golden North-Star orb
  px(ctx, swX - 14, swY - 14, 8, 16, '#0284c7');
  px(ctx, swX - 12, swY - 16, 5, 15, '#7dd3fc');
  px(ctx, swX + 6, swY - 14, 8, 16, '#0284c7');
  px(ctx, swX + 8, swY - 16, 5, 15, '#7dd3fc');
  px(ctx, swX - 6, swY - 21, 12, 24, '#0369a1');
  px(ctx, swX - 4, swY - 23, 8, 22, '#e0f2fe');
  px(ctx, swX - 2, swY - 22, 4, 16, '#ffffff');
  px(ctx, swX - 3, swY - 10, 6, 6, '#fbbf24');
  px(ctx, swX - 2, swY - 9, 4, 4, '#fef08a');
  // Twin snow-dusted pines on shoulders
  for (const cxOff of [-22, 21]) {
    px(ctx, swX + cxOff - 1, swY + 3, 3, 5, '#5c3a21');
    px(ctx, swX + cxOff - 4, swY - 4, 9, 7, '#0f4c5c');
    px(ctx, swX + cxOff - 3, swY - 6, 7, 3, '#f0f9ff');
  }

  // 4. SE Sacred Sakura-Atoll Islet (93.5, 91.5): golden sand crescent + coral lagoon + mini Sea-Torii + sakura & palm
  const seX = 93.5 * TILE_SIZE;
  const seY = 91.5 * TILE_SIZE;
  drawOrganicSanctuaryIsletBase(
    ctx,
    seX,
    seY,
    37,
    24,
    20,
    -6,
    '#edd8a5',
    '#a17c42',
    '#fdf3d7',
    'rgba(244, 114, 182, 0.24)'
  );
  // Lush emerald sanctuary mound
  ctx.fillStyle = '#4f9c37';
  ctx.beginPath();
  ctx.ellipse(seX, seY - 2, 23, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6bc24c';
  ctx.beginPath();
  ctx.ellipse(seX, seY - 4, 18, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Mini Vermilion Sea-Torii gate
  px(ctx, seX - 9, seY - 14, 3, 13, '#b91c1c');
  px(ctx, seX + 6, seY - 14, 3, 13, '#b91c1c');
  px(ctx, seX - 12, seY - 17, 24, 3, '#991b1b');
  px(ctx, seX - 10, seY - 14, 20, 2, '#ef4444');
  px(ctx, seX - 2, seY - 14, 4, 2, '#fde047');
  // Blossoming Sakura tree + tropical palm & stone lantern
  px(ctx, seX - 17, seY - 4, 2, 9, '#78350f');
  px(ctx, seX - 22, seY - 12, 12, 9, '#f472b6');
  px(ctx, seX - 20, seY - 14, 8, 5, '#fbcfe8');
  px(ctx, seX + 16, seY - 4, 2, 9, '#78350f');
  px(ctx, seX + 11, seY - 10, 12, 4, '#16a34a');
  px(ctx, seX + 13, seY - 12, 8, 3, '#4ade80');
  px(ctx, seX - 2, seY + 4, 4, 5, '#94a3b8');
  px(ctx, seX - 1, seY + 5, 2, 2, '#fde047');

  // 5. Outer Ocean Maritime Landmarks (filling wide open north, south, west, and east seas cleanly)
  // 5a. Two North-Central Sunken Digital Data Ruins (39, 9) & (61, 9)
  for (const [rx, ry] of [
    [39, 9],
    [61, 9],
  ] as const) {
    const scx = rx * TILE_SIZE + 8;
    const scy = ry * TILE_SIZE + 8;
    ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.beginPath();
    ctx.ellipse(scx, scy + 2, 22, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.42)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(scx, scy + 2, 15, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Weathered data ruin marble columns breaking surface
    px(ctx, scx - 10, scy - 7, 5, 11, '#64748b');
    px(ctx, scx - 9, scy - 6, 3, 9, '#cbd5e1');
    px(ctx, scx - 9, scy - 7, 3, 2, '#38bdf8');
    px(ctx, scx + 5, scy - 10, 5, 14, '#475569');
    px(ctx, scx + 6, scy - 9, 3, 12, '#e2e8f0');
    px(ctx, scx + 6, scy - 10, 3, 2, '#fde047');
  }

  // 5b. Four South Strait Maritime Sea-Beacons framing the South Royal Causeway in open bays
  for (const [bx, by] of [
    [42, 67],
    [56, 67],
    [42, 84],
    [58, 84],
  ] as const) {
    const cx = bx * TILE_SIZE + 8;
    const cy = by * TILE_SIZE + 8;
    drawOrganicSanctuaryIsletBase(
      ctx,
      cx,
      cy,
      14,
      9,
      6,
      3,
      '#cbd5e1',
      '#334155',
      '#f8fafc',
      'rgba(56, 189, 248, 0.28)'
    );
    px(ctx, cx - 4, cy - 13, 8, 13, '#475569');
    px(ctx, cx - 3, cy - 12, 6, 11, '#f8fafc');
    px(ctx, cx - 3, cy - 7, 6, 3, '#0284c7');
    px(ctx, cx - 4, cy - 16, 8, 3, '#b45309');
    px(ctx, cx - 2, cy - 15, 4, 2, '#fef08a');
  }

  // 5c. Southern Polar Glacier Sea-Arch in open SW sea (36, 92)
  {
    const gx = 36 * TILE_SIZE;
    const gy = 92 * TILE_SIZE;
    ctx.fillStyle = 'rgba(125, 211, 252, 0.28)';
    ctx.beginPath();
    ctx.ellipse(gx, gy + 3, 24, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    px(ctx, gx - 16, gy - 8, 9, 13, '#0284c7');
    px(ctx, gx - 14, gy - 10, 6, 13, '#bae6fd');
    px(ctx, gx + 7, gy - 8, 9, 13, '#0284c7');
    px(ctx, gx + 8, gy - 10, 6, 13, '#bae6fd');
    px(ctx, gx - 12, gy - 14, 24, 6, '#38bdf8');
    px(ctx, gx - 9, gy - 16, 18, 5, '#f0f9ff');
  }

  // 5d. Southern Digital Explorer Brigantine sailing open SE sea (61.5, 94)
  {
    const sx = 61.5 * TILE_SIZE;
    const sy = 94 * TILE_SIZE;
    // Surf wake beneath wooden hull
    px(ctx, sx - 20, sy + 6, 40, 3, 'rgba(240, 249, 255, 0.52)');
    // Wooden ship hull & stern deck
    px(ctx, sx - 16, sy - 1, 32, 8, '#451a03');
    px(ctx, sx - 14, sy, 28, 6, '#92400e');
    px(ctx, sx - 15, sy - 2, 10, 4, '#b45309');
    px(ctx, sx - 11, sy + 2, 22, 1, '#fbbf24');
    // Mast & billowing cyan-gold Explorer Square Sail
    px(ctx, sx - 1, sy - 24, 2, 24, '#78350f');
    px(ctx, sx - 11, sy - 20, 22, 14, '#0284c7');
    px(ctx, sx - 10, sy - 19, 20, 12, '#f8fafc');
    px(ctx, sx - 10, sy - 19, 20, 2, '#38bdf8');
    px(ctx, sx - 10, sy - 9, 20, 2, '#38bdf8');
    px(ctx, sx - 3, sy - 16, 6, 6, '#fbbf24');
    px(ctx, sx - 2, sy - 15, 4, 4, '#fef08a');
  }

  // 5e. Outer West Basalt Crag Sea-Arches (4, 42) & (2.5, 63) + East Wind Reef Buoys (96, 42) & (96, 62)
  for (const [wx, wy] of [
    [4, 42],
    [2.5, 63],
  ] as const) {
    const cx = wx * TILE_SIZE;
    const cy = wy * TILE_SIZE;
    px(ctx, cx - 12, cy + 4, 24, 5, 'rgba(224, 247, 255, 0.42)');
    px(ctx, cx - 10, cy - 6, 6, 12, '#1c100d');
    px(ctx, cx + 4, cy - 6, 6, 12, '#1c100d');
    px(ctx, cx - 8, cy - 10, 16, 5, '#422925');
    px(ctx, cx - 5, cy - 9, 10, 3, '#693d2e');
  }
  for (const [ex, ey] of [
    [96, 42],
    [96, 62],
  ] as const) {
    const cx = ex * TILE_SIZE;
    const cy = ey * TILE_SIZE;
    px(ctx, cx - 10, cy + 3, 20, 5, 'rgba(224, 247, 255, 0.42)');
    px(ctx, cx - 6, cy - 2, 12, 6, '#0f766e');
    px(ctx, cx - 4, cy - 7, 8, 6, '#f8fafc');
    px(ctx, cx - 2, cy - 11, 4, 4, '#2dd4bf');
    px(ctx, cx - 1, cy - 13, 2, 2, '#fde047');
  }

  for (const [rx, ry, accent] of [
    [34, 12, '#38bdf8'],
    [66, 11, '#38bdf8'],
    [28, 92, '#7dd3fc'],
    [72, 92, '#fb7185'],
  ] as const) {
    const px0 = rx * TILE_SIZE;
    const py0 = ry * TILE_SIZE;
    px(ctx, px0 - 3, py0 + 3, 22, 10, 'rgba(224, 247, 255, 0.36)');
    px(ctx, px0, py0 + 4, 16, 8, '#1e3a5f');
    px(ctx, px0 + 2, py0 - 1, 5, 10, '#0284c7');
    px(ctx, px0 + 9, py0 + 2, 5, 8, '#0369a1');
    px(ctx, px0 + 4, py0 + 1, 2, 6, accent);
    px(ctx, px0 + 11, py0 + 3, 2, 4, '#f0f9ff');
  }

  // 5f. Two Coastal Cliff Sea-Waterfalls (NE Skywind & SE Celestia) pouring straight into ocean spray
  for (const [fx, fy, cliffCol, rockCol, waterCol] of [
    [92.5, 21.5, '#0f766e', '#477a78', '#2dd4bf'],
    [93.8, 74.5, '#3f6212', '#57534e', '#38bdf8'],
  ] as const) {
    const cx = Math.round(fx * TILE_SIZE);
    const cy = Math.round(fy * TILE_SIZE);
    // Rocky spillway lip & cliff shoulders
    px(ctx, cx - 10, cy - 11, 20, 22, rockCol);
    px(ctx, cx - 11, cy - 13, 6, 14, cliffCol);
    px(ctx, cx + 5, cy - 13, 6, 14, cliffCol);
    // Cascading water chute & sea-level white foam splash
    px(ctx, cx - 6, cy - 12, 12, 23, waterCol);
    px(ctx, cx - 4, cy - 11, 8, 22, '#bae6fd');
    px(ctx, cx - 2, cy - 10, 3, 19, '#ffffff');
    px(ctx, cx + 2, cy - 7, 2, 15, '#e0f2fe');
    ctx.fillStyle = 'rgba(240, 249, 255, 0.72)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 12, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    px(ctx, cx - 7, cy + 10, 14, 3, '#ffffff');
  }

  // Floating Sea-Lantern Ferry Channel linking Coral Bay Pier (91, 85) -> SE Sakura Islet (93.5, 91.5)
  for (const [bx, by] of [
    [91.2, 86.2],
    [92.0, 87.6],
    [92.8, 89.0],
  ] as const) {
    const lx = Math.round(bx * TILE_SIZE);
    const ly = Math.round(by * TILE_SIZE);
    px(ctx, lx - 3, ly + 1, 8, 4, 'rgba(240, 249, 255, 0.36)');
    px(ctx, lx - 2, ly - 1, 6, 4, '#78350f');
    px(ctx, lx - 1, ly - 3, 4, 3, '#f59e0b');
    px(ctx, lx, ly - 3, 2, 2, '#fef08a');
  }

  drawCornerIsletSteppingStones(ctx);
}

function drawCornerIsletSteppingStones(ctx: CanvasRenderingContext2D): void {
  const routes: ReadonlyArray<{
    shore: [number, number];
    from: [number, number];
    to: [number, number];
    arcY: number;
    stone: string;
    hi: string;
    ring: string;
    beaconCol: string;
    drawMiniDock: boolean;
  }> = [
    { shore: [13, 16], from: [11, 14], to: [6, 8], arcY: -1.1, stone: '#2d1712', hi: '#8c4b39', ring: 'rgba(249, 115, 22, 0.42)', beaconCol: '#f97316', drawMiniDock: true },
    { shore: [86, 16], from: [88, 14], to: [93.5, 8], arcY: -1.1, stone: '#94a3b8', hi: '#f8fafc', ring: 'rgba(94, 234, 212, 0.48)', beaconCol: '#2dd4bf', drawMiniDock: true },
    { shore: [13, 84], from: [11, 86], to: [6, 91.5], arcY: 1.1, stone: '#38bdf8', hi: '#f0f9ff', ring: 'rgba(224, 242, 254, 0.52)', beaconCol: '#67e8f9', drawMiniDock: true },
    { shore: [88, 84], from: [88, 86], to: [93.5, 91.5], arcY: 1.1, stone: '#c4a664', hi: '#fdf3d7', ring: 'rgba(251, 191, 36, 0.42)', beaconCol: '#fde047', drawMiniDock: false },
  ];

  for (const r of routes) {
    // Mini embarkation timber/stone jetty + gangway planks linking headland shore -> stepping stones
    if (r.drawMiniDock) {
      const sx = r.shore[0] * TILE_SIZE + 8;
      const sy = r.shore[1] * TILE_SIZE + 8;
      const dx = Math.round(r.from[0] * TILE_SIZE + 8);
      const dy = Math.round(r.from[1] * TILE_SIZE + 8);
      const steps = 6;
      for (let p = 0; p <= steps; p++) {
        const t = p / steps;
        const px0 = Math.round(sx + (dx - sx) * t);
        const py0 = Math.round(sy + (dy - sy) * t);
        px(ctx, px0 - 5, py0 - 4, 10, 8, '#451a03');
        px(ctx, px0 - 4, py0 - 3, 8, 6, p % 2 === 0 ? '#92400e' : '#b45309');
      }
      px(ctx, dx - 9, dy - 6, 18, 12, 'rgba(8, 22, 42, 0.35)');
      px(ctx, dx - 8, dy - 5, 16, 10, '#451a03');
      px(ctx, dx - 7, dy - 4, 14, 8, '#92400e');
      px(ctx, dx - 6, dy - 3, 12, 6, r.hi);
      // Lantern post marking the corner islet passage
      px(ctx, dx - 1, dy - 11, 2, 7, '#1e293b');
      px(ctx, dx - 2, dy - 14, 4, 4, r.beaconCol);
      px(ctx, dx - 1, dy - 13, 2, 2, '#ffffff');
    }

    for (let s = 1; s <= 5; s++) {
      const t = s / 6;
      const curve = Math.sin(t * Math.PI) * r.arcY;
      const sx = Math.round((r.from[0] + (r.to[0] - r.from[0]) * t) * TILE_SIZE + 8);
      const sy = Math.round((r.from[1] + (r.to[1] - r.from[1]) * t + curve) * TILE_SIZE + 8);
      px(ctx, sx - 6, sy - 4, 12, 8, r.ring);
      px(ctx, sx - 4, sy - 2, 8, 5, r.stone);
      px(ctx, sx - 3, sy - 2, 5, 2, r.hi);
    }
  }
}

/**
 * 2. Renders HGSS-grade 3D Terraced Cliffs & Stairways (craggy faceted columns, overhanging turf/frost
 *    lips, tapered flank shoulders, base boulders, and cast ground shadows — never uniform brick boxes!).
 */
export function drawDigiCliffsAndStairs(
  ctx: CanvasRenderingContext2D,
  map: TownMap,
  cliffs: ReadonlyMap<string, string>,
  stairs: ReadonlyArray<{ x0: number; y0: number; x1: number; y1: number; dir: 'N' | 'W' | 'E' }>
): void {
  const palFor = (reg: string) => {
    if (reg === 'flame') {
      return {
        outline: '#1a0c09',
        dark: '#381e17',
        mid: '#573126',
        light: '#7d4838',
        hl: '#9c5c46',
        lip: '#4a2d22',
        rim: '#b36b52',
        turf: '#4f2f23',
      };
    }
    if (reg === 'cyber') {
      return {
        outline: '#134e4a',
        dark: '#3f6f6a',
        mid: '#679c95',
        light: '#cbd5e1',
        hl: '#f8fafc',
        lip: '#5eead4',
        rim: '#a7f3d0',
        turf: '#67c79b',
      };
    }
    if (reg === 'aqua') {
      return {
        outline: '#0c3357',
        dark: '#1d5b8c',
        mid: '#3b82b8',
        light: '#7cc4f0',
        hl: '#bae6fd',
        lip: '#e0f2fe',
        rim: '#ffffff',
        turf: '#f0f8ff',
      };
    }
    // Warm sunlit Sinnoh sandstone/earth for Yggdrasil Sanctum Plateau
    return {
      outline: '#241409',
      dark: '#59391f',
      mid: '#8f6239',
      light: '#be8e5c',
      hl: '#e3be8c',
      lip: '#58b33c',
      rim: '#82d658',
      turf: '#70bf48',
    };
  };

  for (const [k, reg] of cliffs.entries()) {
    const [xStr, yStr] = k.split(',');
    const x = Number(xStr);
    const y = Number(yStr);
    const px0 = x * TILE_SIZE;
    const py0 = y * TILE_SIZE;
    const pal = palFor(reg);

    const hasN = cliffs.has(tileKey(x, y - 1));
    const hasS = cliffs.has(tileKey(x, y + 1));
    const hasW = cliffs.has(tileKey(x - 1, y));
    const hasE = cliffs.has(tileKey(x + 1, y));
    const isStairOrFallS =
      y + 1 < map.h &&
      (map.ground[(y + 1) * map.w + x] === Tile.CLIFF_STAIRS ||
        map.ground[(y + 1) * map.w + x] === Tile.WATERFALL);

    if (hasS && !hasN && !isStairOrFallS) {
      // Top row of 2-tile South-facing cliff wall: scalloped turf overhang + polygonal crags
      px(ctx, px0, py0, TILE_SIZE, TILE_SIZE, pal.mid);
      px(ctx, px0, py0, TILE_SIZE, 5, pal.lip);
      px(ctx, px0, py0, TILE_SIZE, 3, pal.rim);
      px(ctx, px0, py0 + 5, TILE_SIZE, 1, pal.outline);
      // Craggy vertical columns
      px(ctx, px0 + 1, py0 + 6, 5, 10, pal.light);
      px(ctx, px0 + 2, py0 + 6, 2, 8, pal.hl);
      px(ctx, px0 + 6, py0 + 6, 2, 10, pal.dark);
      px(ctx, px0 + 9, py0 + 6, 5, 10, pal.light);
      px(ctx, px0 + 14, py0 + 6, 2, 10, pal.dark);

      if (reg === 'holy' && (x + y) % 2 === 0) {
        px(ctx, px0 + 3, py0 + 5, 3, 5, '#16a34a');
        px(ctx, px0 + 11, py0 + 5, 2, 4, '#22c55e');
      } else if (reg === 'flame' && (x + y) % 3 === 0) {
        px(ctx, px0 + 6, py0 + 9, 2, 6, '#ea580c');
      } else if (reg === 'cyber') {
        px(ctx, px0 + 2, py0 + 2, 2, 2, '#fde047');
        px(ctx, px0 + 12, py0 + 2, 2, 2, '#fde047');
      }
    } else if (!hasS && hasN) {
      // Lower row of 2-tile South-facing cliff wall: horizontal ledge shelf + rounded base boulders + ground shadow
      px(ctx, px0, py0, TILE_SIZE, TILE_SIZE, pal.mid);
      px(ctx, px0, py0, TILE_SIZE, 2, pal.dark);
      px(ctx, px0 + 1, py0 + 2, 6, 10, pal.light);
      px(ctx, px0 + 2, py0 + 2, 3, 6, pal.hl);
      px(ctx, px0 + 8, py0 + 2, 6, 10, pal.light);
      px(ctx, px0 + 7, py0, 2, 13, pal.dark);
      px(ctx, px0, py0 + 12, TILE_SIZE, 2, pal.dark);
      px(ctx, px0, py0 + 14, TILE_SIZE, 2, pal.outline);
      px(ctx, px0, py0 + TILE_SIZE, TILE_SIZE, 4, 'rgba(0, 0, 0, 0.22)');
      // Rubble toe pebbles on grass below
      if ((x + y) % 3 === 0) {
        px(ctx, px0 + 4, py0 + TILE_SIZE + 1, 4, 2, pal.dark);
        px(ctx, px0 + 5, py0 + TILE_SIZE + 1, 2, 1, pal.light);
      }
      if (reg === 'aqua' && x % 2 === 0) {
        px(ctx, px0 + 4, py0 + 14, 2, 3, '#e0f2fe');
        px(ctx, px0 + 11, py0 + 14, 2, 2, '#bae6fd');
      } else if (reg === 'cyber') {
        px(ctx, px0 + 2, py0 + 8, 12, 2, '#0ea5e9');
      }
    } else if (!hasN && !hasS) {
      // Single-tile sculpted South-facing Citadel Plateau retaining cliff wall + ground shadow
      px(ctx, px0, py0, TILE_SIZE, TILE_SIZE, pal.mid);
      px(ctx, px0, py0, TILE_SIZE, 3, pal.lip);
      px(ctx, px0, py0, TILE_SIZE, 2, pal.rim);
      px(ctx, px0, py0 + 3, TILE_SIZE, 1, pal.outline);
      px(ctx, px0 + 1, py0 + 4, 5, 10, pal.light);
      px(ctx, px0 + 2, py0 + 4, 2, 7, pal.hl);
      px(ctx, px0 + 6, py0 + 4, 2, 10, pal.dark);
      px(ctx, px0 + 9, py0 + 4, 5, 10, pal.light);
      px(ctx, px0 + 14, py0 + 4, 2, 10, pal.dark);
      px(ctx, px0, py0 + 14, TILE_SIZE, 2, pal.outline);
      px(ctx, px0, py0 + TILE_SIZE, TILE_SIZE, 4, 'rgba(0, 0, 0, 0.26)');

      if (reg === 'holy' && (x + y) % 2 === 0) {
        px(ctx, px0 + 3, py0 + 3, 3, 4, '#16a34a');
        px(ctx, px0 + 11, py0 + 3, 2, 3, '#22c55e');
      } else if (reg === 'flame' && (x + y) % 3 === 0) {
        px(ctx, px0 + 6, py0 + 6, 2, 6, '#ea580c');
      } else if (reg === 'aqua' && x % 2 === 0) {
        px(ctx, px0 + 4, py0 + 13, 2, 3, '#e0f2fe');
        px(ctx, px0 + 11, py0 + 13, 2, 2, '#bae6fd');
      } else if (reg === 'cyber') {
        px(ctx, px0 + 2, py0 + 2, 2, 1, '#fbbf24');
        px(ctx, px0 + 12, py0 + 2, 2, 1, '#fbbf24');
        px(ctx, px0 + 3, py0 + 8, 10, 2, '#14b8a6');
      }
    } else {
      // Side flank ridges: render 1/2 turf terrace + 1/2 beveled rock slope so sides never look like brick walls!
      const isLeftSlope = !hasW || (hasE && (reg === 'holy' || reg === 'aqua'));
      px(ctx, px0, py0, TILE_SIZE, TILE_SIZE, pal.turf);
      if (isLeftSlope) {
        px(ctx, px0, py0, 8, TILE_SIZE, pal.mid);
        px(ctx, px0 + 1, py0, 4, TILE_SIZE, pal.light);
        px(ctx, px0, py0, 1, TILE_SIZE, pal.outline);
        px(ctx, px0 + 7, py0, 2, TILE_SIZE, pal.lip);
        px(ctx, px0 + 9, py0, 1, TILE_SIZE, pal.rim);
      } else {
        px(ctx, px0 + 8, py0, 8, TILE_SIZE, pal.mid);
        px(ctx, px0 + 9, py0, 4, TILE_SIZE, pal.light);
        px(ctx, px0 + 15, py0, 1, TILE_SIZE, pal.outline);
        px(ctx, px0 + 6, py0, 2, TILE_SIZE, pal.lip);
        px(ctx, px0 + 5, py0, 1, TILE_SIZE, pal.rim);
      }
    }
  }

  // Draw detailed stepped climbing stairs with carved rails
  for (const st of stairs) {
    const stairColor =
      st.x0 < 40 && st.y0 < 45
        ? { frame: '#26140e', rail: '#8c4b39', step: '#6e4234', top: '#a86c57' }
        : st.x0 > 55 && st.y0 < 45
          ? { frame: '#0b3332', rail: '#fbbf24', step: '#64748b', top: '#cbd5e1' }
          : st.x0 < 40 && st.y0 > 50
            ? { frame: '#0c4a6e', rail: '#e0f2fe', step: '#bae6fd', top: '#ffffff' }
            : { frame: '#5c3a21', rail: '#e2d8c5', step: '#d6c6ae', top: '#faf6ec' };

    for (let y = st.y0; y <= st.y1; y++) {
      for (let x = st.x0; x <= st.x1; x++) {
        const px0 = x * TILE_SIZE;
        const py0 = y * TILE_SIZE;
        px(ctx, px0, py0, TILE_SIZE, TILE_SIZE, stairColor.frame);

        if (st.dir === 'N') {
          for (let step = 0; step < 4; step++) {
            const sy = py0 + step * 4;
            px(ctx, px0 + 1, sy, TILE_SIZE - 2, 3, stairColor.step);
            px(ctx, px0 + 1, sy, TILE_SIZE - 2, 1, stairColor.top);
          }
          if (x === st.x0) px(ctx, px0, py0, 2, TILE_SIZE, stairColor.rail);
          if (x === st.x1) px(ctx, px0 + TILE_SIZE - 2, py0, 2, TILE_SIZE, stairColor.rail);
        } else {
          for (let step = 0; step < 4; step++) {
            const sx = px0 + step * 4;
            px(ctx, sx, py0 + 1, 3, TILE_SIZE - 2, stairColor.step);
            px(ctx, sx, py0 + 1, 1, TILE_SIZE - 2, stairColor.top);
          }
          if (y === st.y0) px(ctx, px0, py0, TILE_SIZE, 2, stairColor.rail);
          if (y === st.y1) px(ctx, px0, py0 + TILE_SIZE - 2, TILE_SIZE, 2, stairColor.rail);
        }
      }
    }
  }
}
