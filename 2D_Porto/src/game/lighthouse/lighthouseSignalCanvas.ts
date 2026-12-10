import type { LighthouseBeamMode, SignalTierId } from '../lighthouseSystems';
import { drawPixelText } from '../../engine/devScene';

export interface SignalHarborRenderState {
  tick: number;
  tier: SignalTierId;
  beamMode: LighthouseBeamMode;
  phase: 'idle' | 'showing' | 'input';
  progress01: number;
  flashHex: string | null;
  celebrateUntil: number;
}

const STARS: ReadonlyArray<[number, number]> = [
  [18, 12],
  [54, 24],
  [92, 9],
  [136, 19],
  [178, 10],
  [218, 22],
  [258, 14],
  [36, 36],
  [112, 34],
  [202, 32],
];

/**
 * Renders the 360x116 16-bit Olivine Twilight Harbor & Approaching Ship stage.
 */
export function renderLighthouseSignalFrame(
  canvas: HTMLCanvasElement,
  st: SignalHarborRenderState
): void {
  const W = 360;
  const H = 116;
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.imageSmoothingEnabled = false;

  // 1. Stepped Johto Twilight Sky + Twinkling Stars & Crescent Moon
  ctx.fillStyle = '#09152b';
  ctx.fillRect(0, 0, W, 24);
  ctx.fillStyle = '#112545';
  ctx.fillRect(0, 24, W, 22);
  ctx.fillStyle = '#1c3b64';
  ctx.fillRect(0, 46, W, 18);

  for (let i = 0; i < STARS.length; i++) {
    const [sx, sy] = STARS[i];
    const lit = ((st.tick + i * 7) % 36) < 26;
    ctx.fillStyle = lit ? '#fef08a' : '#64748b';
    ctx.fillRect(sx, sy, 2, 2);
  }

  // Pixel Crescent Moon
  ctx.fillStyle = '#fef9c3';
  ctx.fillRect(42, 10, 10, 10);
  ctx.fillStyle = '#09152b';
  ctx.fillRect(45, 9, 8, 8);

  // 2. Dark West Sea Ocean + Scrolling Wave Crests
  ctx.fillStyle = '#0f3d62';
  ctx.fillRect(0, 64, W, 16);
  ctx.fillStyle = '#0c2e4b';
  ctx.fillRect(0, 80, W, 20);
  ctx.fillStyle = '#081f36';
  ctx.fillRect(0, 100, W, 16);

  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(0, 64, W, 1);

  const wScroll = Math.floor(st.tick * 0.55);
  for (let row = 0; row < 3; row++) {
    const wy = 72 + row * 12;
    const step = 40 + row * 8;
    for (let x = -step; x < W + step; x += step) {
      const wx = ((x - wScroll + row * 15) % (W + step) + (W + step)) % (W + step) - 24;
      ctx.fillStyle = row === 0 ? '#7dd3fc' : '#0284c7';
      ctx.fillRect(wx, wy, 10, 2);
    }
  }

  // 3. Olivine Rocky Headland & Red-and-White Glitter Lighthouse on Right
  ctx.fillStyle = '#181425';
  ctx.fillRect(280, 62, 80, 54);
  ctx.fillStyle = '#334155';
  ctx.fillRect(284, 64, 76, 52);
  ctx.fillStyle = '#475569';
  ctx.fillRect(288, 66, 68, 12);

  // Lighthouse Tower Shaft (striped red/ivory)
  const lx = 310;
  ctx.fillStyle = '#181425';
  ctx.fillRect(lx - 1, 22, 22, 46);
  const bands = ['#dc2626', '#faf4e4', '#dc2626', '#faf4e4', '#dc2626'];
  for (let i = 0; i < bands.length; i++) {
    ctx.fillStyle = bands[i];
    ctx.fillRect(lx, 24 + i * 8, 20, 8);
  }
  // Gallery Balcony
  ctx.fillStyle = '#92400e';
  ctx.fillRect(lx - 3, 21, 26, 3);

  // Lantern Glass Room + Cupola Roof
  const idleBeamHex =
    st.beamMode === 'aurora' ? '#38bdf8' : st.beamMode === 'foghorn' ? '#fb923c' : '#facc15';
  const beamColor = st.flashHex || idleBeamHex;

  ctx.fillStyle = '#181425';
  ctx.fillRect(lx + 2, 10, 16, 12);
  ctx.fillStyle = st.flashHex ? st.flashHex : '#fde047';
  ctx.fillRect(lx + 3, 11, 14, 10);
  // Roof
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(lx + 1, 7, 18, 4);
  ctx.fillRect(lx + 5, 4, 10, 3);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(lx + 9, 1, 2, 3);

  // Fresnel Searchlight Cone casting Left across Ocean
  const beamAlpha = st.flashHex ? 0.42 : 0.14;
  ctx.save();
  ctx.fillStyle = beamColor;
  ctx.globalAlpha = beamAlpha;
  ctx.beginPath();
  ctx.moveTo(lx + 4, 15);
  ctx.lineTo(70, 50);
  ctx.lineTo(70, 82);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 4. Approaching Vessel (Sloop / S.S. Aqua / Storm Galleon) sailing toward Lighthouse
  const shipX = Math.round(28 + Math.max(0, Math.min(1, st.progress01)) * 212);
  const bob = Math.floor(st.tick / 14) % 2;
  const shipY = 66 + bob;

  // Wake foam behind ship
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(shipX - 14, shipY + 12, 12, 2);
  ctx.fillRect(shipX - 24, shipY + 13, 8, 1);

  if (st.tier === 'sloop') {
    // Cozy Sloop Sailboat
    ctx.fillStyle = '#181425';
    ctx.fillRect(shipX, shipY + 7, 32, 8);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(shipX + 2, shipY + 8, 28, 6);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(shipX + 15, shipY - 12, 2, 20);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(shipX + 17, shipY - 11, 12, 14);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(shipX + 12, shipY - 12, 4, 3);
  } else if (st.tier === 'ferry') {
    // S.S. Aqua Passenger Liner
    ctx.fillStyle = '#181425';
    ctx.fillRect(shipX - 4, shipY + 5, 48, 10);
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(shipX - 2, shipY + 9, 44, 5);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(shipX, shipY + 2, 40, 7);
    ctx.fillRect(shipX + 8, shipY - 5, 24, 7);
    // Warm lit cabin portholes & smokestack
    ctx.fillStyle = '#fde047';
    for (let px = 6; px < 36; px += 7) {
      ctx.fillRect(shipX + px, shipY + 4, 3, 2);
    }
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(shipX + 12, shipY - 12, 5, 7);
    ctx.fillRect(shipX + 23, shipY - 12, 5, 7);
  } else {
    // Twin-Masted Storm Galleon
    ctx.fillStyle = '#181425';
    ctx.fillRect(shipX - 6, shipY + 4, 54, 12);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(shipX - 4, shipY + 6, 50, 9);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(shipX - 4, shipY + 5, 10, 4);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(shipX + 8, shipY - 14, 14, 18);
    ctx.fillRect(shipX + 26, shipY - 11, 12, 15);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(shipX - 4, shipY + 2, 4, 3);
  }

  // 5. Harbor Celebration Fireworks when Vessel Guided!
  if (Date.now() < st.celebrateUntil) {
    const pulse = Math.floor((Date.now() / 120) % 2);
    for (const [fx, fy, col] of [
      [110, 20, '#fde047'],
      [176, 16, '#38bdf8'],
      [238, 22, '#f472b6'],
    ] as const) {
      ctx.fillStyle = col;
      ctx.fillRect(fx - 4 - pulse * 2, fy, 3, 2);
      ctx.fillRect(fx + 2 + pulse * 2, fy, 3, 2);
      ctx.fillRect(fx, fy - 4 - pulse * 2, 2, 3);
      ctx.fillRect(fx, fy + 2 + pulse * 2, 2, 3);
    }
    drawPixelText(ctx, 'HARBOR CLEAR!', 172, 32, '#fef08a', 1, 'center', '#181425');
  }
}
