import { TILE_SIZE } from '../sprites';
import {
  KINGDOM_MARKET_STALLS,
  KINGDOM_PROPS,
} from '../kingdomMap';
import {
  drawCastShadowRect,
  drawGroundShadow,
  drawPixelEllipse,
  hash2,
  pxRect,
} from '../skyCastle/skyCastleArtHelpers';
import {
  drawDetailedMarketStall,
  drawExcaliburShrineMonument,
  drawPlazaStoneBench,
  drawPlazaStreetLanterns,
  drawRoyalCastleMonument,
  drawRoyalChapelMonument,
  renderKingdomOverheads,
} from './kingdomMonuments';
import {
  drawArcheryTargetStand,
  drawArmoredSparringDummy,
  drawBanneredTiltRail,
  drawGriffinTavernDistrict,
  drawJoustingArenaDistrict,
  drawMageTowerDistrict,
  drawRoyalBarracksDistrict,
  drawRoyalBlacksmithDistrict,
} from './kingdomDistricts';

export { renderKingdomOverheads };

const T = TILE_SIZE;
const STONE_OUT = '#2d241e';
const STONE_HI = '#f5eedc';
const STONE_LIT = '#e8dcc4';
const STONE_MID = '#d1c2a5';
const STONE_SHADE = '#8f7f67';
const GOLD_MID = '#e5b84b';
const GOLD_HI = '#fde047';
const OAK_MID = '#82491f';
const OAK_DARK = '#593012';
const OAK_DEEP = '#381d0b';

// ═══════════════════════════════════════════════════════════════
// 2. CLUSTERED PIXEL-ART OAK, PINE, BUSHES & MOSSY ROCKS (2.5D)
// ═══════════════════════════════════════════════════════════════

function drawClusterOakTree(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  seed = 1,
  scale = 1
): void {
  const s = Math.max(0.8, Math.min(1.25, scale));
  const ox = ((seed % 3) - 1) * 2;
  const oy = (((seed >>> 2) % 3) - 1);
  drawGroundShadow(ctx, cx + Math.round(3 * s), baseY - 1, Math.round(18 * s), Math.round(7 * s), 0.34);

  // Gnarled oak trunk & root flare
  const th = Math.round(14 * s);
  pxRect(ctx, cx - 4, baseY - th, 8, th - 1, '#3b2110');
  pxRect(ctx, cx - 3, baseY - th + 1, 4, th - 2, '#6d4121');
  pxRect(ctx, cx - 6, baseY - 3, 12, 3, '#271509');
  pxRect(ctx, cx - 5, baseY - 2, 4, 2, '#5c3416');

  const pal =
    seed % 3 === 0
      ? { out: '#0b1f10', dark: '#1c4a21', mid: '#2f6f2e', lit: '#499842', hi: '#6fc35b' }
      : seed % 3 === 1
        ? { out: '#0d2212', dark: '#215426', mid: '#387e35', lit: '#56a84a', hi: '#7ed164' }
        : { out: '#0d1e10', dark: '#1e461f', mid: '#326d29', lit: '#4b9238', hi: '#72ba54' };

  const lobes = [
    { x: cx - Math.round(8 * s) + ox, y: baseY - Math.round(21 * s) + oy, rx: Math.round(9 * s), ry: Math.round(7 * s) },
    { x: cx + Math.round(8 * s), y: baseY - Math.round(20 * s), rx: Math.round(8 * s), ry: Math.round(7 * s) },
    { x: cx - Math.round(1 * s), y: baseY - Math.round(28 * s) + oy, rx: Math.round(11 * s), ry: Math.round(9 * s) },
    { x: cx - Math.round(3 * s) + ox, y: baseY - Math.round(16 * s), rx: Math.round(10 * s), ry: Math.round(6 * s) },
    { x: cx + Math.round(5 * s), y: baseY - Math.round(26 * s), rx: Math.round(8 * s), ry: Math.round(6 * s) },
  ];
  for (const lb of lobes) {
    drawPixelEllipse(ctx, lb.x, lb.y, lb.rx + 1, lb.ry + 1, pal.out);
  }
  for (const lb of lobes) {
    drawPixelEllipse(ctx, lb.x, lb.y, lb.rx, lb.ry, pal.dark);
  }
  drawPixelEllipse(ctx, cx - Math.round(6 * s) + ox, baseY - Math.round(22 * s), Math.round(7 * s), Math.round(5 * s), pal.mid);
  drawPixelEllipse(ctx, cx + Math.round(5 * s), baseY - Math.round(22 * s), Math.round(6 * s), Math.round(4 * s), pal.mid);
  drawPixelEllipse(ctx, cx - Math.round(1 * s), baseY - Math.round(29 * s) + oy, Math.round(9 * s), Math.round(6 * s), pal.lit);
  drawPixelEllipse(ctx, cx - Math.round(4 * s) + ox, baseY - Math.round(31 * s) + oy, Math.round(6 * s), Math.round(4 * s), pal.hi);
  drawPixelEllipse(ctx, cx - Math.round(8 * s) + ox, baseY - Math.round(24 * s), Math.round(4 * s), Math.round(3 * s), pal.hi);
}

function drawLayeredPineTree(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  seed = 1,
  scale = 1
): void {
  const s = Math.max(0.8, Math.min(1.25, scale));
  drawGroundShadow(ctx, cx + Math.round(2 * s), baseY - 1, Math.round(14 * s), Math.round(6 * s), 0.34);
  pxRect(ctx, cx - 3, baseY - 10, 6, 9, '#2b180b');
  pxRect(ctx, cx - 2, baseY - 10, 3, 9, '#57331a');

  const tiers = [
    { top: baseY - Math.round(22 * s), w: Math.round(26 * s), h: Math.round(13 * s) },
    { top: baseY - Math.round(31 * s), w: Math.round(20 * s), h: Math.round(12 * s) },
    { top: baseY - Math.round(40 * s), w: Math.round(14 * s), h: Math.round(11 * s) },
  ];
  for (let i = 0; i < tiers.length; i++) {
    const tr = tiers[i];
    const half = Math.floor(tr.w / 2);
    for (let r = 0; r < tr.h; r++) {
      const notch = (r + seed) % 4 === 3 && r > 2 ? 1 : 0;
      const hw = Math.max(1, Math.round((r / Math.max(1, tr.h - 1)) * half) - notch);
      const y = tr.top + r;
      pxRect(ctx, cx - hw - 1, y, hw * 2 + 2, 1, '#09190d');
      pxRect(ctx, cx - hw, y, hw * 2, 1, '#194221');
      pxRect(ctx, cx - hw, y, Math.max(1, Math.floor(hw * 1.1)), 1, i === 2 ? '#3a8438' : '#2a682e');
      if (r < tr.h - 3) {
        pxRect(ctx, cx - hw + 1, y, Math.max(1, Math.floor(hw * 0.48)), 1, '#58a84f');
      }
    }
    pxRect(ctx, cx - half + 2, tr.top + tr.h - 1, 3, 2, '#133219');
    pxRect(ctx, cx + half - 5, tr.top + tr.h - 1, 3, 2, '#133219');
  }
}

function drawForestBushCluster(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  seed = 1
): void {
  drawGroundShadow(ctx, cx + 1, baseY, 10, 4, 0.28);
  drawPixelEllipse(ctx, cx - 4, baseY - 4, 6, 5, '#0b1f10');
  drawPixelEllipse(ctx, cx + 4, baseY - 4, 6, 4, '#0b1f10');
  drawPixelEllipse(ctx, cx, baseY - 7, 6, 5, '#0b1f10');

  drawPixelEllipse(ctx, cx - 4, baseY - 4, 5, 4, '#1f4f24');
  drawPixelEllipse(ctx, cx + 4, baseY - 4, 5, 3, '#2b662b');
  drawPixelEllipse(ctx, cx, baseY - 7, 5, 4, '#3f8a3d');
  drawPixelEllipse(ctx, cx - 2, baseY - 8, 3, 2, '#68be5a');
  if (seed % 3 === 0) {
    pxRect(ctx, cx - 5, baseY - 6, 2, 2, '#fde047');
    pxRect(ctx, cx + 2, baseY - 8, 2, 2, '#f43f5e');
  }
}

function drawMossyBoulder(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  seed = 1
): void {
  drawGroundShadow(ctx, cx + 2, baseY, 9, 4, 0.3);
  drawPixelEllipse(ctx, cx, baseY - 4, 8, 5, STONE_OUT);
  drawPixelEllipse(ctx, cx, baseY - 4, 7, 4, STONE_SHADE);
  drawPixelEllipse(ctx, cx - 2, baseY - 5, 5, 3, STONE_MID);
  pxRect(ctx, cx - 4, baseY - 7, 4, 2, STONE_HI);
  if (seed % 2 === 0) {
    pxRect(ctx, cx - 5, baseY - 6, 4, 3, '#2d6825');
    pxRect(ctx, cx - 4, baseY - 6, 2, 2, '#519442');
  }
}

function drawSlenderGardenTree(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  golden = false
): void {
  drawGroundShadow(ctx, cx + 2, baseY, 8, 3, 0.3);
  pxRect(ctx, cx - 2, baseY - 8, 4, 8, OAK_DEEP);
  pxRect(ctx, cx - 1, baseY - 8, 2, 8, OAK_MID);
  const pal = golden
    ? { out: '#38250b', dark: '#a16207', mid: '#ca8a04', lit: '#eab308', hi: '#fde047' }
    : { out: '#0b1f10', dark: '#17421f', mid: '#26682c', lit: '#3f8f42', hi: '#6fc35b' };
  const tiers = [
    { dy: 14, rx: 8, ry: 7 },
    { dy: 22, rx: 7, ry: 7 },
    { dy: 29, rx: 5, ry: 6 },
    { dy: 35, rx: 3, ry: 4 },
  ];
  for (const t of tiers) {
    drawPixelEllipse(ctx, cx, baseY - t.dy, t.rx + 1, t.ry + 1, pal.out);
    drawPixelEllipse(ctx, cx, baseY - t.dy, t.rx, t.ry, pal.dark);
    drawPixelEllipse(ctx, cx - 1, baseY - t.dy - 1, Math.max(1, t.rx - 2), Math.max(1, t.ry - 2), pal.mid);
    drawPixelEllipse(ctx, cx - 2, baseY - t.dy - 2, Math.max(1, t.rx - 3), Math.max(1, t.ry - 3), pal.lit);
  }
  pxRect(ctx, cx - 2, baseY - 37, 3, 3, pal.hi);
}

function drawMiniGardenFountain(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
  drawGroundShadow(ctx, cx + 2, cy + 3, 16, 9, 0.3);
  drawPixelEllipse(ctx, cx, cy, 15, 10, STONE_OUT);
  drawPixelEllipse(ctx, cx, cy - 1, 14, 9, STONE_LIT);
  drawPixelEllipse(ctx, cx, cy - 1, 12, 7, STONE_HI);
  drawPixelEllipse(ctx, cx, cy - 1, 10, 6, '#124563');
  drawPixelEllipse(ctx, cx, cy - 1, 8, 4, '#287ca8');
  drawPixelEllipse(ctx, cx - 1, cy - 2, 5, 2, '#7dd3fc');
  // Carved marble-and-gold fountain center pedestal & crest
  pxRect(ctx, cx - 3, cy - 11, 6, 10, STONE_OUT);
  pxRect(ctx, cx - 2, cy - 10, 4, 8, STONE_HI);
  pxRect(ctx, cx - 5, cy - 7, 10, 3, STONE_LIT);
  pxRect(ctx, cx - 4, cy - 8, 8, 1, GOLD_MID);
  pxRect(ctx, cx - 2, cy - 13, 4, 2, GOLD_HI);
  pxRect(ctx, cx - 1, cy - 16, 2, 3, '#e0f2fe');
}

/** Ground-level imperial parterre gardens, abbey cloisters & dead-space district yard dressing. */
function drawRoyalLandscaping(ctx: CanvasRenderingContext2D): void {
  // 1. Royal Castle Side Organic Rose Parterre Gardens (X: 33.4..36.8 & X: 63.1..66.5, Y: 18.4..29.6)
  for (const [gIdx, gxTile] of [
    [0, 33.4],
    [1, 63.1],
  ] as const) {
    const gx = Math.round(gxTile * T);
    const gy = Math.round(18.4 * T);
    const gw = Math.round(3.4 * T);
    const gh = Math.round(11.2 * T);
    pxRect(ctx, gx - 1, gy - 1, gw + 2, gh + 2, STONE_OUT);
    pxRect(ctx, gx, gy, gw, gh, STONE_MID);
    pxRect(ctx, gx + 1, gy, gw - 2, 1, STONE_HI);
    pxRect(ctx, gx + 2, gy + 2, gw - 4, gh - 4, '#143d1b');
    // Cross travertine garden walkways
    const midX = gx + Math.floor(gw / 2);
    const midY = gy + Math.floor(gh / 2);
    pxRect(ctx, midX - 4, gy + 2, 8, gh - 4, STONE_LIT);
    pxRect(ctx, gx + 2, midY - 4, gw - 4, 8, STONE_LIT);
    // 1px-outlined trimmed boxwood hedges & organic crimson-white rose clusters inside 4 beds
    for (const [bIdx, bx, by] of [
      [0, gx + 4, gy + 5],
      [1, midX + 5, gy + 5],
      [2, gx + 4, midY + 5],
      [3, midX + 5, midY + 5],
    ] as const) {
      const bw = Math.floor(gw / 2) - 9;
      const bh = Math.floor(gh / 2) - 10;
      pxRect(ctx, bx, by, bw, bh, '#0b1f10');
      pxRect(ctx, bx + 1, by + 1, bw - 2, bh - 2, '#245c2a');
      pxRect(ctx, bx + 2, by + 2, bw - 4, bh - 4, '#347834');
      for (let fy = by + 7; fy < by + bh - 6; fy += 11) {
        drawPixelEllipse(ctx, bx + Math.floor(bw / 2), fy, 5, 4, '#3b8738');
      }
      for (let ri = 0; ri < 7; ri++) {
        const hv = hash2(ri * 19 + gIdx * 23, by + bIdx * 13);
        const rx = bx + 3 + (hv % Math.max(4, bw - 7));
        const ry = by + 4 + ((hv >>> 4) % Math.max(5, bh - 8));
        pxRect(ctx, rx - 1, ry - 1, 4, 3, '#0b1f10');
        pxRect(ctx, rx, ry, 3, 2, hv % 3 === 0 ? '#fffdf5' : '#be123c');
        if (hv % 3 !== 0) pxRect(ctx, rx + 1, ry, 1, 1, '#fda4af');
      }
    }
    drawMiniGardenFountain(ctx, midX, midY);
  }
  // Symmetrical slender golden & cypress trees set CLEANLY on open grass outside garden frames!
  for (const [tx, ty, gold] of [
    [35.1, 17.5, true],
    [35.1, 30.8, false],
    [64.8, 17.5, true],
    [64.8, 30.8, false],
  ] as const) {
    drawSlenderGardenTree(ctx, Math.round(tx * T), Math.round(ty * T), gold);
  }

  // 2. Excalibur Plaza 4 Outer Organic Lush Parterres, Relocated Pines & Road-Mouth Urns
  for (const [idx, pxT, pyT] of [
    [0, 37.6, 41.3],
    [1, 56.8, 41.3],
    [2, 37.6, 60.4],
    [3, 56.8, 60.4],
  ] as const) {
    const bx = Math.round(pxT * T);
    const by = Math.round(pyT * T);
    const bw = Math.round(5.6 * T);
    const bh = Math.round(1.9 * T);
    pxRect(ctx, bx - 1, by - 1, bw + 2, bh + 2, STONE_OUT);
    pxRect(ctx, bx, by, bw, bh, STONE_MID);
    pxRect(ctx, bx + 1, by, bw - 2, 1, STONE_HI);
    pxRect(ctx, bx + 2, by + 2, bw - 4, bh - 4, '#143d1b');
    // Organic 3-tone foliage mound clumps
    for (let cx = bx + 6; cx < bx + bw - 6; cx += 9) {
      const hv = hash2(cx + idx * 17, by + idx * 11);
      const oy = (hv % 5) - 2;
      drawPixelEllipse(ctx, cx, by + Math.floor(bh / 2) + oy, 6, 5, '#245c2a');
      drawPixelEllipse(ctx, cx - 1, by + Math.floor(bh / 2) + oy - 1, 4, 3, hv % 2 === 0 ? '#3b8738' : '#56a34a');
    }
    // Irregular organic rose, daisy & lavender clusters (dark 1px-framed blossoms)
    for (let fi = 0; fi < 14; fi++) {
      const hv = hash2(fi * 13 + idx * 29, by + fi * 7);
      const fx = bx + 5 + (hv % Math.max(8, bw - 12));
      const fy = by + 4 + ((hv >>> 4) % Math.max(6, bh - 9));
      const kind = hv % 3;
      if (kind === 0) {
        pxRect(ctx, fx - 1, fy - 1, 4, 4, '#0f2b14');
        pxRect(ctx, fx, fy, 3, 2, '#be123c');
        pxRect(ctx, fx + 1, fy, 1, 1, '#fda4af');
      } else if (kind === 1) {
        pxRect(ctx, fx - 1, fy - 1, 4, 3, '#143d1b');
        pxRect(ctx, fx, fy, 3, 2, '#fffdf5');
        pxRect(ctx, fx + 1, fy, 1, 1, '#fde047');
      } else {
        pxRect(ctx, fx, fy - 2, 2, 4, '#4c1d95');
        pxRect(ctx, fx, fy - 2, 2, 2, '#c084fc');
      }
    }
  }
  // Slender garden pines & small corner bush clusters positioned cleanly OUTSIDE parterre stone frames
  for (const [tx, ty] of [
    [36.6, 42.4],
    [63.4, 42.4],
    [36.6, 61.5],
    [63.4, 61.5],
  ] as const) {
    drawSlenderGardenTree(ctx, Math.round(tx * T), Math.round(ty * T), tx > 50);
  }
  for (const [bx, by, seed] of [
    [36.4, 43.3, 41],
    [63.6, 43.3, 42],
    [36.4, 60.6, 43],
    [63.6, 60.6, 44],
  ] as const) {
    drawForestBushCluster(ctx, Math.round(bx * T), Math.round(by * T), seed);
  }
  // Carved Travertine Stone Flower Urns flanking West & East Plaza Road Entrances
  for (const [uxT, uyT] of [
    [35.3, 49.4],
    [35.3, 53.3],
    [64.6, 49.4],
    [64.6, 53.3],
  ] as const) {
    const ux = Math.round(uxT * T);
    const uy = Math.round(uyT * T);
    drawGroundShadow(ctx, ux, uy + 5, 6, 3, 0.25);
    pxRect(ctx, ux - 4, uy - 3, 8, 8, STONE_OUT);
    pxRect(ctx, ux - 3, uy - 2, 6, 6, STONE_MID);
    pxRect(ctx, ux - 4, uy - 4, 8, 2, STONE_HI);
    drawPixelEllipse(ctx, ux, uy - 6, 5, 3, '#143d1b');
    drawPixelEllipse(ctx, ux, uy - 7, 4, 2, '#3b8738');
    pxRect(ctx, ux - 2, uy - 8, 2, 2, '#be123c');
    pxRect(ctx, ux + 1, uy - 8, 2, 2, '#fde047');
  }

  // 3. Royal Chapel Outer Cloister Abbey Gardens (clear of oaks 60/88,69, pines 60/88,82 & West Road Y:78..81!)
  const drawAbbeyFlowerBed = (fx: number, fy: number, fw: number, fh: number, seed: number) => {
    drawCastShadowRect(ctx, fx + 1, fy + 1, fw, fh, 2, 2, 0.2);
    pxRect(ctx, fx, fy, fw, fh, STONE_OUT);
    pxRect(ctx, fx + 1, fy + 1, fw - 2, fh - 2, '#594c3f');
    pxRect(ctx, fx + 2, fy + 2, fw - 4, fh - 4, '#215426');
    for (let by = fy + 4; by < fy + fh - 5; by += 8) {
      for (let bx = fx + 4; bx < fx + fw - 5; bx += 8) {
        const hv = hash2(bx + seed, by * 5);
        drawPixelEllipse(ctx, bx + 1, by + 1, 3, 2, '#347834');
        pxRect(ctx, bx, by, 2, 2, hv % 2 === 0 ? '#fffdf5' : '#60a5fa');
      }
    }
  };
  const drawCloisterBench = (bx: number, by: number) => {
    drawGroundShadow(ctx, bx + 10, by + 8, 10, 3, 0.26);
    pxRect(ctx, bx, by, 20, 8, STONE_OUT);
    pxRect(ctx, bx + 1, by + 1, 18, 6, STONE_LIT);
    pxRect(ctx, bx + 2, by + 1, 16, 2, STONE_HI);
  };
  const drawCloisterPaver = (tx: number, ty: number) => {
    const px = Math.round(tx * T);
    const py = Math.round(ty * T);
    drawGroundShadow(ctx, px + 1, py + 1, 5, 3, 0.22);
    drawPixelEllipse(ctx, px, py, 6, 4, STONE_OUT);
    drawPixelEllipse(ctx, px, py, 5, 3, STONE_MID);
    pxRect(ctx, px - 3, py - 2, 5, 2, STONE_HI);
  };

  // West Cloister North Pocket (Y: 71.8..77.2, strictly clear of Y: 78..81 Cobble Road)
  drawAbbeyFlowerBed(Math.round(59.4 * T), Math.round(71.9 * T), Math.round(2.9 * T), Math.round(1.9 * T), 7);
  drawCloisterBench(Math.round(60.0 * T), Math.round(74.4 * T));
  drawForestBushCluster(ctx, Math.round(59.8 * T), Math.round(76.4 * T), 4);
  drawCloisterPaver(61.3, 75.8);
  drawCloisterPaver(61.4, 77.0);
  // West Cloister South Pocket (Y: 82.2..84.8 connecting South kerb of West Road to Forecourt)
  drawCloisterPaver(62.0, 82.3);
  drawCloisterPaver(62.8, 83.4);
  drawCloisterPaver(63.7, 84.5);

  // East Cloister Full Garden Path (X: 86.4..89.7, Y: 71.8..84.8)
  drawAbbeyFlowerBed(Math.round(87.6 * T), Math.round(72.0 * T), Math.round(2.0 * T), Math.round(2.1 * T), 13);
  drawSlenderGardenTree(ctx, Math.round(88.8 * T), Math.round(75.1 * T), false);
  drawCloisterBench(Math.round(87.9 * T), Math.round(75.8 * T));
  drawAbbeyFlowerBed(Math.round(87.6 * T), Math.round(76.9 * T), Math.round(2.0 * T), Math.round(2.2 * T), 23);
  drawForestBushCluster(ctx, Math.round(88.8 * T), Math.round(79.8 * T), 7);
  drawCloisterBench(Math.round(87.9 * T), Math.round(80.3 * T));
  for (const [pxT, pyT] of [
    [85.8, 84.7],
    [86.8, 83.7],
    [87.0, 81.8],
    [87.1, 79.8],
    [87.1, 77.8],
    [87.1, 75.6],
    [87.2, 73.6],
  ] as const) {
    drawCloisterPaver(pxT, pyT);
  }

  // 4. Blacksmith & Tavern Perimeter Yard Dressing
  // Blacksmith firewood stack + rain barrel framing west edge of stepping stones (10.0*T, 27.2*T) + sapling
  const bfX = Math.round(10.0 * T);
  const bfY = Math.round(27.2 * T);
  drawGroundShadow(ctx, bfX + 9, bfY + 10, 10, 4, 0.26);
  pxRect(ctx, bfX, bfY, 16, 10, STONE_OUT);
  pxRect(ctx, bfX + 1, bfY + 1, 14, 4, OAK_MID);
  pxRect(ctx, bfX + 2, bfY + 5, 12, 4, '#a66734');
  drawGroundShadow(ctx, bfX + 23, bfY + 11, 5, 3, 0.24);
  pxRect(ctx, bfX + 18, bfY + 1, 8, 10, OAK_DARK);
  pxRect(ctx, bfX + 19, bfY + 2, 6, 3, '#38bdf8');
  drawSlenderGardenTree(ctx, bfX + 6, Math.round(30.4 * T), false);

  // Tavern wooden merchant cart cleanly set inside west verge beside stone staging apron (71.35*T, 22.8*T)
  const mcPadX = Math.round(71.15 * T);
  const mcPadY = Math.round(22.3 * T);
  pxRect(ctx, mcPadX, mcPadY, Math.round(1.85 * T), Math.round(2.0 * T), '#8f7d65');
  pxRect(ctx, mcPadX + 1, mcPadY + 1, Math.round(1.85 * T) - 2, Math.round(2.0 * T) - 2, STONE_MID);
  const mcX = Math.round(71.35 * T);
  const mcY = Math.round(22.8 * T);
  drawGroundShadow(ctx, mcX + 12, mcY + 14, 12, 4, 0.26);
  pxRect(ctx, mcX, mcY, 22, 13, STONE_OUT);
  pxRect(ctx, mcX + 1, mcY + 1, 20, 11, OAK_MID);
  pxRect(ctx, mcX + 3, mcY + 2, 16, 4, OAK_MID);
  pxRect(ctx, mcX + 2, mcY - 2, 6, 6, STONE_HI); // Flour/grain sack
  pxRect(ctx, mcX + 10, mcY - 1, 7, 5, '#b45309'); // Ale cask
  pxRect(ctx, mcX + 3, mcY + 11, 5, 5, OAK_DEEP);
  pxRect(ctx, mcX + 14, mcY + 11, 5, 5, OAK_DEEP);

  // 5. Mage Tower North Corner Enchanted Grove & Woodland Framing Bushes
  drawLayeredPineTree(ctx, Math.round(15.2 * T), Math.round(40.9 * T), 41, 0.92);
  drawClusterOakTree(ctx, Math.round(24.3 * T), Math.round(40.8 * T), 42, 0.88);
  for (const [bx, by, seed] of [
    [13.8, 42.3, 3],
    [25.8, 42.2, 6],
    [12.4, 57.1, 9],
    [25.8, 57.3, 12],
  ] as const) {
    drawForestBushCluster(ctx, Math.round(bx * T), Math.round(by * T), seed);
  }

  // 6. Royal Barracks North, West & East-Canal Perimeter Pines, Barricades & Supply Barrels
  drawLayeredPineTree(ctx, Math.round(70.9 * T), Math.round(41.2 * T), 61, 0.9);
  drawClusterOakTree(ctx, Math.round(88.6 * T), Math.round(39.4 * T), 63, 0.84);
  drawLayeredPineTree(ctx, Math.round(89.6 * T), Math.round(46.5 * T), 64, 0.86);
  for (const [bx, by, seed] of [
    [70.8, 43.9, 17],
    [72.4, 38.9, 19],
    [86.6, 38.8, 23],
    [89.4, 52.6, 29],
    [89.4, 57.6, 31],
  ] as const) {
    drawForestBushCluster(ctx, Math.round(bx * T), Math.round(by * T), seed);
  }
  // Tidy west-wall logistics nook flush against Barracks west masonry (X: 71.7..73.0, Y: 45.4..48.2)
  const nookX = Math.round(71.6 * T);
  const nookY = Math.round(45.4 * T);
  pxRect(ctx, nookX, nookY, 23, 44, '#8f7d65');
  pxRect(ctx, nookX + 1, nookY + 1, 21, 42, STONE_MID);
  for (let sy = nookY + 10; sy < nookY + 40; sy += 10) {
    pxRect(ctx, nookX + 1, sy, 21, 1, '#7a6d58');
  }
  const stpX = Math.round(71.1 * T);
  const stpY = Math.round(46.6 * T);
  pxRect(ctx, stpX, stpY, 7, 8, '#7a6d58');
  pxRect(ctx, stpX + 1, stpY + 1, 5, 6, STONE_MID);

  const brX = Math.round(72.1 * T);
  const brY = Math.round(45.7 * T);
  drawGroundShadow(ctx, brX + 7, brY + 37, 8, 4, 0.26);
  // Leaning halberd rack + 2 stacked oak barrels + iron-bound crate tucked cleanly to west wall
  pxRect(ctx, brX + 2, brY + 4, 12, 3, OAK_DEEP);
  for (const sx of [brX + 4, brX + 9]) {
    pxRect(ctx, sx, brY - 3, 2, 12, OAK_MID);
    pxRect(ctx, sx, brY - 5, 2, 3, '#cbd5e1');
  }
  for (const byOff of [10, 21]) {
    pxRect(ctx, brX + 3, brY + byOff, 10, 11, '#2d241e');
    pxRect(ctx, brX + 4, brY + byOff + 1, 8, 9, '#92400e');
    pxRect(ctx, brX + 5, brY + byOff + 1, 2, 8, '#b45309');
    pxRect(ctx, brX + 4, brY + byOff + 3, 8, 1, '#475569');
    pxRect(ctx, brX + 4, brY + byOff + 7, 8, 1, '#475569');
  }
  pxRect(ctx, brX - 4, brY + 29, 11, 10, '#2d241e');
  pxRect(ctx, brX - 3, brY + 30, 9, 8, '#a16207');
  pxRect(ctx, brX - 3, brY + 32, 9, 1, '#cbd5e1');

  // 7. Griffin Tavern North Moat-Bank Lawn: Oak Trio, Flowering Bushes, Firewood & Moat Bench
  drawClusterOakTree(ctx, Math.round(73.2 * T), Math.round(13.8 * T), 71, 0.9);
  drawClusterOakTree(ctx, Math.round(82.2 * T), Math.round(13.6 * T), 72, 0.88);
  drawClusterOakTree(ctx, Math.round(89.2 * T), Math.round(13.8 * T), 73, 0.84);
  for (const [bx, by, seed] of [
    [75.6, 14.3, 33],
    [80.0, 14.4, 35],
    [85.8, 14.2, 37],
  ] as const) {
    const cx = Math.round(bx * T);
    const cy = Math.round(by * T);
    drawForestBushCluster(ctx, cx, cy, seed);
    pxRect(ctx, cx - 4, cy - 5, 2, 2, '#f43f5e');
    pxRect(ctx, cx + 3, cy - 4, 2, 2, '#fde047');
  }
  // Stacked firewood shelter & chopping block behind NW eaves
  const fwX = Math.round(76.4 * T);
  const fwY = Math.round(14.9 * T);
  drawGroundShadow(ctx, fwX + 10, fwY + 11, 11, 3, 0.25);
  pxRect(ctx, fwX, fwY, 20, 10, '#2d241e');
  pxRect(ctx, fwX + 1, fwY + 1, 18, 8, '#593012');
  for (let ly = fwY + 2; ly <= fwY + 6; ly += 4) {
    for (let lx = fwX + 2; lx < fwX + 17; lx += 5) {
      pxRect(ctx, lx, ly, 4, 3, '#c89b6e');
      pxRect(ctx, lx + 1, ly + 1, 2, 1, '#92400e');
    }
  }
  pxRect(ctx, fwX + 22, fwY + 4, 7, 6, '#381d0b');
  pxRect(ctx, fwX + 23, fwY + 4, 5, 2, '#e8dcc4');
  // Cozy North-Moat facing garden bench (78.0*T, 12.6*T)
  const mbX = Math.round(78.0 * T);
  const mbY = Math.round(12.6 * T);
  drawGroundShadow(ctx, mbX + 13, mbY + 10, 13, 3, 0.25);
  pxRect(ctx, mbX, mbY + 2, 26, 7, '#2d241e');
  pxRect(ctx, mbX + 1, mbY + 3, 24, 5, OAK_MID);
  pxRect(ctx, mbX + 2, mbY + 3, 22, 2, '#a66734');
  pxRect(ctx, mbX + 3, mbY + 9, 3, 3, OAK_DEEP);
  pxRect(ctx, mbX + 20, mbY + 9, 3, 3, OAK_DEEP);

  // 8. Tier 1 King's Avenue Flanking Lawn Parks (strictly clear of Y:78..81 roads & X:45..54 avenue)
  for (const [tx, ty, seed] of [
    [42.5, 68.4, 81],
    [57.2, 68.4, 82],
    [42.5, 84.3, 83],
    [57.2, 84.3, 84],
  ] as const) {
    drawClusterOakTree(ctx, Math.round(tx * T), Math.round(ty * T), seed, 0.85);
  }
  for (const [tx, ty] of [
    [42.3, 73.1],
    [57.4, 73.1],
  ] as const) {
    drawSlenderGardenTree(ctx, Math.round(tx * T), Math.round(ty * T), false);
  }
  for (const [bx, by, seed] of [
    [43.4, 70.6, 51],
    [56.2, 70.6, 52],
    [42.2, 76.2, 53],
    [57.3, 75.8, 54],
    [43.6, 83.4, 55],
    [56.0, 83.4, 56],
  ] as const) {
    drawForestBushCluster(ctx, Math.round(bx * T), Math.round(by * T), seed);
  }
  // Wildflower clusters scattered naturally across King's Avenue side lawns
  for (let fi = 0; fi < 16; fi++) {
    const west = fi % 2 === 0;
    const hv = hash2(fi * 17 + 7, west ? 42 : 57);
    const fx = Math.round(((west ? 41.6 : 55.6) + (hv % 24) * 0.1) * T);
    const fy = Math.round(((fi < 12 ? 66.8 + (hv % 9) : 82.8 + (hv % 2))) * T);
    pxRect(ctx, fx, fy, 3, 2, hv % 3 === 0 ? '#be123c' : hv % 2 === 0 ? GOLD_HI : '#fffdf5');
  }
  // Twin stone park benches + royal banner standards along King's Avenue grass borders
  for (const [bxT, byT] of [
    [43.2, 74.0],
    [55.8, 73.8],
  ] as const) {
    const bx = Math.round(bxT * T);
    const by = Math.round(byT * T);
    drawGroundShadow(ctx, bx + 10, by + 9, 10, 3, 0.25);
    pxRect(ctx, bx, by, 20, 8, STONE_OUT);
    pxRect(ctx, bx + 1, by + 1, 18, 6, STONE_LIT);
    pxRect(ctx, bx + 2, by + 1, 16, 2, STONE_HI);
  }
  for (const [pxT, pyT] of [
    [43.7, 66.8],
    [55.9, 66.8],
  ] as const) {
    const rx = Math.round(pxT * T);
    const ry = Math.round(pyT * T);
    drawGroundShadow(ctx, rx + 2, ry + 12, 4, 2, 0.24);
    pxRect(ctx, rx, ry - 4, 2, 16, OAK_DEEP);
    pxRect(ctx, rx - 1, ry - 6, 4, 2, GOLD_HI);
    pxRect(ctx, rx + 2, ry - 4, 7, 10, STONE_OUT);
    pxRect(ctx, rx + 2, ry - 3, 6, 8, '#9e1b24');
    pxRect(ctx, rx + 4, ry - 1, 2, 5, GOLD_HI);
  }
}

// ═══════════════════════════════════════════════════════════════
// 3. EIGHT MONUMENTAL 3/4 MEDIEVAL STRUCTURES
// ═══════════════════════════════════════════════════════════════

export function drawKingdomStructures(ctx: CanvasRenderingContext2D): void {
  drawRoyalLandscaping(ctx);
  drawRoyalCastleMonument(ctx);
  drawRoyalBlacksmithDistrict(ctx);
  drawGriffinTavernDistrict(ctx);
  drawMageTowerDistrict(ctx);
  drawRoyalBarracksDistrict(ctx);
  drawExcaliburShrineMonument(ctx);
  drawJoustingArenaDistrict(ctx);
  drawRoyalChapelMonument(ctx);
}

// ═══════════════════════════════════════════════════════════════
// 4. OUTER FOREST CANOPIES, MARKET STALLS & PROPS
// ═══════════════════════════════════════════════════════════════

interface WoodlandItem {
  kind: 'oak' | 'pine' | 'bush' | 'rock';
  x: number;
  y: number;
  seed: number;
  scale: number;
}

function drawWorldTreeForForest(ctx: CanvasRenderingContext2D): void {
  const items: WoodlandItem[] = [];
  const jitter = (h: number, amp: number) => ((h % 100) / 50 - 1) * amp;

  // 1. North Multi-Layer Woodland (3 overlapping staggered depth bands safely north of Y=4..6 wall)
  for (let rowIdx = 0; rowIdx < 3; rowIdx++) {
    const baseTileY = 0.65 + rowIdx * 1.15;
    for (let tx = 0.6 + rowIdx * 0.7; tx <= 99.4; tx += 2.15) {
      if (tx >= 43.2 && tx <= 56.8) continue; // Keep Twin-Tower North Portal Gatehouse clear
      if ((tx >= 23.2 && tx <= 27.6) || (tx >= 72.2 && tx <= 76.6)) continue; // Keep North Water Bastions clear
      const h = hash2(Math.round(tx * 10), rowIdx * 37 + 11);
      const x = tx + jitter(h, 0.55);
      const y = baseTileY + jitter(h >>> 6, 0.25);
      const kind: WoodlandItem['kind'] =
        rowIdx === 2 && h % 4 === 0 ? 'bush' : h % 3 === 0 ? 'oak' : 'pine';
      items.push({ kind, x, y, seed: h, scale: 0.9 + (h % 5) * 0.05 });
      if (rowIdx === 2 && h % 5 === 1) {
        items.push({ kind: h % 2 === 0 ? 'rock' : 'bush', x: x + 0.6, y: 3.65, seed: h + 3, scale: 1 });
      }
    }
  }

  // 2. West Multi-Layer Woodland (3 overlapping staggered columns outside X=4 Curtain Wall; leaves Whispering Glade Y:42.2..53 open)
  for (let colIdx = 0; colIdx < 3; colIdx++) {
    const baseTileX = 0.75 + colIdx * 1.2;
    for (let ty = 4.6 + colIdx * 0.65; ty <= 95.5; ty += 2.05) {
      if (ty >= 42.2 && ty <= 53.0) continue;
      const h = hash2(colIdx * 43 + 7, Math.round(ty * 10));
      const x = baseTileX + jitter(h, 0.32);
      const y = ty + jitter(h >>> 5, 0.48);
      const kind: WoodlandItem['kind'] =
        colIdx === 2 && h % 4 === 0 ? 'bush' : h % 3 === 1 ? 'oak' : 'pine';
      items.push({ kind, x, y, seed: h, scale: 0.9 + (h % 4) * 0.06 });
      if (colIdx === 2 && h % 6 === 2) {
        items.push({ kind: 'rock', x: 3.45, y: y + 0.3, seed: h + 9, scale: 1 });
      }
    }
  }

  // 3. East Multi-Layer Woodland (3 overlapping staggered columns outside X=95 Curtain Wall; leaves Sunlit Oak Glade Y:42.2..53 open)
  for (let colIdx = 0; colIdx < 3; colIdx++) {
    const baseTileX = 96.65 + colIdx * 1.25;
    for (let ty = 4.8 + colIdx * 0.65; ty <= 95.5; ty += 2.05) {
      if (ty >= 42.2 && ty <= 53.0) continue;
      const h = hash2(colIdx * 53 + 97, Math.round(ty * 10));
      const x = baseTileX + jitter(h, 0.32);
      const y = ty + jitter(h >>> 5, 0.48);
      const kind: WoodlandItem['kind'] =
        colIdx === 0 && h % 4 === 0 ? 'bush' : h % 3 === 0 ? 'oak' : 'pine';
      items.push({ kind, x, y, seed: h, scale: 0.9 + (h % 4) * 0.06 });
      if (colIdx === 0 && h % 6 === 3) {
        items.push({ kind: 'rock', x: 96.45, y: y + 0.25, seed: h + 5, scale: 1 });
      }
    }
  }

  // 4. South Multi-Layer Woodland + Rocky Brook Bank Clusters
  for (let rowIdx = 0; rowIdx < 3; rowIdx++) {
    const baseTileY = 95.1 + rowIdx * 1.75;
    for (let tx = 0.6 + rowIdx * 0.7; tx <= 99.4; tx += 2.15) {
      if (tx >= 40.8 && tx <= 58.6) continue; // Keep South Gatehouse Towers & Avenue clear
      if ((tx >= 4.8 && tx <= 8.5) || (tx >= 91.1 && tx <= 94.8)) continue; // Keep brooks open
      const h = hash2(Math.round(tx * 10) + 19, rowIdx * 41 + 95);
      const x = tx + jitter(h, 0.5);
      const y = baseTileY + jitter(h >>> 6, 0.35);
      const kind: WoodlandItem['kind'] =
        rowIdx === 0 && h % 4 === 0 ? 'bush' : h % 3 === 2 ? 'oak' : 'pine';
      items.push({ kind, x, y, seed: h, scale: 0.92 + (h % 5) * 0.05 });
    }
  }
  for (const [bx, by, seed] of [
    [4.4, 95.2, 11],
    [8.9, 95.6, 12],
    [4.5, 97.6, 13],
    [8.8, 98.2, 14],
    [90.7, 95.4, 15],
    [95.1, 95.1, 16],
    [90.8, 97.8, 17],
    [95.0, 98.3, 18],
  ] as const) {
    items.push({ kind: seed % 2 === 0 ? 'rock' : 'bush', x: bx, y: by, seed, scale: 1 });
  }

  // 5. Non-blocking decorative outer-corner shrubs & mossy stones inside wards
  for (const [dx, dy, kind, seed] of [
    [10.5, 14.6, 'bush', 21],
    [27.6, 14.6, 'rock', 22],
    [70.6, 14.6, 'rock', 23],
    [88.6, 14.6, 'bush', 24],
    [59.8, 84.8, 'bush', 27],
    [89.4, 84.8, 'bush', 28],
  ] as const) {
    items.push({ kind, x: dx, y: dy, seed, scale: 1 });
  }

  // Sort strictly North -> South (y ascending) for authentic overlapping canopy depth
  items.sort((a, b) => a.y - b.y);

  for (const it of items) {
    const cx = Math.round(it.x * T);
    const by = Math.round(it.y * T);
    if (it.kind === 'oak') {
      drawClusterOakTree(ctx, cx, by, it.seed, it.scale);
    } else if (it.kind === 'pine') {
      drawLayeredPineTree(ctx, cx, by, it.seed, it.scale);
    } else if (it.kind === 'bush') {
      drawForestBushCluster(ctx, cx, by, it.seed);
    } else {
      drawMossyBoulder(ctx, cx, by, it.seed);
    }
  }
}

export function drawRoyalNoticeBoardProp(ctx: CanvasRenderingContext2D, px: number, py: number): void {
  drawGroundShadow(ctx, px + 8, py + 15, 11, 4, 0.28);
  pxRect(ctx, px - 2, py - 8, 20, 22, STONE_OUT);
  pxRect(ctx, px + 1, py + 4, 3, 11, OAK_DEEP);
  pxRect(ctx, px + 12, py + 4, 3, 11, OAK_DEEP);
  pxRect(ctx, px - 1, py - 4, 18, 13, OAK_MID);
  pxRect(ctx, px + 1, py - 2, 5, 5, '#fef3c7');
  pxRect(ctx, px + 2, py, 3, 1, '#9e1b24');
  pxRect(ctx, px + 7, py - 2, 5, 6, '#e8dcc4');
  pxRect(ctx, px + 9, py + 1, 2, 2, '#9e1b24');
  pxRect(ctx, px + 13, py - 1, 3, 4, '#fde047');
  pxRect(ctx, px - 3, py - 10, 22, 6, STONE_OUT);
  pxRect(ctx, px - 2, py - 9, 20, 4, '#203c66');
  pxRect(ctx, px, py - 9, 16, 2, GOLD_MID);
}

export function drawDistrictSignpostProp(ctx: CanvasRenderingContext2D, px: number, py: number): void {
  drawGroundShadow(ctx, px + 8, py + 15, 6, 3, 0.26);
  pxRect(ctx, px + 6, py - 5, 4, 20, STONE_OUT);
  pxRect(ctx, px + 7, py - 4, 2, 18, OAK_MID);
  pxRect(ctx, px + 6, py - 7, 4, 2, GOLD_HI);
  pxRect(ctx, px + 1, py - 3, 12, 5, STONE_OUT);
  pxRect(ctx, px + 2, py - 2, 9, 3, '#c88b52');
  pxRect(ctx, px + 3, py + 3, 12, 5, STONE_OUT);
  pxRect(ctx, px + 4, py + 4, 9, 3, '#a66734');
}

export function drawParkedSupplyWagonProp(ctx: CanvasRenderingContext2D): void {
  // Horse-drawn wooden trade wagon parked cleanly on South Gatehouse SE grass apron (58.8..61.8, 90)
  const wx = Math.round(58.8 * T);
  const wy = Math.round(90.05 * T);
  drawGroundShadow(ctx, wx + 22, wy + 13, 21, 5, 0.3);
  // Hitched chestnut packhorse facing west toward Gatehouse
  pxRect(ctx, wx - 13, wy + 2, 13, 9, STONE_OUT);
  pxRect(ctx, wx - 12, wy + 3, 11, 7, '#9a3412');
  pxRect(ctx, wx - 15, wy - 2, 6, 6, STONE_OUT);
  pxRect(ctx, wx - 14, wy - 1, 4, 4, '#c2410c');
  pxRect(ctx, wx - 11, wy + 9, 2, 5, '#451a03');
  pxRect(ctx, wx - 4, wy + 9, 2, 5, '#451a03');
  // Timber wagon bed, striped ivory-crimson canvas canopy & spoked wheels
  pxRect(ctx, wx + 3, wy - 2, 32, 15, STONE_OUT);
  pxRect(ctx, wx + 4, wy + 5, 30, 7, OAK_MID);
  pxRect(ctx, wx + 4, wy - 1, 30, 7, STONE_HI);
  for (let cx = wx + 6; cx < wx + 32; cx += 6) {
    pxRect(ctx, cx, wy - 1, 3, 7, '#9e1b24');
  }
  for (const wheelX of [wx + 7, wx + 26]) {
    pxRect(ctx, wheelX, wy + 9, 7, 7, STONE_OUT);
    pxRect(ctx, wheelX + 1, wy + 10, 5, 5, GOLD_MID);
    pxRect(ctx, wheelX + 3, wy + 12, 1, 1, OAK_DEEP);
  }
}

export function drawKingdomPropsAndForest(ctx: CanvasRenderingContext2D): void {
  drawWorldTreeForForest(ctx);
  drawPlazaStreetLanterns(ctx);
  drawRoyalNoticeBoardProp(ctx, 45 * T, 47 * T);
  drawDistrictSignpostProp(ctx, 46 * T, 40 * T);
  drawDistrictSignpostProp(ctx, 45 * T, 66 * T);
  drawPlazaStoneBench(ctx, 37 * T - 6, 32 * T + 2);
  drawPlazaStoneBench(ctx, 9 * T - 4, 52 * T + 2);
  drawParkedSupplyWagonProp(ctx);

  for (let i = 0; i < KINGDOM_MARKET_STALLS.length; i++) {
    const st = KINGDOM_MARKET_STALLS[i];
    drawDetailedMarketStall(ctx, st.x, st.y, st.w, st.h, st.color, st.accent, i);
  }

  for (const prop of KINGDOM_PROPS) {
    const px = prop.x * T;
    const py = prop.y * T;
    switch (prop.kind) {
      case 'brazier': {
        drawGroundShadow(ctx, px + 8, py + 13, 6, 3, 0.28);
        pxRect(ctx, px + 4, py + 6, 8, 9, STONE_OUT);
        pxRect(ctx, px + 5, py + 7, 6, 4, STONE_MID);
        pxRect(ctx, px + 3, py + 4, 10, 3, STONE_SHADE);
        pxRect(ctx, px + 5, py + 4, 6, 1, GOLD_MID);
        pxRect(ctx, px + 5, py + 2, 6, 3, '#f97316');
        break;
      }
      case 'banner': {
        pxRect(ctx, px + 7, py - 4, 2, 20, STONE_OUT);
        pxRect(ctx, px + 5, py + 12, 6, 4, STONE_MID);
        pxRect(ctx, px + 6, py - 6, 4, 2, GOLD_HI);
        break;
      }
      case 'barrel': {
        drawGroundShadow(ctx, px + 10, py + 15, 6, 3, 0.26);
        pxRect(ctx, px + 3, py + 3, 10, 12, STONE_OUT);
        pxRect(ctx, px + 4, py + 4, 8, 10, OAK_MID);
        pxRect(ctx, px + 4, py + 6, 8, 2, '#475569');
        pxRect(ctx, px + 4, py + 11, 8, 2, '#475569');
        break;
      }
      case 'well': {
        drawGroundShadow(ctx, px + 18, py + 29, 15, 6, 0.3);
        pxRect(ctx, px + 3, py + 15, 26, 15, STONE_OUT);
        pxRect(ctx, px + 4, py + 16, 24, 13, '#8c7e6d');
        pxRect(ctx, px + 5, py + 17, 22, 4, STONE_HI);
        pxRect(ctx, px + 6, py + 22, 9, 4, STONE_MID);
        pxRect(ctx, px + 17, py + 23, 8, 4, STONE_LIT);
        pxRect(ctx, px + 9, py + 18, 14, 6, '#1d5a91');
        pxRect(ctx, px + 11, py + 19, 10, 2, '#7dd3fc');
        pxRect(ctx, px + 5, py + 5, 3, 12, OAK_DEEP);
        pxRect(ctx, px + 24, py + 5, 3, 12, OAK_DEEP);
        pxRect(ctx, px + 7, py + 9, 18, 2, OAK_MID); // Windlass axle & rope
        pxRect(ctx, px + 15, py + 10, 2, 7, '#e8dcc4');
        pxRect(ctx, px + 14, py + 16, 4, 3, '#475569');
        // Pitched terracotta-oak shingled well canopy + SE eave shadow
        pxRect(ctx, px + 2, py + 5, 28, 3, 'rgba(28, 22, 18, 0.34)');
        pxRect(ctx, px + 1, py - 1, 30, 7, STONE_OUT);
        pxRect(ctx, px + 2, py, 28, 5, '#9f4723');
        pxRect(ctx, px + 4, py + 1, 24, 2, '#c26538');
        break;
      }
      case 'target': {
        drawArcheryTargetStand(ctx, px, py);
        break;
      }
      case 'dummy': {
        drawArmoredSparringDummy(ctx, px, py);
        break;
      }
      case 'bench': {
        if (prop.x === 84 && prop.y === 31) {
          break;
        }
        if (prop.x >= 34 && prop.x <= 65 && prop.y >= 41 && prop.y <= 62) {
          drawPlazaStoneBench(ctx, px, py);
        } else {
          pxRect(ctx, px + 2, py + 4, 28, 10, STONE_OUT);
          pxRect(ctx, px + 3, py + 5, 26, 7, OAK_MID);
          pxRect(ctx, px + 4, py + 12, 4, 3, STONE_MID);
          pxRect(ctx, px + 24, py + 12, 4, 3, STONE_MID);
        }
        break;
      }
      case 'flower': {
        pxRect(ctx, px + 2, py + 3, 28, 10, '#2d662b');
        for (let fx = 5; fx < 26; fx += 7) {
          pxRect(ctx, px + fx, py + 5 + (fx % 3), 3, 3, fx % 2 === 0 ? '#f43f5e' : '#fbbf24');
          pxRect(ctx, px + fx + 1, py + 6 + (fx % 3), 1, 1, '#fffbeb');
        }
        break;
      }
      case 'tilt_rail': {
        drawBanneredTiltRail(ctx, px, py, prop.w);
        break;
      }
      case 'oak':
        drawClusterOakTree(ctx, px + 16, py + 28, prop.x + prop.y);
        break;
      case 'pine':
        drawLayeredPineTree(ctx, px + 16, py + 28, prop.x + prop.y);
        break;
      default:
        break;
    }
  }
}
