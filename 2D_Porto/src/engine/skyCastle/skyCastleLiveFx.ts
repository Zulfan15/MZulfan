import type { SkyPlumeMap } from '../skyInteriorShared';
import type { SkyDynamicFxSnapshot } from './skyCastleEvents';
import {
  drawPixelEllipse,
  drawPixelLine,
  drawPixelRadialGlow,
  pxRect,
  T,
} from './skyCastleArtHelpers';
import { SKY_BUILDING_FX_ANCHORS } from './buildings/skyCastleBuildingKit';

export interface SkyCastleViewBounds {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

interface NormalizedPlumes {
  sovereignty: boolean;
  gale: boolean;
  thrust: boolean;
  hearth: boolean;
  starlight: boolean;
  radiance: boolean;
  count: number;
  all: boolean;
}

function normalizePlumes(input?: SkyPlumeMap | boolean, crystalAwakened?: boolean): NormalizedPlumes {
  if (typeof input === 'boolean') {
    const all = input || Boolean(crystalAwakened);
    return {
      sovereignty: all,
      gale: all,
      thrust: all,
      hearth: all,
      starlight: all,
      radiance: all,
      count: all ? 6 : 0,
      all,
    };
  }
  const sovereignty = Boolean(input?.sovereignty);
  const gale = Boolean(input?.gale);
  const thrust = Boolean(input?.thrust);
  const hearth = Boolean(input?.hearth);
  const starlight = Boolean(input?.starlight);
  const radiance = Boolean(input?.radiance);
  const count =
    (sovereignty ? 1 : 0) +
    (gale ? 1 : 0) +
    (thrust ? 1 : 0) +
    (hearth ? 1 : 0) +
    (starlight ? 1 : 0) +
    (radiance ? 1 : 0);
  return {
    sovereignty,
    gale,
    thrust,
    hearth,
    starlight,
    radiance,
    count,
    all: count === 6 || Boolean(crystalAwakened),
  };
}

const PLUME_ORB_COLORS = [
  '#38bdf8', // Sovereignty
  '#fbbf24', // Gale
  '#22d3ee', // Thrust
  '#f59e0b', // Hearth
  '#c084fc', // Starlight
  '#60a5fa', // Radiance
] as const;

const WATERFALLS: ReadonlyArray<{ x0: number; x1: number; y0: number; y1: number }> = [
  { x0: 9, x1: 11, y0: 67, y1: 75 },
  { x0: 73, x1: 75, y0: 38, y1: 49 },
  { x0: 61, x1: 63, y0: 71, y1: 77 },
  { x0: 69, x1: 70, y0: 71, y1: 77 },
];

const AMBIENT_MOTES: ReadonlyArray<{ x: number; y: number; spd: number; phase: number }> = [
  { x: 180, y: 180, spd: 0.25, phase: 0.4 },
  { x: 340, y: 310, spd: 0.22, phase: 1.7 },
  { x: 960, y: 210, spd: 0.28, phase: 2.3 },
  { x: 1120, y: 340, spd: 0.20, phase: 3.1 },
  { x: 430, y: 760, spd: 0.24, phase: 4.0 },
  { x: 840, y: 740, spd: 0.26, phase: 5.2 },
  { x: 260, y: 1080, spd: 0.19, phase: 0.9 },
  { x: 1020, y: 1090, spd: 0.23, phase: 2.8 },
];

const OBSERVATORY_STARS: ReadonlyArray<[number, number, number]> = [
  [-34, -14, 0.0], [-26, -24, 1.2], [-18, -18, 2.4], [-28, -32, 3.6],
  [16, -36, 0.8], [28, -30, 2.1], [22, -18, 3.3], [34, -14, 4.5],
];

const STARLIGHT_SKY_STARS: ReadonlyArray<[number, number, number, number]> = [
  [58, 42, 0.2, 0], [118, 24, 1.4, 1], [204, 52, 2.6, 2], [276, 18, 3.1, 0],
  [338, 134, 0.9, 1], [954, 16, 1.7, 2], [1032, 48, 2.2, 0], [1142, 28, 3.5, 1],
  [1224, 72, 0.6, 2], [1238, 198, 2.9, 0], [42, 210, 1.5, 1], [348, 276, 2.0, 2],
  [932, 292, 0.4, 0], [412, 412, 3.3, 1], [868, 418, 1.1, 2], [44, 782, 2.7, 0],
  [1236, 764, 0.8, 1], [442, 868, 1.9, 2], [834, 874, 3.0, 0], [288, 998, 1.3, 1],
  [916, 1020, 2.5, 2], [412, 1138, 0.5, 0], [876, 1142, 2.1, 1], [198, 1212, 3.4, 2],
  [1092, 1218, 1.6, 0], [520, 1234, 0.7, 1], [760, 1238, 2.8, 2], [304, 678, 1.8, 0],
  [922, 654, 0.3, 1], [28, 1140, 2.4, 2], [1250, 1150, 1.0, 0], [640, 16, 3.2, 1],
];

const JUMP_PAD_COORDS: ReadonlyArray<[number, number]> = [
  [2 * T + 8, 57 * T + 8],
  [26 * T + 8, 72 * T + 8],
  [27 * T + 8, 73 * T + 8],
  [51 * T + 8, 73 * T + 8],
  [53 * T + 8, 73 * T + 8],
  [71 * T + 8, 36 * T + 8],
  [70 * T + 8, 8 * T + 8],
  [71 * T + 8, 8 * T + 8],
  [70 * T + 8, 7 * T + 8],
  [16 * T + 8, 15 * T + 8],
  [13 * T + 8, 15 * T + 8],
  [6 * T + 8, 8 * T + 8],
  [6 * T + 8, 7 * T + 8],
];

const PERCHED_BIRDS: ReadonlyArray<{ x: number; y: number; body: string; wing: string; phase: number }> = [
  { x: 30 * T + 10, y: 34 * T + 4, body: '#f8fafc', wing: '#f472b6', phase: 0.0 },
  { x: 49 * T + 12, y: 34 * T + 6, body: '#f8fafc', wing: '#38bdf8', phase: 1.3 },
  { x: 38 * T + 4, y: 30 * T + 4, body: '#fef08a', wing: '#f59e0b', phase: 2.1 },
  { x: 20 * T + 6, y: 28 * T + 3, body: '#e0f2fe', wing: '#0284c7', phase: 0.7 },
  { x: 6 * T + 4, y: 60 * T + 4, body: '#f8fafc', wing: '#4ade80', phase: 3.4 },
  { x: 72 * T + 10, y: 37 * T + 4, body: '#f5d0fe', wing: '#a855f7', phase: 1.9 },
  { x: 76 * T + 10, y: 56 * T + 5, body: '#fef08a', wing: '#d97706', phase: 2.8 },
  { x: 52 * T + 8, y: 71 * T + 8, body: '#f8fafc', wing: '#f472b6', phase: 4.1 },
];

const RESONANCE_NODE_COORDS: ReadonlyArray<{ stage: 1 | 2 | 3; x: number; y: number; col: string; rgb: [number, number, number] }> = [
  { stage: 1, x: 12 * T + 8, y: 29 * T + 9, col: '#fbbf24', rgb: [251, 191, 36] },
  { stage: 2, x: 9 * T + 8, y: 45 * T + 9, col: '#22d3ee', rgb: [34, 211, 238] },
  { stage: 3, x: 64 * T + 8, y: 66 * T + 9, col: '#60a5fa', rgb: [96, 165, 250] },
];

const RAINBOW_DAY_BANDS = ['#f43f5e', '#fb923c', '#fde047', '#4ade80', '#38bdf8'] as const;
const RAINBOW_NIGHT_BANDS = ['#e2e8f0', '#bae6fd', '#7dd3fc', '#c084fc', '#818cf8'] as const;

/**
 * Pure pixel-stepped, viewport-culled 60 FPS live FX layer for Sky Castle 80x80.
 * Zero smooth Canvas2D vector APIs so headless Sharp QA renders match browser 1:1.
 */
export function renderSkyCastleLiveFx(
  ctx: CanvasRenderingContext2D,
  tick: number,
  view: SkyCastleViewBounds,
  plumesInput?: SkyPlumeMap | boolean,
  crystalAwakened?: boolean,
  atmosphere: 'day' | 'sunset' | 'night' = 'day',
  dynamicFx?: SkyDynamicFxSnapshot,
  playerWorldPx?: { x: number; y: number }
): void {
  const plumes = normalizePlumes(plumesInput, crystalAwakened);
  const inView = (x: number, y: number, pad = 96): boolean =>
    x >= view.x0 - pad && x <= view.x1 + pad && y >= view.y0 - pad && y <= view.y1 + pad;

  const t = tick * 0.06;
  const isNight = atmosphere === 'night';
  const isSunset = atmosphere === 'sunset';
  const starfallActive = Boolean(dynamicFx?.starfallActive);
  const goldenGustActive = Boolean(dynamicFx?.goldenGustActive);

  // ── 0. Starlight Night / Starfall Starfield, Under-Island Crystals & Meteors ──
  if (isNight || starfallActive) {
    const starCols = ['#fff9c4', '#bae6fd', '#e9d5ff'] as const;
    for (const [sx, sy, ph, ci] of STARLIGHT_SKY_STARS) {
      if (!inView(sx, sy, 24)) continue;
      const tw = Math.sin(t * 1.9 + ph);
      if (tw > (starfallActive ? -0.5 : -0.25)) {
        pxRect(ctx, sx, sy, tw > 0.45 ? 2 : 1, tw > 0.45 ? 2 : 1, starCols[ci % 3]);
      }
    }
    if (starfallActive) {
      for (let m = 0; m < 7; m++) {
        const phase = ((tick * 0.022 + m * 0.17) % 1);
        const mx = Math.round(90 + ((m * 197 + phase * 320) % 1120));
        const my = Math.round(28 + phase * 260 + (m % 3) * 140);
        if (!inView(mx, my, 48)) continue;
        drawPixelLine(ctx, mx - 18, my - 10, mx, my, 'rgba(186, 230, 253, 0.58)', 1);
        drawPixelLine(ctx, mx - 8, my - 4, mx, my, '#fff9c4', 2);
        pxRect(ctx, mx - 1, my - 1, 3, 3, '#ffffff');
      }
    }
    // Under-island & mini-islet glowing levitation crystal beams
    for (const [cx, cy, r, g, b] of [
      [446, 404, 56, 189, 248],
      [834, 404, 56, 189, 248],
      [486, 820, 192, 132, 252],
      [804, 820, 192, 132, 252],
      [1136, 566, 56, 189, 248],
      [120, 166, 56, 189, 248],
      [1144, 166, 192, 132, 252],
      [440, 1206, 250, 204, 21],
    ] as const) {
      if (!inView(cx, cy, 80)) continue;
      drawPixelRadialGlow(ctx, cx, cy, 24, 16, r, g, b, 0.24 + 0.08 * Math.sin(t * 1.6), 3);
    }
  }

  // ── 0B. Golden Hour & Starlight Stained-Glass Windows Illumination ──
  if (isNight || isSunset) {
    const winBoost = isNight ? 0.34 : 0.18;
    const warmWindow = (wx: number, wy: number, rx: number, ry: number, r: number, g: number, b: number) => {
      if (!inView(wx, wy, rx + 24)) return;
      drawPixelRadialGlow(ctx, wx, wy, rx, ry, r, g, b, winBoost, 3);
    };
    warmWindow(640, 152, 28, 28, 56, 189, 248);
    warmWindow(526, 224, 26, 22, 250, 204, 21);
    warmWindow(754, 224, 26, 22, 250, 204, 21);
    warmWindow(1088, 964, 26, 24, 96, 165, 250);
    warmWindow(990, 966, 22, 22, 192, 132, 252);
    warmWindow(1186, 966, 22, 22, 192, 132, 252);
    warmWindow(1040, 412, 34, 24, 192, 132, 252);
    warmWindow(968, 520, 20, 18, 250, 204, 21);
    warmWindow(1122, 520, 20, 18, 56, 189, 248);
    warmWindow(160, 430, 22, 18, 251, 191, 36);
    warmWindow(120, 706, 24, 16, 34, 211, 238);
    warmWindow(264, 846, 34, 20, 251, 191, 36);
    warmWindow(332, 856, 20, 24, 245, 158, 11);
  }

  // ── 1. Ambient Drifting Golden Sky-Motes & Celestial Citadel/Chapel Motes ──
  for (const m of AMBIENT_MOTES) {
    const mx = Math.round(m.x + Math.sin(t * m.spd + m.phase) * 18);
    const my = Math.round(m.y + Math.cos(t * m.spd * 0.8 + m.phase) * 12);
    if (!inView(mx, my, 24)) continue;
    const glow = 0.35 + 0.35 * Math.sin(t * 1.4 + m.phase);
    pxRect(ctx, mx, my, 2, 2, `rgba(255, 249, 196, ${glow.toFixed(2)})`);
  }
  for (const [cx, baseY, spreadW, heightH, count] of [
    [640, 272, 170, 150, 8],
    [1088, 1028, 110, 130, 7],
  ] as const) {
    if (!inView(cx, baseY - 60, 190)) continue;
    for (let i = 0; i < count; i++) {
      const life = ((tick * 0.32 + i * 19 + cx * 0.1) % 72) / 72;
      const mx = Math.round(cx - spreadW + ((i * 53) % (spreadW * 2)) + Math.sin(t * 1.1 + i) * 5);
      const my = Math.round(baseY - life * heightH);
      const ma = +((1 - Math.abs(life * 2 - 1)) * (isNight ? 0.82 : 0.62)).toFixed(2);
      if (ma > 0.08) pxRect(ctx, mx, my, 2, 2, `rgba(254, 240, 138, ${ma})`);
    }
  }

  // ── 1B. Ambient Sky Traffic: 2 Miniature Gliding Sky-Skiffs + 2 Flocks of Flapping Sky-Birds ──
  {
    const drawMiniSkySkiffTraffic = (x: number, y: number, dir: 1 | -1, sailCol: string, trimCol: string) => {
      if (!inView(x, y, 48)) return;
      drawPixelEllipse(ctx, x + 4, y + 18, 8, 3, 'rgba(15, 23, 42, 0.14)');
      pxRect(ctx, x - 7, y, 14, 4, '#29150b');
      pxRect(ctx, x - 6, y + 1, 12, 2, '#92400e');
      pxRect(ctx, x + (dir > 0 ? 7 : -9), y, 2, 2, '#f5c84c');
      pxRect(ctx, x, y - 9, 1, 9, '#451a03');
      pxRect(ctx, x + (dir > 0 ? -4 : 1), y - 8, 4, 6, '#f8fafc');
      pxRect(ctx, x + (dir > 0 ? -3 : 2), y - 6, 3, 2, sailCol);
      pxRect(ctx, x + (dir > 0 ? -4 : 1), y - 10, 4, 2, trimCol);
      pxRect(ctx, x - dir * 8, y + 1, 2, 1, 'rgba(186, 230, 253, 0.72)');
    };

    const skiffX1 = Math.round(((tick * 0.42) % 1440) - 80);
    const skiffY1 = Math.round(316 + Math.sin(t * 0.45) * 4);
    drawMiniSkySkiffTraffic(skiffX1, skiffY1, 1, '#1d387d', '#f5c84c');

    const skiffX2 = Math.round(1360 - ((tick * 0.34 + 540) % 1440));
    const skiffY2 = Math.round(784 + Math.cos(t * 0.38) * 5);
    drawMiniSkySkiffTraffic(skiffX2, skiffY2, -1, '#9c213d', '#38bdf8');

    const wingUp = Math.floor(tick / 14) % 2 === 0;
    const drawBirdFlock = (baseProgress: number, startX: number, startY: number, dxSpan: number, dySpan: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const u = (baseProgress + i * 0.045) % 1;
        const bx = Math.round(startX + u * dxSpan + Math.sin(t * 0.9 + i * 1.4) * 5);
        const by = Math.round(startY + u * dySpan + (i % 2 === 0 ? -1 : 1) * i * 7);
        if (!inView(bx, by + 28, 36)) continue;
        drawPixelEllipse(ctx, bx + 10, by + 26, 3, 1.5, 'rgba(15, 23, 42, 0.14)');
        pxRect(ctx, bx - 1, by, 3, 1, '#1e293b');
        pxRect(ctx, bx, by, 1, 1, '#fffdf5');
        if (wingUp) {
          pxRect(ctx, bx - 2, by - 1, 1, 1, '#f8fafc');
          pxRect(ctx, bx + 2, by - 1, 1, 1, '#f8fafc');
        } else {
          pxRect(ctx, bx - 2, by + 1, 1, 1, '#cbd5e1');
          pxRect(ctx, bx + 2, by + 1, 1, 1, '#cbd5e1');
        }
      }
    };
    drawBirdFlock((tick * 0.0014) % 1, 340, 496, 620, 210, 4);
    drawBirdFlock(((tick * 0.0011) + 0.48) % 1, 960, 198, -760, 56, 3);
  }

  // ── 2. Four Cascading Sky-Waterfalls + Animated Waterfall Mist & Real Water Source Ripples ──
  for (const wf of WATERFALLS) {
    const wx = wf.x0 * T;
    const wy = wf.y0 * T + 4;
    const ww = (wf.x1 - wf.x0 + 1) * T;
    const wh = (wf.y1 - wf.y0 + 1) * T - 4;
    if (!inView(wx + ww / 2, wy + wh / 2, 96)) continue;
    const scroll = Math.floor(tick * 1.35) % 18;
    for (let sx = 4; sx < ww - 4; sx += 9) {
      for (let sy = scroll; sy < wh - 10; sy += 18) {
        const len = Math.min(8, wh - 10 - sy);
        pxRect(ctx, wx + sx, wy + sy, 2, len, 'rgba(255, 255, 255, 0.75)');
      }
    }
    // Pulsing billowing cumulus spray & drifting mist droplets at waterfall plunge base
    const baseY = wy + wh - 3;
    const mistPuff = Math.round(Math.sin(t * 1.4 + wf.x0) * 3);
    drawPixelEllipse(ctx, wx + ww / 2, baseY, ww * 0.78 + mistPuff, 8, 'rgba(224, 242, 254, 0.50)');
    drawPixelEllipse(ctx, wx + ww * 0.25, baseY - 2, ww * 0.36 + mistPuff * 0.5, 5, 'rgba(255, 255, 255, 0.52)');
    drawPixelEllipse(ctx, wx + ww * 0.75, baseY - 1, ww * 0.34 - mistPuff * 0.5, 5, 'rgba(255, 255, 255, 0.48)');
    for (let i = 0; i < 6; i++) {
      const cycle = ((tick * 0.55 + i * 11 + wf.x0 * 3) % 24) / 24;
      const spreadX = Math.round(wx + (i / 5) * ww + Math.sin(t * 1.6 + i) * 5);
      const liftY = Math.round(baseY - 4 - cycle * 16);
      const alpha = +(0.65 * (1 - cycle)).toFixed(2);
      pxRect(ctx, spreadX, liftY, i % 2 === 0 ? 3 : 2, 2, `rgba(255, 255, 255, ${alpha})`);
    }
    // 1px Pixel-Art Waterfall Mist Rainbows (moonbows during Starlight) over SW & Sky Chapel twin plunge mists
    if (wf.y1 >= 75) {
      const rCx = Math.round(wx + ww / 2);
      const rCy = baseY - 2;
      const rRx = Math.round(ww * 0.44);
      const rRy = Math.max(8, Math.round(ww * 0.23));
      const bands = isNight ? RAINBOW_NIGHT_BANDS : RAINBOW_DAY_BANDS;
      const shimmer = 0.42 + 0.16 * Math.sin(t * 1.2 + wf.x0);
      ctx.save();
      ctx.globalAlpha = shimmer;
      for (let b = 0; b < bands.length; b++) {
        const rx = rRx - b;
        const ry = rRy - b;
        if (rx <= 3 || ry <= 2) break;
        const steps = 22;
        for (let s = 2; s <= steps - 2; s++) {
          const ang = Math.PI + (s / steps) * Math.PI;
          const ax = Math.round(rCx + Math.cos(ang) * rx);
          const ay = Math.round(rCy + Math.sin(ang) * ry);
          pxRect(ctx, ax, ay, 1, 1, bands[b]);
        }
      }
      ctx.restore();
    }
  }

  // Animated water shimmer ripples across SW Natural Spring Pond, Observatory Spring & SE Sanctuary Canal
  for (const [rx, ry, ph, len] of [
    [9 * T + 8, 64 * T + 10, 0.0, 7],
    [10 * T + 6, 65 * T + 9, 1.8, 8],
    [10 * T + 10, 66 * T + 6, 3.4, 6],
    [73 * T + 10, 36 * T + 9, 0.7, 7],
    [74 * T + 8, 37 * T + 8, 2.2, 8],
    [71 * T + 6, 38 * T + 7, 4.1, 6],
    [71 * T + 8, 69 * T + 7, 1.2, 7],
    [73 * T + 5, 69 * T + 8, 2.9, 7],
  ] as const) {
    if (!inView(rx, ry, 40)) continue;
    const shift = Math.round(Math.sin(t * 1.5 + ph) * 3);
    const alpha = +(0.34 + 0.28 * Math.sin(t * 2.1 + ph)).toFixed(2);
    pxRect(ctx, rx + shift, ry, len, 1, `rgba(224, 242, 254, ${alpha})`);
  }

  // ── 3. Sky Citadel Floating Crown Spire & Sovereign Palace Glow (Sovereignty) ──
  {
    const { x, y } = SKY_BUILDING_FX_ANCHORS.citadelCrown;
    if (inView(x, y, 160)) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 1.5);
      if (plumes.sovereignty) {
        drawPixelRadialGlow(ctx, x, y - 4, 48, 30, 56, 189, 248, 0.28 + pulse * 0.12, 4);
      }
      for (let i = 0; i < 4; i++) {
        const a = t * 1.1 + (i * Math.PI) / 2;
        const ox = Math.round(x + Math.cos(a) * 26);
        const oy = Math.round(y + 9 + Math.sin(a) * 6);
        pxRect(ctx, ox, oy, 2, 2, i % 2 === 0 ? '#bae6fd' : '#fff3b0');
      }
      // Subtle twinkling sparkles atop Floating Crown star & twin Belvedere spire stars
      if (Math.sin(t * 1.8) > 0.25) {
        pxRect(ctx, 639, 31, 3, 3, '#ffffff');
      }
      if (Math.sin(t * 1.5 + 1.0) > 0.3) {
        pxRect(ctx, 525, 53, 2, 2, '#fff9c4');
        pxRect(ctx, 753, 53, 2, 2, '#fff9c4');
      }
      // Gentle warm royal doorway glow at sovereign palace portal (640, 286)
      const dp = 0.14 + 0.08 * Math.sin(t * 2.0);
      drawPixelRadialGlow(ctx, 640, 286, 28, 12, 251, 191, 36, dp, 3);
    }
  }

  // ── 4. Upper Windmill Single Rotating 4-Blade Red-White Lattice Sail Wheel, Cyan Hub & Weathervane Glint (Gale) ──
  {
    const { x, y } = SKY_BUILDING_FX_ANCHORS.windmillHub;
    if (inView(x, y, 100)) {
      const p = 0.22 + 0.14 * Math.sin(t * 2.1);
      // Ambient brass stabilizer ring + rotating 4-blade red-and-white striped lattice sails (2.4x speed during Golden Gust!)
      const angle = Math.PI / 4 + tick * (goldenGustActive ? 0.029 : 0.012);
      for (let i = 0; i < 4; i++) {
        const a = angle + i * (Math.PI / 2);
        const ux = Math.cos(a);
        const uy = Math.sin(a);
        const px = -uy;
        const py = ux;
        // Drop shadow pass
        for (let r = 9; r <= 44; r++) {
          const sx = Math.round(x + ux * r) + 2;
          const sy = Math.round(y + uy * r) + 2;
          pxRect(ctx, sx - 1, sy - 1, 2, 2, 'rgba(15, 23, 42, 0.22)');
        }
        // Lattice sail cloth strips (crisp 1px red & cream-white alternating stripes on trailing side)
        for (let r = 13; r <= 42; r++) {
          const stripe = Math.floor((r - 13) / 5) % 2 === 0;
          const clothSpan = Math.min(8, 5 + Math.floor((r - 13) / 8));
          const clothCol = stripe ? '#dc2626' : '#fffbeb';
          const trimCol = stripe ? '#991b1b' : '#f5c84c';
          for (let off = 2; off <= clothSpan; off++) {
            const cxp = Math.round(x + ux * r + px * off);
            const cyp = Math.round(y + uy * r + py * off);
            pxRect(ctx, cxp, cyp, 2, 2, off === clothSpan ? trimCol : clothCol);
          }
          // Lattice crossbars every 6 px
          if ((r - 13) % 6 === 0) {
            for (let off = 1; off <= clothSpan; off++) {
              pxRect(ctx, Math.round(x + ux * r + px * off), Math.round(y + uy * r + py * off), 1, 1, '#5c3317');
            }
          }
        }
        // Main dark-oak & brass spar beam
        for (let r = 7; r <= 45; r++) {
          const bx = Math.round(x + ux * r);
          const by = Math.round(y + uy * r);
          pxRect(ctx, bx - 1, by - 1, 3, 3, r % 9 === 0 ? '#f5c84c' : '#3b2514');
          pxRect(ctx, bx, by, 1, 1, '#92400e');
        }
      }

      // Outer antique-brass stabilizer ring
      for (let deg = 0; deg < 28; deg++) {
        const rad = (deg / 28) * Math.PI * 2 + angle * 0.25;
        const rx = Math.round(x + Math.cos(rad) * 19);
        const ry = Math.round(y + Math.sin(rad) * 19);
        pxRect(ctx, rx, ry, 2, 2, deg % 2 === 0 ? '#f5c84c' : '#92400e');
      }

      // Glowing Cyan Crystal Core Hub
      drawPixelRadialGlow(ctx, x, y, 15, 15, 34, 211, 238, plumes.gale ? p + 0.22 : p + 0.06, 3);
      if (plumes.gale) {
        drawPixelRadialGlow(ctx, x, y, 42, 38, 251, 191, 36, 0.18, 3);
      }
      drawPixelEllipse(ctx, x, y, 8, 8, '#3b2514');
      drawPixelEllipse(ctx, x, y, 6, 6, '#f5c84c');
      drawPixelEllipse(ctx, x, y, 4, 4, '#0284c7');
      pxRect(ctx, x - 2, y - 2, 4, 4, '#67e8f9');
      if (Math.sin(t * 2.3) > 0.15) pxRect(ctx, x - 1, y - 1, 2, 2, '#ffffff');

      // Sweeping multi-layered wind trails + cupola Latios weathervane glint
      for (let wi = 0; wi < 4; wi++) {
        const wOff = Math.floor((tick * (1.7 + wi * 0.25) + wi * 17) % 66);
        const wy = y - 24 + wi * 15;
        const wa = (0.48 + 0.22 * Math.sin(t * 1.5 + wi)).toFixed(2);
        pxRect(ctx, x - 54 + wOff, wy, 14 + (wi % 2) * 4, 1, `rgba(224, 242, 254, ${wa})`);
      }
      if (Math.sin(t * 1.7 + 0.9) > 0.25) pxRect(ctx, 159, 317, 3, 3, '#fff9c4');
    }
  }

  // ── 5. Sky Workshop Twin Telemetry LEDs, Steam Wisps, Rotating Brass Propeller & Yard Lanterns (Thrust) ──
  {
    const env = SKY_BUILDING_FX_ANCHORS.workshopEnvelope;
    const prop = SKY_BUILDING_FX_ANCHORS.workshopPropeller;
    if (inView(env.x, env.y + 45, 160)) {
      const ledOn = Math.floor(tick / 14) % 2 === 0;
      const ledA = ledOn ? '#a5f3fc' : '#22d3ee';
      const ledB = ledOn ? '#fbbf24' : '#92400e';
      // Blinking telemetry pins inside West & East lower blueprint bays (y: 714..718)
      pxRect(ctx, 76, 715, 2, 2, ledA);
      pxRect(ctx, 82, 717, 2, 2, ledB);
      pxRect(ctx, 158, 715, 2, 2, ledA);
      pxRect(ctx, 164, 717, 2, 2, ledB);
      // Clerestory skylight shimmer above hangar roof & Relay Core cyan-gold bay pulse
      const clerPulse = 0.14 + 0.10 * Math.sin(t * 2.0);
      drawPixelRadialGlow(ctx, 120, 658, 18, 6, 56, 189, 248, plumes.thrust ? clerPulse + 0.14 : clerPulse, 2);
      if (Math.sin(t * 1.8) > 0.15) pxRect(ctx, 119, 658, 3, 3, '#e0f2fe');
      const bayPulse = 0.14 + 0.08 * Math.sin(t * 2.3);
      drawPixelRadialGlow(ctx, 120, 718, 18, 10, 56, 189, 248, plumes.thrust ? bayPulse + 0.14 : bayPulse, 3);
      drawPixelRadialGlow(ctx, 120, 720, 10, 6, 250, 204, 21, bayPulse, 2);
      // Soft rising steam wisps drifting from west copper steam exhaust nozzle (65, 676) & east boiler vent (170, 682)
      for (const [exX, exY] of [[65, 674], [170, 680]] as const) {
        for (let i = 0; i < 3; i++) {
          const life = ((tick * 0.52 + i * 22 + exX) % 66) / 66;
          const sx = Math.round(exX + (exX < 120 ? -life * 8 : life * 6) + Math.sin(t * 2.0 + i) * 2);
          const sy = Math.round(exY - life * 24);
          const sa = (1 - life) * 0.48;
          if (sa > 0.06) {
            drawPixelEllipse(ctx, sx, sy, 2.5 + life * 3, 2 + life * 2, `rgba(241, 245, 249, ${sa.toFixed(2)})`);
          }
        }
      }
      // Pulsing cyan airship nose emitter + warm gondola porthole glow
      const p = 0.24 + 0.14 * Math.sin(t * 2.0);
      drawPixelRadialGlow(ctx, env.x - 52, env.y, 12, 10, 34, 211, 238, plumes.thrust ? p + 0.18 : p, 3);
      drawPixelRadialGlow(ctx, env.x, env.y + 23, 18, 6, 251, 191, 36, 0.14 + 0.06 * Math.sin(t * 1.7), 2);
      // Smooth rotating 4-blade brass propeller centered cleanly on drive shaft axle hub (prop.x=191, prop.y=696)
      const ang = tick * 0.18;
      const lenA = Math.max(3, Math.round(13 * Math.abs(Math.cos(ang))));
      const lenB = Math.max(3, Math.round(13 * Math.abs(Math.sin(ang))));
      // Rear shaded blade pair + faint motion sheen
      pxRect(ctx, prop.x - 1, prop.y - lenB, 3, lenB * 2 + 1, 'rgba(255, 243, 176, 0.42)');
      pxRect(ctx, prop.x - 1, prop.y - lenB + 1, 3, Math.max(2, lenB * 2 - 1), '#78350f');
      pxRect(ctx, prop.x, prop.y - lenB + 2, 1, Math.max(1, lenB * 2 - 3), '#d97706');
      // Primary crisp golden blade pair + bright specular core
      pxRect(ctx, prop.x - 2, prop.y - lenA - 1, 5, lenA * 2 + 3, '#3b2514');
      pxRect(ctx, prop.x - 1, prop.y - lenA, 3, lenA * 2 + 1, '#f5c84c');
      pxRect(ctx, prop.x, prop.y - lenA + 1, 1, Math.max(1, lenA * 2 - 1), '#fef08a');
      // Centered bronze-gold propeller spinner cap locked cleanly onto drive axle
      pxRect(ctx, prop.x - 3, prop.y - 3, 7, 6, '#3b2514');
      pxRect(ctx, prop.x - 2, prop.y - 2, 5, 4, '#b45309');
      pxRect(ctx, prop.x - 1, prop.y - 2, 3, 3, '#f5c84c');
      pxRect(ctx, prop.x, prop.y - 1, 2, 1, '#fffbeb');
      // Twinkling amber-cyan glows on twin hangar yard lanterns (93, 741) & (152, 741)
      for (const [lx, ly, ph] of [[93, 741, 0.2], [152, 741, 2.4]] as const) {
        const la = 0.20 + 0.12 * Math.sin(t * 2.2 + ph);
        drawPixelRadialGlow(ctx, lx, ly, 8, 6, 56, 189, 248, la, 2);
        drawPixelRadialGlow(ctx, lx, ly - 1, 5, 4, 251, 191, 36, la, 2);
      }
    }
  }

  // ── 6. Cloudhaven Inn Rising Hearth Chimney Smoke, Hearth Portal Glow & Cafe Lanterns (Hearth) ──
  {
    const { x, y } = SKY_BUILDING_FX_ANCHORS.innChimney;
    if (inView(x, y + 60, 150)) {
      for (let i = 0; i < 5; i++) {
        const life = ((tick * 0.44 + i * 16) % 80) / 80;
        const potOffset = i % 2 === 0 ? -4 : 3;
        const sx = Math.round(x + potOffset + life * 18 + Math.sin(t * 1.4 + i) * 3);
        const sy = Math.round(y - 6 - life * 38);
        const alpha = (1 - life) * 0.52;
        if (alpha > 0.06) {
          drawPixelEllipse(ctx, sx, sy, 3.5 + life * 5, 2.5 + life * 3, `rgba(248, 242, 230, ${alpha.toFixed(2)})`);
        }
      }
      // Warm alpine doorway hearth welcome glow (288, 886)
      const dp = 0.16 + 0.08 * Math.sin(t * 1.9);
      drawPixelRadialGlow(ctx, 288, 886, 24, 12, 251, 191, 36, plumes.hearth ? dp + 0.14 : dp, 3);
      if (plumes.hearth) {
        drawPixelRadialGlow(ctx, 274, 876, 56, 28, 245, 158, 11, 0.18, 3);
      }
      // Twinkling amber glows on Menu Board lantern, Outdoor Sky Cafe lantern, Juliet balcony & porch lamps
      for (const [lx, ly, ph] of [
        [217, 868, 0.0],
        [220, 907, 1.4],
        [288, 839, 2.6],
        [269, 875, 0.8],
        [307, 875, 3.5],
      ] as const) {
        const a = 0.22 + 0.15 * Math.sin(t * 2.1 + ph);
        drawPixelRadialGlow(ctx, lx, ly, 8, 6, 251, 191, 36, a, 2);
      }
      // Subtle rising tea steam wisps above Outdoor Sky Cafe table mug (216, 906)
      for (let i = 0; i < 2; i++) {
        const life = ((tick * 0.4 + i * 24) % 48) / 48;
        const msx = Math.round(216 + Math.sin(t * 1.8 + i) * 1.5);
        const msy = Math.round(905 - life * 10);
        const ma = (1 - life) * 0.42;
        if (ma > 0.06) pxRect(ctx, msx, msy, 2, 2, `rgba(255, 251, 235, ${ma.toFixed(2)})`);
      }
    }
  }

  // ── 7. Observatory Twinkling Constellations, Minaret Beacon & Armillary Core Pulse (Starlight) ──
  {
    const arm = SKY_BUILDING_FX_ANCHORS.observatoryArmillary;
    if (inView(1040, 444, 150)) {
      const domeBaseY = 434;
      for (const [sx, sy, ph] of OBSERVATORY_STARS) {
        if (Math.sin(t * 1.8 + ph) > 0.15) {
          pxRect(ctx, 1040 + sx, domeBaseY + sy, 2, 2, '#fff9c4');
        }
      }
      const p = 0.20 + 0.14 * Math.sin(t * 1.9);
      drawPixelRadialGlow(ctx, arm.x, arm.y - 22, 16, 14, 192, 132, 252, plumes.starlight ? p + 0.22 : p, 3);
      if (plumes.starlight) {
        drawPixelRadialGlow(ctx, 1040, 404, 64, 40, 192, 132, 252, 0.22, 4);
      }
      // West Amethyst Minaret star (952, 410), Telescope lens (1055, 366), & Dome Crown Star (1040, 360)
      if (Math.sin(t * 1.6 + 0.8) > 0.25) {
        pxRect(ctx, 951, 409, 2, 2, '#fff9c4');
      }
      if (Math.sin(t * 2.0 + 1.9) > 0.20) {
        pxRect(ctx, 1054, 365, 2, 2, '#e0f2fe');
      }
      if (Math.sin(t * 1.5) > 0.22) {
        pxRect(ctx, 1039, 359, 3, 3, '#ffffff');
      }
      // Subtle violet-gold sanctuary doorway glow spilling onto astral entrance stairs
      const dp = 0.14 + 0.08 * Math.sin(t * 2.0);
      drawPixelRadialGlow(ctx, 1040, 554, 24, 12, 192, 132, 252, dp, 3);
    }
  }

  // ── 8. Sky Chapel 9-Spire Cathedral: Choir Arch Glow, Warm Doorway Spill, Spire Stars & Reflection Pool ──
  {
    const halo = SKY_BUILDING_FX_ANCHORS.chapelHalo;
    const bell = SKY_BUILDING_FX_ANCHORS.chapelBell;
    if (inView(halo.x, halo.y, 180)) {
      const p = 0.16 + 0.10 * Math.sin(t * 1.5);
      drawPixelRadialGlow(ctx, halo.x, halo.y, 26, 20, 250, 204, 21, plumes.radiance ? p + 0.18 : p, 3);
      // Warm doorway light flicker spilling down onto sweeping Grand Marble Staircase
      const dp = 0.14 + 0.08 * Math.sin(t * 2.1);
      drawPixelRadialGlow(ctx, 1088, 1052, 28, 13, 251, 191, 36, dp, 3);
      // Softly breathing golden fire halos on tall Sacred Courtyard lanterns (65,68 & 70,68)
      for (const lx of [65 * T + 8, 70 * T + 8]) {
        const lp = 0.18 + 0.12 * Math.sin(t * 2.3 + lx * 0.05);
        drawPixelRadialGlow(ctx, lx, 68 * T - 14, 18, 13, 250, 204, 21, lp, 3);
      }
      // Gentle shimmering ripples across Sacred Reflection Pool (x:58..64, y:68..70) & spring basin (69..70,70)
      for (const [rx, ry, ph] of [
        [59 * T + 2, 68 * T + 8, 0.0],
        [62 * T + 6, 69 * T + 6, 1.7],
        [63 * T + 1, 68 * T + 12, 3.2],
        [61 * T + 8, 70 * T + 3, 4.5],
        [69 * T + 6, 70 * T + 6, 2.4],
      ] as const) {
        const shift = Math.round(Math.sin(t * 1.6 + ph) * 3);
        const alpha = (0.35 + 0.30 * Math.sin(t * 2.2 + ph)).toFixed(2);
        pxRect(ctx, rx + shift, ry, 7, 1, `rgba(224, 242, 254, ${alpha})`);
      }
      // Twinkling Seraph Star sparkles atop central spire (1088, 829) & twin corner spires (990/1186, 882)
      if (Math.sin(t * 1.7) > 0.25) {
        pxRect(ctx, 1087, 829, 3, 3, '#ffffff');
      }
      if (Math.sin(t * 1.4 + 1.1) > 0.3) {
        pxRect(ctx, 989, 881, 2, 2, '#fff9c4');
        pxRect(ctx, 1185, 881, 2, 2, '#fff9c4');
      }
      if (Math.sin(t * 1.4) > 0.35) {
        pxRect(ctx, bell.x - 1, bell.y + 4, 2, 2, '#fff9c4');
        pxRect(ctx, bell.x - 6, bell.y, 1, 1, '#bae6fd');
        pxRect(ctx, bell.x + 6, bell.y, 1, 1, '#bae6fd');
      }
    }
  }

  // ── 9. Crystal Plaza Drifting Sakura Petals ──
  if (inView(640, 640, 260)) {
    for (let i = 0; i < 14; i++) {
      const life = ((tick * 0.36 + i * 27) % 100) / 100;
      const px = Math.round(448 + ((i * 41 + life * 190 + Math.sin(t + i) * 10) % 380));
      const py = Math.round(512 + life * 226);
      pxRect(ctx, px, py, 2, 2, i % 2 === 0 ? '#f9a8d4' : '#fff1f2');
    }
  }

  // ── 10. Crystal Fountain, 6 Plume Resonance Pips & 6/6 Awakened Radiance ──
  {
    const fcX = 40 * T;
    const fcY = 40 * T;
    const cryY = SKY_BUILDING_FX_ANCHORS.fountainCrystal.y;
    if (inView(fcX, fcY, 240)) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 1.4);

      // Always: subtle sparkling fountain ripples & crystal glint + night/awaken boost
      if (isNight || isSunset) {
        drawPixelRadialGlow(
          ctx,
          fcX,
          cryY + 6,
          isNight ? 58 : 42,
          isNight ? 36 : 26,
          56,
          189,
          248,
          isNight ? 0.24 + pulse * 0.08 : 0.14,
          4
        );
      }
      const rip = Math.round(Math.sin(t * 2.0) * 2);
      pxRect(ctx, fcX - 18 + rip, fcY + 5, 7, 1, '#ffffff');
      pxRect(ctx, fcX + 9 - rip, fcY + 7, 7, 1, '#e0f2fe');
      if (Math.sin(t * 2.4) > 0.2) pxRect(ctx, fcX - 3, cryY - 14, 3, 3, '#ffffff');
      for (const [rxOff, ryOff, ph] of [
        [-28, -16, 0.0],
        [28, -16, 1.4],
        [-28, 16, 2.8],
        [28, 16, 4.2],
      ] as const) {
        if (Math.sin(t * 2.1 + ph) > 0.15) {
          pxRect(ctx, fcX + rxOff - 1, fcY + ryOff - 16, 2, 2, '#fff9c4');
        }
      }

      // 6 color-coded Plume Resonance Pips around the royal sapphire mosaic ring
      const flags = [
        plumes.sovereignty,
        plumes.gale,
        plumes.thrust,
        plumes.hearth,
        plumes.starlight,
        plumes.radiance,
      ];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
        const rx = Math.round(fcX + Math.cos(a) * 99);
        const ry = Math.round(fcY + Math.sin(a) * 69);
        if (flags[i]) {
          drawPixelRadialGlow(ctx, rx, ry, 10, 8, 250, 204, 21, 0.28 + pulse * 0.14, 3);
          pxRect(ctx, rx - 2, ry - 2, 5, 5, '#0f1738');
          pxRect(ctx, rx - 1, ry - 1, 3, 3, PLUME_ORB_COLORS[i]);
        }
      }

      // Full 6/6 Celestial Plumes Awakened state (vivid, royal, balanced!)
      if (plumes.all) {
        drawPixelRadialGlow(ctx, fcX, cryY + 8, 72, 48, 56, 189, 248, 0.26 + pulse * 0.10, 4);
        drawPixelRadialGlow(ctx, fcX, cryY + 8, 50, 32, 250, 204, 21, 0.20 + pulse * 0.10, 3);

        // 6 orbiting color-coded Plume Orbs circling the Azure Crystal
        for (let i = 0; i < 6; i++) {
          const ang = (i * Math.PI) / 3 + t * 0.65;
          const ox = Math.round(fcX + Math.cos(ang) * 42);
          const oy = Math.round(cryY + 6 + Math.sin(ang) * 16);
          pxRect(ctx, ox - 3, oy - 3, 7, 7, 'rgba(255, 255, 255, 0.35)');
          pxRect(ctx, ox - 2, oy - 2, 5, 5, '#0f1738');
          pxRect(ctx, ox - 1, oy - 1, 3, 3, PLUME_ORB_COLORS[i]);
        }

        // Ascending golden sparkle motes above fountain
        for (let i = 0; i < 6; i++) {
          const life = ((tick * 0.55 + i * 17) % 60) / 60;
          const sx = Math.round(fcX - 18 + ((i * 13) % 36));
          const sy = Math.round(cryY - life * 54);
          pxRect(ctx, sx, sy, 2, 2, i % 2 === 0 ? '#fff3b0' : '#bae6fd');
        }

        // Energy conduit pulses flowing smoothly along all 4 cardinal royal viaducts!
        const conduitShift = Math.floor(tick * 2.0) % 48;
        // North viaduct (y: 24..30 -> 384..480)
        for (let py = 392; py < 480; py += 48) {
          const yCur = py + conduitShift;
          if (yCur < 492) {
            drawPixelLine(ctx, fcX - 1, yCur, fcX - 1, yCur + 10, '#38bdf8', 3);
            pxRect(ctx, fcX, yCur + 2, 2, 6, '#fff3b0');
          }
        }
        // South viaduct (y: 49..62 -> 784..992)
        for (let py = 784; py < 992; py += 48) {
          const yCur = py + conduitShift;
          if (yCur < 1000) {
            drawPixelLine(ctx, fcX - 1, yCur, fcX - 1, yCur + 10, '#38bdf8', 3);
            pxRect(ctx, fcX, yCur + 2, 2, 6, '#fff3b0');
          }
        }
        // West viaduct (x: 22..27 -> 352..432) & East viaduct (x: 52..57 -> 832..912)
        const wxPulse = 356 + (conduitShift % 44);
        pxRect(ctx, wxPulse, fcY - 1, 10, 3, '#38bdf8');
        pxRect(ctx, wxPulse + 2, fcY, 6, 1, '#fff3b0');
        const exPulse = 838 + (conduitShift % 32);
        pxRect(ctx, exPulse, fcY - 1, 10, 3, '#38bdf8');
        pxRect(ctx, exPulse + 2, fcY, 6, 1, '#fff3b0');
      }
    }
  }

  // ── 11. Raised South Triumphal Winged Marble Return Portal, Viaduct Lanterns & Crown Shimmer ──
  {
    const px = 40 * T;
    const py = 74 * T;
    if (inView(px, py - 24, 160)) {
      const p = 0.24 + 0.16 * Math.sin(t * 2.1);
      drawPixelEllipse(ctx, px, py, 22, 9, `rgba(186, 230, 253, ${p.toFixed(2)})`);
      if (Math.sin(t * 3.0) > 0.1) pxRect(ctx, px - 5, py - 2, 2, 2, '#fff3b0');
      if (Math.cos(t * 2.6) > 0.1) pxRect(ctx, px + 4, py + 1, 2, 2, '#fff3b0');
      // Twin pier azure spire-lantern pulse glints (599, 1120 & 679, 1120)
      const lp = 0.16 + 0.10 * Math.sin(t * 1.9);
      drawPixelRadialGlow(ctx, 599, 1120, 10, 10, 56, 189, 248, lp, 2);
      drawPixelRadialGlow(ctx, 679, 1120, 10, 10, 56, 189, 248, lp, 2);
      // Central Sovereign Star Crown twinkle at 640, 1106
      drawPixelRadialGlow(
        ctx,
        640,
        1120,
        plumes.all ? 24 : 14,
        plumes.all ? 16 : 10,
        56,
        189,
        248,
        plumes.all ? 0.30 : 0.16,
        3
      );
      if (Math.sin(t * 2.2) > 0.2) pxRect(ctx, 639, 1106, 2, 2, '#ffffff');
    }
    // Gentle warm lantern glows on South Viaduct Mid-Span Balconies (centered on tower bulbs)
    for (const [lx, ly] of [
      [37 * T + 5, 52 * T + 7],
      [42 * T + 11, 52 * T + 7],
      [37 * T + 8, 1033],
      [42 * T + 8, 1033],
    ] as const) {
      if (!inView(lx, ly, 40)) continue;
      const gl = 0.16 + 0.10 * Math.sin(t * 2.1 + lx * 0.05);
      drawPixelRadialGlow(ctx, lx, ly, 15, 11, 250, 204, 21, gl, 3);
    }
    // Lower Scenic Overlook Deck Twin Standing Lantern Glows
    for (const [lx, ly] of [
      [1 * T + 4, 56 * T + 2],
      [1 * T + 4, 58 * T + 10],
    ] as const) {
      if (!inView(lx, ly, 40)) continue;
      const gl = (isNight ? 0.26 : 0.18) + 0.06 * Math.sin(t * 2.3 + ly * 0.04);
      drawPixelRadialGlow(ctx, lx, ly, 14, 10, 250, 204, 21, gl, 3);
    }
  }

  // ── 12. Swirling Aether Jump Pad Wind Spirals & Satellite Secret Chest Sparkles ──
  for (const [jx, jy] of JUMP_PAD_COORDS) {
    if (!inView(jx, jy, 40)) continue;
    const jpGlow = (isNight ? 0.26 : 0.16) + 0.08 * Math.sin(t * 2.4);
    drawPixelRadialGlow(ctx, jx, jy, 12, 8, 56, 189, 248, jpGlow, 2);
    for (let i = 0; i < 4; i++) {
      const a = t * 2.1 + (i * Math.PI) / 2;
      const lift = ((tick * 0.45 + i * 7) % 16) / 16;
      const sx = Math.round(jx + Math.cos(a) * (6 - lift * 2));
      const sy = Math.round(jy + 1 - lift * 14 + Math.sin(a) * 2);
      pxRect(ctx, sx, sy, 2, 2, i % 2 === 0 ? '#bae6fd' : '#ffffff');
    }
  }
  for (const [cx, cy, cCol] of [
    [28 * T + 8, 72 * T + 4, '#fde047'],
    [72 * T + 8, 7 * T + 4, '#e879f9'],
    [8 * T + 8, 7 * T + 4, '#f9a8d4'],
  ] as const) {
    if (!inView(cx, cy, 32)) continue;
    if (Math.sin(t * 2.5 + cx * 0.1) > 0.1) {
      pxRect(ctx, cx - 2, cy - 3, 2, 2, cCol);
      pxRect(ctx, cx + 2, cy - 1, 2, 2, '#ffffff');
    }
  }

  // ── 13. Drifting Cloud Shadows Over Islands (Lightweight Environmental Micro-Juice) ──
  for (const [seedX, baseY, rx, ry] of [
    [160, 310, 68, 22],
    [520, 610, 82, 26],
    [940, 820, 74, 24],
  ] as const) {
    const cx = Math.round(((seedX + tick * 0.28) % 1480) - 100);
    const cy = Math.round(baseY + Math.sin(t * 0.2 + seedX) * 8);
    if (!inView(cx, cy, rx + 24)) continue;
    drawPixelEllipse(ctx, cx, cy, rx, ry, 'rgba(15, 23, 42, 0.075)');
  }

  // ── 14. Reactive Perched Pixel Birds (Startle & Flutter Upward when Hero Approaches) ──
  for (const b of PERCHED_BIRDS) {
    if (!inView(b.x, b.y, 48)) continue;
    const dist = playerWorldPx
      ? Math.hypot(b.x - playerWorldPx.x, b.y - playerWorldPx.y)
      : 999;
    const startled = dist < 3.4 * T;
    const flutterT = startled ? ((tick * 0.22 + b.phase) % 1) : 0;
    const bx = Math.round(b.x + (startled ? Math.sin(t * 3.8 + b.phase) * 7 + (b.x > 640 ? 9 : -9) : Math.sin(t * 0.9 + b.phase) > 0.7 ? 1 : 0));
    const by = Math.round(b.y - (startled ? 12 + flutterT * 10 : Math.sin(t * 1.4 + b.phase) > 0.65 ? 1 : 0));
    const wingBeat = startled ? Math.floor(tick / 4) % 2 === 0 : false;
    drawPixelEllipse(ctx, bx, b.y + 4, 2, 1, 'rgba(15, 23, 42, 0.20)');
    pxRect(ctx, bx - 1, by, 3, 2, '#1e293b');
    pxRect(ctx, bx, by, 2, 2, b.body);
    if (wingBeat) {
      pxRect(ctx, bx - 2, by - 2, 2, 2, b.wing);
      pxRect(ctx, bx + 2, by - 2, 2, 2, b.wing);
    } else {
      pxRect(ctx, bx - 1, by + 1, 2, 1, b.wing);
      pxRect(ctx, bx + 2, by + 1, 1, 1, '#f59e0b');
    }
  }

  // ── 15. Golden Gust Dynamic Wind Ribbons & Cross-Island Blossom Gust ──
  if (goldenGustActive) {
    for (let gi = 0; gi < 11; gi++) {
      const gx = Math.round(((gi * 137 + tick * 3.4) % 1360) - 40);
      const gy = Math.round(140 + ((gi * 97) % 1020) + Math.sin(t * 2.2 + gi) * 6);
      if (!inView(gx, gy, 56)) continue;
      pxRect(ctx, gx, gy, 24 + (gi % 3) * 8, 1, 'rgba(254, 240, 138, 0.78)');
      pxRect(ctx, gx + 4, gy + 1, 14, 1, 'rgba(251, 191, 36, 0.45)');
      if (gi % 2 === 0) {
        pxRect(ctx, gx + 10, gy - 2, 2, 2, gi % 4 === 0 ? '#f9a8d4' : '#fff3b0');
      }
    }
  }

  // ── 16. Starfall Collectible Starlight Shards ──
  if (dynamicFx && dynamicFx.shards.length > 0) {
    for (let i = 0; i < dynamicFx.shards.length; i++) {
      const shard = dynamicFx.shards[i];
      if (shard.collected) continue;
      const sx = shard.x * T + 8;
      const sy = shard.y * T + 8 + Math.round(Math.sin(t * 2.4 + i) * 2);
      if (!inView(sx, sy, 40)) continue;
      drawPixelRadialGlow(ctx, sx, sy, 14, 10, 250, 204, 21, 0.34 + 0.14 * Math.sin(t * 3.0 + i), 3);
      pxRect(ctx, sx - 1, sy - 5, 2, 10, '#1e293b');
      pxRect(ctx, sx - 4, sy - 2, 8, 4, '#1e293b');
      pxRect(ctx, sx - 1, sy - 4, 2, 8, '#fde047');
      pxRect(ctx, sx - 3, sy - 1, 6, 2, '#f59e0b');
      pxRect(ctx, sx - 1, sy - 2, 2, 4, '#ffffff');
      if (Math.sin(t * 3.1 + i) > 0) {
        pxRect(ctx, sx - 4, sy - 5, 1, 1, '#e0f2fe');
        pxRect(ctx, sx + 4, sy - 4, 1, 1, '#fff9c4');
      }
    }
  }

  // ── 17. Visiting Emerald-Gold Sky-Merchant Airship (moors in open sky south of Upper Pier at cx=24, cy=634) ──
  if (dynamicFx?.merchantActive) {
    const p = dynamicFx.merchantProgress;
    let offsetX = 0;
    let offsetY = 0;
    if (p < 0.12) {
      const k = 1 - p / 0.12;
      offsetX = -Math.round(k * 90);
      offsetY = Math.round(k * 18);
    } else if (p > 0.88) {
      const k = (p - 0.88) / 0.12;
      offsetX = Math.round(k * -90);
      offsetY = -Math.round(k * 24);
    }
    const mx = 24 + offsetX;
    const my = 634 + Math.round(Math.sin(t * 1.3) * 2) + offsetY;
    if (inView(mx, my, 80)) {
      drawPixelEllipse(ctx, mx, my + 24, 22, 6, 'rgba(15, 23, 42, 0.24)');
      if (offsetX === 0) {
        // Mooring line from stern to Upper Pier corner bollard
        drawPixelLine(ctx, mx + 12, my - 1, 34, 606, '#e2e8f0', 1);
      }
      // Overhead emerald & cream striped gondola dirigible canopy
      drawPixelEllipse(ctx, mx, my - 15, 20, 9, '#064e3b');
      drawPixelEllipse(ctx, mx, my - 16, 18, 7, '#059669');
      drawPixelEllipse(ctx, mx, my - 18, 12, 4, '#34d399');
      for (let gx = -12; gx <= 12; gx += 6) {
        pxRect(ctx, mx + gx, my - 21, 2, 11, '#f5c84c');
      }
      // Suspension rigging cables + hull keel
      drawPixelLine(ctx, mx - 12, my - 9, mx - 8, my - 1, '#f5c84c', 1);
      drawPixelLine(ctx, mx + 12, my - 9, mx + 8, my - 1, '#f5c84c', 1);
      pxRect(ctx, mx - 15, my - 1, 30, 9, '#29150b');
      pxRect(ctx, mx - 14, my, 28, 7, '#78350f');
      pxRect(ctx, mx - 14, my, 28, 2, '#f5c84c');
      pxRect(ctx, mx - 12, my + 3, 24, 2, '#065f46');
      // Cargo crates & bow brass lantern
      pxRect(ctx, mx - 9, my - 4, 5, 4, '#b45309');
      pxRect(ctx, mx - 8, my - 3, 3, 2, '#fde047');
      pxRect(ctx, mx + 4, my - 5, 5, 5, '#4c1d95');
      pxRect(ctx, mx + 5, my - 4, 3, 2, '#e879f9');
      drawPixelRadialGlow(ctx, mx + 15, my - 2, 10, 8, 251, 191, 36, 0.34 + 0.1 * Math.sin(t * 2.5), 3);
      pxRect(ctx, mx + 14, my - 3, 3, 3, '#fde047');
    }
  }

  // ── 18. 3-District Harmonic Resonance Beacons + Aether Rainbow Pillar at Crystal Fountain ──
  const resStage = dynamicFx?.resonanceStage ?? 0;
  for (const node of RESONANCE_NODE_COORDS) {
    if (!inView(node.x, node.y, 40)) continue;
    const activeNode = resStage >= node.stage;
    const pulse = (activeNode ? 0.34 : 0.14) + 0.10 * Math.sin(t * 2.5 + node.stage);
    drawPixelRadialGlow(ctx, node.x, node.y, activeNode ? 13 : 8, activeNode ? 10 : 6, node.rgb[0], node.rgb[1], node.rgb[2], pulse, 2);
    if (activeNode) {
      pxRect(ctx, node.x - 1, node.y - 6 - ((Math.floor(tick * 0.25) + node.stage) % 6), 2, 2, '#ffffff');
    }
  }
  if (resStage >= 3) {
    const fcX = 40 * T;
    const cryY = SKY_BUILDING_FX_ANCHORS.fountainCrystal.y;
    if (inView(fcX, cryY - 40, 120)) {
      drawPixelRadialGlow(ctx, fcX, cryY - 12, 42, 64, 56, 189, 248, 0.22 + 0.08 * Math.sin(t * 2.0), 3);
      for (let b = 0; b < RAINBOW_DAY_BANDS.length; b++) {
        const bx = fcX - 4 + b * 2;
        const shift = Math.round(Math.sin(t * 2.8 + b) * 1.5);
        pxRect(ctx, bx + shift, cryY - 76, 1, 68, RAINBOW_DAY_BANDS[b]);
      }
      if (!dynamicFx?.fountainVaultOpened && Math.sin(t * 2.6) > -0.2) {
        pxRect(ctx, fcX - 2, cryY - 32, 4, 4, '#fff9c4');
      }
    }
  }

  // ── 19. Sovereign Sky-Walker Hero Floor Aura Ring (7/7 Rally Reward) ──
  if (dynamicFx?.skyWalkerAuraActive && playerWorldPx) {
    const px = Math.round(playerWorldPx.x);
    const py = Math.round(playerWorldPx.y + 4);
    const pulse = 0.28 + 0.14 * Math.sin(t * 2.4);
    drawPixelRadialGlow(ctx, px, py, 14, 7, 56, 189, 248, pulse, 2);
    drawPixelEllipse(ctx, px, py, 11, 5, 'rgba(245, 200, 76, 0.55)');
    drawPixelEllipse(ctx, px, py, 9, 4, 'rgba(56, 189, 248, 0.42)');
    for (let i = 0; i < 3; i++) {
      const a = t * 2.2 + (i * Math.PI * 2) / 3;
      pxRect(ctx, Math.round(px + Math.cos(a) * 10), Math.round(py + Math.sin(a) * 4), 2, 2, i === 0 ? '#fde047' : '#bae6fd');
    }
  }
}
