import { MANTINE_COURSES } from './surfShackSystems';

export interface MantineSurfResult {
  courseId: string;
  score: number;
  maxCombo: number;
  tricks: number;
}

export interface MantineSurfHud {
  score: number;
  combo: number;
  timeLeft: number;
  running: boolean;
  status: string;
}

interface WaveBuoy {
  x: number;
  yOffset: number;
  kind: 'ring' | 'lip';
  hit: boolean;
}

export interface MantineSurfStageHandle {
  start: (courseId?: string) => void;
  triggerAction: () => void;
  setCourse: (courseId: string) => void;
  destroy: () => void;
}

export function createMantineSurfStage(
  canvas: HTMLCanvasElement,
  opts: {
    onFinish: (res: MantineSurfResult) => void;
    onHud?: (hud: MantineSurfHud) => void;
  }
): MantineSurfStageHandle {
  const ctx = canvas.getContext('2d');
  const W = 280;
  const H = 124;
  canvas.width = W;
  canvas.height = H;

  let raf = 0;
  let running = false;
  let courseId: string = MANTINE_COURSES[0].id;
  let speedMult = 1.0;
  let score = 0;
  let combo = 0;
  let maxCombo = 0;
  let tricks = 0;
  let ticksLeft = 18 * 60;
  let tick = 0;
  let airTimer = 0;
  let jumpVy = 0;
  let playerY = 74;
  let bannerText = 'PRESS RIDE / SPACE WHEN WAVE LIP NEARS!';
  let bannerTimer = 0;
  let buoys: WaveBuoy[] = [];
  const spray: Array<{ x: number; y: number; vx: number; vy: number; life: number }> = [];

  const spawnSpray = (cx: number, cy: number, count = 8) => {
    for (let i = 0; i < count; i++) {
      spray.push({
        x: cx,
        y: cy,
        vx: -1.4 - Math.random() * 1.6,
        vy: -1.6 + (Math.random() - 0.5) * 1.4,
        life: 16 + Math.floor(Math.random() * 10),
      });
    }
  };

  const resetBuoys = () => {
    buoys = [
      { x: 190, yOffset: 0, kind: 'lip', hit: false },
      { x: 280, yOffset: -10, kind: 'ring', hit: false },
      { x: 375, yOffset: 2, kind: 'lip', hit: false },
    ];
  };
  resetBuoys();

  const emitHud = (status: string) => {
    opts.onHud?.({
      score,
      combo,
      timeLeft: Math.max(0, Math.ceil(ticksLeft / 60)),
      running,
      status,
    });
  };

  const render = () => {
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    // 1. Tropical Sky + Sunlit Pixel Clouds (zero ctx.arc / ctx.ellipse)
    ctx.fillStyle = courseId === 'sunset_tube' ? '#fb923c' : '#38bdf8';
    ctx.fillRect(0, 0, W, 56);
    ctx.fillStyle = courseId === 'sunset_tube' ? '#fde047' : '#bae6fd';
    ctx.fillRect(0, 36, W, 20);
    // Stepped pixel sun
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(228, 12, 16, 16);
    ctx.fillRect(225, 15, 22, 10);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(232, 16, 8, 8);

    // Scrolling stepped-pixel clouds
    for (let c = 0; c < 3; c++) {
      const cx = Math.round(((c * 105 - tick * 0.3) % (W + 48) + W + 48) % (W + 48) - 24);
      const cy = 14 + c * 7;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx, cy, 24, 6);
      ctx.fillRect(cx + 4, cy - 3, 14, 3);
    }

    // 2. Multi-Layer Stepped Turquoise Ocean Swell
    ctx.fillStyle = '#0369a1';
    ctx.fillRect(0, 56, W, 68);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, 62, W, 62);

    const waveOffset = Math.floor(tick * 2.1 * speedMult);
    for (let sx = 0; sx < W; sx += 4) {
      const hShift = Math.round(Math.sin((sx + waveOffset) * 0.08) * 5);
      const crestY = 68 + hShift;
      ctx.fillStyle = '#0ea5e9';
      ctx.fillRect(sx, crestY, 4, H - crestY);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(sx, crestY, 4, 2);
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(sx, crestY + 12, 3, 1);
    }

    // 3. Wave Lip Markers & Gold Boost Rings
    for (const b of buoys) {
      if (b.hit) continue;
      const bx = Math.round(b.x);
      const baseWave = 68 + Math.round(Math.sin((bx + waveOffset) * 0.08) * 5);
      const by = baseWave + b.yOffset;
      if (b.kind === 'lip') {
        // Curling wave crest ramp
        ctx.fillStyle = '#075985';
        ctx.fillRect(bx - 6, by - 8, 12, 10);
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(bx - 5, by - 7, 10, 4);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(bx - 2, by - 11, 4, 3);
      } else {
        // Gold trick buoy gate
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(bx - 5, by - 14, 10, 10);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(bx - 4, by - 13, 8, 8);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(bx - 2, by - 11, 4, 4);
      }
    }

    // 4. Pixel Mantine + Surfer Rider at x = 62
    const mx = 62;
    const waveSurface = 70 + Math.round(Math.sin((mx + waveOffset) * 0.08) * 5);
    const my = running ? Math.round(playerY) : waveSurface;
    // Water shadow beneath Mantine
    ctx.fillStyle = 'rgba(7, 21, 38, 0.35)';
    ctx.fillRect(mx - 12, waveSurface + 4, 24, 3);

    // Mantine stepped-pixel body (rotates/tilts cleanly in air)
    const spinBob = airTimer > 0 && Math.floor(airTimer / 4) % 2 === 1 ? -1 : 0;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(mx - 12, my - 3 + spinBob, 24, 7);
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(mx - 10, my - 2 + spinBob, 20, 5);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(mx - 8, my + 1 + spinBob, 14, 2);
    // Wing tips + long whip tail
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(mx + 6, my - 5 + spinBob, 5, 3);
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(mx - 18, my + spinBob, 6, 2);
    // Rider perched on Mantine
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(mx - 2, my - 10 + spinBob, 5, 6);
    ctx.fillStyle = '#fcd2b0';
    ctx.fillRect(mx - 2, my - 14 + spinBob, 5, 4);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(mx - 3, my - 15 + spinBob, 7, 2);

    // 5. Pixel Sea-Spray Particles & Timing Banner
    for (const p of spray) {
      ctx.fillStyle = p.life % 2 === 0 ? '#ffffff' : '#bae6fd';
      ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
    }

    if (bannerTimer > 0) {
      ctx.fillStyle = 'rgba(8, 32, 50, 0.85)';
      ctx.fillRect(46, 10, 188, 15);
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(bannerText, W / 2, 18);
    }
  };

  const loop = () => {
    tick += 1;
    if (bannerTimer > 0) bannerTimer -= 1;

    for (let i = spray.length - 1; i >= 0; i--) {
      const p = spray[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08;
      p.life -= 1;
      if (p.life <= 0) spray.splice(i, 1);
    }

    if (running) {
      ticksLeft -= 1;
      const stepPx = 2.4 * speedMult;
      const waveSurf = 70 + Math.round(Math.sin((62 + tick * 2.1 * speedMult) * 0.08) * 5);

      if (airTimer > 0) {
        airTimer -= 1;
        playerY += jumpVy;
        jumpVy += 0.24;
        if (playerY >= waveSurf) {
          playerY = waveSurf;
          airTimer = 0;
          spawnSpray(62, waveSurf + 2, 6);
        }
      } else {
        playerY = waveSurf;
      }

      for (const b of buoys) {
        b.x -= stepPx;
        if (b.x < -18) {
          if (!b.hit) {
            combo = 0;
          }
          b.x = W + 30 + Math.random() * 65;
          b.hit = false;
        }
      }

      if (ticksLeft % 15 === 0) {
        score += 2;
        emitHud(bannerTimer > 0 ? bannerText : 'TAP ACTION [SPACE] ON CRESTS & RINGS!');
      }

      if (ticksLeft <= 0) {
        running = false;
        bannerText = `HEAT COMPLETE! SCORE ${score}`;
        bannerTimer = 140;
        emitHud(bannerText);
        opts.onFinish({ courseId, score, maxCombo, tricks });
      }
    }

    render();
    raf = window.requestAnimationFrame(loop);
  };

  raf = window.requestAnimationFrame(loop);

  return {
    setCourse(nextId: string) {
      courseId = nextId;
      const found = MANTINE_COURSES.find((c) => c.id === nextId) || MANTINE_COURSES[0];
      speedMult = found.speedMult;
    },
    start(nextId?: string) {
      if (nextId) {
        courseId = nextId;
        const found = MANTINE_COURSES.find((c) => c.id === nextId) || MANTINE_COURSES[0];
        speedMult = found.speedMult;
      }
      score = 0;
      combo = 0;
      maxCombo = 0;
      tricks = 0;
      ticksLeft = 18 * 60;
      airTimer = 0;
      playerY = 70;
      bannerText = 'HANG TEN! HIT BUOYS & WAVE LIPS!';
      bannerTimer = 85;
      resetBuoys();
      running = true;
      emitHud(bannerText);
    },
    triggerAction() {
      if (!running) {
        this.start();
        return;
      }
      const target = buoys.find((b) => !b.hit && Math.abs(b.x - 62) <= 24);
      airTimer = 26;
      jumpVy = -3.4;
      spawnSpray(62, playerY, 10);

      if (target) {
        target.hit = true;
        combo += 1;
        if (combo > maxCombo) maxCombo = combo;
        tricks += 1;
        const pts = 55 + Math.min(4, combo) * 25;
        score += pts;
        const trickNames = ['SPIN FLIP!', 'TAIL WHIP!', 'PRISM TWIST!', 'BIG WAVE CARVE!'];
        bannerText = `${trickNames[tricks % trickNames.length]} +${pts} (×${combo})`;
        bannerTimer = 60;
      } else {
        score += 12;
        bannerText = 'WAVE HOP! +12';
        bannerTimer = 35;
      }
      emitHud(bannerText);
    },
    destroy() {
      window.cancelAnimationFrame(raf);
    },
  };
}
