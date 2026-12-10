import type { ShrineBellId, ShrineChimeTierId } from '../shrineSystems';
import { SHRINE_CHIME_BELLS, SHRINE_CHIME_TIERS } from '../shrineSystems';

export interface ShrineChimeCanvasState {
  tierId: ShrineChimeTierId;
  phase: 'idle' | 'playing' | 'input';
  litBell: ShrineBellId | null;
  progressCount: number;
  targetLength: number;
  streak: number;
  gsLit: boolean;
}

interface AcousticRing {
  x: number;
  y: number;
  color: string;
  age: number;
  maxAge: number;
}

export interface ShrineChimeCanvasController {
  updateState: (patch: Partial<ShrineChimeCanvasState>) => void;
  ringBell: (bellId: ShrineBellId) => void;
  triggerHarmonyBurst: (label: string, color?: string) => void;
  setActive: (active: boolean) => void;
  destroy: () => void;
}

export function createShrineChimeCanvas(canvas: HTMLCanvasElement): ShrineChimeCanvasController {
  const W = 360;
  const H = 116;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const state: ShrineChimeCanvasState = {
    tierId: 'novice_breeze',
    phase: 'idle',
    litBell: null,
    progressCount: 0,
    targetLength: 3,
    streak: 0,
    gsLit: false,
  };

  let active = false;
  let rafId: number | null = null;
  let tick = 0;
  let callout: { text: string; color: string; until: number } | null = null;
  const rings: AcousticRing[] = [];
  const swayEnergy: Record<ShrineBellId, number> = {
    leaf: 0,
    breeze: 0,
    moon: 0,
    gold: 0,
  };

  const bellXById: Record<ShrineBellId, number> = {
    leaf: 68,
    breeze: 134,
    moon: 226,
    gold: 292,
  };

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
    ctx.fillStyle = '#052e16';
    ctx.fillText(txt, x + 1, y + 1);
    ctx.fillStyle = color;
    ctx.fillText(txt, x, y);
  };

  const renderFrame = () => {
    if (!ctx) return;
    tick += 1;
    ctx.imageSmoothingEnabled = false;

    const tier = SHRINE_CHIME_TIERS.find((t) => t.id === state.tierId) || SHRINE_CHIME_TIERS[0];

    // 1. Deep Twilight Ilex Forest Backdrop
    ctx.fillStyle = '#052e16';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#064e3b';
    ctx.fillRect(0, 14, W, H - 36);

    // Distant Cedar Silhouette Canopies
    ctx.fillStyle = '#14532d';
    for (let cx = 0; cx < W; cx += 44) {
      ctx.fillRect(cx + 4, 24, 32, 66);
      ctx.fillRect(cx + 12, 16, 16, 12);
    }

    // Drifting Fireflies & Sakura Petals
    for (let f = 0; f < 6; f++) {
      const fx = Math.round(((f * 61 + tick * (0.4 + (f % 3) * 0.15)) % (W - 12)) + 6);
      const fy = Math.round(28 + ((f * 17 + Math.sin(tick * 0.08 + f) * 8) % 52));
      ctx.fillStyle = f % 3 === 0 ? '#f472b6' : '#fde047';
      ctx.fillRect(fx, fy, 2, 2);
    }

    // Cedar Sanctuary Deck Floor
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 88, W, 10);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(0, 88, W, 2);

    // 2. Iconic Vermilion Ilex Torii Overhead Beam & Columns
    ctx.fillStyle = '#450a0a';
    ctx.fillRect(22, 18, 8, 72);
    ctx.fillRect(W - 30, 18, 8, 72);
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(24, 18, 4, 70);
    ctx.fillRect(W - 28, 18, 4, 70);

    // Top Kasagi & Nuki Crossbeams
    ctx.fillStyle = '#181425';
    ctx.fillRect(10, 15, W - 20, 6);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(12, 16, W - 24, 4);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(18, 25, W - 36, 4);
    // Braided Gold Shimenawa Rope across Torii Beam
    ctx.fillStyle = '#facc15';
    ctx.fillRect(36, 28, W - 72, 2);

    // 3. Central Floating GS Ball Resonance Orb (brightens with echo progress!)
    const gsx = 180;
    const bob = Math.round(Math.sin(tick * 0.09) * 2);
    const gsy = 54 + bob;
    const progressRatio = state.targetLength > 0 ? state.progressCount / state.targetLength : 0;
    if (state.gsLit || progressRatio > 0 || state.phase === 'input') {
      ctx.fillStyle = state.gsLit ? 'rgba(74, 222, 128, 0.25)' : 'rgba(253, 224, 71, 0.2)';
      ctx.fillRect(gsx - 14, gsy - 14, 28, 28);
    }
    ctx.fillStyle = '#181425';
    ctx.fillRect(gsx - 9, gsy - 9, 18, 18);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(gsx - 8, gsy - 8, 16, 8);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(gsx - 5, gsy - 7, 6, 3);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(gsx - 8, gsy + 1, 16, 7);
    ctx.fillStyle = '#181425';
    ctx.fillRect(gsx - 8, gsy - 1, 16, 2);
    ctx.fillStyle = progressRatio > 0 ? '#4ade80' : '#fde047';
    ctx.fillRect(gsx - 2, gsy - 2, 4, 4);

    // 4. Four Animated Cedar & Brass Wind-Chimes hanging from Torii Beam
    for (const bell of SHRINE_CHIME_BELLS) {
      const bx = bellXById[bell.id];
      const isLit = state.litBell === bell.id;
      if (swayEnergy[bell.id] > 0) {
        swayEnergy[bell.id] = Math.max(0, swayEnergy[bell.id] - 0.05);
      }
      const sway = Math.round(Math.sin(tick * 0.26 + bx) * (isLit ? 3 : swayEnergy[bell.id] * 3));

      // Hanging cord
      ctx.fillStyle = '#fde047';
      ctx.fillRect(bx - 1, 29, 2, 12);

      // Bell Dome
      const domeX = bx + sway;
      const domeY = 41;
      ctx.fillStyle = '#181425';
      ctx.fillRect(domeX - 9, domeY, 18, 14);
      ctx.fillStyle = isLit ? '#fef08a' : bell.color;
      ctx.fillRect(domeX - 8, domeY + 1, 16, 12);
      ctx.fillStyle = isLit ? '#ffffff' : 'rgba(255,255,255,0.4)';
      ctx.fillRect(domeX - 5, domeY + 2, 4, 8);
      // Bell lip rim & clapper
      ctx.fillStyle = '#fde047';
      ctx.fillRect(domeX - 9, domeY + 12, 18, 2);
      ctx.fillRect(domeX - 1, domeY + 14, 2, 4);
      // Hanging Tanzaku Prayer Ribbon below bell
      ctx.fillStyle = isLit ? '#ffffff' : '#fef3c7';
      ctx.fillRect(domeX - 3 + Math.round(sway * 0.5), domeY + 18, 6, 15);
      ctx.fillStyle = bell.color;
      ctx.fillRect(domeX - 2 + Math.round(sway * 0.5), domeY + 21, 4, 8);
    }

    // 5. Expanding Pixel Acoustic Chime Rings
    for (let i = rings.length - 1; i >= 0; i--) {
      const rg = rings[i];
      rg.age += 1;
      if (rg.age >= rg.maxAge) {
        rings.splice(i, 1);
        continue;
      }
      const r = 6 + rg.age * 1.4;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - rg.age / rg.maxAge);
      ctx.strokeStyle = rg.color;
      ctx.lineWidth = 2;
      ctx.strokeRect(Math.round(rg.x - r), Math.round(rg.y - r * 0.7), Math.round(r * 2), Math.round(r * 1.4));
      ctx.restore();
    }

    // Callout Text
    if (callout && callout.until > Date.now()) {
      drawText(callout.text, 180, 32, callout.color, 'center', 'bold 11px monospace');
    }

    // 6. Top HUD Badges
    ctx.fillStyle = 'rgba(5, 46, 22, 0.88)';
    ctx.fillRect(4, 3, 146, 12);
    ctx.fillRect(W - 96, 3, 92, 12);
    drawText(tier.name.toUpperCase(), 8, 5, '#fef08a', 'left', 'bold 8px monospace');
    drawText(
      state.streak >= 2 ? `STREAK ×${state.streak}` : state.gsLit ? 'GS CHIME ★' : 'ILEX BELLS',
      W - 8,
      5,
      state.streak >= 2 ? '#4ade80' : '#fde047',
      'right',
      'bold 8px monospace'
    );

    // 7. Bottom Progress Pip Strip (Y = 98..115)
    ctx.fillStyle = '#041f10';
    ctx.fillRect(0, 96, W, 20);
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(0, 96, W, 1);

    const pipCount = Math.max(1, state.targetLength);
    const totalPipsW = pipCount * 22 - 6;
    const startX = Math.round((W - totalPipsW) / 2);
    for (let i = 0; i < pipCount; i++) {
      const done = i < state.progressCount;
      const px = startX + i * 22;
      ctx.fillStyle = done ? '#4ade80' : '#1e293b';
      ctx.fillRect(px, 100, 16, 10);
      ctx.fillStyle = done ? '#fef08a' : '#475569';
      ctx.fillRect(px + 4, 103, 8, 4);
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
      if (!active && ctx) {
        renderFrame();
      }
    },
    ringBell(bellId) {
      swayEnergy[bellId] = 1;
      const spec = SHRINE_CHIME_BELLS.find((b) => b.id === bellId);
      rings.push({
        x: bellXById[bellId],
        y: 50,
        color: spec?.color || '#fde047',
        age: 0,
        maxAge: 18,
      });
      if (!active && ctx) renderFrame();
    },
    triggerHarmonyBurst(label, color = '#86efac') {
      callout = { text: label, color, until: Date.now() + 1500 };
      rings.push({
        x: 180,
        y: 54,
        color,
        age: 0,
        maxAge: 22,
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
