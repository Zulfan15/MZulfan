export interface BeachVolleyResult {
  hits: number;
  perfects: number;
  won: boolean;
}

export interface BeachVolleyHud {
  playerScore: number;
  rivalScore: number;
  rally: number;
  running: boolean;
  status: string;
}

export interface BeachVolleyStageHandle {
  start: () => void;
  triggerStrike: () => void;
  destroy: () => void;
}

export function createBeachVolleyStage(
  canvas: HTMLCanvasElement,
  opts: {
    onFinish: (res: BeachVolleyResult) => void;
    onHud?: (hud: BeachVolleyHud) => void;
  }
): BeachVolleyStageHandle {
  const ctx = canvas.getContext('2d');
  const W = 280;
  const H = 124;
  canvas.width = W;
  canvas.height = H;

  let raf = 0;
  let running = false;
  let playerScore = 0;
  let rivalScore = 0;
  let rally = 0;
  let totalHits = 0;
  let perfects = 0;
  let ballPhase = 0; // 0..1 when flying from rival (right) to player strike ring (left x=68)
  let ballDir: 'incoming' | 'returning' = 'incoming';
  let statusText = 'PRESS PLAY / SPACE TO RETURN THE VOLLEY!';
  let statusTimer = 0;
  const sparks: Array<{ x: number; y: number; vx: number; vy: number; life: number }> = [];

  const emitHud = (status: string) => {
    opts.onHud?.({
      playerScore,
      rivalScore,
      rally,
      running,
      status,
    });
  };

  const spawnSparks = (cx: number, cy: number) => {
    for (let i = 0; i < 10; i++) {
      const ang = (Math.PI * 2 * i) / 10;
      sparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * (1 + Math.random()),
        vy: Math.sin(ang) * (1 + Math.random()) - 0.6,
        life: 16,
      });
    }
  };

  const render = () => {
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    // 1. Coastal Sky + Sea Horizon + Warm Golden Court Sand (zero ctx.arc / ctx.ellipse)
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(0, 0, W, 56);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, 56, W, 14);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(0, 69, W, 2);

    ctx.fillStyle = '#f6df9d';
    ctx.fillRect(0, 71, W, 53);
    ctx.fillStyle = '#eab308';
    ctx.fillRect(16, 86, W - 32, 30);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(18, 88, W - 36, 26);

    // Court boundary lines
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(24, 90, W - 48, 1);
    ctx.fillRect(24, 112, W - 48, 1);

    // 2. Central Bamboo Net & Striped Poké-Volleyball Net Mesh (x = 138..142)
    ctx.fillStyle = '#78350f';
    ctx.fillRect(138, 66, 4, 38);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(136, 66, 8, 3);
    ctx.fillStyle = '#475569';
    for (let ny = 69; ny <= 92; ny += 4) {
      ctx.fillRect(136, ny, 8, 1);
    }

    // 3. Player (Left x=56) & Rival + Wingull (Right x=216)
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(52, 86, 10, 12);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(53, 87, 8, 7);
    ctx.fillStyle = '#fcd2b0';
    ctx.fillRect(54, 80, 6, 6);
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(53, 78, 8, 3);

    // Rival Surfer on Right
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(212, 86, 10, 12);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(213, 87, 8, 7);
    ctx.fillStyle = '#fcd2b0';
    ctx.fillRect(214, 80, 6, 6);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(213, 78, 8, 3);

    // Stepped-Pixel Sand Strike Target Zone at x = 68, y = 98
    const zoneGood = ballDir === 'incoming' && ballPhase >= 0.72 && ballPhase <= 0.96;
    ctx.fillStyle = zoneGood ? '#fde047' : '#38bdf8';
    ctx.fillRect(59, 95, 18, 1);
    ctx.fillRect(59, 103, 18, 1);
    ctx.fillRect(59, 95, 1, 9);
    ctx.fillRect(76, 95, 1, 9);

    // 4. Arcing Striped Poké-Volleyball
    const startX = ballDir === 'incoming' ? 212 : 68;
    const endX = ballDir === 'incoming' ? 68 : 212;
    const bx = Math.round(startX + (endX - startX) * ballPhase);
    const arcLift = Math.round(Math.sin(ballPhase * Math.PI) * 52);
    const by = Math.round(92 - arcLift);

    // Ground shadow under ball
    ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
    ctx.fillRect(bx - 4, 100, 8, 2);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(bx - 4, by - 4, 8, 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bx - 3, by - 3, 6, 6);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(bx - 3, by - 3, 6, 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(bx - 3, by + 1, 6, 2);

    // 5. Hit Sparks & Match Banner
    for (const sp of sparks) {
      ctx.fillStyle = sp.life % 2 === 0 ? '#fde047' : '#ffffff';
      ctx.fillRect(Math.round(sp.x), Math.round(sp.y), 2, 2);
    }

    if (statusTimer > 0) {
      ctx.fillStyle = 'rgba(8, 32, 50, 0.86)';
      ctx.fillRect(46, 8, 188, 15);
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(statusText, W / 2, 16);
    }
  };

  const checkMatchEnd = () => {
    if (playerScore >= 3 || rivalScore >= 3) {
      running = false;
      const won = playerScore > rivalScore;
      statusText = won ? `VICTORY ${playerScore}-${rivalScore}!` : `RIVAL WINS ${playerScore}-${rivalScore}!`;
      statusTimer = 140;
      emitHud(statusText);
      opts.onFinish({ hits: totalHits, perfects, won });
    }
  };

  const loop = () => {
    if (statusTimer > 0) statusTimer -= 1;

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.08;
      s.life -= 1;
      if (s.life <= 0) sparks.splice(i, 1);
    }

    if (running) {
      const speed = 0.015 + Math.min(0.012, rally * 0.0022);
      ballPhase += speed;

      if (ballDir === 'incoming' && ballPhase >= 1) {
        rivalScore += 1;
        rally = 0;
        ballPhase = 0;
        ballDir = 'incoming';
        statusText = 'BALL LANDED! RIVAL POINT!';
        statusTimer = 60;
        emitHud(statusText);
        checkMatchEnd();
      } else if (ballDir === 'returning' && ballPhase >= 1) {
        if (Math.random() < 0.34 + rally * 0.08) {
          playerScore += 1;
          rally = 0;
          ballPhase = 0;
          ballDir = 'incoming';
          statusText = 'UNRETURNABLE SPIKE! POINT!';
          statusTimer = 65;
          emitHud(statusText);
          checkMatchEnd();
        } else {
          ballDir = 'incoming';
          ballPhase = 0;
          statusText = 'RIVAL RETURNS OVER NET!';
          statusTimer = 45;
          emitHud(statusText);
        }
      }
    }

    render();
    raf = window.requestAnimationFrame(loop);
  };

  raf = window.requestAnimationFrame(loop);

  return {
    start() {
      playerScore = 0;
      rivalScore = 0;
      rally = 0;
      totalHits = 0;
      perfects = 0;
      ballPhase = 0.08;
      ballDir = 'incoming';
      running = true;
      statusText = 'MATCH START! RETURN INSIDE YELLOW BOX!';
      statusTimer = 70;
      emitHud(statusText);
    },
    triggerStrike() {
      if (!running) {
        this.start();
        return;
      }
      if (ballDir !== 'incoming') return;

      if (ballPhase >= 0.78 && ballPhase <= 0.92) {
        totalHits += 1;
        perfects += 1;
        rally += 1;
        ballDir = 'returning';
        ballPhase = 0.05;
        spawnSparks(68, 86);
        statusText = `PERFECT SPIKE! RALLY ${rally}×`;
        statusTimer = 50;
      } else if (ballPhase >= 0.64 && ballPhase < 0.99) {
        totalHits += 1;
        rally += 1;
        ballDir = 'returning';
        ballPhase = 0.05;
        spawnSparks(68, 90);
        statusText = `GOOD RETURN! RALLY ${rally}×`;
        statusTimer = 45;
      } else {
        statusText = 'TOO EARLY! WAIT FOR THE TARGET BOX!';
        statusTimer = 40;
      }
      emitHud(statusText);
    },
    destroy() {
      window.cancelAnimationFrame(raf);
    },
  };
}
