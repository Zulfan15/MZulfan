import type { EmberForgeFuelId, EmberForgeRecipeId } from '../emberForgeSystems';
import { EMBER_FORGE_RECIPES, EMBER_FORGE_FUELS } from '../emberForgeSystems';

export interface ForgeAnvilCanvasState {
  recipeId: EmberForgeRecipeId;
  fuelId: EmberForgeFuelId;
  heatingActive: boolean;
  needlePos01: number;
  streak: number;
  crestLit: boolean;
}

interface AnvilSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
}

export interface ForgeAnvilCanvasController {
  updateState: (patch: Partial<ForgeAnvilCanvasState>) => void;
  triggerStrike: (grade: 'perfect' | 'great' | 'miss', label: string) => void;
  setActive: (active: boolean) => void;
  destroy: () => void;
}

export function createForgeAnvilCanvas(canvas: HTMLCanvasElement): ForgeAnvilCanvasController {
  const W = 360;
  const H = 116;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const state: ForgeAnvilCanvasState = {
    recipeId: 'obsidian_mold',
    fuelId: 'charcoal',
    heatingActive: false,
    needlePos01: 0.5,
    streak: 0,
    crestLit: false,
  };

  let active = false;
  let rafId: number | null = null;
  let tick = 0;
  let hammerSwing = 0; // 1 -> 0 impact curve
  let impactFlashUntil = 0;
  let callout: { text: string; color: string; until: number } | null = null;
  const sparks: AnvilSpark[] = [];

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
    ctx.fillStyle = '#09090b';
    ctx.fillText(txt, x + 1, y + 1);
    ctx.fillStyle = color;
    ctx.fillText(txt, x, y);
  };

  const renderFrame = () => {
    if (!ctx) return;
    tick += 1;
    ctx.imageSmoothingEnabled = false;

    const recipe = EMBER_FORGE_RECIPES.find((r) => r.id === state.recipeId) || EMBER_FORGE_RECIPES[0];
    const fuel = EMBER_FORGE_FUELS.find((f) => f.id === state.fuelId) || EMBER_FORGE_FUELS[0];
    const effectiveSweetHalf = recipe.sweetHalf + fuel.perfectBonus * 0.5;
    const effectivePerfectHalf = recipe.perfectHalf + fuel.perfectBonus;

    // 1. Dark Stark Mountain / Lavaridge Smithy Cavern Backdrop
    ctx.fillStyle = '#1b0d0c';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#2b1614';
    ctx.fillRect(0, 14, W, H - 36);

    // Ashlar basalt brick background rows
    ctx.fillStyle = '#381e1a';
    for (let by = 18; by < 78; by += 10) {
      ctx.fillRect(0, by, W, 1);
      const st = (by / 10) % 2 === 0 ? 0 : 12;
      for (let bx = st; bx < W; bx += 24) {
        ctx.fillRect(bx, by, 1, 10);
      }
    }

    // Twin Caldera Lava Falls in Back Cavern Alcoves
    for (const lx of [104, 246]) {
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(lx, 12, 16, 68);
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(lx + 4, 12, 8, 68);
      ctx.fillStyle = '#fde047';
      const flowShift = (tick * 2) % 18;
      ctx.fillRect(lx + 7, 14 + flowShift, 2, 10);
      ctx.fillRect(lx + 6, 46 + ((flowShift + 7) % 16), 2, 9);
    }

    // Heavy iron smithy floor deck
    ctx.fillStyle = '#44403c';
    ctx.fillRect(0, 76, W, 16);
    ctx.fillStyle = '#292524';
    ctx.fillRect(0, 76, W, 2);

    // 2. Left Blast Furnace + Pumping Leather Bellows
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(14, 22, 62, 58);
    ctx.fillStyle = '#44403c';
    ctx.fillRect(16, 24, 58, 54);
    ctx.fillStyle = '#292524';
    ctx.fillRect(24, 14, 20, 12); // Chimney neck
    // Glowing Firebox Arch
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(24, 42, 32, 34);
    const roar = state.heatingActive ? Math.floor(tick / 4) % 2 : Math.floor(tick / 12) % 2;
    ctx.fillStyle = state.heatingActive ? '#f97316' : '#dc2626';
    ctx.fillRect(28, 46 - roar * 2, 24, 28 + roar * 2);
    ctx.fillStyle = state.heatingActive ? '#fef08a' : '#fb923c';
    ctx.fillRect(33, 55 - roar * 2, 14, 18 + roar * 2);

    // Bellows Accordion beside Furnace
    const squeeze = state.heatingActive ? Math.round(Math.sin(tick * 0.35) * 3) : 0;
    ctx.fillStyle = '#78350f';
    ctx.fillRect(66, 46 + Math.abs(squeeze), 26 - squeeze, 22 - Math.abs(squeeze));
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(68, 48 + Math.abs(squeeze), 22 - squeeze, 14 - Math.abs(squeeze));
    ctx.fillStyle = '#d97706';
    ctx.fillRect(68, 53 + Math.abs(squeeze), 22 - squeeze, 2);

    // 3. Center Horned Obsidian Anvil + Dynamic Molten Workpiece
    const recoil = impactFlashUntil > Date.now() ? 2 : 0;
    const ax = 180;
    const ay = 52 + recoil;

    // Oak stump base + iron strap
    ctx.fillStyle = '#78350f';
    ctx.fillRect(ax - 18, ay + 12, 36, 18);
    ctx.fillStyle = '#52525b';
    ctx.fillRect(ax - 18, ay + 18, 36, 3);
    // Anvil foot + waist
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(ax - 22, ay + 7, 44, 6);
    ctx.fillRect(ax - 12, ay + 2, 24, 6);
    // Horned Anvil Crown
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(ax - 32, ay - 6, 62, 9);
    ctx.fillRect(ax - 38, ay - 4, 8, 5);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(ax - 30, ay - 6, 58, 3);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(ax - 20, ay - 6, 40, 1);

    // Molten Workpiece resting on Anvil Face (shifts bright white-gold near center!)
    const dist = Math.abs(state.needlePos01 - 0.5);
    const hotLevel = state.heatingActive ? Math.max(0.25, 1 - dist * 2) : 0.45;
    const oreOuter = hotLevel > 0.78 ? '#facc15' : hotLevel > 0.45 ? '#f97316' : '#dc2626';
    const oreInner = hotLevel > 0.78 ? '#ffffff' : hotLevel > 0.45 ? '#fef08a' : '#fb923c';

    if (state.recipeId === 'obsidian_mold') {
      // Spherical Ball Mold ingot
      ctx.fillStyle = oreOuter;
      ctx.fillRect(ax - 10, ay - 15, 20, 9);
      ctx.fillStyle = oreInner;
      ctx.fillRect(ax - 7, ay - 13, 14, 5);
      ctx.fillStyle = '#181425';
      ctx.fillRect(ax - 10, ay - 11, 20, 1);
    } else if (state.recipeId === 'volcanic_alloy') {
      // Heavy Beveled Alloy Plate
      ctx.fillStyle = oreOuter;
      ctx.fillRect(ax - 16, ay - 13, 32, 7);
      ctx.fillStyle = oreInner;
      ctx.fillRect(ax - 12, ay - 12, 24, 4);
    } else {
      // Horned Dragon Crest ingot
      ctx.fillStyle = oreOuter;
      ctx.fillRect(ax - 14, ay - 13, 28, 7);
      ctx.fillRect(ax - 16, ay - 17, 6, 5);
      ctx.fillRect(ax + 10, ay - 17, 6, 5);
      ctx.fillStyle = oreInner;
      ctx.fillRect(ax - 10, ay - 12, 20, 4);
    }

    // 4. Forgemaster Heavy Hammer (animated raise during heat, sharp slam on strike!)
    if (hammerSwing > 0) {
      hammerSwing = Math.max(0, hammerSwing - 0.14);
    }
    const hoverLift = state.heatingActive ? Math.round(Math.sin(tick * 0.25) * 3) : 0;
    const hAngleOffset = hammerSwing > 0 ? Math.round((1 - hammerSwing) * 14) : 0;
    const hx = ax + 24 - Math.round(hammerSwing * 18);
    const hy = (hammerSwing > 0 ? ay - 18 + hAngleOffset : ay - 26 + hoverLift);

    // Hammer handle & obsidian-iron head
    ctx.fillStyle = '#92400e';
    ctx.fillRect(hx + 6, hy + 8, 22, 4);
    ctx.fillStyle = '#334155';
    ctx.fillRect(hx - 4, hy, 18, 12);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(hx - 3, hy + 1, 16, 3);
    ctx.fillStyle = state.crestLit ? '#fde047' : '#fb923c';
    ctx.fillRect(hx + 2, hy + 4, 4, 4);

    // Right side Quench Barrel & Tongs
    ctx.fillStyle = '#78350f';
    ctx.fillRect(306, 52, 34, 28);
    ctx.fillStyle = '#52525b';
    ctx.fillRect(306, 59, 34, 3);
    ctx.fillRect(306, 70, 34, 3);
    ctx.fillStyle = '#14b8a6';
    ctx.fillRect(309, 52, 28, 4);

    // Flash on anvil hit
    if (impactFlashUntil > Date.now()) {
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(0, 0, W, H - 24);
      ctx.restore();
    }

    // 5. Flying Ember Sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.16;
      s.life -= 1;
      if (s.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      ctx.fillStyle = s.color;
      ctx.fillRect(Math.round(s.x), Math.round(s.y), s.size, s.size);
    }

    // Floating Strike Result Callout
    if (callout && callout.until > Date.now()) {
      drawText(callout.text, ax, 14, callout.color, 'center', 'bold 11px monospace');
    }

    // 6. Top HUD Strip (Blueprint + Combo Streak)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(4, 3, 158, 12);
    ctx.fillRect(W - 96, 3, 92, 12);
    drawText(recipe.name.toUpperCase(), 8, 5, '#fef08a', 'left', 'bold 8px monospace');
    drawText(
      state.streak >= 2 ? `COMBO ×${state.streak}` : state.crestLit ? 'CREST LIT ★' : 'FORGE READY',
      W - 8,
      5,
      state.streak >= 2 ? '#4ade80' : '#fb923c',
      'right',
      'bold 8px monospace'
    );

    // 7. Bottom Integrated Pixel DS Heat Timing Gauge (Y = 92..114)
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 91, W, 25);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(0, 91, W, 1);

    const barX = 16;
    const barY = 96;
    const barW = W - 32;
    const barH = 14;

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(barX - 1, barY - 1, barW + 2, barH + 2);
    ctx.fillStyle = '#020617';
    ctx.fillRect(barX, barY, barW, barH);

    // Sweet Zone & Masterwork Core
    const sweetLeft = Math.round(barX + (0.5 - effectiveSweetHalf) * barW);
    const sweetWidth = Math.round(effectiveSweetHalf * 2 * barW);
    const perfLeft = Math.round(barX + (0.5 - effectivePerfectHalf) * barW);
    const perfWidth = Math.round(effectivePerfectHalf * 2 * barW);

    ctx.fillStyle = '#ea580c';
    ctx.fillRect(sweetLeft, barY + 1, sweetWidth, barH - 2);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(perfLeft, barY + 1, perfWidth, barH - 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(barX + barW * 0.5) - 1, barY + 1, 2, barH - 2);

    // Hammer Needle Cursor synced to needlePos01
    const curX = Math.round(barX + Math.max(0, Math.min(1, state.needlePos01)) * barW);
    ctx.fillStyle = '#181425';
    ctx.fillRect(curX - 3, barY - 3, 6, barH + 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(curX - 2, barY - 2, 4, barH + 4);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(curX - 1, barY, 2, barH);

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
    triggerStrike(grade, label) {
      hammerSwing = 1;
      impactFlashUntil = grade === 'miss' ? 0 : Date.now() + 140;
      callout = {
        text: label,
        color: grade === 'perfect' ? '#fde047' : grade === 'great' ? '#fb923c' : '#f87171',
        until: Date.now() + 1400,
      };
      const palette =
        grade === 'perfect'
          ? ['#ffffff', '#fde047', '#facc15', '#f97316']
          : grade === 'great'
            ? ['#fb923c', '#fde047', '#ef4444']
            : ['#94a3b8', '#64748b', '#ef4444'];
      const count = grade === 'perfect' ? 28 : grade === 'great' ? 18 : 8;
      for (let i = 0; i < count; i++) {
        const ang = -Math.PI * 0.95 + Math.random() * Math.PI * 0.9;
        const spd = 1.4 + Math.random() * (grade === 'perfect' ? 3.2 : 2.2);
        sparks.push({
          x: 180 + (Math.random() - 0.5) * 14,
          y: 44,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 0.6,
          color: palette[i % palette.length],
          size: grade === 'perfect' && Math.random() < 0.45 ? 3 : 2,
          life: 18 + Math.floor(Math.random() * 18),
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
