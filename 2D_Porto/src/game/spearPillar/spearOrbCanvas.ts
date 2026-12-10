import type { SpearAlignTierId } from '../spearPillarSystems';
import { SPEAR_ALIGN_TIERS } from '../spearPillarSystems';

export interface SpearOrbCanvasState {
  tierId: SpearAlignTierId;
  rings: readonly [number, number, number];
  moves: number;
  parMoves: number;
  streak: number;
  creationCleared: boolean;
}

interface OrreryShockwave {
  x: number;
  y: number;
  color: string;
  age: number;
  maxAge: number;
}

export interface SpearOrbCanvasController {
  updateState: (patch: Partial<SpearOrbCanvasState>) => void;
  pulseDial: (dialIdx: 0 | 1 | 2) => void;
  triggerAlignedBurst: (label: string, color?: string) => void;
  setActive: (active: boolean) => void;
  destroy: () => void;
}

const ORB_COLORS = ['#38bdf8', '#e879f9', '#facc15'] as const;
const ORB_CENTERS = [76, 180, 284] as const;
const ORB_LABELS = ['TIME', 'SPACE', 'ORIGIN'] as const;

export function createSpearOrbCanvas(canvas: HTMLCanvasElement): SpearOrbCanvasController {
  const W = 360;
  const H = 126;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const state: SpearOrbCanvasState = {
    tierId: 'time_ring',
    rings: [2, 3, 3],
    moves: 0,
    parMoves: 2,
    streak: 0,
    creationCleared: false,
  };

  let active = false;
  let rafId: number | null = null;
  let tick = 0;
  let activePair: [0 | 1 | 2, 0 | 1 | 2] | null = null;
  let activePairUntil = 0;
  let callout: { text: string; color: string; until: number } | null = null;
  const shockwaves: OrreryShockwave[] = [];
  const dialSpinBoost: [number, number, number] = [0, 0, 0];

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
    ctx.fillStyle = '#090d1f';
    ctx.fillText(txt, x + 1, y + 1);
    ctx.fillStyle = color;
    ctx.fillText(txt, x, y);
  };

  /** Stepped-pixel hollow circle ring (zero ctx.arc) */
  const drawSteppedRing = (
    cx: number,
    cy: number,
    outerR: number,
    innerR: number,
    color: string
  ) => {
    if (!ctx) return;
    ctx.fillStyle = color;
    for (let dy = -outerR; dy <= outerR; dy++) {
      for (let dx = -outerR; dx <= outerR; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= outerR * outerR && d2 >= innerR * innerR) {
          ctx.fillRect(cx + dx, cy + dy, 1, 1);
        }
      }
    }
  };

  /** Stepped-pixel filled disc (zero ctx.arc) */
  const drawSteppedDisc = (cx: number, cy: number, r: number, color: string) => {
    if (!ctx) return;
    ctx.fillStyle = color;
    for (let dy = -r; dy <= r; dy++) {
      const hw = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy)));
      if (hw > 0) ctx.fillRect(cx - hw, cy + dy, hw * 2 + 1, 1);
      else ctx.fillRect(cx, cy + dy, 1, 1);
    }
  };

  const renderFrame = () => {
    if (!ctx) return;
    tick += 1;
    ctx.imageSmoothingEnabled = false;

    const tier = SPEAR_ALIGN_TIERS.find((t) => t.id === state.tierId) || SPEAR_ALIGN_TIERS[0];
    const cy = 60;

    // 1. Starry Mt. Coronet Midnight Sky & Aurora Shimmer
    ctx.fillStyle = '#090d1f';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#141738';
    ctx.fillRect(0, 14, W, 62);
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(0, 42, W, 42);

    // Drifting Sinnoh Aurora Ribbons
    for (let ax = 28; ax < W - 28; ax += 20) {
      const wave = Math.round(Math.sin(tick * 0.06 + ax * 0.09) * 3);
      ctx.fillStyle = ax % 40 === 28 ? 'rgba(56, 189, 248, 0.22)' : 'rgba(232, 121, 249, 0.2)';
      ctx.fillRect(ax, 22 + wave, 14, 3);
    }

    // Twinkling Mt. Coronet Stars
    for (let s = 0; s < 10; s++) {
      const sx = 28 + ((s * 33) % (W - 56));
      const sy = 18 + ((s * 17) % 44);
      const lit = Math.floor((tick + s * 7) / 14) % 2 === 0;
      ctx.fillStyle = lit ? '#fef08a' : '#94a3b8';
      ctx.fillRect(sx, sy, lit ? 2 : 1, lit ? 2 : 1);
    }

    // Mt. Coronet Ridge Silhouettes & Marble Floor Slab
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(20, 74, W - 40, 20);
    ctx.fillStyle = '#334155';
    ctx.fillRect(36, 68, 48, 8);
    ctx.fillRect(150, 66, 60, 10);
    ctx.fillRect(272, 69, 44, 7);

    // Marble Temple Sanctuary Floor Terrace (Y = 92..104)
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, 92, W, 12);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 92, W, 2);

    // 2. Twin Fluted Spear Pillar Marble Columns framing the Orrery
    for (const colX of [10, W - 22]) {
      ctx.fillStyle = '#334155';
      ctx.fillRect(colX, 16, 12, 76);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(colX + 2, 18, 8, 74);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(colX + 5, 20, 2, 70);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(colX - 1, 15, 14, 3);
      ctx.fillRect(colX - 1, 89, 14, 3);
    }

    // 3. Linked Celestial Conduits (0->1, 1->2, and 2->0 overhead arc)
    const pairActive = activePair && Date.now() < activePairUntil ? activePair : null;
    const isLinkActive = (a: 0 | 1 | 2, b: 0 | 1 | 2) =>
      pairActive !== null && ((pairActive[0] === a && pairActive[1] === b) || (pairActive[0] === b && pairActive[1] === a));

    // Conduit 0 -> 1 & 1 -> 2 horizontal energy tracks
    const drawConduitDots = (x1: number, x2: number, yLine: number, color: string, hot: boolean) => {
      ctx.fillStyle = hot ? color : '#312e81';
      ctx.fillRect(x1, yLine, x2 - x1, hot ? 2 : 1);
      const span = Math.max(1, x2 - x1 - 6);
      const pulseX = x1 + ((tick * (hot ? 2 : 1)) % span);
      ctx.fillStyle = hot ? '#ffffff' : color;
      ctx.fillRect(pulseX, yLine - 1, 4, 3);
    };
    drawConduitDots(ORB_CENTERS[0] + 24, ORB_CENTERS[1] - 24, cy, '#38bdf8', isLinkActive(0, 1));
    drawConduitDots(ORB_CENTERS[1] + 24, ORB_CENTERS[2] - 24, cy, '#e879f9', isLinkActive(1, 2));

    // Conduit 2 -> 0 overhead arc bridge
    const hot20 = isLinkActive(2, 0);
    ctx.fillStyle = hot20 ? '#facc15' : '#312e81';
    ctx.fillRect(ORB_CENTERS[0], 24, 1, 12);
    ctx.fillRect(ORB_CENTERS[2], 24, 1, 12);
    ctx.fillRect(ORB_CENTERS[0], 24, ORB_CENTERS[2] - ORB_CENTERS[0], hot20 ? 2 : 1);
    const arcPulseX = ORB_CENTERS[0] + (((tick * (hot20 ? 2 : 1)) % (ORB_CENTERS[2] - ORB_CENTERS[0] - 4)));
    ctx.fillStyle = hot20 ? '#ffffff' : '#facc15';
    ctx.fillRect(arcPulseX, 23, 4, 3);

    // 4. Three Concentric Stepped-Pixel Creation Dial Rings
    for (let i = 0; i < 3; i++) {
      const cx = ORB_CENTERS[i];
      const step = state.rings[i] % 4;
      const aligned = step === 0;
      const orbCol = ORB_COLORS[i];

      if (dialSpinBoost[i] > 0) {
        dialSpinBoost[i] = Math.max(0, dialSpinBoost[i] - 0.08);
      }

      // Soft Aligned Halo Behind Ring
      if (aligned) {
        const pulseGlow = Math.floor(tick / 10) % 2 === 0;
        drawSteppedRing(cx, cy, 22, 20, pulseGlow ? '#fde047' : orbCol);
      }

      // 0° Target Notch Triangle at Top (cx, cy - 24)
      ctx.fillStyle = aligned ? '#fef08a' : '#facc15';
      ctx.fillRect(cx - 3, cy - 26, 6, 2);
      ctx.fillRect(cx - 1, cy - 24, 2, 2);

      // Outer Celestial Gear Ring & Inner Dark Sanctuary Dial Face
      drawSteppedDisc(cx, cy, 18, '#0f172a');
      drawSteppedRing(cx, cy, 18, 15, aligned ? '#fde047' : orbCol);
      drawSteppedRing(cx, cy, 12, 10, '#312e81');

      // Cardinal 90° Tick Marks
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(cx - 1, cy - 15, 2, 2);
      ctx.fillRect(cx + 13, cy - 1, 2, 2);
      ctx.fillRect(cx - 1, cy + 13, 2, 2);
      ctx.fillRect(cx - 15, cy - 1, 2, 2);

      // Compass Hand pointing 0° (up), 90° (right), 180° (down), 270° (left)
      ctx.fillStyle = aligned ? '#fef08a' : '#ffffff';
      if (step === 0) {
        ctx.fillRect(cx - 1, cy - 13, 2, 12);
        ctx.fillRect(cx - 2, cy - 11, 4, 3);
      } else if (step === 1) {
        ctx.fillRect(cx + 1, cy - 1, 12, 2);
        ctx.fillRect(cx + 8, cy - 2, 3, 4);
      } else if (step === 2) {
        ctx.fillRect(cx - 1, cy + 1, 2, 12);
        ctx.fillRect(cx - 2, cy + 8, 4, 3);
      } else {
        ctx.fillRect(cx - 13, cy - 1, 12, 2);
        ctx.fillRect(cx - 11, cy - 2, 3, 4);
      }

      // Center Gem Core
      ctx.fillStyle = '#090d1f';
      ctx.fillRect(cx - 4, cy - 4, 8, 8);
      ctx.fillStyle = aligned ? '#fde047' : orbCol;
      ctx.fillRect(cx - 3, cy - 3, 6, 6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 1, cy - 1, 2, 2);

      // Angle Readout beneath Ring
      drawText(
        `${step * 90}°`,
        cx,
        cy + 20,
        aligned ? '#fde047' : '#e0e7ff',
        'center',
        'bold 9px monospace'
      );
    }

    // 5. Expanding Pixel Shockwaves
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.age += 1;
      if (sw.age >= sw.maxAge) {
        shockwaves.splice(i, 1);
        continue;
      }
      const r = 10 + sw.age * 1.5;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - sw.age / sw.maxAge);
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 2;
      ctx.strokeRect(
        Math.round(sw.x - r),
        Math.round(sw.y - r * 0.8),
        Math.round(r * 2),
        Math.round(r * 1.6)
      );
      ctx.restore();
    }

    // Callout Banner
    if (callout && callout.until > Date.now()) {
      drawText(callout.text, 180, 29, callout.color, 'center', 'bold 11px monospace');
    }

    // 6. Top HUD Badges (Y = 3..14)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fillRect(4, 3, 152, 12);
    ctx.fillRect(W - 122, 3, 118, 12);
    drawText(tier.name.toUpperCase(), 8, 5, '#fef08a', 'left', 'bold 8px monospace');
    const rightBadge =
      state.streak >= 2
        ? `PAR STREAK ×${state.streak}`
        : `MOVES ${state.moves} / PAR ${state.parMoves}`;
    drawText(
      rightBadge,
      W - 8,
      5,
      state.streak >= 2 ? '#fde047' : '#38bdf8',
      'right',
      'bold 8px monospace'
    );

    // 7. Bottom 3-Orb Lock Status Bar (Y = 104..125)
    ctx.fillStyle = '#090d1f';
    ctx.fillRect(0, 104, W, 22);
    ctx.fillStyle = '#4338ca';
    ctx.fillRect(0, 104, W, 1);

    for (let i = 0; i < 3; i++) {
      const bx = 24 + i * 108;
      const aligned = state.rings[i] % 4 === 0;
      ctx.fillStyle = aligned ? '#312e81' : '#1e293b';
      ctx.fillRect(bx, 108, 96, 14);
      ctx.fillStyle = aligned ? '#fde047' : '#475569';
      ctx.fillRect(bx, 108, 96, 1);
      ctx.fillRect(bx, 121, 96, 1);
      drawText(
        `[${i + 1}] ${ORB_LABELS[i]} ${aligned ? '0° ✓' : `${(state.rings[i] % 4) * 90}°`}`,
        bx + 48,
        111,
        aligned ? '#fde047' : '#cbd5e1',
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
    pulseDial(dialIdx) {
      const paired = ((dialIdx + 1) % 3) as 0 | 1 | 2;
      dialSpinBoost[dialIdx] = 1;
      dialSpinBoost[paired] = 1;
      activePair = [dialIdx, paired];
      activePairUntil = Date.now() + 650;
      shockwaves.push(
        {
          x: ORB_CENTERS[dialIdx],
          y: 60,
          color: ORB_COLORS[dialIdx],
          age: 0,
          maxAge: 16,
        },
        {
          x: ORB_CENTERS[paired],
          y: 60,
          color: ORB_COLORS[paired],
          age: 0,
          maxAge: 16,
        }
      );
      if (!active && ctx) renderFrame();
    },
    triggerAlignedBurst(label, color = '#fde047') {
      callout = { text: label, color, until: Date.now() + 1700 };
      for (let i = 0; i < 3; i++) {
        shockwaves.push({
          x: ORB_CENTERS[i],
          y: 60,
          color: ORB_COLORS[i],
          age: 0,
          maxAge: 22,
        });
      }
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
