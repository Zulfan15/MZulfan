import {
  classifyDigiLandAt,
  DIGI_CLIFF_STAIRS,
  DIGI_CLIFF_TILES,
  DIGI_HYDROLOGY,
  tileKey,
} from '../digiMap';
import { TILE_SIZE } from '../sprites';
import { Tile, type TownMap } from '../types';
import { renderFlowerMeadowTile } from '../world/townBiomeRenderer';
import { drawDigiCliffsAndStairs } from './digiOceanAndCoast';

function hashTile(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function pxRect(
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

function isWalkwayTile(map: TownMap, x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= map.w || y >= map.h) return false;
  const t = map.ground[y * map.w + x];
  return t === Tile.PATH || t === Tile.PLAZA || t === Tile.DIRT_PATH || t === Tile.CLIFF_STAIRS;
}

function isBorderTransitionBiome(x: number, y: number, selfRegion: string): boolean {
  for (const [dx, dy] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
    [-2, 0],
    [2, 0],
    [0, -2],
    [0, 2],
  ]) {
    const nb = classifyDigiLandAt(x + dx, y + dy);
    if (nb && nb.region !== selfRegion) return true;
  }
  return false;
}

function meadowColorAt(x: number, y: number, elev: number): string {
  const wave = Math.sin(x * 0.37 + y * 0.23) + Math.cos(x * 0.19 - y * 0.41);
  if (elev >= 2) {
    return wave > 0.45 ? '#7ac952' : wave < -0.45 ? '#66b540' : '#70bf48';
  }
  return wave > 0.45 ? '#6dbd48' : wave < -0.45 ? '#59a639' : '#63b240';
}

function drawSunlitMeadowTile(
  ctx: CanvasRenderingContext2D,
  map: TownMap,
  px: number,
  py: number,
  x: number,
  y: number,
  region: string,
  elev: number
): void {
  ctx.fillStyle = meadowColorAt(x, y, elev);
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

  const gh = Math.abs(x * 19 + y * 37);
  if (gh % 4 === 0) {
    pxRect(ctx, px + 3 + (gh % 6), py + 5 + ((gh >> 2) % 5), 2, 3, '#488f2e');
    pxRect(ctx, px + 5 + (gh % 6), py + 4 + ((gh >> 2) % 5), 1, 3, '#8ce463');
  } else if (gh % 7 === 0) {
    const cx = px + 4 + (gh % 7);
    const cy = py + 6 + (gh % 5);
    pxRect(ctx, cx, cy + 1, 4, 2, '#488f2e');
    pxRect(ctx, cx + 1, cy, 2, 3, '#488f2e');
    pxRect(ctx, cx + 1, cy, 1, 1, '#84d65c');
  }

  const flowerMod = region === 'holy' ? 10 : 14;
  if ((x * 11 + y * 17) % flowerMod === 0) {
    const fc = (x + y) % 4;
    const petal = fc === 0 ? '#fef08a' : fc === 1 ? '#fda4af' : fc === 2 ? '#ffffff' : '#93c5fd';
    pxRect(ctx, px + 5 + (gh % 5), py + 7 + (gh % 4), 2, 2, petal);
    pxRect(ctx, px + 5 + (gh % 5), py + 9 + (gh % 4), 1, 1, '#4d9632');
  }

  // Mossy sanctuary flagstones inlaid atop Yggdrasil Highland plateau
  if (region === 'holy' && elev >= 2 && hashTile(x * 2, y * 3) > 0.76) {
    pxRect(ctx, px + 3, py + 4, 9, 7, '#a8a29e');
    pxRect(ctx, px + 4, py + 5, 7, 5, '#e7e5e4');
    pxRect(ctx, px + 4, py + 5, 3, 2, '#4ade80');
  }

  if (y + 1 < map.h && map.ground[(y + 1) * map.w + x] === Tile.PATH) {
    pxRect(ctx, px, py + TILE_SIZE - 2, TILE_SIZE, 2, '#488f2e');
  }
}

function drawTallGrassTuft(
  ctx: CanvasRenderingContext2D,
  cx: number,
  by: number,
  pal: { root: string; stem: string; blade: string; hi: string; tip: string }
): void {
  pxRect(ctx, cx - 3, by - 1, 6, 2, pal.root);
  pxRect(ctx, cx - 3, by - 3, 2, 2, pal.stem);
  pxRect(ctx, cx - 1, by - 5, 2, 4, pal.stem);
  pxRect(ctx, cx + 1, by - 3, 2, 2, pal.stem);
  pxRect(ctx, cx - 4, by - 5, 2, 3, pal.blade);
  pxRect(ctx, cx - 1, by - 6, 2, 4, pal.blade);
  pxRect(ctx, cx + 2, by - 5, 2, 3, pal.blade);
  pxRect(ctx, cx - 4, by - 6, 2, 2, pal.hi);
  pxRect(ctx, cx - 1, by - 7, 2, 2, pal.hi);
  pxRect(ctx, cx + 2, by - 6, 2, 2, pal.hi);
  pxRect(ctx, cx - 4, by - 6, 1, 1, pal.tip);
  pxRect(ctx, cx, by - 7, 1, 1, pal.tip);
}

function drawOrganicDigiTallGrassTile(
  ctx: CanvasRenderingContext2D,
  map: TownMap,
  px: number,
  py: number,
  x: number,
  y: number,
  region: string,
  elev: number
): void {
  if (region === 'aqua') {
    drawFreezelandSnowTile(ctx, px, py, x, y, elev);
  } else if (region === 'flame') {
    drawVolcanicGroundTile(ctx, px, py, x, y, elev);
  } else if (region === 'cyber') {
    drawZephyrMeadowTile(ctx, map, px, py, x, y, elev);
  } else {
    ctx.fillStyle = meadowColorAt(x, y, elev);
    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
  }

  const isT = (nx: number, ny: number) =>
    nx >= 0 && ny >= 0 && nx < map.w && ny < map.h && map.ground[ny * map.w + nx] === Tile.TALL;

  const n = isT(x, y - 1);
  const s = isT(x, y + 1);
  const w = isT(x - 1, y);
  const e = isT(x + 1, y);

  const bx = px + (w ? 0 : 2);
  const by = py + (n ? 0 : 2);
  const bw = Math.max(8, TILE_SIZE - (w ? 0 : 2) - (e ? 0 : 2));
  const bh = Math.max(8, TILE_SIZE - (n ? 0 : 2) - (s ? 0 : 2));

  const pal =
    region === 'aqua'
      ? {
          bed: '#0e4f70',
          mid: '#196f94',
          root: '#083344',
          stem: '#155e75',
          blade: '#22d3ee',
          hi: '#7dd3fc',
          tip: '#f0f9ff',
        }
      : region === 'flame'
        ? {
            bed: '#3b1e14',
            mid: '#572d1c',
            root: '#24120b',
            stem: '#7c2d12',
            blade: '#c2410c',
            hi: '#fb923c',
            tip: '#fde047',
          }
        : region === 'cyber'
          ? {
              bed: '#0f766e',
              mid: '#14b8a6',
              root: '#134e4a',
              stem: '#0d9488',
              blade: '#2dd4bf',
              hi: '#99f6e4',
              tip: '#f0fdfa',
            }
          : {
              bed: '#25631c',
              mid: '#358227',
              root: '#184712',
              stem: '#25681b',
              blade: '#46a330',
              hi: '#6fd149',
              tip: '#a3ef6b',
            };

  pxRect(ctx, bx, by, bw, bh, pal.bed);
  pxRect(ctx, bx + (w ? 0 : 1), by + (n ? 0 : 1), bw - (w ? 0 : 1) - (e ? 0 : 1), bh - (n ? 0 : 1) - (s ? 0 : 1), pal.mid);

  const minCx = px + (w ? 4 : 6);
  const maxCx = px + (e ? 12 : 10);
  const clamp = (v: number) => Math.max(minCx, Math.min(maxCx, v));
  const p = (x + y) & 1;

  drawTallGrassTuft(ctx, clamp(px + (p === 0 ? 5 : 11)), py + (n ? 7 : 8), pal);
  drawTallGrassTuft(ctx, clamp(px + (p === 0 ? 11 : 5)), py + 11, pal);
  drawTallGrassTuft(ctx, clamp(px + (p === 0 ? 7 : 9)), py + (s ? 15 : 13), pal);
}

function drawNaturalDigiDirtTrail(
  ctx: CanvasRenderingContext2D,
  map: TownMap,
  px: number,
  py: number,
  x: number,
  y: number,
  region: string,
  elev: number
): void {
  const isBaseGrass = region === 'aqua' || region === 'flame' || region === 'cyber';
  const underCol =
    region === 'aqua'
      ? '#dfeffe'
      : region === 'flame'
        ? '#3b2017'
        : region === 'cyber'
          ? '#67c79b'
          : meadowColorAt(x, y, elev);
  ctx.fillStyle = underCol;
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

  const isTrailAt = (nx: number, ny: number) => isWalkwayTile(map, nx, ny);
  const n = isTrailAt(x, y - 1);
  const s = isTrailAt(x, y + 1);
  const w = isTrailAt(x - 1, y);
  const e = isTrailAt(x + 1, y);

  const x0 = w ? 0 : 1;
  const x1 = e ? TILE_SIZE : TILE_SIZE - 1;
  const y0 = n ? 0 : 1;
  const y1 = s ? TILE_SIZE : TILE_SIZE - 1;
  const rw = x1 - x0;
  const rh = y1 - y0;

  const rimCol =
    region === 'aqua' ? '#1e3a5f' : region === 'flame' ? '#24120c' : region === 'cyber' ? '#86b8ad' : '#b3894c';
  const bodyA =
    region === 'aqua' ? '#64748b' : region === 'flame' ? '#70493b' : region === 'cyber' ? '#eef6f3' : '#f2da9e';
  const bodyB =
    region === 'aqua' ? '#52677d' : region === 'flame' ? '#633f32' : region === 'cyber' ? '#e1f0ec' : '#ecd192';
  const hiCol =
    region === 'aqua' ? '#cbd5e1' : region === 'flame' ? '#966654' : region === 'cyber' ? '#ffffff' : '#faeac1';

  pxRect(
    ctx,
    px + Math.max(0, x0 - 1),
    py + Math.max(0, y0 - 1),
    Math.min(TILE_SIZE, rw + 2),
    Math.min(TILE_SIZE, rh + 2),
    rimCol
  );
  const h = Math.abs(x * 23 + y * 41);
  pxRect(ctx, px + x0, py + y0, rw, rh, h % 3 === 0 ? bodyA : bodyB);
  pxRect(ctx, px + 3 + (h % 7), py + 3 + ((h >> 2) % 7), 4, 2, hiCol);
  if (region === 'aqua') {
    // Crisp glacial stone flagstone mortar joints so SW walkways stand out clearly on white snow
    pxRect(ctx, px + 1, py + 7, Math.max(2, rw - 2), 1, '#334155');
    if (x % 2 === 0) pxRect(ctx, px + 7, py + 1, 1, Math.max(2, rh - 2), '#334155');
  } else if (region === 'flame' && h % 5 === 0) {
    // Glowing volcanic ember cinder fleck bordering obsidian approach paths
    pxRect(ctx, px + 1, py + 12, 2, 1, '#ea580c');
    pxRect(ctx, px + 13, py + 3, 2, 1, '#f97316');
  }
  if (h % 4 === 0 && !isBaseGrass) {
    pxRect(ctx, px + 6 + (h % 5), py + 6 + (h % 5), 2, 2, '#9e7a44');
  }

  const drawCornerMask = (flipX: boolean, flipY: boolean) => {
    const rows = [6, 4, 3, 2, 1, 1];
    ctx.fillStyle = rimCol;
    for (let r = 0; r < rows.length; r++) {
      const len = rows[r] + 1;
      const rx = flipX ? px + TILE_SIZE - len : px;
      const ry = flipY ? py + TILE_SIZE - 1 - r : py + r;
      ctx.fillRect(rx, ry, len, 1);
    }
    ctx.fillStyle = underCol;
    for (let r = 0; r < rows.length; r++) {
      const len = rows[r];
      const rx = flipX ? px + TILE_SIZE - len : px;
      const ry = flipY ? py + TILE_SIZE - 1 - r : py + r;
      ctx.fillRect(rx, ry, len, 1);
    }
  };
  if (!n && !w) drawCornerMask(false, false);
  if (!n && !e) drawCornerMask(true, false);
  if (!s && !w) drawCornerMask(false, true);
  if (!s && !e) drawCornerMask(true, true);
}

function drawVolcanicGroundTile(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  x: number,
  y: number,
  elev: number
): void {
  const wave = Math.sin(x * 0.31 + y * 0.27);
  ctx.fillStyle =
    elev >= 2
      ? wave > 0.3
        ? '#5c372a'
        : wave < -0.3
          ? '#46281e'
          : '#502f23'
      : wave > 0.3
        ? '#45261c'
        : wave < -0.3
          ? '#311a13'
          : '#3b2017';
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

  if (isBorderTransitionBiome(x, y, 'flame') && hashTile(x * 5, y) > 0.45) {
    pxRect(ctx, px + 3, py + 4, 4, 3, '#58823c');
    pxRect(ctx, px + 9, py + 9, 4, 3, '#784637');
  }

  const h = hashTile(x, y);
  const nearObsidianApproach = x >= 10 && x <= 35 && y >= 22 && y <= 42;
  if (nearObsidianApproach && h > 0.72) {
    // Glowing branching volcanic magma hairline cracks around Obsidian Citadel grounds
    const dySplit = (x + y) % 2 === 0 ? 4 : 9;
    pxRect(ctx, px + 1, py + dySplit, 12, 2, '#9a3412');
    pxRect(ctx, px + 3, py + dySplit, 7, 1, '#f97316');
    pxRect(ctx, px + 5, py + dySplit, 3, 1, '#fde047');
    pxRect(ctx, px + 7, py + dySplit + 2, 5, 1, '#ea580c');
  } else if (h > 0.7) {
    pxRect(ctx, px + 2, py + 6, 6, 2, '#24120c');
    pxRect(ctx, px + 6, py + 7, 4, 2, '#24120c');
    pxRect(ctx, px + 4, py + 5, 4, 1, '#6e4234');
  } else if (h < 0.22) {
    pxRect(ctx, px + 3, py + 7, 7, 2, '#9a3412');
    pxRect(ctx, px + 5, py + 7, 4, 1, '#f97316');
    if (nearObsidianApproach || elev >= 2) pxRect(ctx, px + 6, py + 7, 2, 1, '#fde047');
  } else if (h > 0.44 && h < 0.57) {
    pxRect(ctx, px + 9, py + 4, 3, 2, '#7c4e3e');
    pxRect(ctx, px + 9, py + 4, 2, 1, '#a1705c');
  }
}

function drawZephyrMeadowTile(
  ctx: CanvasRenderingContext2D,
  map: TownMap,
  px: number,
  py: number,
  x: number,
  y: number,
  elev: number
): void {
  const windWave = Math.sin(x * 0.28 - y * 0.32) + Math.cos((x + y) * 0.19) * 0.5;
  ctx.fillStyle =
    elev >= 2
      ? windWave > 0.35
        ? '#86dfb8'
        : '#72d1a7'
      : windWave > 0.38
        ? '#7ad4a9'
        : windWave < -0.38
          ? '#58ba8f'
          : '#67c79b';
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

  // Subtle diagonal wind-swept pale mint grass tufts & dandelion puffs
  const h = hashTile(x, y);
  if (h > 0.62) {
    pxRect(ctx, px + 3, py + 9, 4, 2, '#3d9973');
    pxRect(ctx, px + 4, py + 7, 5, 2, '#a7f3d0');
    pxRect(ctx, px + 7, py + 6, 3, 1, '#d1fae5');
  } else if (h < 0.18) {
    // Pale alpine wind-stone pebble & white dandelion puff
    pxRect(ctx, px + 5, py + 10, 4, 2, '#cbd5e1');
    pxRect(ctx, px + 6, py + 9, 2, 1, '#f8fafc');
  }

  const mod = (x * 13 + y * 19) % 11;
  if (mod === 0) {
    pxRect(ctx, px + 9, py + 5, 2, 2, '#ffffff');
    pxRect(ctx, px + 8, py + 6, 1, 1, '#7dd3fc');
  } else if (mod === 5) {
    pxRect(ctx, px + 4, py + 5, 2, 2, '#fef08a');
    pxRect(ctx, px + 4, py + 7, 1, 1, '#0d9488');
  }

  if (isBorderTransitionBiome(x, y, 'cyber') && !isWalkwayTile(map, x, y) && hashTile(x, y * 7) > 0.62) {
    pxRect(ctx, px + 2, py + 10, 4, 3, '#58b33c');
  }
}

function drawZephyrFlowerTile(
  ctx: CanvasRenderingContext2D,
  map: TownMap,
  px: number,
  py: number,
  x: number,
  y: number,
  elev: number
): void {
  drawZephyrMeadowTile(ctx, map, px, py, x, y, elev);
  for (const [ox, oy, col] of [
    [3, 4, '#ffffff'],
    [10, 3, '#38bdf8'],
    [6, 10, '#fde047'],
    [12, 11, '#bae6fd'],
  ] as const) {
    pxRect(ctx, px + ox, py + oy + 1, 2, 2, '#0d9488');
    pxRect(ctx, px + ox, py + oy, 3, 2, col);
    pxRect(ctx, px + ox + 1, py + oy - 1, 1, 2, '#ffffff');
  }
}

function drawSkyMarblePlazaTile(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  x: number,
  y: number
): void {
  const alt = (x + y) % 2 === 0;
  ctx.fillStyle = alt ? '#f1f5f9' : '#e2e8f0';
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
  pxRect(ctx, px, py + TILE_SIZE - 1, TILE_SIZE, 1, '#94a3b8');
  pxRect(ctx, px + TILE_SIZE - 1, py, 1, TILE_SIZE, '#94a3b8');
  pxRect(ctx, px, py, TILE_SIZE - 1, 1, '#ffffff');
  pxRect(ctx, px + 2, py + 2, 2, 2, alt ? '#14b8a6' : '#f59e0b');
  pxRect(ctx, px + TILE_SIZE - 4, py + 2, 2, 2, '#99f6e4');
}

function drawGlacialSlatePlazaTile(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  x: number,
  y: number
): void {
  const alt = (x + y) % 2 === 0;
  ctx.fillStyle = alt ? '#334e6f' : '#2a4365';
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
  pxRect(ctx, px, py + TILE_SIZE - 1, TILE_SIZE, 1, '#1e3a5f');
  pxRect(ctx, px + TILE_SIZE - 1, py, 1, TILE_SIZE, '#1e3a5f');
  pxRect(ctx, px, py, TILE_SIZE - 1, 1, '#60a5fa');
  pxRect(ctx, px + 1, py + 1, TILE_SIZE - 2, 1, 'rgba(224, 242, 254, 0.36)');
  if (Math.abs(x - 23) === 8 || Math.abs(y - 78) === 4) {
    pxRect(ctx, px + 2, py + 2, 2, 2, alt ? '#38bdf8' : '#fbbf24');
  }
}

function drawFreezelandSnowTile(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  x: number,
  y: number,
  elev: number
): void {
  const wave = Math.sin(x * 0.28 - y * 0.34);
  ctx.fillStyle =
    elev >= 2
      ? wave > 0.25
        ? '#f5faff'
        : '#e6f3ff'
      : wave > 0.3
        ? '#e9f4ff'
        : wave < -0.3
          ? '#d3e7fc'
          : '#dfeffe';
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

  const h = hashTile(x, y);
  if (h > 0.66) {
    pxRect(ctx, px + 3, py + 9, 8, 2, '#bcdaf7');
    pxRect(ctx, px + 6, py + 8, 5, 1, '#9fc7f0');
    pxRect(ctx, px + 4, py + 7, 4, 1, '#ffffff');
  } else if (h < 0.16) {
    pxRect(ctx, px + 7, py + 5, 2, 2, '#ffffff');
    pxRect(ctx, px + 8, py + 6, 1, 1, '#7dd3fc');
  }

  if (isBorderTransitionBiome(x, y, 'aqua') && hashTile(x * 3, y) > 0.56) {
    pxRect(ctx, px + 10, py + 10, 4, 3, '#72bf52');
  }
}

function drawGoldenBeachTile(
  ctx: CanvasRenderingContext2D,
  map: TownMap,
  px: number,
  py: number,
  x: number,
  y: number,
  elev: number
): void {
  const wave = Math.sin(x * 0.4 + y * 0.25);
  ctx.fillStyle = wave > 0.2 ? '#f4e0aa' : wave < -0.2 ? '#e3c785' : '#edd598';
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

  const h = hashTile(x, y);
  if (h > 0.86) {
    pxRect(ctx, px + 5, py + 8, 3, 2, '#c4a664');
    if (h > 0.94) pxRect(ctx, px + 10, py + 5, 2, 2, '#fb7185');
  } else if (h < 0.12) {
    pxRect(ctx, px + 8, py + 5, 3, 1, '#fdf3d7');
  }

  const wW = x > 0 && map.ground[y * map.w + (x - 1)] === Tile.WATER;
  const wE = x < map.w - 1 && map.ground[y * map.w + (x + 1)] === Tile.WATER;
  const wN = y > 0 && map.ground[(y - 1) * map.w + x] === Tile.WATER;
  const wS = y < map.h - 1 && map.ground[(y + 1) * map.w + x] === Tile.WATER;
  if (wW) pxRect(ctx, px, py, 4, TILE_SIZE, '#cfa861');
  if (wE) pxRect(ctx, px + 12, py, 4, TILE_SIZE, '#cfa861');
  if (wN) pxRect(ctx, px, py, TILE_SIZE, 4, '#cfa861');
  if (wS) pxRect(ctx, px, py + 12, TILE_SIZE, 4, '#cfa861');

  // 4-Way Scalloped Grass Overhang + Smooth 6px Curved Corners where Beach meets Grass!
  const isGr = (nx: number, ny: number) => {
    if (nx < 0 || ny < 0 || nx >= map.w || ny >= map.h) return false;
    const nCls = classifyDigiLandAt(nx, ny);
    if (!nCls || nCls.isBeachSand) return false;
    const gt = map.ground[ny * map.w + nx];
    return gt === Tile.GRASS || gt === Tile.FLOWER || gt === Tile.TALL || gt === Tile.TREE || gt === Tile.DIRT_PATH;
  };
  const grCol = meadowColorAt(x, y, elev);
  const grN = isGr(x, y - 1);
  const grS = isGr(x, y + 1);
  const grW = isGr(x - 1, y);
  const grE = isGr(x + 1, y);
  const shift = (x * 7 + y * 13) & 3;

  if (grN) {
    pxRect(ctx, px, py + 2, TILE_SIZE, 2, '#a67f46');
    pxRect(ctx, px, py, TILE_SIZE, 3, '#3f8a27');
    pxRect(ctx, px, py, TILE_SIZE, 2, grCol);
    for (let gx = shift; gx < TILE_SIZE - 1; gx += 4) {
      pxRect(ctx, px + gx, py + 3, 2, 1, '#3f8a27');
      pxRect(ctx, px + gx, py + 2, 2, 1, grCol);
    }
  }
  if (grS) {
    pxRect(ctx, px, py + 13, TILE_SIZE, 3, '#b0894e');
    pxRect(ctx, px, py + 14, TILE_SIZE, 2, '#3f8a27');
    pxRect(ctx, px, py + 15, TILE_SIZE, 1, grCol);
    for (let gx = (shift + 1) & 3; gx < TILE_SIZE - 1; gx += 4) {
      pxRect(ctx, px + gx, py + 12, 2, 2, '#3f8a27');
      pxRect(ctx, px + gx, py + 13, 2, 2, grCol);
    }
  }
  if (grW) {
    pxRect(ctx, px + 2, py, 2, TILE_SIZE, '#a67f46');
    pxRect(ctx, px, py, 3, TILE_SIZE, '#3f8a27');
    pxRect(ctx, px, py, 2, TILE_SIZE, grCol);
    for (let gy = shift; gy < TILE_SIZE - 1; gy += 4) {
      pxRect(ctx, px + 2, py + gy, 1, 2, grCol);
    }
  }
  if (grE) {
    pxRect(ctx, px + 12, py, 2, TILE_SIZE, '#a67f46');
    pxRect(ctx, px + 13, py, 3, TILE_SIZE, '#3f8a27');
    pxRect(ctx, px + 14, py, 2, TILE_SIZE, grCol);
    for (let gy = (shift + 2) & 3; gy < TILE_SIZE - 1; gy += 4) {
      pxRect(ctx, px + 13, py + gy, 1, 2, grCol);
    }
  }

  const roundBeachGrassCorner = (flipX: boolean, flipY: boolean) => {
    const rows = [6, 4, 3, 2, 1, 1];
    for (const [col, off] of [
      ['#a67f46', 2],
      ['#3f8a27', 1],
      [grCol, 0],
    ] as const) {
      ctx.fillStyle = col;
      for (let r = 0; r < rows.length; r++) {
        const len = rows[r] + off;
        const rx = flipX ? px + TILE_SIZE - len : px;
        const ry = flipY ? py + TILE_SIZE - 1 - r : py + r;
        ctx.fillRect(rx, ry, len, 1);
      }
    }
  };
  if (grN && grW) roundBeachGrassCorner(false, false);
  if (grN && grE) roundBeachGrassCorner(true, false);
  if (grS && grW) roundBeachGrassCorner(false, true);
  if (grS && grE) roundBeachGrassCorner(true, true);
}

function drawRoadCobbleTile(
  ctx: CanvasRenderingContext2D,
  map: TownMap,
  px: number,
  py: number,
  x: number,
  y: number,
  region: string
): void {
  const distToHub = Math.hypot(x - 50, y - 50);
  if (distToHub <= 5.8) {
    ctx.fillStyle = (x + y) % 2 === 0 ? '#f6efe2' : '#ebe0ce';
    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
    pxRect(ctx, px, py + TILE_SIZE - 1, TILE_SIZE, 1, '#c9bba4');
    pxRect(ctx, px + TILE_SIZE - 1, py, 1, TILE_SIZE, '#c9bba4');
    pxRect(ctx, px + 1, py + 1, TILE_SIZE - 2, 1, 'rgba(255,255,255,0.55)');

    if (distToHub >= 3.2 && distToHub <= 4.35) {
      pxRect(ctx, px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4, '#eab308');
      pxRect(ctx, px + 4, py + 4, TILE_SIZE - 8, TILE_SIZE - 8, '#e0f2fe');
      pxRect(ctx, px + 6, py + 6, 4, 4, '#0284c7');
    } else if (Math.abs(x - 50) === 4 && Math.abs(y - 50) === 4) {
      pxRect(ctx, px + 5, py + 5, 6, 6, '#eab308');
      pxRect(ctx, px + 7, py + 7, 2, 2, '#38bdf8');
    }
    return;
  }

  if (region === 'cyber') {
    const nearSky = x >= 80;
    ctx.fillStyle = nearSky
      ? ((x + y) % 2 === 0 ? '#f8fafc' : '#eef6ff')
      : ((x + y) % 2 === 0 ? '#f1f5f9' : '#e2e8f0');
    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
    pxRect(ctx, px, py + TILE_SIZE - 1, TILE_SIZE, 1, nearSky ? '#cbd5e1' : '#94a3b8');
    pxRect(ctx, px + TILE_SIZE - 1, py, 1, TILE_SIZE, nearSky ? '#cbd5e1' : '#94a3b8');
    pxRect(ctx, px + 1, py + 1, TILE_SIZE - 2, 1, '#ffffff');

    // Gilded Wind-Silk Ribbon Runner along East Aether Pass (y === 50)
    if (y === 50 && x >= 61 && x <= 91) {
      pxRect(ctx, px, py + 2, TILE_SIZE, 1, '#fbbf24');
      pxRect(ctx, px, py + 3, TILE_SIZE, 10, nearSky ? '#e0f2fe' : '#ccfbf1');
      pxRect(ctx, px, py + 13, TILE_SIZE, 1, '#fbbf24');
      if (x === 76) {
        // East Crossroads Wind-and-Sakura Compass Medallion
        pxRect(ctx, px + 2, py + 2, 12, 12, '#0f766e');
        pxRect(ctx, px + 3, py + 3, 10, 10, '#fbbf24');
        pxRect(ctx, px + 5, py + 5, 6, 6, '#f8fafc');
        pxRect(ctx, px + 6, py + 6, 4, 4, '#14b8a6');
      } else if (x % 2 === 0) {
        pxRect(ctx, px + 5, py + 5, 6, 6, nearSky ? '#38bdf8' : '#14b8a6');
        pxRect(ctx, px + 6, py + 6, 4, 4, nearSky ? '#fde047' : '#ffffff');
      }
    } else if (x === 76 && y === 49) {
      pxRect(ctx, px + 4, py + 3, 8, 10, '#14b8a6');
      pxRect(ctx, px + 6, py + 4, 4, 6, '#99f6e4');
    } else if (x === 76 && y === 51) {
      pxRect(ctx, px + 4, py + 3, 8, 10, '#db2777');
      pxRect(ctx, px + 6, py + 5, 4, 6, '#fbcfe8');
    } else if (x >= 90 && x <= 96 && y >= 47 && y <= 53 && (x === 90 || y === 47 || y === 53)) {
      if ((x + y) % 2 === 0) pxRect(ctx, px + 6, py + 6, 4, 4, '#fbbf24');
    } else if (x === 50 || y === 50) {
      pxRect(ctx, px + 5, py + 5, 6, 6, '#14b8a6');
      pxRect(ctx, px + 7, py + 7, 2, 2, '#ccfbf1');
    }
  } else if (region === 'pier') {
    ctx.fillStyle = (x + y) % 2 === 0 ? '#ced8e4' : '#b8c5d6';
    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
    pxRect(ctx, px, py + TILE_SIZE - 1, TILE_SIZE, 1, '#64748b');
    pxRect(ctx, px + TILE_SIZE - 1, py, 1, TILE_SIZE, '#64748b');
    pxRect(ctx, px + 1, py + 1, TILE_SIZE - 2, 1, '#f8fafc');

    const onArrivalTerrace = x >= 48 && x <= 52 && y >= 6 && y <= 8;
    if (onArrivalTerrace) {
      if (x === 50 && y === 7) {
        pxRect(ctx, px + 2, py + 2, 12, 12, '#0369a1');
        pxRect(ctx, px + 3, py + 3, 10, 10, '#fbbf24');
        pxRect(ctx, px + 5, py + 5, 6, 6, '#e0f2fe');
        pxRect(ctx, px + 6, py + 6, 4, 4, '#38bdf8');
      } else if ((x === 48 || x === 52) && (y === 6 || y === 8)) {
        pxRect(ctx, px + 4, py + 4, 8, 8, '#eab308');
        pxRect(ctx, px + 6, py + 6, 4, 4, '#38bdf8');
      } else if (x === 50 || y === 7) {
        pxRect(ctx, px + 5, py + 5, 6, 6, '#0284c7');
        pxRect(ctx, px + 7, py + 7, 2, 2, '#e0f2fe');
      }
    } else if (y >= 9 && y <= 38) {
      if (x === 49) {
        pxRect(ctx, px + 2, py, 2, TILE_SIZE, '#0284c7');
        pxRect(ctx, px + 3, py, 1, TILE_SIZE, '#7dd3fc');
      } else if (x === 51) {
        pxRect(ctx, px + 12, py, 2, TILE_SIZE, '#0284c7');
        pxRect(ctx, px + 12, py, 1, TILE_SIZE, '#7dd3fc');
      } else if (x === 50) {
        pxRect(ctx, px + 4, py, 8, TILE_SIZE, '#dbeafe');
        if (y === 11) {
          pxRect(ctx, px + 3, py + 3, 10, 10, '#eab308');
          pxRect(ctx, px + 5, py + 5, 6, 6, '#0284c7');
          pxRect(ctx, px + 7, py + 7, 2, 2, '#ffffff');
        } else if (y % 2 === 0) {
          pxRect(ctx, px + 5, py + 5, 6, 6, '#38bdf8');
          pxRect(ctx, px + 7, py + 7, 2, 2, '#e0f2fe');
        }
      }
    } else if (x === 50 || y === 50) {
      pxRect(ctx, px + 5, py + 5, 6, 6, '#38bdf8');
      pxRect(ctx, px + 7, py + 7, 2, 2, '#e0f2fe');
    }
  } else if (region === 'flame') {
    const nearDark = x <= 18;
    ctx.fillStyle = nearDark
      ? ((x + y) % 2 === 0 ? '#38293b' : '#2b1f30')
      : ((x + y) % 2 === 0 ? '#785a4c' : '#684c40');
    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
    pxRect(ctx, px, py + TILE_SIZE - 1, TILE_SIZE, 1, nearDark ? '#160d1c' : '#3f2a22');
    pxRect(ctx, px + TILE_SIZE - 1, py, 1, TILE_SIZE, nearDark ? '#160d1c' : '#3f2a22');
    pxRect(ctx, px + 1, py + 1, 6, 5, nearDark ? '#4c3852' : '#a18273');
    pxRect(ctx, px + 8, py + 8, 6, 6, nearDark ? '#402e46' : '#8d6c5d');

    if (y === 50 && x >= 8 && x <= 38) {
      pxRect(ctx, px, py + 2, TILE_SIZE, 1, '#475569');
      pxRect(ctx, px, py + 3, TILE_SIZE, 10, '#1f1416');
      pxRect(ctx, px, py + 13, TILE_SIZE, 1, '#475569');
      if (x === 23) {
        // West Crossroads Fire-and-Ice Compass Medallion
        pxRect(ctx, px + 2, py + 2, 12, 12, '#0f172a');
        pxRect(ctx, px + 3, py + 3, 10, 5, '#f97316');
        pxRect(ctx, px + 3, py + 8, 10, 5, '#38bdf8');
        pxRect(ctx, px + 5, py + 5, 6, 6, '#fef08a');
        pxRect(ctx, px + 7, py + 7, 2, 2, '#ffffff');
      } else if (x % 2 === 0) {
        pxRect(ctx, px + 5, py + 5, 6, 6, nearDark ? '#9333ea' : '#f97316');
        pxRect(ctx, px + 6, py + 6, 4, 4, nearDark ? '#d8b4fe' : '#fde047');
      }
    } else if (x === 23 && y === 49) {
      pxRect(ctx, px + 4, py + 3, 8, 10, '#ea580c');
      pxRect(ctx, px + 6, py + 5, 4, 6, '#fef08a');
    } else if (x === 23 && y === 51) {
      pxRect(ctx, px + 4, py + 3, 8, 10, '#0284c7');
      pxRect(ctx, px + 6, py + 5, 4, 6, '#bae6fd');
    } else if (x >= 3 && x <= 9 && y >= 47 && y <= 53 && (x === 9 || y === 47 || y === 53)) {
      if ((x + y) % 2 === 0) pxRect(ctx, px + 6, py + 6, 4, 4, '#a855f7');
    }
  } else if (region === 'aqua') {
    ctx.fillStyle = '#9dbad4';
    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
    pxRect(ctx, px + 1, py + 1, 6, 6, '#e2eef8');
    pxRect(ctx, px + 9, py + 1, 6, 5, '#d6e7f6');
    pxRect(ctx, px + 1, py + 9, 7, 6, '#d6e7f6');
    pxRect(ctx, px + 10, py + 8, 5, 7, '#e2eef8');
  } else {
    ctx.fillStyle = '#c8baa4';
    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
    pxRect(ctx, px + 1, py + 1, 6, 6, '#efe7d6');
    pxRect(ctx, px + 9, py + 1, 6, 5, '#ede4d1');
    pxRect(ctx, px + 1, py + 9, 7, 6, '#ede4d1');
    pxRect(ctx, px + 10, py + 8, 5, 7, '#efe7d6');
    pxRect(ctx, px, py + TILE_SIZE - 1, TILE_SIZE, 1, '#a3937d');
    if (region === 'causeway') {
      if (y >= 63 && y <= 90) {
        if (x === 49) pxRect(ctx, px + 1, py, 2, TILE_SIZE, '#d4af37');
        else if (x === 51) pxRect(ctx, px + 13, py, 2, TILE_SIZE, '#d4af37');
      }
      if (x === 50) {
        pxRect(ctx, px + 2, py, 12, TILE_SIZE, '#991b1b');
        pxRect(ctx, px + 3, py, 10, TILE_SIZE, '#b91c1c');
        pxRect(ctx, px + 2, py, 1, TILE_SIZE, '#fbbf24');
        pxRect(ctx, px + 13, py, 1, TILE_SIZE, '#fbbf24');
        if (y === 67 || y === 71 || y === 78 || y === 85) {
          pxRect(ctx, px + 4, py + 3, 8, 10, '#78350f');
          pxRect(ctx, px + 5, py + 4, 6, 8, '#fde047');
          pxRect(ctx, px + 6, py + 6, 4, 4, '#dc2626');
        } else if (y % 2 === 0) {
          pxRect(ctx, px + 6, py + 6, 4, 4, '#fde047');
        }
      } else if (x >= 48 && x <= 52 && y >= 91 && y <= 93 && (x + y) % 2 === 0 && (x === 48 || x === 52 || y === 92)) {
        pxRect(ctx, px + 5, py + 5, 6, 6, '#fbbf24');
        pxRect(ctx, px + 6, py + 6, 4, 4, '#dc2626');
      }
    }
  }

  const rW = isWalkwayTile(map, x - 1, y);
  const rE = isWalkwayTile(map, x + 1, y);
  const rN = isWalkwayTile(map, x, y - 1);
  const rS = isWalkwayTile(map, x, y + 1);
  const curbCol =
    region === 'flame'
      ? x <= 18
        ? '#581c87'
        : '#2c1711'
      : region === 'cyber'
        ? '#64748b'
        : region === 'pier'
          ? '#475569'
          : '#786954';
  if (!rW) pxRect(ctx, px, py, 1, TILE_SIZE, curbCol);
  if (!rE) pxRect(ctx, px + TILE_SIZE - 1, py, 1, TILE_SIZE, curbCol);
  if (!rN) pxRect(ctx, px, py, TILE_SIZE, 1, curbCol);
  if (!rS) pxRect(ctx, px, py + TILE_SIZE - 1, TILE_SIZE, 1, curbCol);
}

function drawInlandTurquoiseWater(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  x: number,
  y: number
): void {
  const wave = Math.sin(x * 0.5 + y * 0.35);
  ctx.fillStyle = wave > 0.25 ? '#43bced' : wave < -0.25 ? '#31a3d6' : '#3ab0e2';
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

  const h = Math.abs(x * 17 + y * 29);
  if (h % 6 === 0) {
    pxRect(ctx, px + 5 + (h % 5), py + 7 + (h % 4), 4, 3, 'rgba(26, 98, 138, 0.32)');
  }
  if ((x * 3 + y * 7) % 4 === 0) {
    pxRect(ctx, px + 2, py + 4, 7, 1, 'rgba(235, 252, 255, 0.54)');
    pxRect(ctx, px + 7, py + 11, 5, 1, 'rgba(235, 252, 255, 0.54)');
  }
}

function drawBridgeTileByKind(
  ctx: CanvasRenderingContext2D,
  map: TownMap,
  px: number,
  py: number,
  x: number,
  y: number,
  kind: 'stone' | 'basalt' | 'steel' | 'timber'
): void {
  const k = tileKey(x, y);
  // Render water/lava beneath bridge edge margins so bridges feel 2.5D suspended over channels!
  if (kind === 'basalt') {
    pxRect(ctx, px, py, TILE_SIZE, TILE_SIZE, '#c2410c');
  } else if (kind === 'steel' && DIGI_HYDROLOGY.plasmaMoatTiles.has(k)) {
    pxRect(ctx, px, py, TILE_SIZE, TILE_SIZE, '#0ea5e9');
  } else {
    drawInlandTurquoiseWater(ctx, px, py, x, y);
  }

  const bW = classifyDigiLandAt(x - 1, y)?.bridgeKind === kind;
  const bE = classifyDigiLandAt(x + 1, y)?.bridgeKind === kind;
  const bN = classifyDigiLandAt(x, y - 1)?.bridgeKind === kind;
  const bS = classifyDigiLandAt(x, y + 1)?.bridgeKind === kind;

  if (kind === 'stone') {
    pxRect(ctx, px, py, TILE_SIZE, TILE_SIZE, '#7d6e5d');
    pxRect(ctx, px + 1, py + 1, TILE_SIZE - 2, TILE_SIZE - 2, (x + y) % 2 === 0 ? '#efe7d6' : '#e0d5c1');
    if (!bW) {
      pxRect(ctx, px, py, 3, TILE_SIZE, '#a3937e');
      pxRect(ctx, px, py, 2, TILE_SIZE, '#faf5ea');
      if (y % 4 === 0) pxRect(ctx, px, py + 5, 4, 5, '#f59e0b');
    }
    if (!bE) {
      pxRect(ctx, px + TILE_SIZE - 3, py, 3, TILE_SIZE, '#a3937e');
      pxRect(ctx, px + TILE_SIZE - 2, py, 2, TILE_SIZE, '#faf5ea');
      if (y % 4 === 0) pxRect(ctx, px + TILE_SIZE - 4, py + 5, 4, 5, '#f59e0b');
    }
    return;
  }

  if (kind === 'basalt') {
    pxRect(ctx, px + 1, py + 1, TILE_SIZE - 2, TILE_SIZE - 2, '#24130e');
    for (let p = 1; p < TILE_SIZE - 2; p += 4) {
      pxRect(ctx, px + 2, py + p + 1, TILE_SIZE - 4, 2, '#57362b');
    }
    if (!bW) pxRect(ctx, px + 1, py, 2, TILE_SIZE, '#475569');
    if (!bE) pxRect(ctx, px + TILE_SIZE - 3, py, 2, TILE_SIZE, '#475569');
    if (!bN) pxRect(ctx, px, py + 1, TILE_SIZE, 2, '#475569');
    if (!bS) pxRect(ctx, px, py + TILE_SIZE - 3, TILE_SIZE, 2, '#475569');
    pxRect(ctx, px + 2, py + 2, 2, 2, '#f97316');
    return;
  }

  if (kind === 'steel') {
    const isNeSkyDock = x >= 91 && y >= 26 && y <= 28;
    if (isNeSkyDock) {
      // Warm alabaster-marble Sky Dock deck with horizontal teal-and-gold runner & brass corner bollards
      ctx.fillStyle = (x + y) % 2 === 0 ? '#f8fafc' : '#e2e8f0';
      ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
      pxRect(ctx, px, py, 1, TILE_SIZE, '#94a3b8');
      pxRect(ctx, px, py + TILE_SIZE - 1, TILE_SIZE, 1, '#64748b');
      if (y === 27) {
        pxRect(ctx, px, py + 4, TILE_SIZE, 8, '#0f766e');
        pxRect(ctx, px, py + 5, TILE_SIZE, 6, '#14b8a6');
        pxRect(ctx, px, py + 7, TILE_SIZE, 2, '#fde047');
      }
      if (!bN && y === 26) {
        pxRect(ctx, px, py, TILE_SIZE, 2, '#0f766e');
        pxRect(ctx, px, py + 1, TILE_SIZE, 1, '#99f6e4');
        if (x === 91 || x === 94) pxRect(ctx, px + 6, py + 1, 4, 4, '#fbbf24');
      }
      if (!bS && y === 28) {
        pxRect(ctx, px, py + TILE_SIZE - 2, TILE_SIZE, 2, '#0f766e');
        pxRect(ctx, px, py + TILE_SIZE - 3, TILE_SIZE, 1, '#64748b');
        if (x === 91 || x === 94) pxRect(ctx, px + 6, py + TILE_SIZE - 5, 4, 4, '#fbbf24');
      }
      return;
    }

    // Airy Ivory-Marble & Turquoise-Gold Wind-Arch Bridge spanning Mirror Lake East
    pxRect(ctx, px + 1, py + 1, TILE_SIZE - 2, TILE_SIZE - 2, '#cbd5e1');
    pxRect(ctx, px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4, (x + y) % 2 === 0 ? '#f8fafc' : '#e2e8f0');
    pxRect(ctx, px + 6, py + 2, 4, TILE_SIZE - 4, '#99f6e4');
    pxRect(ctx, px + 7, py + 3, 2, TILE_SIZE - 6, '#14b8a6');
    if (!bW) {
      pxRect(ctx, px + 1, py, 2, TILE_SIZE, '#f8fafc');
      if (y % 4 === 0) pxRect(ctx, px + 1, py + 5, 3, 4, '#fbbf24');
    }
    if (!bE) {
      pxRect(ctx, px + TILE_SIZE - 3, py, 2, TILE_SIZE, '#f8fafc');
      if (y % 4 === 0) pxRect(ctx, px + TILE_SIZE - 4, py + 5, 3, 4, '#fbbf24');
    }
    if (!bN) pxRect(ctx, px, py + 1, TILE_SIZE, 2, '#ffffff');
    if (!bS) pxRect(ctx, px, py + TILE_SIZE - 3, TILE_SIZE, 2, '#cbd5e1');
    return;
  }

  // Sleek 2.5D Cedar Timber Bridge with handrails & submerged pilings!
  const isVertical = bN || bS || (!bW && !bE);
  if (isVertical) {
    pxRect(ctx, px + 1, py, TILE_SIZE - 2, TILE_SIZE, '#4a2e18');
    for (let p = 0; p < 4; p++) {
      pxRect(ctx, px + 3, py + p * 4 + 1, TILE_SIZE - 6, 3, p % 2 === 0 ? '#b37024' : '#945819');
      pxRect(ctx, px + 4, py + p * 4 + 1, TILE_SIZE - 8, 1, '#d6903a');
    }
    if (!bW) {
      pxRect(ctx, px + 1, py, 2, TILE_SIZE, '#5c3a21');
      pxRect(ctx, px + 1, py + 2, 3, 4, '#3a200d');
    }
    if (!bE) {
      pxRect(ctx, px + TILE_SIZE - 3, py, 2, TILE_SIZE, '#5c3a21');
      pxRect(ctx, px + TILE_SIZE - 4, py + 2, 3, 4, '#3a200d');
    }
  } else {
    pxRect(ctx, px, py + 1, TILE_SIZE, TILE_SIZE - 2, '#4a2e18');
    for (let p = 0; p < 4; p++) {
      pxRect(ctx, px + p * 4 + 1, py + 3, 3, TILE_SIZE - 6, p % 2 === 0 ? '#b37024' : '#945819');
      pxRect(ctx, px + p * 4 + 1, py + 4, 1, TILE_SIZE - 8, '#d6903a');
    }
    if (!bN) {
      pxRect(ctx, px, py + 1, TILE_SIZE, 2, '#5c3a21');
      pxRect(ctx, px + 2, py + 1, 4, 3, '#3a200d');
    }
    if (!bS) {
      pxRect(ctx, px, py + TILE_SIZE - 3, TILE_SIZE, 2, '#5c3a21');
      pxRect(ctx, px + 2, py + TILE_SIZE - 4, 4, 3, '#3a200d');
    }
  }

  if (DIGI_HYDROLOGY.frozenDockTiles.has(k) && (!bW || !bE)) {
    pxRect(ctx, !bW ? px + 1 : px + TILE_SIZE - 4, py + 1, 3, 2, '#f0f9ff');
  }

  // Submerged bridge drop shadow & post south of span when over open water
  if (!bS && y + 1 < map.h && map.ground[(y + 1) * map.w + x] === Tile.WATER) {
    pxRect(ctx, px + 2, py + TILE_SIZE, TILE_SIZE - 4, 3, 'rgba(12, 48, 78, 0.36)');
    if (!bW || !bE) {
      pxRect(ctx, !bW ? px + 2 : px + TILE_SIZE - 5, py + TILE_SIZE - 1, 3, 4, '#3f2410');
    }
  }
}

/**
 * Post-terrain smoothness pass eliminating 16x16 grid elbows across inland rivers, Mirror Lake,
 * Frozen Ice-Lake, dirt footpaths (`Tile.DIRT_PATH`), and cobblestone lanes (`Tile.PATH`)!
 */
function renderDigiWaterbankRimsAndSmoothFillets(ctx: CanvasRenderingContext2D, map: TownMap): void {
  const isInlandWater = (nx: number, ny: number) => {
    if (nx < 0 || ny < 0 || nx >= map.w || ny >= map.h) return false;
    const k = tileKey(nx, ny);
    return (
      DIGI_HYDROLOGY.mirrorLakeTiles.has(k) ||
      DIGI_HYDROLOGY.lotusRiverTiles.has(k) ||
      DIGI_HYDROLOGY.frozenLakeTiles.has(k)
    );
  };

  for (let y = 1; y < map.h - 1; y++) {
    for (let x = 1; x < map.w - 1; x++) {
      const k = tileKey(x, y);
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;
      const t = map.ground[y * map.w + x];
      const cls = classifyDigiLandAt(x, y);

      // 1. Inland Waterbank Rims + 4-Way Curved Shore Corners
      if (t === Tile.WATER && isInlandWater(x, y)) {
        const isFrozen = DIGI_HYDROLOGY.frozenLakeTiles.has(k);
        const surfCol = isFrozen ? '#e0f2fe' : '#63b240';
        const rimCol = isFrozen ? '#38bdf8' : '#7d5830';
        const topRim = isFrozen ? '#f8fafc' : '#b58856';

        const landAt = (nx: number, ny: number) => {
          if (isInlandWater(nx, ny)) return false;
          if (classifyDigiLandAt(nx, ny)?.bridgeKind) return false;
          const nt = map.ground[ny * map.w + nx];
          return nt !== Tile.WATER && nt !== Tile.WATERFALL;
        };

        const landN = landAt(x, y - 1);
        const landS = landAt(x, y + 1);
        const landW = landAt(x - 1, y);
        const landE = landAt(x + 1, y);

        if (landN) {
          pxRect(ctx, px, py, TILE_SIZE, 2, topRim);
          pxRect(ctx, px, py + 2, TILE_SIZE, 2, rimCol);
          pxRect(ctx, px + 1, py + 4, TILE_SIZE - 2, 1, 'rgba(235, 252, 255, 0.78)');
        }
        if (landS) {
          pxRect(ctx, px + 1, py + 12, TILE_SIZE - 2, 1, 'rgba(235, 252, 255, 0.65)');
          pxRect(ctx, px, py + 13, TILE_SIZE, 3, rimCol);
        }
        if (landW) {
          pxRect(ctx, px, py, 2, TILE_SIZE, topRim);
          pxRect(ctx, px + 2, py, 1, TILE_SIZE, 'rgba(235, 252, 255, 0.68)');
        }
        if (landE) {
          pxRect(ctx, px + 13, py, 1, TILE_SIZE, 'rgba(235, 252, 255, 0.65)');
          pxRect(ctx, px + 14, py, 2, TILE_SIZE, rimCol);
        }

        const roundWaterCorner = (flipX: boolean, flipY: boolean) => {
          const rows = [7, 5, 4, 3, 2, 1, 1];
          for (const [col, off] of [
            ['rgba(235, 252, 255, 0.8)', 2],
            [rimCol, 1],
            [surfCol, -1],
          ] as const) {
            ctx.fillStyle = col;
            for (let r = 0; r < rows.length - (off < 0 ? 1 : 0); r++) {
              const len = Math.max(1, rows[r] + off);
              const rx = flipX ? px + TILE_SIZE - len : px;
              const ry = flipY ? py + TILE_SIZE - 1 - r : py + r;
              ctx.fillRect(rx, ry, len, 1);
            }
          }
        };

        if (landN && landW) roundWaterCorner(false, false);
        if (landN && landE) roundWaterCorner(true, false);
        if (landS && landW) roundWaterCorner(false, true);
        if (landS && landE) roundWaterCorner(true, true);
        continue;
      }

      // 2. Smooth 45° Diagonal Fillets on Floor Elbows flanking Winding Trails (`Tile.DIRT_PATH`) & Cobble (`Tile.PATH`)
      if ((t === Tile.GRASS || (t === Tile.SAND && (cls?.region === 'aqua' || cls?.region === 'flame'))) && cls) {
        const isD = (nx: number, ny: number) => map.ground[ny * map.w + nx] === Tile.DIRT_PATH;
        const dN = isD(x, y - 1);
        const dS = isD(x, y + 1);
        const dW = isD(x - 1, y);
        const dE = isD(x + 1, y);

        const drawDiagFillet = (flipX: boolean, flipY: boolean, bodyCol: string, rimCol: string) => {
          const rows = [7, 5, 4, 3, 2, 1, 1];
          ctx.fillStyle = rimCol;
          for (let r = 0; r < rows.length; r++) {
            const len = rows[r] + 1;
            const rx = flipX ? px + TILE_SIZE - len : px;
            const ry = flipY ? py + TILE_SIZE - 1 - r : py + r;
            ctx.fillRect(rx, ry, len, 1);
          }
          ctx.fillStyle = bodyCol;
          for (let r = 0; r < rows.length - 1; r++) {
            const len = Math.max(1, rows[r] - 1);
            const rx = flipX ? px + TILE_SIZE - len : px;
            const ry = flipY ? py + TILE_SIZE - 1 - r : py + r;
            ctx.fillRect(rx, ry, len, 1);
          }
        };

        const trailBody =
          cls.region === 'cyber'
            ? '#e1f0ec'
            : cls.region === 'aqua'
              ? '#52677d'
              : cls.region === 'flame'
                ? '#633f32'
                : '#ecd192';
        const trailRim =
          cls.region === 'cyber'
            ? '#86b8ad'
            : cls.region === 'aqua'
              ? '#1e3a5f'
              : cls.region === 'flame'
                ? '#24120c'
                : '#b3894c';
        if (dN && dW && isD(x - 1, y - 1)) drawDiagFillet(false, false, trailBody, trailRim);
        if (dN && dE && isD(x + 1, y - 1)) drawDiagFillet(true, false, trailBody, trailRim);
        if (dS && dW && isD(x - 1, y + 1)) drawDiagFillet(false, true, trailBody, trailRim);
        if (dS && dE && isD(x + 1, y + 1)) drawDiagFillet(true, true, trailBody, trailRim);
      }
    }
  }
}

/**
 * Draws biome land turf, organic tall grass, flowerbeds, winding dirt trails, Digi-Crest cobble,
 * File City Digi-Farm, curved hydrology/bridges, sub-tile transitions, and 3D Stepped Cliffs.
 */
export function drawDigiTerrainAndWater(ctx: CanvasRenderingContext2D, map: TownMap): void {
  for (let y = 0; y < map.h; y++) {
    for (let x = 0; x < map.w; x++) {
      const idx = y * map.w + x;
      const t = map.ground[idx];
      const k = tileKey(x, y);
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;
      const cls = classifyDigiLandAt(x, y);

      if (t === Tile.WATER) {
        if (DIGI_HYDROLOGY.frozenLakeTiles.has(k)) {
          // Gleaming mirror-like sapphire crystal frozen pond in SE Freezeland
          pxRect(ctx, px, py, TILE_SIZE, TILE_SIZE, '#7dd3fc');
          pxRect(ctx, px + 1, py + 1, TILE_SIZE - 2, TILE_SIZE - 2, (x + y) % 2 === 0 ? '#bae6fd' : '#93c5fd');
          pxRect(ctx, px + 3, py + 4, 9, 4, '#38bdf8');
          pxRect(ctx, px + 2, py + 2, 10, 2, '#e0f2fe');
          pxRect(ctx, px + 4, py + 10, 7, 2, '#ffffff');
          if ((x + y) % 2 === 0) pxRect(ctx, px + 10, py + 3, 4, 2, '#ffffff');
          if (!DIGI_HYDROLOGY.frozenLakeTiles.has(tileKey(x, y - 1))) pxRect(ctx, px, py, TILE_SIZE, 2, '#0369a1');
          if (!DIGI_HYDROLOGY.frozenLakeTiles.has(tileKey(x, y + 1))) pxRect(ctx, px, py + TILE_SIZE - 2, TILE_SIZE, 2, '#0284c7');
        } else if (
          DIGI_HYDROLOGY.mirrorLakeTiles.has(k) ||
          DIGI_HYDROLOGY.lotusRiverTiles.has(k)
        ) {
          drawInlandTurquoiseWater(ctx, px, py, x, y);
          if (DIGI_HYDROLOGY.lotusRiverTiles.has(k) && hashTile(x * 7, y) > 0.78) {
            pxRect(ctx, px + 5, py + 5, 6, 5, '#15803d');
            pxRect(ctx, px + 6, py + 6, 4, 3, '#22c55e');
            pxRect(ctx, px + 7, py + 6, 2, 2, '#fbcfe8');
            pxRect(ctx, px + 7, py + 7, 1, 1, '#f43f5e');
          }
        }
        continue;
      }

      if (DIGI_HYDROLOGY.lavaTiles.has(k)) {
        pxRect(ctx, px, py, TILE_SIZE, TILE_SIZE, '#c2410c');
        pxRect(ctx, px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4, '#f97316');
        if ((x + y) % 2 === 0) pxRect(ctx, px + 5, py + 6, 5, 4, '#fde047');
        if (!DIGI_HYDROLOGY.lavaTiles.has(tileKey(x, y - 1))) pxRect(ctx, px, py, TILE_SIZE, 3, '#2b1008');
        if (!DIGI_HYDROLOGY.lavaTiles.has(tileKey(x, y + 1))) pxRect(ctx, px, py + TILE_SIZE - 2, TILE_SIZE, 2, '#2b1008');
        if (!DIGI_HYDROLOGY.lavaTiles.has(tileKey(x - 1, y))) pxRect(ctx, px, py, 2, TILE_SIZE, '#2b1008');
        if (!DIGI_HYDROLOGY.lavaTiles.has(tileKey(x + 1, y))) pxRect(ctx, px + TILE_SIZE - 2, py, 2, TILE_SIZE, '#2b1008');
        continue;
      }

      if (DIGI_HYDROLOGY.plasmaMoatTiles.has(k)) {
        pxRect(ctx, px, py, TILE_SIZE, TILE_SIZE, '#082f49');
        pxRect(ctx, px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4, '#0ea5e9');
        pxRect(ctx, px + 4, py + 5, TILE_SIZE - 8, 2, '#67e8f9');
        pxRect(ctx, px + 4, py + 10, TILE_SIZE - 8, 2, '#e0f2fe');
        if (!DIGI_HYDROLOGY.plasmaMoatTiles.has(tileKey(x, y - 1))) pxRect(ctx, px, py, TILE_SIZE, 2, '#0f172a');
        if (!DIGI_HYDROLOGY.plasmaMoatTiles.has(tileKey(x - 1, y))) pxRect(ctx, px, py, 2, TILE_SIZE, '#1e293b');
        continue;
      }

      if (t === Tile.WATERFALL) {
        if (DIGI_HYDROLOGY.lavaWaterfalls.has(k)) {
          pxRect(ctx, px, py, TILE_SIZE, TILE_SIZE, '#9a3412');
          pxRect(ctx, px + 2, py, TILE_SIZE - 4, TILE_SIZE, '#f97316');
          pxRect(ctx, px + 5, py + 1, 3, 13, '#fef08a');
          pxRect(ctx, px + 10, py + 3, 2, 11, '#fde047');
        } else {
          pxRect(
            ctx,
            px,
            py,
            TILE_SIZE,
            TILE_SIZE,
            DIGI_HYDROLOGY.frostWaterfalls.has(k) ? '#7dd3fc' : '#22a6e0'
          );
          pxRect(ctx, px + 2, py, TILE_SIZE - 4, TILE_SIZE, '#bae6fd');
          pxRect(ctx, px + 4, py + 1, 2, 13, '#f0f9ff');
          pxRect(ctx, px + 9, py + 2, 3, 12, '#ffffff');
          pxRect(ctx, px + 1, py + TILE_SIZE - 3, TILE_SIZE - 2, 3, '#f0f9ff');
        }
        continue;
      }

      if (t === Tile.CLIFF || t === Tile.CLIFF_STAIRS) {
        if (cls) {
          if (cls.region === 'flame') drawVolcanicGroundTile(ctx, px, py, x, y, cls.elevation);
          else if (cls.region === 'cyber') drawZephyrMeadowTile(ctx, map, px, py, x, y, cls.elevation);
          else if (cls.region === 'aqua') drawFreezelandSnowTile(ctx, px, py, x, y, cls.elevation);
          else drawSunlitMeadowTile(ctx, map, px, py, x, y, cls.region, cls.elevation);
        }
        continue;
      }

      if (t === Tile.TREE) {
        const reg = cls?.region ?? 'holy';
        pxRect(
          ctx,
          px,
          py,
          TILE_SIZE,
          TILE_SIZE,
          reg === 'flame' ? '#24120d' : reg === 'aqua' ? '#0e3c57' : '#285e22'
        );
        continue;
      }

      if (cls?.bridgeKind) {
        drawBridgeTileByKind(ctx, map, px, py, x, y, cls.bridgeKind);
        continue;
      }

      if (t === Tile.TALL && cls) {
        drawOrganicDigiTallGrassTile(ctx, map, px, py, x, y, cls.region, cls.elevation);
        continue;
      }

      if (t === Tile.FLOWER) {
        if (cls?.region === 'cyber') {
          drawZephyrFlowerTile(ctx, map, px, py, x, y, cls.elevation);
        } else {
          renderFlowerMeadowTile(ctx, px, py, x, y);
        }
        continue;
      }

      if (t === Tile.DIRT_PATH && cls) {
        drawNaturalDigiDirtTrail(ctx, map, px, py, x, y, cls.region, cls.elevation);
        continue;
      }

      if (cls?.isPlazaCobble || t === Tile.PATH) {
        drawRoadCobbleTile(ctx, map, px, py, x, y, cls?.region ?? 'city');
        continue;
      }

      if (cls?.isBeachSand) {
        drawGoldenBeachTile(ctx, map, px, py, x, y, cls.elevation);
        continue;
      }

      if (cls?.region === 'flame') {
        drawVolcanicGroundTile(ctx, px, py, x, y, cls.elevation);
      } else if (cls?.region === 'aqua' && t === Tile.PLAZA) {
        drawGlacialSlatePlazaTile(ctx, px, py, x, y);
      } else if (cls?.region === 'aqua') {
        drawFreezelandSnowTile(ctx, px, py, x, y, cls.elevation);
      } else if (cls?.region === 'cyber' && t === Tile.PLAZA) {
        drawSkyMarblePlazaTile(ctx, px, py, x, y);
      } else if (cls?.region === 'cyber') {
        drawZephyrMeadowTile(ctx, map, px, py, x, y, cls.elevation);
      } else if (t === Tile.PLAZA) {
        drawSkyMarblePlazaTile(ctx, px, py, x, y);
      } else {
        drawSunlitMeadowTile(ctx, map, px, py, x, y, cls?.region ?? 'city', cls?.elevation ?? 1);
      }
    }
  }

  // Smooth riverbanks, ice shelves & 45° trail fillets across the terrain grid
  renderDigiWaterbankRimsAndSmoothFillets(ctx, map);

  // Draw File City Digi-Farm soil beds with classic Digi-Meat & Berry crops
  for (let y = 43; y <= 45; y++) {
    for (let x = 40; x <= 44; x++) {
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;
      pxRect(ctx, px + 1, py + 1, TILE_SIZE - 2, TILE_SIZE - 2, '#5c3a21');
      pxRect(ctx, px + 2, py + 3, TILE_SIZE - 4, 4, '#3e2514');
      pxRect(ctx, px + 2, py + 10, TILE_SIZE - 4, 4, '#3e2514');

      if ((x + y) % 2 === 0 && x < 44) {
        pxRect(ctx, px + 6, py + 2, 4, 2, '#f8fafc');
        pxRect(ctx, px + 4, py + 4, 8, 5, '#e11d48');
        pxRect(ctx, px + 5, py + 4, 4, 2, '#fb7185');
        pxRect(ctx, px + 3, py + 8, 10, 2, '#16a34a');
      } else if (x < 44) {
        pxRect(ctx, px + 4, py + 3, 5, 4, '#15803d');
        pxRect(ctx, px + 6, py + 4, 2, 2, '#38bdf8');
        pxRect(ctx, px + 9, py + 9, 5, 4, '#22c55e');
        pxRect(ctx, px + 11, py + 10, 2, 2, '#f43f5e');
      }
    }
  }

  // Draw 3D Pixel-Art Cliffs & Stairways over plateau edges
  drawDigiCliffsAndStairs(ctx, map, DIGI_CLIFF_TILES, DIGI_CLIFF_STAIRS);
}
