import type { BoathouseRodId } from '../boathouseSystems';
import { drawPixelText } from '../../engine/devScene';

export interface PierRenderState {
  tick: number;
  rodId: BoathouseRodId;
  fishingActive: boolean;
  bobberPos01: number;
  inStrikeZone: boolean;
  splashUntil: number;
  lastCatchName: string;
  lastCatchShiny: boolean;
  chainCount: number;
}

const ANGLER_SPRITE: string[] = [
  '..KKKKK..',
  '.KRRRRRK.',
  '.KRRRRRRK',
  '..KSSSSK.',
  '..KSSKSK.',
  '.KBBBBBBK',
  '.KBBBBBBK',
  '..KbbKbK.',
  '..KK..KK.',
];

const ANGLER_PALETTE: Record<string, string> = {
  K: '#181425',
  R: '#dc2626',
  S: '#ffd6bd',
  B: '#1d4ed8',
  b: '#1e293b',
};

function drawMiniMatrix(
  ctx: CanvasRenderingContext2D,
  rows: string[],
  pal: Record<string, string>,
  ox: number,
  oy: number,
  scale = 2
) {
  for (let r = 0; r < rows.length; r++) {
    const line = rows[r];
    for (let c = 0; c < line.length; c++) {
      const ch = line[c];
      if (ch === '.') continue;
      const col = pal[ch];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(ox + c * scale, oy + r * scale, scale, scale);
    }
  }
}

/**
 * Renders the 360x120 16-bit Hoenn Pier & Ocean stage in the Angling tab.
 */
export function renderBoathousePierFrame(
  canvas: HTMLCanvasElement,
  st: PierRenderState
): void {
  const W = 360;
  const H = 120;
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.imageSmoothingEnabled = false;

  // 1. Stepped Hoenn Coastal Sky Bands
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(0, 0, W, 18);
  ctx.fillStyle = '#7dd3fc';
  ctx.fillRect(0, 18, W, 18);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(0, 36, W, 16);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(0, 52, W, 10);

  // Drifting pixel clouds
  const cShift = Math.floor((st.tick * 0.25) % (W + 80));
  for (const [bx, by] of [
    [60, 14],
    [195, 22],
    [310, 11],
  ]) {
    const cx = ((bx + cShift) % (W + 60)) - 40;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx, by, 26, 6);
    ctx.fillRect(cx + 6, by - 4, 14, 4);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(cx + 2, by + 5, 22, 2);
  }

  // Distant Glitter Lighthouse & Emerald Horizon Island
  ctx.fillStyle = '#0f766e';
  ctx.fillRect(256, 54, 48, 8);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(284, 34, 8, 20);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(284, 40, 8, 5);
  ctx.fillStyle = st.tick % 40 < 20 ? '#fef08a' : '#f59e0b';
  ctx.fillRect(285, 30, 6, 4);

  // 2. Stepped Hoenn Ocean Water + Animated Scrolling Wave Crests
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(0, 62, W, 18);
  ctx.fillStyle = '#0369a1';
  ctx.fillRect(0, 80, W, 22);
  ctx.fillStyle = '#0c4a6e';
  ctx.fillRect(0, 102, W, 18);

  // Horizon shimmer strip
  ctx.fillStyle = '#7dd3fc';
  ctx.fillRect(0, 62, W, 2);

  // Animated pixel wave crests
  const wScroll = Math.floor(st.tick * 0.65);
  for (let row = 0; row < 4; row++) {
    const wy = 69 + row * 12;
    const step = 36 + row * 6;
    for (let x = -step; x < W + step; x += step) {
      const wx = ((x - wScroll + row * 17) % (W + step) + (W + step)) % (W + step) - 24;
      ctx.fillStyle = row < 2 ? '#e0f2fe' : '#38bdf8';
      ctx.fillRect(wx, wy, 10, 2);
      ctx.fillRect(wx + 2, wy - 1, 5, 1);
    }
  }

  // 3. Wooden Wharf Pier on the Left (x: 0..108, y: 54..120)
  // Support pilings down into water
  for (const px of [14, 50, 86]) {
    ctx.fillStyle = '#181425';
    ctx.fillRect(px, 66, 10, 54);
    ctx.fillStyle = '#5c2d0c';
    ctx.fillRect(px + 1, 66, 8, 54);
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(px - 1, 86, 12, 2);
  }
  // Pier deck planks
  ctx.fillStyle = '#181425';
  ctx.fillRect(0, 56, 108, 12);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(0, 57, 106, 10);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(0, 58, 105, 4);
  for (let px = 8; px < 104; px += 12) {
    ctx.fillStyle = '#451a03';
    ctx.fillRect(px, 57, 2, 10);
  }
  // Wooden pier bollard
  ctx.fillStyle = '#181425';
  ctx.fillRect(94, 48, 8, 10);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(95, 49, 6, 8);
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(94, 53, 8, 2);

  // 4. Pixel Angler + Selected Fishing Rod on Pier
  const anglerBob = st.fishingActive ? (st.inStrikeZone ? -1 : 0) : Math.floor(st.tick / 24) % 2;
  drawMiniMatrix(ctx, ANGLER_SPRITE, ANGLER_PALETTE, 56, 39 + anglerBob, 2);

  const rodColor =
    st.rodId === 'super' ? '#f43f5e' : st.rodId === 'salt' ? '#38bdf8' : '#a3e635';
  const rodTipX = 96;
  const rodTipY = st.inStrikeZone ? 38 : st.fishingActive ? 34 : 30;
  // Diagonal pixel rod shaft
  for (let s = 0; s <= 18; s++) {
    const rx = Math.round(72 + (s / 18) * (rodTipX - 72));
    const ry = Math.round(48 - (s / 18) * (48 - rodTipY));
    ctx.fillStyle = '#181425';
    ctx.fillRect(rx - 1, ry - 1, 3, 3);
    ctx.fillStyle = rodColor;
    ctx.fillRect(rx, ry, 2, 2);
  }

  // 5. Bobber Position & Curved Pixel Line
  const bobberX = Math.round(132 + Math.max(0, Math.min(1, st.bobberPos01)) * 186);
  const waveBob = st.inStrikeZone ? ((st.tick % 6) < 3 ? 2 : 0) : Math.round(Math.sin(st.tick * 0.14) * 1.5);
  const bobberY = 82 + waveBob;

  // Draw curved pixel fishing line when active or resting
  ctx.fillStyle = '#f8fafc';
  const steps = 22;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const lx = Math.round(rodTipX + (bobberX - rodTipX) * t);
    const sag = st.fishingActive ? Math.sin(t * Math.PI) * 8 : Math.sin(t * Math.PI) * 16;
    const ly = Math.round(rodTipY + (bobberY - rodTipY) * t + sag);
    ctx.fillRect(lx, ly, 1, 1);
  }

  // Water ripple rings around bobber
  const rippleExpand = Math.floor((st.tick % 24) / 3);
  ctx.fillStyle = st.inStrikeZone ? '#fef08a' : '#e0f2fe';
  ctx.fillRect(bobberX - 5 - rippleExpand, 85, 4, 1);
  ctx.fillRect(bobberX + 3 + rippleExpand, 85, 4, 1);

  // Poké-Bobber (Red top, Dark belt, White bottom)
  ctx.fillStyle = '#181425';
  ctx.fillRect(bobberX - 4, bobberY - 4, 8, 8);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(bobberX - 3, bobberY - 3, 6, 3);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(bobberX - 3, bobberY + 1, 6, 2);

  // 6. Classic Pokémon "! OH! A BITE!" Reaction Bubble when Cursor enters Zone
  if (st.fishingActive && st.inStrikeZone) {
    const bx = Math.min(W - 88, Math.max(120, bobberX - 36));
    const by = 40;
    ctx.fillStyle = '#181425';
    ctx.fillRect(bx, by, 76, 18);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(bx + 2, by + 2, 72, 14);
    drawPixelText(ctx, '! OH! A BITE!', bx + 38, by + 6, '#b91c1c', 1, 'center');
  }

  // 7. Catch Splash Burst + Leaping Catch Banner
  const now = Date.now();
  if (now < st.splashUntil && st.lastCatchName) {
    const burst = Math.floor(((st.splashUntil - now) % 600) / 75);
    for (let i = -3; i <= 3; i++) {
      if (i === 0) continue;
      const sx = bobberX + i * 5;
      const sy = 76 - Math.abs(4 - Math.abs(i)) * 4 + (burst % 3);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(sx, sy, 3, 3);
      if (st.lastCatchShiny) {
        ctx.fillStyle = '#fde047';
        ctx.fillRect(sx + 1, sy - 4, 2, 2);
      }
    }
    const label = `${st.lastCatchShiny ? '* SHINY ' : ''}${st.lastCatchName.toUpperCase()}!`;
    drawPixelText(ctx, label, bobberX, 24, st.lastCatchShiny ? '#fef08a' : '#ffffff', 1, 'center', '#181425');
  }

  // 8. Top-Right Chain Fishing Streak Pill on Stage
  if (st.chainCount > 0) {
    ctx.fillStyle = '#181425';
    ctx.fillRect(W - 86, 6, 80, 14);
    ctx.fillStyle = st.chainCount >= 4 ? '#f59e0b' : '#0f766e';
    ctx.fillRect(W - 84, 8, 76, 10);
    drawPixelText(
      ctx,
      `CHAIN x${st.chainCount}`,
      W - 46,
      10,
      '#fef08a',
      1,
      'center',
      '#181425'
    );
  }
}
