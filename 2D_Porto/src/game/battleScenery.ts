import { sfx } from './sfx';

export type BattleSkyTheme = 'day' | 'sunset' | 'night';
export type BattleStageMode = 'battle' | 'talk';
export type BattleFxKind = 'absorb' | 'wobble' | 'caught' | 'breakout' | 'berry' | 'scan';

interface AmbientMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  color: string;
}

interface FxParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  kind: 'spark' | 'ring' | 'ray' | 'heart' | 'scan';
}

export function detectBattleSkyTheme(): BattleSkyTheme {
  try {
    const bgm = sfx.getBgmTheme();
    if (bgm === 'night') return 'night';
    if (bgm === 'sunset') return 'sunset';
    if (bgm === 'day') return 'day';
  } catch {
    // ignore
  }
  const hour = new Date().getHours();
  if (hour >= 19 || hour < 5) return 'night';
  if (hour >= 16 && hour < 19) return 'sunset';
  return 'day';
}

export class BattleSceneryRenderer {
  private backdrop: HTMLCanvasElement;
  private foePad: HTMLCanvasElement;
  private mePad: HTMLCanvasElement;
  private fxCanvas: HTMLCanvasElement;
  private onSpriteFrame?: (frame: number) => void;

  private active = false;
  private rafId: number | null = null;
  private sky: BattleSkyTheme = 'day';
  private mode: BattleStageMode = 'battle';
  private startTime = 0;
  private lastSpriteStep = -1;
  private motes: AmbientMote[] = [];
  private fxParticles: FxParticle[] = [];

  private readonly W = 400;
  private readonly H = 225;

  constructor(opts: {
    backdrop: HTMLCanvasElement;
    foePad: HTMLCanvasElement;
    mePad: HTMLCanvasElement;
    fxCanvas: HTMLCanvasElement;
    onSpriteFrame?: (frame: number) => void;
  }) {
    this.backdrop = opts.backdrop;
    this.foePad = opts.foePad;
    this.mePad = opts.mePad;
    this.fxCanvas = opts.fxCanvas;
    this.onSpriteFrame = opts.onSpriteFrame;

    this.backdrop.width = this.W;
    this.backdrop.height = this.H;
    this.foePad.width = 168;
    this.foePad.height = 50;
    this.mePad.width = 188;
    this.mePad.height = 54;
    this.fxCanvas.width = 220;
    this.fxCanvas.height = 180;
  }

  public start(mode: BattleStageMode, sky?: BattleSkyTheme) {
    this.mode = mode;
    this.sky = sky ?? detectBattleSkyTheme();
    this.startTime = performance.now();
    this.lastSpriteStep = -1;
    this.fxParticles = [];
    this.seedAmbientMotes();
    this.renderBattlePads();

    if (!this.active) {
      this.active = true;
      this.tick(this.startTime);
    }
  }

  public setSky(sky: BattleSkyTheme) {
    this.sky = sky;
    this.seedAmbientMotes();
    this.renderBattlePads();
  }

  public getSky(): BattleSkyTheme {
    return this.sky;
  }

  public stop() {
    this.active = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.fxParticles = [];
    const fxCtx = this.fxCanvas.getContext('2d');
    fxCtx?.clearRect(0, 0, this.fxCanvas.width, this.fxCanvas.height);
  }

  public triggerFx(kind: BattleFxKind) {
    const cx = this.fxCanvas.width / 2;
    const cy = this.fxCanvas.height * 0.62;

    if (kind === 'absorb') {
      for (let i = 0; i < 22; i++) {
        const ang = (i / 22) * Math.PI * 2;
        const dist = 42 + (i % 3) * 14;
        this.fxParticles.push({
          x: cx + Math.cos(ang) * dist,
          y: cy - 12 + Math.sin(ang) * dist * 0.7,
          vx: -Math.cos(ang) * 2.4,
          vy: -Math.sin(ang) * 1.8 + 0.35,
          life: 0,
          maxLife: 20,
          size: 3,
          color: i % 2 === 0 ? '#ff5d73' : '#ffffff',
          kind: 'ray',
        });
      }
    } else if (kind === 'wobble') {
      this.fxParticles.push({
        x: cx,
        y: cy + 8,
        vx: 0,
        vy: 0,
        life: 0,
        maxLife: 18,
        size: 8,
        color: '#fef08a',
        kind: 'ring',
      });
      for (let i = 0; i < 6; i++) {
        const ang = -Math.PI * 0.85 + (i / 5) * Math.PI * 0.7;
        this.fxParticles.push({
          x: cx,
          y: cy + 4,
          vx: Math.cos(ang) * 1.6,
          vy: Math.sin(ang) * 1.6,
          life: 0,
          maxLife: 16,
          size: 2,
          color: '#fde047',
          kind: 'spark',
        });
      }
    } else if (kind === 'caught') {
      this.fxParticles.push({
        x: cx,
        y: cy + 6,
        vx: 0,
        vy: 0,
        life: 0,
        maxLife: 28,
        size: 10,
        color: '#facc15',
        kind: 'ring',
      });
      const palette = ['#fde047', '#f59e0b', '#fef9c3', '#38bdf8', '#4ade80'];
      for (let i = 0; i < 26; i++) {
        const ang = -Math.PI / 2 + (Math.random() - 0.5) * 2.3;
        const spd = 1.4 + Math.random() * 2.8;
        this.fxParticles.push({
          x: cx + (Math.random() - 0.5) * 10,
          y: cy + 2,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 0.8,
          life: 0,
          maxLife: 28 + Math.floor(Math.random() * 14),
          size: i < 3 ? 5 : 3,
          color: palette[i % palette.length],
          kind: 'spark',
        });
      }
    } else if (kind === 'breakout') {
      this.fxParticles.push({
        x: cx,
        y: cy,
        vx: 0,
        vy: 0,
        life: 0,
        maxLife: 18,
        size: 12,
        color: '#fb7185',
        kind: 'ring',
      });
      for (let i = 0; i < 18; i++) {
        const ang = (i / 18) * Math.PI * 2;
        const spd = 2.0 + (i % 3) * 0.9;
        this.fxParticles.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0,
          maxLife: 18,
          size: 3,
          color: i % 2 === 0 ? '#fda4af' : '#ffffff',
          kind: 'spark',
        });
      }
    } else if (kind === 'berry') {
      for (let i = 0; i < 14; i++) {
        this.fxParticles.push({
          x: cx + (Math.random() - 0.5) * 68,
          y: cy + 12 - Math.random() * 26,
          vx: (Math.random() - 0.5) * 0.6,
          vy: -0.9 - Math.random() * 0.9,
          life: 0,
          maxLife: 34 + Math.floor(Math.random() * 12),
          size: i % 3 === 0 ? 4 : 3,
          color: i % 2 === 0 ? '#fb7185' : '#86efac',
          kind: 'heart',
        });
      }
    } else if (kind === 'scan') {
      this.fxParticles.push({
        x: cx,
        y: cy - 16,
        vx: 0,
        vy: 0,
        life: 0,
        maxLife: 36,
        size: 64,
        color: '#38bdf8',
        kind: 'scan',
      });
    }
  }

  private seedAmbientMotes() {
    this.motes = [];
    const count = this.mode === 'talk' ? 22 : 20;
    for (let i = 0; i < count; i++) {
      const color =
        this.mode === 'talk'
          ? i % 2 === 0
            ? '#fb923c'
            : '#fde047'
          : this.sky === 'night'
          ? i % 3 === 0
            ? '#bef264'
            : '#fde047'
          : this.sky === 'sunset'
          ? '#fed7aa'
          : i % 3 === 0
          ? '#bbf7d0'
          : '#fef9c3';

      this.motes.push({
        x: Math.random() * this.W,
        y: 95 + Math.random() * (this.H - 100),
        vx: this.mode === 'talk' ? (Math.random() - 0.5) * 0.25 : 0.18 + Math.random() * 0.28,
        vy: this.mode === 'talk' ? -0.35 - Math.random() * 0.35 : -0.08 - Math.random() * 0.15,
        size: Math.random() < 0.35 ? 2 : 1,
        phase: Math.random() * Math.PI * 2,
        color,
      });
    }
  }

  private tick = (now: number) => {
    if (!this.active) return;
    const elapsed = (now - this.startTime) / 1000;

    // Step sprite animation gently at ~5 Hz (supports 2-frame critters & 6-frame PMD spritesheets)
    const step = Math.floor(elapsed * 5);
    if (step !== this.lastSpriteStep) {
      this.lastSpriteStep = step;
      this.onSpriteFrame?.(step);
    }

    this.renderBackdrop(elapsed);
    this.renderFx();

    this.rafId = requestAnimationFrame(this.tick);
  };

  private renderBackdrop(t: number) {
    const ctx = this.backdrop.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    const w = this.W;
    const h = this.H;

    if (this.mode === 'talk') {
      this.drawPlazaBackdrop(ctx, w, h, t);
    } else {
      this.drawWildMeadowBackdrop(ctx, w, h, t);
    }

    // Ambient floating pollen / fireflies / flame embers
    for (const m of this.motes) {
      m.x += m.vx + Math.sin(t * 1.8 + m.phase) * 0.12;
      m.y += m.vy;
      if (m.x > w + 4) m.x = -4;
      if (m.x < -4) m.x = w + 4;
      if (m.y < 70) m.y = h - 6;

      const pulse = 0.45 + 0.55 * Math.abs(Math.sin(t * 2.6 + m.phase));
      ctx.globalAlpha = pulse;
      ctx.fillStyle = m.color;
      ctx.fillRect(Math.round(m.x), Math.round(m.y), m.size, m.size);
    }
    ctx.globalAlpha = 1;
  }

  private drawWildMeadowBackdrop(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
    // Horizon at 43.5% height so sky/mountains/fence frame the top & both battle pads sit firmly on meadow turf
    const horizonY = 98;

    // 1. Layered HGSS Sky Gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
    if (this.sky === 'night') {
      skyGrad.addColorStop(0, '#0b1026');
      skyGrad.addColorStop(0.55, '#19274e');
      skyGrad.addColorStop(1, '#2b4570');
    } else if (this.sky === 'sunset') {
      skyGrad.addColorStop(0, '#432359');
      skyGrad.addColorStop(0.45, '#b84a39');
      skyGrad.addColorStop(0.82, '#f28c38');
      skyGrad.addColorStop(1, '#fde68a');
    } else {
      skyGrad.addColorStop(0, '#3685d6');
      skyGrad.addColorStop(0.52, '#6ec1f5');
      skyGrad.addColorStop(0.86, '#b7ebfa');
      skyGrad.addColorStop(1, '#e6f9e2');
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, horizonY + 4);

    // 2. Celestial Disc (Sun / Moon) & God-Rays / Stars
    if (this.sky === 'night') {
      // Twinkling pixel stars
      for (let i = 0; i < 34; i++) {
        const sx = (i * 73 + 19) % w;
        const sy = (i * 41 + 9) % 86;
        const twinkle = Math.sin(t * 2.4 + i * 1.7) > 0.15 ? 1 : 0.35;
        ctx.globalAlpha = twinkle;
        ctx.fillStyle = i % 5 === 0 ? '#bae6fd' : '#fef9c3';
        ctx.fillRect(sx, sy, i % 7 === 0 ? 2 : 1, i % 7 === 0 ? 2 : 1);
      }
      ctx.globalAlpha = 1;

      // Crescent Moon
      const mx = 324;
      const my = 32;
      ctx.fillStyle = 'rgba(254, 249, 195, 0.14)';
      ctx.beginPath();
      ctx.arc(mx, my, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(mx, my, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#141f40';
      ctx.beginPath();
      ctx.arc(mx + 4, my - 2, 9, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const sunX = this.sky === 'sunset' ? 292 : 330;
      const sunY = this.sky === 'sunset' ? 78 : 28;
      ctx.fillStyle = this.sky === 'sunset' ? 'rgba(253, 224, 71, 0.22)' : 'rgba(255, 251, 214, 0.26)';
      ctx.beginPath();
      ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = this.sky === 'sunset' ? '#fde047' : '#fffbeb';
      ctx.beginPath();
      ctx.arc(sunX, sunY, 15, 0, Math.PI * 2);
      ctx.fill();

      // Diagonal sunlit shafts
      ctx.save();
      ctx.globalAlpha = this.sky === 'sunset' ? 0.08 : 0.09;
      ctx.fillStyle = '#fffbeb';
      for (let r = 0; r < 3; r++) {
        const rx = sunX - 24 - r * 58;
        ctx.beginPath();
        ctx.moveTo(sunX, sunY);
        ctx.lineTo(rx - 44, h);
        ctx.lineTo(rx + 6, h);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // 3. Drifting Cumulus Pixel Clouds
    const cloudTop = this.sky === 'night' ? '#334873' : this.sky === 'sunset' ? '#fed7aa' : '#ffffff';
    const cloudShade = this.sky === 'night' ? '#223254' : this.sky === 'sunset' ? '#fb923c' : '#cde6f9';
    const clouds = [
      { base: 30, y: 26, scale: 1.1, speed: 3.2 },
      { base: 148, y: 42, scale: 0.85, speed: 2.3 },
      { base: 256, y: 20, scale: 1.0, speed: 2.8 },
      { base: 355, y: 48, scale: 0.78, speed: 1.9 },
    ];
    for (const c of clouds) {
      const cx = ((c.base + t * c.speed) % (w + 90)) - 45;
      this.drawPixelCloud(ctx, Math.round(cx), c.y, c.scale, cloudTop, cloudShade);
    }

    // 4. Distant Bandung / Volcano Mountain Ridge
    const farMtn = this.sky === 'night' ? '#1e3050' : this.sky === 'sunset' ? '#6d3b66' : '#6599be';
    const midMtn = this.sky === 'night' ? '#243c5a' : this.sky === 'sunset' ? '#512d56' : '#4d829f';
    ctx.fillStyle = farMtn;
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    const farPeaks = [
      [0, 76],
      [48, 52],
      [96, 70],
      [154, 46],
      [208, 66],
      [272, 50],
      [330, 64],
      [372, 56],
      [w, 72],
    ];
    for (const [px, py] of farPeaks) ctx.lineTo(px, py);
    ctx.lineTo(w, horizonY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = midMtn;
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    const nearPeaks = [
      [0, 82],
      [36, 70],
      [82, 80],
      [128, 64],
      [182, 78],
      [236, 66],
      [296, 76],
      [352, 68],
      [w, 80],
    ];
    for (const [px, py] of nearPeaks) ctx.lineTo(px, py);
    ctx.lineTo(w, horizonY);
    ctx.closePath();
    ctx.fill();

    // Soft valley mist band
    ctx.fillStyle =
      this.sky === 'night'
        ? 'rgba(56, 89, 130, 0.25)'
        : this.sky === 'sunset'
        ? 'rgba(253, 186, 116, 0.24)'
        : 'rgba(230, 249, 226, 0.42)';
    ctx.fillRect(0, horizonY - 14, w, 14);

    // 5. HGSS Spherical Forest Canopy Treeline
    const treeDark = this.sky === 'night' ? '#142d2c' : this.sky === 'sunset' ? '#2c3e2e' : '#245836';
    const treeMid = this.sky === 'night' ? '#1e443d' : this.sky === 'sunset' ? '#496338' : '#3b8244';
    const treeHi = this.sky === 'night' ? '#2d6153' : this.sky === 'sunset' ? '#8ca047' : '#6cc04a';

    for (let i = -1; i <= 18; i++) {
      const tx = i * 24 + ((i % 2) * 5);
      const r = 13 + ((i * 7) % 5);
      const ty = horizonY - 4 - ((i * 3) % 6);
      ctx.fillStyle = treeDark;
      ctx.beginPath();
      ctx.arc(tx, ty + 3, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = treeMid;
      ctx.beginPath();
      ctx.arc(tx, ty, r - 1, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = treeHi;
      ctx.beginPath();
      ctx.arc(tx - 2, ty - 3, Math.max(4, r - 5), 0, Math.PI * 2);
      ctx.fill();
    }

    // Wooden Split-Rail Route Fence along treeline edge
    const railCol = this.sky === 'night' ? '#3d332c' : '#8b5e3c';
    const railHi = this.sky === 'night' ? '#52453c' : '#b07d52';
    ctx.fillStyle = railCol;
    ctx.fillRect(0, horizonY - 2, w, 2);
    ctx.fillRect(0, horizonY + 2, w, 2);
    for (let fx = 8; fx < w; fx += 26) {
      ctx.fillStyle = railCol;
      ctx.fillRect(fx, horizonY - 5, 4, 10);
      ctx.fillStyle = railHi;
      ctx.fillRect(fx, horizonY - 5, 2, 8);
    }

    // 6. Rolling Pokémon Battle Field Striations
    const grassBands =
      this.sky === 'night'
        ? ['#24473a', '#1f3f34', '#295243', '#214438', '#2d5b49', '#254c3d']
        : this.sky === 'sunset'
        ? ['#658f42', '#59803a', '#749e48', '#628a3f', '#80ab4e', '#6b9443']
        : ['#68be49', '#5cb040', '#79cc55', '#65b846', '#85d65e', '#70c44e'];

    let curY = horizonY + 4;
    const heights = [12, 16, 20, 24, 26, 34];
    for (let b = 0; b < grassBands.length; b++) {
      const bh = heights[b];
      ctx.fillStyle = grassBands[b];
      ctx.fillRect(0, curY, w, bh);
      curY += bh;
    }

    // Subtle diagonal sunlit lawn path sweep connecting player & foe
    ctx.save();
    ctx.globalAlpha = this.sky === 'night' ? 0.14 : 0.2;
    ctx.fillStyle = this.sky === 'night' ? '#4ade80' : '#d9f99d';
    ctx.beginPath();
    ctx.moveTo(45, h);
    ctx.lineTo(165, h);
    ctx.lineTo(340, horizonY + 14);
    ctx.lineTo(255, horizonY + 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 7. Swaying Tall-Grass Tufts & Wildflowers across the Meadow
    const sway = Math.round(Math.sin(t * 2.4));
    const bladeDark = this.sky === 'night' ? '#173329' : '#397b2f';
    const bladeLight = this.sky === 'night' ? '#366f59' : '#9ae66e';

    for (let i = 0; i < 38; i++) {
      const gx = (i * 53 + 11) % (w - 12);
      const gy = horizonY + 10 + ((i * 29) % (h - horizonY - 16));
      // Keep center pad zones relatively clean
      const inFoeZone = gx > 215 && gx < 360 && gy > 106 && gy < 152;
      const inMeZone = gx > 35 && gx < 185 && gy > 170 && gy < 218;
      if (inFoeZone || inMeZone) continue;

      ctx.fillStyle = bladeDark;
      ctx.fillRect(gx + sway, gy - 4, 2, 5);
      ctx.fillRect(gx + 3 + sway, gy - 6, 2, 7);
      ctx.fillRect(gx + 6 + sway, gy - 4, 2, 5);
      ctx.fillStyle = bladeLight;
      ctx.fillRect(gx + 3 + sway, gy - 6, 1, 4);

      if (i % 4 === 0) {
        ctx.fillStyle = i % 8 === 0 ? '#fef08a' : i % 12 === 0 ? '#fbcfe8' : '#ffffff';
        ctx.fillRect(gx - 3, gy - 2, 2, 2);
      }
    }

    // Foreground framing tall-grass silhouettes along bottom corners
    for (let fx = 0; fx < w; fx += 9) {
      if (fx > 75 && fx < 315) continue;
      const bh = 10 + ((fx * 7) % 9);
      ctx.fillStyle = bladeDark;
      ctx.fillRect(fx + sway, h - bh, 3, bh);
      ctx.fillStyle = bladeLight;
      ctx.fillRect(fx + 1 + sway, h - bh, 1, Math.max(3, bh - 4));
    }
  }

  private drawPlazaBackdrop(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
    const horizonY = 118;
    const grad = ctx.createLinearGradient(0, 0, 0, horizonY);
    grad.addColorStop(0, '#3b1d4a');
    grad.addColorStop(0.5, '#9a3412');
    grad.addColorStop(0.85, '#ea580c');
    grad.addColorStop(1, '#fde047');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, horizonY);

    // Warm sunset glow behind Central Plaza
    ctx.fillStyle = 'rgba(254, 240, 138, 0.22)';
    ctx.beginPath();
    ctx.arc(w / 2, horizonY - 12, 54, 0, Math.PI * 2);
    ctx.fill();

    // Distant Dev Center & Cypress Silhouette
    ctx.fillStyle = '#2a1836';
    ctx.fillRect(148, 66, 104, 52);
    ctx.fillRect(172, 50, 56, 18);
    ctx.beginPath();
    ctx.arc(200, 50, 20, Math.PI, 0);
    ctx.fill();
    // Lit golden windows
    ctx.fillStyle = '#fde047';
    for (let wx = 160; wx <= 236; wx += 14) {
      ctx.fillRect(wx, 78, 5, 8);
      ctx.fillRect(wx, 94, 5, 8);
    }

    // Ornamental Plaza Balustrade & Streetlamps
    ctx.fillStyle = '#57433a';
    ctx.fillRect(0, horizonY - 6, w, 8);
    ctx.fillStyle = '#a88f7d';
    ctx.fillRect(0, horizonY - 6, w, 2);
    for (let lx = 36; lx < w; lx += 82) {
      ctx.fillStyle = '#292524';
      ctx.fillRect(lx, horizonY - 26, 3, 20);
      const glow = 0.65 + 0.25 * Math.sin(t * 3 + lx);
      ctx.fillStyle = `rgba(253, 224, 71, ${glow})`;
      ctx.beginPath();
      ctx.arc(lx + 1.5, horizonY - 28, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef9c3';
      ctx.fillRect(lx - 1, horizonY - 30, 5, 5);
    }

    // Perspective Cobblestone Courtyard Floor
    const floorGrad = ctx.createLinearGradient(0, horizonY, 0, h);
    floorGrad.addColorStop(0, '#c28552');
    floorGrad.addColorStop(0.5, '#d69e6b');
    floorGrad.addColorStop(1, '#b57845');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, horizonY + 2, w, h - horizonY);

    ctx.fillStyle = 'rgba(87, 50, 26, 0.26)';
    for (let row = 0; row < 6; row++) {
      const ry = horizonY + 8 + row * 18;
      ctx.fillRect(0, ry, w, 1);
    }
  }

  private drawPixelCloud(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    scale: number,
    topCol: string,
    shadeCol: string
  ) {
    const puffs = [
      [-16, 4, 9],
      [-6, -2, 12],
      [8, 0, 11],
      [19, 5, 8],
    ];
    ctx.fillStyle = shadeCol;
    for (const [ox, oy, r] of puffs) {
      ctx.beginPath();
      ctx.arc(x + ox * scale, y + (oy + 3) * scale, r * scale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = topCol;
    for (const [ox, oy, r] of puffs) {
      ctx.beginPath();
      ctx.arc(x + ox * scale, y + oy * scale, r * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private renderBattlePads() {
    this.drawSinglePad(this.foePad, 'foe');
    this.drawSinglePad(this.mePad, 'me');
  }

  private drawSinglePad(canvas: HTMLCanvasElement, role: 'foe' | 'me') {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const cx = w / 2;
    const cy = role === 'foe' ? h * 0.52 : h * 0.56;
    const rx = role === 'foe' ? w * 0.44 : w * 0.46;
    const ry = role === 'foe' ? 14 : 16;

    const isTalk = this.mode === 'talk';
    const isNight = this.sky === 'night';

    const earthDark = isTalk ? '#4a2e1b' : isNight ? '#162421' : '#4a3728';
    const earthMid = isTalk ? '#7c4d2b' : isNight ? '#263c35' : '#735338';
    const rimCol = isTalk ? '#d97706' : isNight ? '#285948' : '#3d8b37';
    const turfCol = isTalk ? '#f59e0b' : isNight ? '#37765e' : '#74c947';
    const centerCol = isTalk ? '#fde68a' : isNight ? '#4a9375' : '#a3e668';

    // 1. Ambient Ground Shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 7, rx + 5, ry + 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. 3D Beveled Earth / Stone Base Rim
    ctx.fillStyle = earthDark;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 5, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = earthMid;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 3, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Vertical stone-rib texture along front bevel
    ctx.fillStyle = earthDark;
    for (let sx = Math.round(cx - rx + 12); sx <= Math.round(cx + rx - 12); sx += 14) {
      ctx.fillRect(sx, Math.round(cy + ry - 5), 2, 5);
    }

    // 3. Outer Turf / Arena Ring
    ctx.fillStyle = rimCol;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // 4. Inner Sunlit Turf Surface
    ctx.fillStyle = turfCol;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 1, rx * 0.86, ry * 0.78, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = centerCol;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 1.5, rx * 0.62, ry * 0.54, 0, 0, Math.PI * 2);
    ctx.fill();

    // Crisp Poké-Arena ring line or meadow grass tufts
    if (isTalk) {
      ctx.strokeStyle = '#fffbeb';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(cx, cy - 1, rx * 0.7, ry * 0.62, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      const tuftOffsets = [-0.82, -0.58, 0.56, 0.8];
      for (const off of tuftOffsets) {
        const tx = Math.round(cx + rx * off);
        const ty = Math.round(cy + (Math.abs(off) > 0.7 ? 1 : 4));
        ctx.fillStyle = rimCol;
        ctx.fillRect(tx - 2, ty - 4, 2, 4);
        ctx.fillRect(tx + 1, ty - 5, 2, 5);
        ctx.fillStyle = centerCol;
        ctx.fillRect(tx + 1, ty - 5, 1, 3);
      }
    }
  }

  private renderFx() {
    const ctx = this.fxCanvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, this.fxCanvas.width, this.fxCanvas.height);

    if (this.fxParticles.length === 0) return;

    const next: FxParticle[] = [];
    for (const p of this.fxParticles) {
      p.life += 1;
      if (p.life >= p.maxLife) continue;
      p.x += p.vx;
      p.y += p.vy;

      const progress = p.life / p.maxLife;
      const alpha = Math.max(0, 1 - progress);
      ctx.save();
      ctx.globalAlpha = alpha;

      if (p.kind === 'ring') {
        const rad = p.size + progress * 34;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.kind === 'scan') {
        const half = p.size;
        const scanY = p.y - half * 0.65 + progress * half * 1.3;
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        // Corner brackets
        const left = p.x - half * 0.7;
        const right = p.x + half * 0.7;
        const top = p.y - half * 0.65;
        const bot = p.y + half * 0.65;
        ctx.beginPath();
        ctx.moveTo(left, top + 10);
        ctx.lineTo(left, top);
        ctx.lineTo(left + 10, top);
        ctx.moveTo(right - 10, top);
        ctx.lineTo(right, top);
        ctx.lineTo(right, top + 10);
        ctx.moveTo(left, bot - 10);
        ctx.lineTo(left, bot);
        ctx.lineTo(left + 10, bot);
        ctx.moveTo(right - 10, bot);
        ctx.lineTo(right, bot);
        ctx.lineTo(right, bot - 10);
        ctx.stroke();

        ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
        ctx.fillRect(left + 2, scanY, right - left - 4, 3);
      } else if (p.kind === 'spark') {
        // 4-point pixel star
        const s = p.size;
        const rx = Math.round(p.x);
        const ry = Math.round(p.y);
        ctx.fillStyle = p.color;
        ctx.fillRect(rx - s, ry, s * 2 + 1, 2);
        ctx.fillRect(rx, ry - s, 2, s * 2 + 1);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(rx, ry, 2, 2);
      } else if (p.kind === 'heart') {
        const rx = Math.round(p.x);
        const ry = Math.round(p.y);
        ctx.fillStyle = p.color;
        ctx.fillRect(rx - 3, ry - 2, 2, 2);
        ctx.fillRect(rx + 1, ry - 2, 2, 2);
        ctx.fillRect(rx - 4, ry, 8, 2);
        ctx.fillRect(rx - 2, ry + 2, 4, 2);
        ctx.fillRect(rx - 1, ry + 4, 2, 1);
      } else {
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }

      ctx.restore();
      next.push(p);
    }
    this.fxParticles = next;
  }
}
