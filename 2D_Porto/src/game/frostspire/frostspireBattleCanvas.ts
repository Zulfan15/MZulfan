import { getDigimonById } from '../../engine/digimonCatalog';
import type { FrostspireAuroraPhase } from '../../engine/digi/frostspireState';
import {
  getDigimonSpritesSync,
  requestDigimonSprites,
  selectDigimonOverworldFrame,
} from '../../engine/digiSpriteLoader';

export type FrostspireBattleVfxStyle = 'strike' | 'break' | 'burst' | 'boss_hit' | 'boss_ult';

interface PopupText {
  x: number;
  y: number;
  text: string;
  color: string;
  age: number;
  maxAge: number;
}

interface SlashSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  age: number;
  maxAge: number;
}

export interface FrostspireBattleCanvasController {
  setCombatants: (playerId: string, bossId: string, sealAwakened: boolean) => void;
  setAuroraPhase: (phase: FrostspireAuroraPhase) => void;
  setBossPhase: (phase: 1 | 2) => void;
  setBossCharging: (charging: boolean) => void;
  setBattleActive: (inBattle: boolean) => void;
  triggerAttack: (side: 'player' | 'boss', style: FrostspireBattleVfxStyle, popupText: string, color: string) => void;
  triggerShield: (side: 'player' | 'boss', popupText?: string) => void;
  triggerHeal: (side: 'player' | 'boss', popupText: string) => void;
  stepSimulation: (frames?: number) => void;
  setActive: (active: boolean) => void;
  destroy: () => void;
}

export function createFrostspireBattleCanvas(canvas: HTMLCanvasElement): FrostspireBattleCanvasController {
  const W = 360;
  const H = 166;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  let playerId = 'omnimon';
  let bossId = 'gracenovamon';
  let sealAwakened = false;
  let auroraPhase: FrostspireAuroraPhase = 'aurora';
  let bossPhase: 1 | 2 = 1;
  let bossCharging = false;
  let battleActive = false;
  let active = false;
  let rafId: number | null = null;
  let tick = 0;

  let pAtkTimer = 0;
  let bAtkTimer = 0;
  let pHitTimer = 0;
  let bHitTimer = 0;
  let pShieldTimer = 0;
  let bShieldTimer = 0;
  let shakeTimer = 0;
  let vfxBurst: { x: number; y: number; color: string; style: FrostspireBattleVfxStyle; age: number } | null = null;
  const popups: PopupText[] = [];
  const sparks: SlashSpark[] = [];

  const BOSS_X = 264;
  const BOSS_Y = 114;
  const PLAYER_X = 92;
  const PLAYER_Y = 148;

  const ensureLoaded = (id: string) => {
    requestDigimonSprites(id, undefined, 'full');
  };

  const spawnSparks = (x: number, y: number, color: string, count = 12) => {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const sp = 0.9 + Math.random() * 2.1;
      sparks.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 0.6,
        color,
        age: 0,
        maxAge: 28,
      });
    }
  };

  const drawIceCrystalEdge = (bx: number, flip: boolean) => {
    if (!ctx) return;
    const dir = flip ? -1 : 1;
    const drawSpike = (sx: number, sy: number, hw: number, h: number, colL: string, colR: string) => {
      for (let dy = 0; dy <= h; dy++) {
        const t = dy / Math.max(1, h);
        const curW = Math.max(1, Math.round(hw * (1 - t)));
        const y = Math.round(sy - dy);
        ctx.fillStyle = '#090d1a';
        ctx.fillRect(sx - curW - 1, y, curW * 2 + 2, 1);
        ctx.fillStyle = colL;
        ctx.fillRect(sx - curW, y, curW, 1);
        ctx.fillStyle = colR;
        ctx.fillRect(sx, y, curW, 1);
      }
    };
    drawSpike(bx + dir * 10, 86, 6, 36, '#7dd3fc', '#0284c7');
    drawSpike(bx + dir * 21, 86, 5, 28, '#bae6fd', '#0369a1');
    drawSpike(bx + dir * 30, 86, 4, 19, '#a78bfa', '#1e3a8a');
  };

  const drawIceBrazierLantern = (lx: number, ly: number, phase: number) => {
    if (!ctx) return;
    const sw = Math.round(Math.sin(tick * 0.05 + phase) * 1.2);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.20)';
    ctx.beginPath();
    ctx.arc(lx + sw, ly + 11, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#090d1a';
    ctx.fillRect(lx - 1, ly - 5, 2, 6);
    ctx.fillRect(lx + sw - 5, ly, 10, 14);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(lx + sw - 4, ly + 2, 8, 10);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(lx + sw - 2, ly + 4, 4, 6);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(lx + sw - 5, ly + 1, 10, 2);
    ctx.fillRect(lx + sw - 5, ly + 12, 10, 2);
  };

  const renderSprite = (
    id: string,
    cx: number,
    fy: number,
    isAtk: boolean,
    isHit: boolean,
    faceRight: boolean,
    maxW: number,
    maxH: number,
    isCharging = false
  ) => {
    if (!ctx) return;
    const entry = getDigimonById(id);
    const sprites = getDigimonSpritesSync(id) || requestDigimonSprites(id, undefined, 'full');
    const useChargePose = isCharging && Math.floor(tick / 16) % 2 === 1;

    let frame = null as { canvas: HTMLCanvasElement; width: number; height: number } | null;
    let resolvedFlip = faceRight;
    let breathPulse = 1;

    if ((isAtk || useChargePose) && sprites?.largeAttack?.length) {
      frame = sprites.largeAttack[Math.floor(tick / 7) % sprites.largeAttack.length];
    } else if (
      !isAtk &&
      entry?.overworldPoseMap &&
      sprites?.overworld?.length &&
      (faceRight ? entry.overworldPoseMap.east?.length : entry.overworldPoseMap.west?.length)
    ) {
      const ow = selectDigimonOverworldFrame(
        entry,
        sprites,
        faceRight ? 'E' : 'W',
        Math.floor(tick * 0.65),
        false,
        true
      );
      if (ow.frame && ow.frame.width > 1 && ow.frame.height > 1) {
        frame = ow.frame;
        resolvedFlip = ow.flipX;
      }
    } else if (!isAtk && sprites?.largeIdle?.length && sprites.largeIdle.length > 1) {
      frame = sprites.largeIdle[Math.floor(tick / 14) % sprites.largeIdle.length];
    }

    if (!frame) {
      const fallbackPool = sprites?.largeIdle?.length
        ? sprites.largeIdle
        : sprites?.overworld?.length
          ? sprites.overworld
          : null;
      if (fallbackPool && fallbackPool.length > 0) {
        frame = fallbackPool[Math.floor(tick / 15) % fallbackPool.length];
        breathPulse = 1 + Math.sin(tick * 0.08 + (faceRight ? 0 : 2)) * 0.025;
      }
    }

    if (!frame || frame.width <= 1 || frame.height <= 1) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(Math.round(cx - 14), Math.round(fy - 28), 28, 28);
      ctx.fillStyle = '#7dd3fc';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('LOADING', cx, fy - 12);
      return;
    }

    const scale = Math.min(maxW / frame.width, maxH / frame.height);
    const dw = Math.max(26, Math.round(frame.width * scale));
    const dh = Math.max(26, Math.round(frame.height * scale));
    const bob = isAtk ? -3 : Math.round(Math.sin(tick * 0.08 + (faceRight ? 0 : 2)) * 1.4);

    // Contact shadow beneath feet
    ctx.fillStyle = 'rgba(8, 20, 38, 0.52)';
    ctx.beginPath();
    ctx.ellipse(Math.round(cx), Math.round(fy), Math.round(dw * 0.34), 4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    if (isHit && Math.floor(tick / 3) % 2 === 0) {
      ctx.globalAlpha = 0.42;
    }
    ctx.translate(Math.round(cx), Math.round(fy + bob));
    ctx.scale(resolvedFlip ? -breathPulse : breathPulse, breathPulse);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(frame.canvas, -Math.round(dw / 2), -dh, dw, dh);
    ctx.restore();
  };

  const renderFrame = () => {
    if (!ctx) return;
    tick += 1;
    ctx.imageSmoothingEnabled = false;

    const shakeX = shakeTimer > 0 ? Math.round((Math.random() - 0.5) * 4) : 0;
    const shakeY = shakeTimer > 0 ? Math.round((Math.random() - 0.5) * 3) : 0;
    if (shakeTimer > 0) shakeTimer--;

    ctx.save();
    ctx.translate(shakeX, shakeY);

    // 1. Dynamic Polar Aurora Borealis Cathedral Sky per Aurora Phase
    const sky = ctx.createLinearGradient(0, 0, 0, 88);
    if (auroraPhase === 'blizzard') {
      sky.addColorStop(0, '#071326');
      sky.addColorStop(0.42, '#132d54');
      sky.addColorStop(0.78, '#1e40af');
      sky.addColorStop(1, '#7dd3fc');
    } else if (auroraPhase === 'solstice') {
      sky.addColorStop(0, '#100826');
      sky.addColorStop(0.42, '#2e1065');
      sky.addColorStop(0.78, '#1e3a8a');
      sky.addColorStop(1, '#f59e0b');
    } else if (auroraPhase === 'permafrost') {
      sky.addColorStop(0, '#03131e');
      sky.addColorStop(0.42, '#0c354c');
      sky.addColorStop(0.78, '#0f766e');
      sky.addColorStop(1, '#5eead4');
    } else {
      sky.addColorStop(0, '#040b1d');
      sky.addColorStop(0.42, '#0b2247');
      sky.addColorStop(0.78, '#0c4a6e');
      sky.addColorStop(1, '#38bdf8');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, 88);

    // Phase 2 Overdrive Polar Corona Rim Glow
    if (bossPhase === 2) {
      ctx.fillStyle = 'rgba(167, 139, 250, 0.22)';
      ctx.fillRect(0, 12, W, 24);
      ctx.fillStyle = 'rgba(253, 224, 71, 0.14)';
      ctx.fillRect(0, 12, W, 8);
    }

    // Waving Aurora Ribbons across Polar Sky
    for (let x = 0; x < W; x += 6) {
      const waveY = 21 + Math.sin(tick * 0.035 + x * 0.04) * 7;
      ctx.fillStyle =
        auroraPhase === 'solstice'
          ? x % 12 === 0
            ? 'rgba(253, 224, 71, 0.24)'
            : 'rgba(167, 139, 250, 0.22)'
          : auroraPhase === 'permafrost'
            ? x % 12 === 0
              ? 'rgba(45, 212, 191, 0.24)'
              : 'rgba(125, 211, 252, 0.18)'
            : x % 12 === 0
              ? 'rgba(45, 212, 191, 0.22)'
              : 'rgba(167, 139, 250, 0.18)';
      ctx.fillRect(x, Math.round(waveY), 5, 16);
    }

    // Polar Frost Moon (Solstice Twin-Star Ring!) + Glacier Cathedral Spire Silhouettes
    const moonX = 56;
    const moonY = 38;
    ctx.fillStyle =
      auroraPhase === 'solstice'
        ? 'rgba(253, 224, 71, 0.28)'
        : sealAwakened
          ? 'rgba(125, 211, 252, 0.28)'
          : 'rgba(224, 242, 254, 0.16)';
    ctx.beginPath();
    ctx.arc(moonX, moonY, auroraPhase === 'solstice' ? 19 : 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = auroraPhase === 'solstice' ? '#fef08a' : '#e0f2fe';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 10, 0, Math.PI * 2);
    ctx.fill();

    for (const [spBase, sh] of [
      [14, 36],
      [320, 32],
    ] as const) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(spBase, 86 - sh, 22, sh);
      ctx.fillRect(spBase + 4, 86 - sh - 12, 14, 12);
      ctx.fillRect(spBase + 9, 86 - sh - 21, 4, 9);
    }

    drawIceCrystalEdge(0, false);
    drawIceCrystalEdge(W, true);

    // 2. Central Gothic Glacier Cathedral Sanctuary Wall, Pointed Lancet Windows & Circular Rose Window
    ctx.fillStyle = '#475569';
    ctx.fillRect(102, 12, 156, 74);
    for (const sx of [108, 220] as const) {
      // Pointed Gothic Lancet Arch
      const cx = sx + 16;
      for (let dy = 0; dy <= 10; dy++) {
        const span = Math.max(2, Math.round(16 * (dy / 10)));
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(cx - span - 1, 16 + dy, span * 2 + 2, 1);
        ctx.fillStyle = dy < 4 ? '#a78bfa' : '#38bdf8';
        ctx.fillRect(cx - span + 2, 17 + dy, Math.max(2, (span - 2) * 2), 1);
      }
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(sx, 26, 32, 52);
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(sx + 2, 26, 28, 50);
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(sx + 4, 28, 24, 14);
      ctx.fillStyle = '#a78bfa';
      ctx.fillRect(sx + 4, 44, 24, 14);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(sx + 11, 22, 1, 54);
      ctx.fillRect(sx + 20, 22, 1, 54);
      ctx.fillRect(sx + 2, 42, 28, 1);
      ctx.fillRect(sx + 2, 60, 28, 1);
    }

    // Circular Aurora Stained-Glass Rose Window (matching Frostspire exterior & interior!)
    const mirX = W / 2;
    const mirY = 48;
    ctx.fillStyle = '#090d1a';
    ctx.beginPath();
    ctx.arc(mirX, mirY, 27, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.arc(mirX, mirY, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.arc(mirX, mirY, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#090d1a';
    ctx.beginPath();
    ctx.arc(mirX, mirY, 20, 0, Math.PI * 2);
    ctx.fill();

    // 8 Aurora Rainbow Stained-Glass Wedges
    const roseCols = ['#38bdf8', '#2dd4bf', '#a78bfa', '#f472b6', '#60a5fa', '#2dd4bf', '#38bdf8', '#a78bfa'];
    for (let i = 0; i < 8; i++) {
      const a0 = (i / 8) * Math.PI * 2;
      const a1 = ((i + 1) / 8) * Math.PI * 2;
      ctx.fillStyle = roseCols[i];
      ctx.beginPath();
      ctx.moveTo(mirX, mirY);
      ctx.arc(mirX, mirY, 18, a0 + 0.08, a1 - 0.08);
      ctx.closePath();
      ctx.fill();
    }
    // 8 Golden Radial Tracery Spokes
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(mirX, mirY);
      ctx.lineTo(mirX + Math.cos(a) * 19, mirY + Math.sin(a) * 19);
      ctx.stroke();
    }

    ctx.fillStyle = sealAwakened ? 'rgba(253, 224, 71, 0.30)' : 'rgba(56, 189, 248, 0.22)';
    ctx.beginPath();
    ctx.arc(mirX, mirY, 21 + Math.sin(tick * 0.06) * 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = sealAwakened ? '#fde047' : '#e0f2fe';
    ctx.beginPath();
    ctx.arc(mirX, mirY, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = sealAwakened ? '#2dd4bf' : '#38bdf8';
    ctx.fillRect(mirX - 3, mirY - 3, 6, 6);

    // Fluted Frost-Marble Columns + Gothic Gold-Trimmed Vault Arch Beam
    for (const colX of [96, 250] as const) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(colX, 11, 14, 75);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(colX + 2, 11, 10, 75);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(colX + 3, 11, 2, 74);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(colX, 15, 14, 3);
      ctx.fillRect(colX, 80, 14, 5);
    }
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, W, 12);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(6, 2, W - 12, 7);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(10, 9, W - 20, 2);

    // Pointed Gothic Gold Arch Filigree across Upper Sanctum
    ctx.fillStyle = '#b45309';
    ctx.fillRect(110, 14, 140, 2);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(118, 15, 124, 1);

    drawIceBrazierLantern(88, 22, 0);
    drawIceBrazierLantern(272, 22, 2);

    // Carved Silver-and-Gold Cathedral Parapet Balustrade separating Windows from Battle Nave
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 82, W, 6);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(0, 83, W, 3);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(0, 82, W, 1);
    for (let bx = 6; bx < W - 4; bx += 14) {
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(bx, 83, 4, 3);
    }

    // 3. Perspective Cool Slate-Blue Ashlar Floor, Checkered Flanks & Royal Sapphire Runner
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 86, W, H - 86);
    for (let i = 0; i < 8; i++) {
      const y = 86 + i * 10;
      ctx.fillStyle = i % 2 === 0 ? '#869bb5' : '#7389a4';
      ctx.fillRect(0, y, W, 9);
      ctx.fillStyle = '#536782';
      ctx.fillRect(0, y + 9, W, 1);
      // Perspective ashlar mortar joints
      for (let j = (i % 2) * 18; j < W; j += 36) {
        ctx.fillRect(j, y, 1, 9);
      }
    }
    // Midnight-sapphire carpets on flanks
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, 86, 24, H - 86);
    ctx.fillRect(W - 24, 86, 24, H - 86);
    ctx.fillStyle = '#1e3a5f';
    ctx.fillRect(0, 88, 20, H - 88);
    ctx.fillRect(W - 20, 88, 20, H - 88);

    // Perspective Sapphire, Silver & Gold Ceremonial Carpet widening toward viewer
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath();
    ctx.moveTo(mirX - 24, 86);
    ctx.lineTo(mirX + 24, 86);
    ctx.lineTo(mirX + 44, H);
    ctx.lineTo(mirX - 44, H);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.moveTo(mirX - 22, 86);
    ctx.lineTo(mirX + 22, 86);
    ctx.lineTo(mirX + 41, H);
    ctx.lineTo(mirX - 41, H);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath();
    ctx.moveTo(mirX - 20, 86);
    ctx.lineTo(mirX + 20, 86);
    ctx.lineTo(mirX + 38, H);
    ctx.lineTo(mirX - 38, H);
    ctx.closePath();
    ctx.fill();

    // Translucent Diagonal Stained-Glass Aurora God-Rays from Twin Lancets & Rose Window
    const rayShimmer = 0.012 * Math.sin(tick * 0.04);
    const rays: ReadonlyArray<{ x0: number; wTop: number; x1: number; y1: number; col: string }> = [
      { x0: 112, wTop: 18, x1: 146, y1: H, col: `rgba(56, 189, 248, ${(0.07 + rayShimmer).toFixed(3)})` },
      { x0: mirX - 14, wTop: 28, x1: mirX + 8, y1: H, col: `rgba(167, 139, 250, ${(0.085 - rayShimmer).toFixed(3)})` },
      { x0: 224, wTop: 18, x1: 266, y1: H, col: `rgba(253, 224, 71, ${(0.065 + rayShimmer).toFixed(3)})` },
    ];
    for (const r of rays) {
      ctx.fillStyle = r.col;
      ctx.beginPath();
      ctx.moveTo(r.x0, 52);
      ctx.lineTo(r.x0 + r.wTop, 52);
      ctx.lineTo(r.x1 + r.wTop + 12, r.y1);
      ctx.lineTo(r.x1, r.y1);
      ctx.closePath();
      ctx.fill();
    }

    // 4. HGSS Frost-Marble Battle Platforms
    const drawBattlePlatform = (
      x: number,
      y: number,
      rx: number,
      ry: number,
      outerRim: string,
      bevel: string,
      fill: string,
      innerRing: string
    ) => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
      ctx.beginPath();
      ctx.ellipse(x + 2, y + 4, rx + 5, ry + 3, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = outerRim;
      ctx.beginPath();
      ctx.ellipse(x, y + 2, rx + 4, ry + 2, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = bevel;
      ctx.beginPath();
      ctx.ellipse(x, y, rx + 2, ry + 1, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.ellipse(x, y, rx - 1, ry - 1, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = innerRing;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(x, y, rx - 9, ry - 4, 0, 0, Math.PI * 2);
      ctx.stroke();
    };

    drawBattlePlatform(BOSS_X, BOSS_Y, 56, 13, '#0f172a', '#6d28d9', '#1e3a8a', '#bae6fd');
    drawBattlePlatform(PLAYER_X, PLAYER_Y, 58, 14, '#0f172a', '#0284c7', '#0c4a6e', '#7dd3fc');

    // Boss Charging Ult / Phase 2 Overdrive Permafrost Aura & Rising Glacier Shards
    if (bossCharging || bossPhase === 2) {
      const pulseR = 32 + Math.sin(tick * 0.2) * 5;
      ctx.strokeStyle = bossPhase === 2 ? 'rgba(253, 224, 71, 0.72)' : 'rgba(56, 189, 248, 0.78)';
      ctx.lineWidth = bossPhase === 2 ? 2.5 : 2;
      ctx.beginPath();
      ctx.arc(BOSS_X, BOSS_Y - 30, pulseR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.80)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(BOSS_X, BOSS_Y - 30, Math.max(12, pulseR - 9), 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < (bossPhase === 2 ? 8 : 6); i++) {
        const ey = BOSS_Y - ((tick * 1.4 + i * 11) % 62);
        const ex = BOSS_X + Math.round(Math.sin(tick * 0.1 + i * 1.4) * 28);
        ctx.fillStyle = i % 2 === 0 ? '#7dd3fc' : '#fde047';
        ctx.fillRect(ex, Math.round(ey), 2, bossPhase === 2 ? 4 : 3);
      }
      if (bossPhase === 2 && Math.floor(tick / 6) % 2 === 0) {
        ctx.strokeStyle = '#a78bfa';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(BOSS_X - 24, BOSS_Y - 56);
        ctx.lineTo(BOSS_X - 10, BOSS_Y - 46);
        ctx.lineTo(BOSS_X + 8, BOSS_Y - 58);
        ctx.lineTo(BOSS_X + 24, BOSS_Y - 44);
        ctx.stroke();
      }
    }

    // Drifting Polar Snowflakes / Blizzard Streaks / Diamond Dust
    const snowCount = auroraPhase === 'blizzard' ? 28 : 16;
    const speedX = auroraPhase === 'blizzard' ? 2.1 : 0.45;
    const speedY = auroraPhase === 'blizzard' ? 0.95 : 0.3;
    for (let i = 0; i < snowCount; i++) {
      const pxPos = ((i * 37 + tick * speedX) % (W + 16)) - 8;
      const pyPos = ((i * 23 + Math.sin(tick * 0.03 + i) * 14 + tick * speedY) % (H - 12)) + 6;
      ctx.fillStyle =
        auroraPhase === 'solstice'
          ? i % 3 === 0
            ? '#fde047'
            : '#e0f2fe'
          : i % 3 === 0
            ? '#a78bfa'
            : '#e0f2fe';
      ctx.fillRect(Math.round(pxPos), Math.round(pyPos), auroraPhase === 'blizzard' ? 4 : 2, 2);
    }

    // 5. Render Boss & Champion Digimon Sprites (Zero Clipping!)
    if (pAtkTimer > 0) pAtkTimer--;
    if (bAtkTimer > 0) bAtkTimer--;
    if (pHitTimer > 0) pHitTimer--;
    if (bHitTimer > 0) bHitTimer--;
    if (pShieldTimer > 0) pShieldTimer--;
    if (bShieldTimer > 0) bShieldTimer--;

    const pLungeX = pAtkTimer > 0 ? Math.sin((pAtkTimer / 22) * Math.PI) * 32 : 0;
    const pShakeX = pHitTimer > 0 ? Math.sin(pHitTimer * 1.9) * 4 : 0;
    const bLungeX = bAtkTimer > 0 ? -Math.sin((bAtkTimer / 22) * Math.PI) * 30 : 0;
    const bShakeX = bHitTimer > 0 ? Math.sin(bHitTimer * 1.9) * 4 : 0;

    renderSprite(bossId, BOSS_X + bLungeX + bShakeX, BOSS_Y, bAtkTimer > 0, bHitTimer > 0, false, 88, 74, bossCharging);
    renderSprite(playerId, PLAYER_X + pLungeX + pShakeX, PLAYER_Y, pAtkTimer > 0, pHitTimer > 0, true, 92, 78);

    // Shield Ice-Dome Rings
    if (pShieldTimer > 0) {
      ctx.strokeStyle = `rgba(56, 189, 248, ${(pShieldTimer / 28).toFixed(2)})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(PLAYER_X, PLAYER_Y - 34, 38, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (bShieldTimer > 0) {
      ctx.strokeStyle = `rgba(167, 139, 250, ${(bShieldTimer / 28).toFixed(2)})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(BOSS_X, BOSS_Y - 32, 36, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 6. 5 Distinct Elemental Cryo / Aurora Combat VFX
    if (vfxBurst) {
      vfxBurst.age += 1;
      const p = vfxBurst.age / 20;
      ctx.globalAlpha = Math.max(0, 1 - p);

      if (vfxBurst.style === 'burst') {
        // AURORA TWIN-STAR PRISM BEAM across arena!
        const sx0 = PLAYER_X + 18;
        const sy0 = PLAYER_Y - 34;
        const ex0 = BOSS_X;
        const ey0 = BOSS_Y - 32;
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = Math.max(2, (1 - p) * 10);
        ctx.beginPath();
        ctx.moveTo(sx0, sy0);
        ctx.lineTo(ex0, ey0);
        ctx.stroke();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = Math.max(1, (1 - p) * 4);
        ctx.beginPath();
        ctx.moveTo(sx0, sy0);
        ctx.lineTo(ex0, ey0);
        ctx.stroke();
        // Concentric Prism Shockwave Rings & Starburst
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(ex0, ey0, 10 + p * 44, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#a78bfa';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(ex0, ey0, 4 + p * 28, 0, Math.PI * 2);
        ctx.stroke();
      } else if (vfxBurst.style === 'break') {
        // Shattering Diamond Crystal Prism
        ctx.strokeStyle = vfxBurst.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(vfxBurst.x, vfxBurst.y, 8 + p * 30, 0, Math.PI * 2);
        ctx.stroke();
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          const r = 6 + p * 28;
          ctx.fillStyle = k % 2 === 0 ? '#bae6fd' : '#a78bfa';
          ctx.fillRect(Math.round(vfxBurst.x + Math.cos(a) * r - 2), Math.round(vfxBurst.y + Math.sin(a) * r - 2), 4, 4);
        }
      } else if (vfxBurst.style === 'boss_ult') {
        // Twin Permafrost Glacier Spires erupting around Player
        for (const ox of [-18, 0, 18] as const) {
          const h = Math.round(Math.sin(p * Math.PI) * 46);
          ctx.fillStyle = '#0284c7';
          ctx.fillRect(vfxBurst.x + ox - 5, PLAYER_Y - h, 10, h);
          ctx.fillStyle = '#e0f2fe';
          ctx.fillRect(vfxBurst.x + ox - 2, PLAYER_Y - h - 4, 4, h);
        }
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(vfxBurst.x, vfxBurst.y, 10 + p * 38, 0, Math.PI * 2);
        ctx.stroke();
      } else if (vfxBurst.style === 'boss_hit') {
        // Glacial Claw / Runic Hammer Cross-Slash
        ctx.strokeStyle = vfxBurst.color;
        ctx.lineWidth = 2.5;
        for (const off of [-8, 0, 8] as const) {
          ctx.beginPath();
          ctx.moveTo(vfxBurst.x - 20, vfxBurst.y - 16 + off);
          ctx.lineTo(vfxBurst.x + 20, vfxBurst.y + 16 + off);
          ctx.stroke();
        }
      } else {
        // Strike: Razor Frost-Silver Crescent Arc
        ctx.strokeStyle = vfxBurst.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(vfxBurst.x, vfxBurst.y, 12 + p * 22, -Math.PI * 0.75, Math.PI * 0.25);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(vfxBurst.x, vfxBurst.y, 8 + p * 18, -Math.PI * 0.65, Math.PI * 0.15);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      if (vfxBurst.age >= 20) vfxBurst = null;
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx;
      s.y += s.vy;
      s.age += 1;
      ctx.fillStyle = s.color;
      ctx.globalAlpha = Math.max(0, 1 - s.age / s.maxAge);
      ctx.fillRect(Math.round(s.x), Math.round(s.y), 3, 3);
      ctx.globalAlpha = 1;
      if (s.age >= s.maxAge) sparks.splice(i, 1);
    }

    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    for (let i = popups.length - 1; i >= 0; i--) {
      const p = popups[i];
      p.age += 1;
      p.y -= 0.45;
      ctx.globalAlpha = Math.max(0, 1 - p.age / p.maxAge);
      ctx.fillStyle = '#09090b';
      for (const [ox, oy] of [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ] as const) {
        ctx.fillText(p.text, Math.round(p.x) + ox, Math.round(p.y) + oy);
      }
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, Math.round(p.x), Math.round(p.y));
      ctx.globalAlpha = 1;
      if (p.age >= p.maxAge) popups.splice(i, 1);
    }

    ctx.restore();

    // 7. Crisp Non-Overlapping Corner Arena Badges (strictly within x = 4..92 & x = W-92..W-4 outside columns x=96/250!)
    const phaseLabel =
      auroraPhase === 'blizzard'
        ? 'SKY: BLIZZARD'
        : auroraPhase === 'solstice'
          ? 'SKY: SOLSTICE'
          : auroraPhase === 'permafrost'
            ? 'SKY: PERMAFROST'
            : 'SKY: BOREALIS';
    const phaseBorder =
      auroraPhase === 'solstice'
        ? '#fde047'
        : auroraPhase === 'permafrost'
          ? '#2dd4bf'
          : auroraPhase === 'blizzard'
            ? '#7dd3fc'
            : '#38bdf8';

    ctx.fillStyle = 'rgba(4, 11, 29, 0.88)';
    ctx.fillRect(4, 14, 88, 11);
    ctx.strokeStyle = phaseBorder;
    ctx.lineWidth = 1;
    ctx.strokeRect(4.5, 14.5, 87, 10);
    ctx.font = 'bold 7px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = phaseBorder;
    ctx.fillText(phaseLabel, 48, 20);

    if (bossPhase === 2 && battleActive) {
      const pulseCol = Math.floor(tick / 10) % 2 === 0 ? '#fde047' : '#a78bfa';
      ctx.fillStyle = 'rgba(46, 16, 101, 0.92)';
      ctx.fillRect(W - 92, 14, 88, 11);
      ctx.strokeStyle = pulseCol;
      ctx.strokeRect(W - 91.5, 14.5, 87, 10);
      ctx.fillStyle = pulseCol;
      ctx.fillText('PHASE 2 OVERDRIVE', W - 48, 20);
    } else if (sealAwakened) {
      ctx.fillStyle = 'rgba(8, 47, 73, 0.90)';
      ctx.fillRect(W - 92, 14, 88, 11);
      ctx.strokeStyle = '#fde047';
      ctx.strokeRect(W - 91.5, 14.5, 87, 10);
      ctx.fillStyle = '#fde047';
      ctx.fillText('SEAL AWAKENED ★', W - 48, 20);
    }

    if (!battleActive) {
      ctx.fillStyle = 'rgba(4, 11, 29, 0.86)';
      ctx.fillRect(W / 2 - 96, H - 15, 192, 12);
      ctx.strokeStyle = '#38bdf8';
      ctx.strokeRect(W / 2 - 95.5, H - 14.5, 191, 11);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillText('CLICK ARENA OR START TRIAL', W / 2, H - 9);
    }

    if (active) rafId = requestAnimationFrame(renderFrame);
  };

  return {
    setCombatants(pId: string, bId: string, awakened: boolean) {
      playerId = pId;
      bossId = bId;
      sealAwakened = awakened;
      ensureLoaded(pId);
      ensureLoaded(bId);
    },
    setAuroraPhase(phase: FrostspireAuroraPhase) {
      auroraPhase = phase;
    },
    setBossPhase(phase: 1 | 2) {
      bossPhase = phase;
    },
    setBossCharging(charging: boolean) {
      bossCharging = charging;
    },
    setBattleActive(inBattle: boolean) {
      battleActive = inBattle;
    },
    triggerAttack(side, style, popupText, color) {
      if (style === 'burst' || style === 'boss_ult' || style === 'break') {
        shakeTimer = style === 'burst' || style === 'boss_ult' ? 14 : 7;
      }
      if (side === 'player') {
        pAtkTimer = 22;
        bHitTimer = 18;
        vfxBurst = { x: BOSS_X, y: BOSS_Y - 32, color, style, age: 0 };
        spawnSparks(BOSS_X, BOSS_Y - 32, color, style === 'burst' ? 20 : 12);
        popups.push({ x: BOSS_X, y: BOSS_Y - 56, text: popupText, color, age: 0, maxAge: 38 });
      } else {
        bAtkTimer = 22;
        pHitTimer = 18;
        vfxBurst = { x: PLAYER_X, y: PLAYER_Y - 34, color, style, age: 0 };
        spawnSparks(PLAYER_X, PLAYER_Y - 34, color, style === 'boss_ult' ? 20 : 12);
        popups.push({ x: PLAYER_X, y: PLAYER_Y - 58, text: popupText, color, age: 0, maxAge: 38 });
      }
    },
    triggerShield(side, popupText = 'GUARD!') {
      if (side === 'player') {
        pShieldTimer = 28;
        popups.push({ x: PLAYER_X, y: PLAYER_Y - 62, text: popupText, color: '#7dd3fc', age: 0, maxAge: 34 });
      } else {
        bShieldTimer = 28;
        popups.push({ x: BOSS_X, y: BOSS_Y - 58, text: popupText, color: '#a78bfa', age: 0, maxAge: 34 });
      }
    },
    triggerHeal(side, popupText) {
      const tx = side === 'player' ? PLAYER_X : BOSS_X;
      const ty = side === 'player' ? PLAYER_Y - 36 : BOSS_Y - 34;
      spawnSparks(tx, ty, '#38bdf8', 12);
      popups.push({ x: tx, y: ty - 24, text: popupText, color: '#bae6fd', age: 0, maxAge: 36 });
    },
    stepSimulation(frames = 1) {
      const prevActive = active;
      active = false;
      for (let i = 0; i < frames; i++) {
        renderFrame();
      }
      active = prevActive;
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
