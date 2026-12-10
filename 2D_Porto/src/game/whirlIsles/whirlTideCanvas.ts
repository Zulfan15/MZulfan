import type { WhirlTideTierId } from '../whirlIslesSystems';
import { WHIRL_TIDE_TIERS } from '../whirlIslesSystems';

export interface WhirlTideCanvasState {
  tierId: WhirlTideTierId;
  running: boolean;
  chimeCount: number;
  chimesRequired: number;
  streak: number;
  whirlCleared: boolean;
}

interface TideShockwave {
  x: number;
  y: number;
  color: string;
  age: number;
  maxAge: number;
}

export interface WhirlTideCanvasController {
  updateState: (patch: Partial<WhirlTideCanvasState>) => void;
  getWavePos: () => number;
  triggerStrikeFx: (label: string, color?: string, perfect?: boolean) => void;
  setActive: (active: boolean) => void;
  destroy: () => void;
}

export function createWhirlTideCanvas(canvas: HTMLCanvasElement): WhirlTideCanvasController {
  const W = 360;
  const H = 126;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const state: WhirlTideCanvasState = {
    tierId: 'calm_tide',
    running: false,
    chimeCount: 0,
    chimesRequired: 3,
    streak: 0,
    whirlCleared: false,
  };

  let active = false;
  let rafId: number | null = null;
  let tick = 0;
  let wavePhase = 0;
  let bellSway = 0;
  let callout: { text: string; color: string; until: number } | null = null;
  const shockwaves: TideShockwave[] = [];

  const drawText = (
    txt: string,
    x: number,
    y: number,
    color: string,
    align: CanvasTextAlign = 'left',
    font = 'bold 9px monospace'
  ) => {
    if (!ctx) return;
    ctx.font = font;
    ctx.textAlign = align;
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#071526';
    ctx.fillText(txt, x + 1, y + 1);
    ctx.fillStyle = color;
    ctx.fillText(txt, x, y);
  };

  const renderFrame = () => {
    if (!ctx) return;
    tick += 1;
    ctx.imageSmoothingEnabled = false;

    const tier = WHIRL_TIDE_TIERS.find((t) => t.id === state.tierId) || WHIRL_TIDE_TIERS[0];
    if (state.running) {
      wavePhase += tier.speed * Math.PI * 2;
    } else {
      wavePhase = 0;
    }
    const wavePos01 = 0.5 + 0.48 * Math.sin(wavePhase);

    if (bellSway > 0) {
      bellSway = Math.max(0, bellSway - 0.05);
    }

    // 1. Subterranean Sapphire Sea-Cavern Backdrop & Twin Animated Silver Waterfalls
    ctx.fillStyle = '#071526';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#0c2747';
    ctx.fillRect(0, 14, W, 62);

    // Side Basalt Cliff Pillars
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 14, 24, 90);
    ctx.fillRect(W - 24, 14, 24, 90);

    // Twin Silver Waterfalls (x=36..52 & x=308..324)
    const fallOff = Math.floor((tick * 0.4) % 6);
    for (const fx of [36, 308]) {
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(fx, 14, 16, 56);
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(fx + 3, 14, 10, 56);
      ctx.fillStyle = '#e0f2fe';
      for (let fy = fallOff; fy < 54; fy += 6) {
        ctx.fillRect(fx + 5, 15 + fy, 6, 3);
      }
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(fx - 2, 66, 20, 3);
    }

    // 2. Churning Silver Sea Surface & Archway Beam
    ctx.fillStyle = '#075985';
    ctx.fillRect(24, 62, W - 48, 42);
    for (let wx = 26; wx < W - 26; wx += 18) {
      const crestY = 63 + Math.round(Math.sin(tick * 0.1 + wx * 0.08) * 1.5);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(wx, crestY, 12, 2);
    }

    // Hanging Tidal Arch Beam (x=136..224, y=15)
    ctx.fillStyle = '#334155';
    ctx.fillRect(136, 15, 88, 5);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(138, 16, 84, 2);

    // 3. Suspended Gilded Tidal Bell at (180, 34)
    const swayOffset = Math.round(Math.sin(tick * 0.35) * bellSway * 5);
    const bx = 180 + swayOffset;
    const by = 24;
    ctx.fillStyle = '#fde047';
    ctx.fillRect(bx - 1, 18, 2, 6);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(bx - 11, by, 22, 17);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(bx - 10, by + 1, 20, 14);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(bx - 7, by + 3, 5, 9);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(bx - 11, by + 13, 22, 3);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(bx - 2, by + 17, 4, 3);

    // 4. Calibrated Horizontal Wave Resonance Track (x=34..326, y=78)
    const trackX = 34;
    const trackW = W - 68; // 292
    const trackY = 76;
    const trackH = 14;

    ctx.fillStyle = '#090d1f';
    ctx.fillRect(trackX - 2, trackY - 2, trackW + 4, trackH + 4);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(trackX, trackY, trackW, trackH);

    // Good Zone (Cyan) & Perfect Center Zone (Gold)
    const goodX = Math.round(trackX + (0.5 - tier.zoneHalfWidth) * trackW);
    const goodW = Math.round(tier.zoneHalfWidth * 2 * trackW);
    ctx.fillStyle = '#0369a1';
    ctx.fillRect(goodX, trackY + 1, goodW, trackH - 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(goodX, trackY + 1, goodW, 2);

    const perfX = Math.round(trackX + (0.5 - tier.perfectHalfWidth) * trackW);
    const perfW = Math.max(8, Math.round(tier.perfectHalfWidth * 2 * trackW));
    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(perfX, trackY + 1, perfW, trackH - 2);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(perfX, trackY + 1, perfW, 2);
    // Center target hair-line
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(trackX + Math.floor(trackW / 2) - 1, trackY - 3, 2, trackH + 6);

    // Oscillating Pixel Silver Tidal Wave Crest Marker
    const markerX = Math.round(trackX + wavePos01 * (trackW - 6));
    ctx.fillStyle = '#090d1f';
    ctx.fillRect(markerX - 1, trackY - 4, 8, trackH + 8);
    ctx.fillStyle = state.running ? '#ffffff' : '#bae6fd';
    ctx.fillRect(markerX, trackY - 3, 6, trackH + 6);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(markerX + 2, trackY - 1, 2, trackH + 2);

    // 5. Expanding Pixel Shockwaves
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.age += 1;
      if (sw.age >= sw.maxAge) {
        shockwaves.splice(i, 1);
        continue;
      }
      const r = 8 + sw.age * 1.6;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - sw.age / sw.maxAge);
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 2;
      ctx.strokeRect(
        Math.round(sw.x - r),
        Math.round(sw.y - r * 0.7),
        Math.round(r * 2),
        Math.round(r * 1.4)
      );
      ctx.restore();
    }

    // Callout Banner
    if (callout && callout.until > Date.now()) {
      drawText(callout.text, 180, 48, callout.color, 'center', 'bold 11px monospace');
    }

    // 6. Top HUD Badges (Y = 3..14)
    ctx.fillStyle = 'rgba(7, 21, 38, 0.9)';
    ctx.fillRect(4, 3, 162, 12);
    ctx.fillRect(W - 118, 3, 114, 12);
    drawText(tier.name.toUpperCase(), 8, 5, '#e0f2fe', 'left', 'bold 8px monospace');
    const rightTxt =
      state.streak >= 2
        ? `TIDE STREAK ×${state.streak}`
        : `CHIMES ${state.chimeCount}/${state.chimesRequired}`;
    drawText(
      rightTxt,
      W - 8,
      5,
      state.streak >= 2 ? '#fde047' : '#7dd3fc',
      'right',
      'bold 8px monospace'
    );

    // 7. Bottom 3-Chime Resonance Pip Strip (Y = 104..125)
    ctx.fillStyle = '#061220';
    ctx.fillRect(0, 104, W, 22);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, 104, W, 1);

    const pipCount = Math.max(1, state.chimesRequired);
    const totalW = pipCount * 76 - 10;
    const startX = Math.round((W - totalW) / 2);
    for (let i = 0; i < pipCount; i++) {
      const done = i < state.chimeCount;
      const px = startX + i * 76;
      ctx.fillStyle = done ? '#0369a1' : '#1e293b';
      ctx.fillRect(px, 108, 66, 14);
      ctx.fillStyle = done ? '#fde047' : '#475569';
      ctx.fillRect(px, 108, 66, 1);
      ctx.fillRect(px, 121, 66, 1);
      drawText(
        done ? `CHIME ${i + 1} ★` : `CHIME ${i + 1}`,
        px + 33,
        111,
        done ? '#fde047' : '#cbd5e1',
        'center',
        'bold 8px monospace'
      );
    }

    if (active) {
      rafId = requestAnimationFrame(renderFrame);
    } else {
      rafId = null;
    }
  };

  return {
    updateState(patch) {
      Object.assign(state, patch);
      if (!active && ctx) renderFrame();
    },
    getWavePos() {
      return 0.5 + 0.48 * Math.sin(wavePhase);
    },
    triggerStrikeFx(label, color = '#7dd3fc', perfect = false) {
      bellSway = 1;
      callout = { text: label, color, until: Date.now() + 1400 };
      shockwaves.push({
        x: 180,
        y: 34,
        color: perfect ? '#fde047' : color,
        age: 0,
        maxAge: 20,
      });
      if (!active && ctx) renderFrame();
    },
    setActive(nextActive) {
      active = nextActive;
      if (!active) {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        return;
      }
      if (rafId === null) {
        rafId = requestAnimationFrame(renderFrame);
      }
    },
    destroy() {
      active = false;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    },
  };
}
