export interface CelestiaChimeCanvasState {
  tierNotes: number;
  phase: 'idle' | 'playing' | 'input';
  litBell: number | null;
  progressCount: number;
  targetLength: number;
  streak: number;
  sealLit: boolean;
}

interface AcousticRing {
  x: number;
  y: number;
  color: string;
  age: number;
  maxAge: number;
}

export interface CelestiaChimeCanvasController {
  updateState: (patch: Partial<CelestiaChimeCanvasState>) => void;
  ringBell: (bellIdx: number) => void;
  triggerHarmonyBurst: (label: string, color?: string) => void;
  setActive: (active: boolean) => void;
  destroy: () => void;
}

const BELL_META = [
  { id: 0, name: 'EARTH', color: '#f59e0b', hi: '#fef3c7', dark: '#92400e', x: 60 },
  { id: 1, name: 'WATER', color: '#38bdf8', hi: '#e0f2fe', dark: '#0369a1', x: 120 },
  { id: 2, name: 'WIND', color: '#2dd4bf', hi: '#ccfbf1', dark: '#0f766e', x: 180 },
  { id: 3, name: 'BLOSSOM', color: '#f472b6', hi: '#fce7f3', dark: '#9d174d', x: 240 },
  { id: 4, name: 'SUN', color: '#fde047', hi: '#fefce8', dark: '#a16207', x: 300 },
] as const;

export function createCelestiaChimeCanvas(canvas: HTMLCanvasElement): CelestiaChimeCanvasController {
  const W = 360;
  const H = 116;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const state: CelestiaChimeCanvasState = {
    tierNotes: 3,
    phase: 'idle',
    litBell: null,
    progressCount: 0,
    targetLength: 3,
    streak: 0,
    sealLit: false,
  };

  let active = false;
  let rafId: number | null = null;
  let tick = 0;
  let callout: { text: string; color: string; until: number } | null = null;
  const rings: AcousticRing[] = [];
  const swayEnergy = [0, 0, 0, 0, 0];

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
    ctx.fillStyle = '#064e3b';
    ctx.fillText(txt, x + 1, y + 1);
    ctx.fillStyle = color;
    ctx.fillText(txt, x, y);
  };

  const renderFrame = () => {
    if (!ctx) return;
    tick += 1;
    ctx.imageSmoothingEnabled = false;

    // 1. Layered Kyoto Pagoda Night-Twilight Sky & Distant Silhouette
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#041f22');
    sky.addColorStop(0.58, '#0b3d39');
    sky.addColorStop(1, '#2d1c10');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Distant Pagoda Roofs + Twinkling Stars
    ctx.fillStyle = '#042f2e';
    ctx.fillRect(44, 62, 46, 38);
    ctx.fillRect(36, 59, 62, 5);
    ctx.fillRect(268, 66, 48, 34);
    ctx.fillRect(260, 63, 64, 5);
    for (let s = 0; s < 10; s++) {
      const sx = (s * 41 + 19) % (W - 24) + 12;
      const sy = (s * 17 + 16) % 52 + 18;
      if (Math.floor((tick + s * 7) / 18) % 3 !== 0) {
        ctx.fillStyle = s % 2 === 0 ? '#fef9c3' : '#99f6e4';
        ctx.fillRect(sx, sy, 1, 1);
      }
    }

    // Floating firefly / sakura spirit particles
    for (let i = 0; i < 16; i++) {
      const fx = ((i * 29 + Math.sin(tick * 0.02 + i) * 10) % (W - 16)) + 8;
      const fy = ((i * 17 + tick * 0.22) % 72) + 12;
      ctx.fillStyle = i % 3 === 0 ? '#fde047' : i % 2 === 0 ? '#fbcfe8' : '#5eead4';
      ctx.fillRect(Math.round(fx), Math.round(fy), 2, 2);
    }

    // 2. Curved Jade Kawara Torii Eaves with Gold Corner Tips & Vermilion Pillars
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(22, 16, 12, H - 20);
    ctx.fillRect(W - 34, 16, 12, H - 20);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(25, 16, 6, H - 20);
    ctx.fillRect(W - 31, 16, 6, H - 20);

    // Upturned Kawara roof eaves + Shimenawa beam
    ctx.fillStyle = '#064e3b';
    ctx.fillRect(4, 12, W - 8, 10);
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(8, 13, W - 16, 6);
    ctx.fillStyle = '#5eead4';
    ctx.fillRect(14, 14, W - 28, 2);
    // Upturned gold corner tips
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(4, 10, 6, 4);
    ctx.fillRect(W - 10, 10, 6, 4);
    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(34, 22, W - 68, 3);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(42, 23, W - 84, 2);

    // Top HUD strip inside Canvas
    drawText(
      `TIER:${state.tierNotes}-CHIME · STREAK:${state.streak}x`,
      10,
      2,
      '#fde047',
      'left',
      'bold 8px monospace'
    );
    drawText(
      state.phase === 'input'
        ? `STEP ${state.progressCount}/${state.targetLength}`
        : state.phase === 'playing'
          ? 'LISTEN...'
          : state.sealLit
            ? 'YATA MIRROR AWAKE'
            : 'READY',
      W - 10,
      2,
      state.phase === 'input' ? '#86efac' : '#5eead4',
      'right',
      'bold 8px monospace'
    );

    // 3. Five Sculpted Hanging Suzu Bells + Vertical Harmonic Light Column when Lit
    for (const b of BELL_META) {
      swayEnergy[b.id] = Math.max(0, swayEnergy[b.id] * 0.93);
      const sway = Math.round(Math.sin(tick * 0.28 + b.id) * swayEnergy[b.id] * 5);
      const lit = state.litBell === b.id;
      const bx = b.x + sway;
      const by = 40;

      if (lit) {
        ctx.fillStyle = 'rgba(253, 224, 71, 0.22)';
        ctx.fillRect(b.x - 12, 24, 24, H - 38);
        ctx.fillStyle = 'rgba(253, 224, 71, 0.40)';
        ctx.beginPath();
        ctx.arc(bx, by + 11, 18, 0, Math.PI * 2);
        ctx.fill();
      }

      // Red braided hanging cord
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(b.x - 2, 25, 4, 15);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(b.x - 1, 25, 2, 15);

      // 3D Shaded Suzu Bell Dome + Ribbed Collar
      ctx.fillStyle = '#09090b';
      ctx.fillRect(bx - 10, by, 20, 20);
      ctx.fillStyle = lit ? '#fef08a' : b.color;
      ctx.fillRect(bx - 8, by + 2, 16, 16);
      ctx.fillStyle = b.dark;
      ctx.fillRect(bx + 3, by + 2, 5, 16);
      ctx.fillStyle = lit ? '#ffffff' : b.hi;
      ctx.fillRect(bx - 6, by + 4, 4, 10);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(bx - 9, by + 13, 18, 2);

      // Clapper & swaying crisp white ofuda tag
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(bx - 2, by + 19, 4, 3);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(bx - 2 + sway, by + 22, 4, 11);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(bx - 1 + sway, by + 24, 2, 2);

      drawText(`[${b.id + 1}] ${b.name}`, b.x, 82, lit ? '#fef08a' : '#e2e8f0', 'center', 'bold 8px monospace');
    }

    // 4. Concentric Acoustic Rings
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.age += 1;
      const p = r.age / r.maxAge;
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = Math.max(0, 1 - p);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(r.x, r.y, 8 + p * 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
      if (r.age >= r.maxAge) rings.splice(i, 1);
    }

    // Hinoki floor sill + optional callout banner
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, H - 14, W, 14);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(0, H - 14, W, 3);

    if (callout && tick <= callout.until) {
      ctx.fillStyle = 'rgba(6, 78, 59, 0.92)';
      ctx.fillRect(W / 2 - 96, H / 2 - 11, 192, 22);
      ctx.strokeStyle = callout.color;
      ctx.strokeRect(W / 2 - 95.5, H / 2 - 10.5, 191, 21);
      drawText(callout.text, W / 2, H / 2 - 5, callout.color, 'center', 'bold 10px monospace');
    } else if (callout && tick > callout.until) {
      callout = null;
    }

    if (active) rafId = requestAnimationFrame(renderFrame);
  };

  return {
    updateState(patch) {
      Object.assign(state, patch);
    },
    ringBell(bellIdx: number) {
      const b = BELL_META[bellIdx];
      if (!b) return;
      swayEnergy[bellIdx] = 1.0;
      rings.push({ x: b.x, y: 52, color: b.color, age: 0, maxAge: 28 });
    },
    triggerHarmonyBurst(label: string, color = '#fde047') {
      callout = { text: label, color, until: tick + 80 };
      for (const b of BELL_META) {
        swayEnergy[b.id] = 0.85;
        rings.push({ x: b.x, y: 52, color, age: 0, maxAge: 34 });
      }
    },
    setActive(on: boolean) {
      active = on;
      if (on && rafId === null) {
        rafId = requestAnimationFrame(renderFrame);
      } else if (!on && rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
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
