import { getDigimonById } from '../../engine/digimonCatalog';
import {
  getDigimonSpritesSync,
  requestDigimonSprites,
  selectDigimonOverworldFrame,
} from '../../engine/digiSpriteLoader';
import { OBSIDIAN_CRUCIBLE_HEATS, type ObsidianCrucibleHeat } from '../../engine/digi/obsidianState';

export type ObsidianBattleVfxStyle = 'strike' | 'break' | 'burst' | 'boss_hit' | 'boss_ult';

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

export interface ObsidianBattleCanvasController {
  setCombatants: (playerId: string, bossId: string, sealAwakened: boolean) => void;
  setBossCharging: (charging: boolean) => void;
  setCrucibleHeat: (heat: ObsidianCrucibleHeat) => void;
  setBossPhase: (phase: 1 | 2) => void;
  setBattleActive: (isFighting: boolean) => void;
  triggerAttack: (side: 'player' | 'boss', style: ObsidianBattleVfxStyle, popupText: string, color: string) => void;
  triggerShield: (side: 'player' | 'boss', popupText?: string) => void;
  triggerHeal: (side: 'player' | 'boss', popupText: string) => void;
  stepSimulation: (frames?: number) => void;
  setActive: (active: boolean) => void;
  destroy: () => void;
}

export function createObsidianBattleCanvas(canvas: HTMLCanvasElement): ObsidianBattleCanvasController {
  const W = 360;
  const H = 166;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  let playerId = 'omnimon';
  let bossId = 'ragnaloardmon';
  let sealAwakened = false;
  let bossCharging = false;
  let crucibleHeat: ObsidianCrucibleHeat = 'stoked';
  let bossPhase: 1 | 2 = 1;
  let isFighting = false;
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
  let vfxBurst: { x: number; y: number; color: string; style: ObsidianBattleVfxStyle; age: number } | null = null;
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

  const drawVolcanicSpireEdge = (bx: number, flip: boolean) => {
    if (!ctx) return;
    const dir = flip ? -1 : 1;
    const drawSpike = (sx: number, sy: number, hw: number, h: number, colL: string, colR: string) => {
      for (let dy = 0; dy <= h; dy++) {
        const t = dy / Math.max(1, h);
        const curW = Math.max(1, Math.round(hw * (1 - t)));
        const y = Math.round(sy - dy);
        ctx.fillStyle = '#090608';
        ctx.fillRect(sx - curW - 1, y, curW * 2 + 2, 1);
        ctx.fillStyle = colL;
        ctx.fillRect(sx - curW, y, curW, 1);
        ctx.fillStyle = colR;
        ctx.fillRect(sx, y, curW, 1);
        if (dy > 3 && dy % 4 === 0) {
          ctx.fillStyle = '#f97316';
          ctx.fillRect(sx, y, 1, 1);
        }
      }
    };
    drawSpike(bx + dir * 10, 86, 6, 36, '#4b3b40', '#1c1215');
    drawSpike(bx + dir * 21, 86, 5, 28, '#5c464a', '#292023');
    drawSpike(bx + dir * 30, 86, 4, 19, '#7c2d12', '#1c1215');
  };

  const drawLavaWaterfall = (lx: number, sideSign: number) => {
    if (!ctx) return;
    ctx.fillStyle = '#1c0b08';
    ctx.fillRect(lx, 14, 11, 72);
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(lx + 2, 14, 7, 72);
    for (let y = 16; y < 84; y += 8) {
      const flowY = ((y + tick * 1.05) % 70) + 14;
      ctx.fillStyle = '#fde047';
      ctx.fillRect(lx + 4 + sideSign * 0, Math.round(flowY), 3, 4);
    }
    // Molten lava splash plume at parapet landing
    const splash = Math.round(Math.sin(tick * 0.16 + lx) * 1.6);
    ctx.fillStyle = 'rgba(251, 146, 60, 0.78)';
    ctx.beginPath();
    ctx.arc(lx + 5, 85 + splash, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(lx + 3, 83 + splash, 4, 2);
  };

  const drawHangingBrazier = (lx: number, ly: number, phase: number) => {
    if (!ctx) return;
    const sw = Math.round(Math.sin(tick * 0.055 + phase) * 1.2);
    ctx.fillStyle = 'rgba(249, 115, 22, 0.24)';
    ctx.beginPath();
    ctx.arc(lx + sw, ly + 11, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#090608';
    ctx.fillRect(lx - 1, ly - 5, 2, 6);
    ctx.fillRect(lx + sw - 5, ly, 10, 14);
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(lx + sw - 4, ly + 2, 8, 10);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(lx + sw - 2, ly + 4, 4, 6);
    ctx.fillStyle = '#fb923c';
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
      ctx.fillStyle = '#1c1215';
      ctx.fillRect(Math.round(cx - 14), Math.round(fy - 28), 28, 28);
      ctx.fillStyle = '#fb923c';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('LOADING', cx, fy - 12);
      return;
    }

    const scale = Math.min(maxW / frame.width, maxH / frame.height);
    const dw = Math.max(26, Math.round(frame.width * scale));
    const dh = Math.max(26, Math.round(frame.height * scale));
    const bob = isAtk ? -3 : Math.round(Math.sin(tick * 0.08 + (faceRight ? 0 : 2)) * 1.4);

    ctx.fillStyle = 'rgba(13, 7, 9, 0.56)';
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

    // 1. Dynamic Mount Infinity Caldera Sky reacting to Crucible Heat & Boss Phase
    const sky = ctx.createLinearGradient(0, 0, 0, 88);
    if (crucibleHeat === 'inferno' || bossPhase === 2) {
      sky.addColorStop(0, '#090305');
      sky.addColorStop(0.38, '#450a0a');
      sky.addColorStop(0.75, '#b91c1c');
      sky.addColorStop(1, '#f97316');
    } else if (crucibleHeat === 'molten') {
      sky.addColorStop(0, '#140b0e');
      sky.addColorStop(0.4, '#7c2d12');
      sky.addColorStop(0.78, '#ea580c');
      sky.addColorStop(1, '#fbbf24');
    } else if (crucibleHeat === 'quenched') {
      sky.addColorStop(0, '#0f172a');
      sky.addColorStop(0.45, '#1e293b');
      sky.addColorStop(0.82, '#475569');
      sky.addColorStop(1, '#94a3b8');
    } else {
      sky.addColorStop(0, '#0d0608');
      sky.addColorStop(0.42, '#2d1115');
      sky.addColorStop(0.78, '#7c2d12');
      sky.addColorStop(1, '#ea580c');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, 88);

    // Layered Ash, Cinder & Steam Cloud Banks
    const cloudSpeed = crucibleHeat === 'inferno' ? 0.62 : crucibleHeat === 'molten' ? 0.42 : 0.24;
    for (let i = 0; i < 6; i++) {
      const cx = W + 80 - ((i * 74 + tick * cloudSpeed) % (W + 90));
      const cy = 20 + (i % 3) * 14;
      ctx.fillStyle =
        crucibleHeat === 'quenched'
          ? 'rgba(224, 242, 254, 0.22)'
          : crucibleHeat === 'inferno' || bossPhase === 2
            ? 'rgba(239, 68, 68, 0.26)'
            : 'rgba(249, 115, 22, 0.22)';
      ctx.beginPath();
      ctx.arc(cx, cy, 12, 0, Math.PI * 2);
      ctx.arc(cx + 12, cy + 2, 9, 0, Math.PI * 2);
      ctx.arc(cx - 11, cy + 3, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Volcanic Lightning Flash in upper caldera sky during Inferno / Phase 2
    if ((crucibleHeat === 'inferno' || bossPhase === 2) && tick % 92 < 5) {
      ctx.fillStyle = 'rgba(254, 240, 138, 0.18)';
      ctx.fillRect(0, 0, W, 86);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(286, 5);
      ctx.lineTo(276, 26);
      ctx.lineTo(286, 40);
      ctx.lineTo(274, 64);
      ctx.stroke();
    }

    // Heat-specific vertical thermal streaks
    for (let s = 0; s < 5; s++) {
      const sx = 40 + s * 68;
      const sy = 84 - ((tick * 1.15 + s * 19) % 70);
      ctx.fillStyle =
        crucibleHeat === 'quenched' ? 'rgba(186, 230, 253, 0.34)' : 'rgba(253, 224, 71, 0.38)';
      ctx.fillRect(sx, Math.round(sy), 2, 10);
    }

    // Glowing Crimson Ember Moon + Twin Magma Waterfalls
    const moonX = 56;
    const moonY = 38;
    ctx.fillStyle = sealAwakened ? 'rgba(253, 224, 71, 0.30)' : 'rgba(251, 146, 60, 0.20)';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 10, 0, Math.PI * 2);
    ctx.fill();

    drawLavaWaterfall(18, 1);
    drawLavaWaterfall(330, -1);

    drawVolcanicSpireEdge(0, false);
    drawVolcanicSpireEdge(W, true);

    // 2. Central Obsidian Keep Basalt Wall, Rectangular Iron-Barred Fortress Windows & Circular Dragon-Furnace Core
    ctx.fillStyle = '#3b2b2e';
    ctx.fillRect(102, 12, 156, 74);
    for (const sx of [108, 220] as const) {
      // Heavy rectangular stepped basalt lintel with bronze bolt studs
      ctx.fillStyle = '#090608';
      ctx.fillRect(sx - 2, 19, 36, 59);
      ctx.fillStyle = '#292023';
      ctx.fillRect(sx - 1, 20, 34, 6);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(sx + 2, 22, 3, 2);
      ctx.fillRect(sx + 27, 22, 3, 2);
      // Volcanic twilight sky visible behind iron fortress bars
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(sx + 2, 26, 28, 12);
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(sx + 2, 38, 28, 20);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(sx + 2, 58, 28, 16);
      // Thick Forged-Iron Fortress Grate Bars
      ctx.fillStyle = '#140b0e';
      ctx.fillRect(sx + 10, 26, 3, 48);
      ctx.fillRect(sx + 19, 26, 3, 48);
      ctx.fillRect(sx + 2, 40, 28, 3);
      ctx.fillRect(sx + 2, 56, 28, 3);
      ctx.fillStyle = '#5c464a';
      ctx.fillRect(sx + 10, 26, 1, 48);
      ctx.fillRect(sx + 19, 26, 1, 48);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(sx, 74, 32, 3);
    }

    // Blazing Circular Dragon-Furnace Core
    const mirX = W / 2;
    const mirY = 48;
    ctx.fillStyle = '#090608';
    ctx.beginPath();
    ctx.arc(mirX, mirY, 27, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4b3b40';
    ctx.beginPath();
    ctx.arc(mirX, mirY, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.arc(mirX, mirY, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c0f0d';
    ctx.beginPath();
    ctx.arc(mirX, mirY, 20, 0, Math.PI * 2);
    ctx.fill();

    const coreCols = ['#fbbf24', '#f97316', '#dc2626', '#f97316', '#fbbf24', '#ea580c', '#dc2626', '#ea580c'];
    for (let i = 0; i < 8; i++) {
      const a0 = (i / 8) * Math.PI * 2;
      const a1 = ((i + 1) / 8) * Math.PI * 2;
      ctx.fillStyle = coreCols[i];
      ctx.beginPath();
      ctx.moveTo(mirX, mirY);
      ctx.arc(mirX, mirY, 18, a0 + 0.08, a1 - 0.08);
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(mirX, mirY);
      ctx.lineTo(mirX + Math.cos(a) * 19, mirY + Math.sin(a) * 19);
      ctx.stroke();
    }

    ctx.fillStyle = sealAwakened ? 'rgba(253, 224, 71, 0.34)' : 'rgba(249, 115, 22, 0.24)';
    ctx.beginPath();
    ctx.arc(mirX, mirY, 21 + Math.sin(tick * 0.07) * 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = sealAwakened ? '#ffffff' : '#fde047';
    ctx.beginPath();
    ctx.arc(mirX, mirY, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = sealAwakened ? '#fde047' : '#f97316';
    ctx.fillRect(mirX - 3, mirY - 3, 6, 6);

    // Fluted Basalt Columns + Forged-Gold Arch Cornice
    for (const colX of [96, 250] as const) {
      ctx.fillStyle = '#0d0709';
      ctx.fillRect(colX, 11, 14, 75);
      ctx.fillStyle = '#4b3b40';
      ctx.fillRect(colX + 2, 11, 10, 75);
      ctx.fillStyle = '#a68b7c';
      ctx.fillRect(colX + 3, 11, 2, 74);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(colX, 15, 14, 3);
      ctx.fillRect(colX, 80, 14, 5);
    }
    ctx.fillStyle = '#0d0709';
    ctx.fillRect(0, 0, W, 12);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(6, 2, W - 12, 7);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(10, 9, W - 20, 2);

    ctx.fillStyle = '#b45309';
    ctx.fillRect(110, 14, 140, 2);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(118, 15, 124, 1);

    drawHangingBrazier(88, 22, 0);
    drawHangingBrazier(272, 22, 2);

    // 3. Perspective Dark Volcanic Basalt Flagstones, Lava Channels & Crimson-Gold Ceremonial Runner
    ctx.fillStyle = '#1c1215';
    ctx.fillRect(0, 86, W, H - 86);
    for (let i = 0; i < 8; i++) {
      const y = 86 + i * 10;
      ctx.fillStyle = i % 2 === 0 ? '#3d3135' : '#2f2428';
      ctx.fillRect(0, y, W, 9);
      ctx.fillStyle = '#1c1215';
      ctx.fillRect(0, y + 9, W, 1);
    }
    // Glowing Lava Side Trenches + Bubbling Magma Veins
    ctx.fillStyle = '#9a3412';
    ctx.fillRect(0, 86, 24, H - 86);
    ctx.fillRect(W - 24, 86, 24, H - 86);
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(0, 88, 18, H - 88);
    ctx.fillRect(W - 18, 88, 18, H - 88);
    for (let wy = 92; wy < H - 4; wy += 12) {
      const sw = Math.round(Math.sin(tick * 0.09 + wy * 0.2) * 3);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(4 + sw, wy, 7, 2);
      ctx.fillRect(W - 12 - sw, wy + 5, 7, 2);
    }

    // Forged-Iron Spiked Battlement Parapet along Rear Terrace (y = 83..86)
    ctx.fillStyle = '#090608';
    ctx.fillRect(24, 83, W - 48, 4);
    ctx.fillStyle = '#4b3b40';
    ctx.fillRect(24, 84, W - 48, 2);
    for (let bx = 28; bx < W - 28; bx += 12) {
      ctx.fillStyle = '#f97316';
      ctx.fillRect(bx, 83, 3, 2);
    }

    // Translucent Molten Crimson & Gold Light Shafts descending onto Basalt Floor
    const rayPulse = 0.015 * Math.sin(tick * 0.045);
    const rays: ReadonlyArray<[number, number, number, string]> = [
      [118, 16, 152, `rgba(249, 115, 22, ${(0.075 + rayPulse).toFixed(3)})`],
      [mirX - 14, 28, mirX + 8, `rgba(253, 224, 71, ${(0.07 + (sealAwakened ? 0.03 : 0) - rayPulse).toFixed(3)})`],
      [230, 16, 268, `rgba(220, 38, 38, ${(0.07 + rayPulse).toFixed(3)})`],
    ];
    for (const [rx0, rwTop, rx1, rcol] of rays) {
      ctx.fillStyle = rcol;
      ctx.beginPath();
      ctx.moveTo(rx0, 42);
      ctx.lineTo(rx0 + rwTop, 42);
      ctx.lineTo(rx1 + rwTop + 26, H);
      ctx.lineTo(rx1, H);
      ctx.closePath();
      ctx.fill();
    }

    // Perspective Crimson & Gold Runner
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(mirX - 24, 86);
    ctx.lineTo(mirX + 24, 86);
    ctx.lineTo(mirX + 44, H);
    ctx.lineTo(mirX - 44, H);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath();
    ctx.moveTo(mirX - 20, 86);
    ctx.lineTo(mirX + 20, 86);
    ctx.lineTo(mirX + 38, H);
    ctx.lineTo(mirX - 38, H);
    ctx.closePath();
    ctx.fill();

    // 4. Forged Basalt & Molten-Gold Battle Platforms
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
      ctx.fillStyle = 'rgba(0, 0, 0, 0.40)';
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

    drawBattlePlatform(BOSS_X, BOSS_Y, 56, 13, '#0d0709', '#b45309', '#7f1d1d', '#fbbf24');
    drawBattlePlatform(PLAYER_X, PLAYER_Y, 58, 14, '#0d0709', '#ea580c', '#451a03', '#fde047');

    // Boss Phase 2 Overdrive Crimson-Gold Aura
    if (bossPhase === 2) {
      const auraR = 36 + Math.sin(tick * 0.25) * 4;
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.78)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(BOSS_X, BOSS_Y - 30, auraR, 0, Math.PI * 2);
      ctx.stroke();
      for (let k = 0; k < 4; k++) {
        const a = tick * 0.14 + (k * Math.PI) / 2;
        ctx.fillStyle = k % 2 === 0 ? '#fde047' : '#f97316';
        ctx.fillRect(
          Math.round(BOSS_X + Math.cos(a) * (auraR - 4)),
          Math.round(BOSS_Y - 30 + Math.sin(a) * (auraR * 0.72)),
          3,
          3
        );
      }
    }

    // Boss Charging Ult Volcanic Inferno Aura
    if (bossCharging) {
      const pulseR = 32 + Math.sin(tick * 0.2) * 5;
      ctx.strokeStyle = 'rgba(249, 115, 22, 0.82)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(BOSS_X, BOSS_Y - 30, pulseR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.80)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(BOSS_X, BOSS_Y - 30, Math.max(12, pulseR - 9), 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const ey = BOSS_Y - ((tick * 1.5 + i * 11) % 62);
        const ex = BOSS_X + Math.round(Math.sin(tick * 0.12 + i * 1.4) * 28);
        ctx.fillStyle = i % 2 === 0 ? '#f97316' : '#fde047';
        ctx.fillRect(ex, Math.round(ey), 2, 3);
      }
    }

    // Rising Ember Sparks
    for (let i = 0; i < 18; i++) {
      const pxPos = ((i * 37 + Math.sin(tick * 0.03 + i) * 14) % (W - 16)) + 8;
      const rise = (tick * 0.42 + i * 23) % (H - 12);
      const pyPos = H - 6 - rise;
      ctx.fillStyle = i % 3 === 0 ? '#fde047' : '#f97316';
      ctx.fillRect(Math.round(pxPos), Math.round(pyPos), 2, 2);
    }

    // 5. Render Boss & Champion Digimon Sprites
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

    // Shield Flame-Aegis Rings
    if (pShieldTimer > 0) {
      ctx.strokeStyle = `rgba(251, 146, 60, ${(pShieldTimer / 28).toFixed(2)})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(PLAYER_X, PLAYER_Y - 34, 38, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (bShieldTimer > 0) {
      ctx.strokeStyle = `rgba(253, 224, 71, ${(bShieldTimer / 28).toFixed(2)})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(BOSS_X, BOSS_Y - 32, 36, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 6. Distinct Volcanic Elemental Attack VFX per Style
    if (vfxBurst) {
      vfxBurst.age += 1;
      const p = vfxBurst.age / 22;
      ctx.globalAlpha = Math.max(0, 1 - p);
      if (vfxBurst.style === 'strike') {
        // Blazing crimson-gold greatsword crescent arc
        ctx.strokeStyle = vfxBurst.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(vfxBurst.x, vfxBurst.y, 14 + p * 22, -Math.PI * 0.75, Math.PI * 0.25);
        ctx.stroke();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(vfxBurst.x - 22, vfxBurst.y + 16);
        ctx.lineTo(vfxBurst.x + 22, vfxBurst.y - 16);
        ctx.stroke();
      } else if (vfxBurst.style === 'break') {
        // Overhead volcanic anvil-crush bolt + basalt shockwave ring
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(vfxBurst.x + 8, 6);
        ctx.lineTo(vfxBurst.x - 7, vfxBurst.y - 26);
        ctx.lineTo(vfxBurst.x + 6, vfxBurst.y - 12);
        ctx.lineTo(vfxBurst.x, vfxBurst.y + 8);
        ctx.stroke();
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(vfxBurst.x, vfxBurst.y + 12, 12 + p * 38, 5 + p * 12, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (vfxBurst.style === 'burst') {
        // Legend-Arms Cross-Beam: molten gold Durandamon beam + crimson BryweLud flame helix
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(PLAYER_X + 20, PLAYER_Y - 34);
        ctx.lineTo(vfxBurst.x, vfxBurst.y);
        ctx.stroke();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let t = 0; t <= 12; t++) {
          const ft = t / 12;
          const bx = PLAYER_X + 20 + (vfxBurst.x - (PLAYER_X + 20)) * ft;
          const by = PLAYER_Y - 34 + (vfxBurst.y - (PLAYER_Y - 34)) * ft + Math.sin(ft * 12 + tick * 0.6) * 9;
          if (t === 0) ctx.moveTo(bx, by);
          else ctx.lineTo(bx, by);
        }
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(vfxBurst.x, vfxBurst.y, 10 + p * 38, 0, Math.PI * 2);
        ctx.stroke();
      } else if (vfxBurst.style === 'boss_ult') {
        // Twin erupting magma geyser pillars blasting Champion's platform
        ctx.fillStyle = 'rgba(249, 115, 22, 0.36)';
        ctx.fillRect(vfxBurst.x - 28, 4, 18, H - 18);
        ctx.fillRect(vfxBurst.x + 10, 4, 18, H - 18);
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(vfxBurst.x, vfxBurst.y, 12 + p * 40, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        // 'boss_hit': sharp crimson dragon-claw double slash
        ctx.strokeStyle = vfxBurst.color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(vfxBurst.x + 22, vfxBurst.y - 16);
        ctx.lineTo(vfxBurst.x - 22, vfxBurst.y + 16);
        ctx.moveTo(vfxBurst.x + 16, vfxBurst.y + 18);
        ctx.lineTo(vfxBurst.x - 16, vfxBurst.y - 18);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      if (vfxBurst.age >= 22) vfxBurst = null;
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

    // Top-Corner Crisp Tactical Telemetry Pills (positioned strictly outside 96..264 columns!)
    const heatSpec = OBSIDIAN_CRUCIBLE_HEATS[crucibleHeat];
    ctx.fillStyle = '#090608';
    ctx.fillRect(4, 2, 88, 11);
    ctx.fillStyle = heatSpec.color;
    ctx.fillRect(5, 3, 86, 9);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 6px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`HEAT:${heatSpec.shortTag}`, 8, 10);

    if (bossPhase === 2) {
      ctx.fillStyle = '#090608';
      ctx.fillRect(W - 92, 2, 88, 11);
      ctx.fillStyle = Math.floor(tick / 14) % 2 === 0 ? '#dc2626' : '#d97706';
      ctx.fillRect(W - 91, 3, 86, 9);
      ctx.fillStyle = '#fef08a';
      ctx.textAlign = 'right';
      ctx.fillText('P2: OVERDRIVE', W - 8, 10);
    }

    if (!isFighting && popups.length === 0) {
      ctx.fillStyle = 'rgba(13, 7, 9, 0.86)';
      ctx.fillRect(66, H - 15, W - 132, 12);
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 7px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('CLICK ARENA OR PRESS CHALLENGE [ENTER]', W / 2, H - 6.5);
    }

    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    for (let i = popups.length - 1; i >= 0; i--) {
      const p = popups[i];
      p.age += 1;
      p.y -= 0.45;
      ctx.globalAlpha = Math.max(0, 1 - p.age / p.maxAge);
      ctx.fillStyle = '#090608';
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
    setBossCharging(charging: boolean) {
      bossCharging = charging;
    },
    setCrucibleHeat(heat: ObsidianCrucibleHeat) {
      crucibleHeat = heat;
    },
    setBossPhase(phase: 1 | 2) {
      bossPhase = phase;
    },
    setBattleActive(fighting: boolean) {
      isFighting = fighting;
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
        popups.push({ x: PLAYER_X, y: PLAYER_Y - 62, text: popupText, color: '#fb923c', age: 0, maxAge: 34 });
      } else {
        bShieldTimer = 28;
        popups.push({ x: BOSS_X, y: BOSS_Y - 58, text: popupText, color: '#fde047', age: 0, maxAge: 34 });
      }
    },
    triggerHeal(side, popupText) {
      const tx = side === 'player' ? PLAYER_X : BOSS_X;
      const ty = side === 'player' ? PLAYER_Y - 36 : BOSS_Y - 34;
      spawnSparks(tx, ty, '#fbbf24', 12);
      popups.push({ x: tx, y: ty - 24, text: popupText, color: '#fef08a', age: 0, maxAge: 36 });
    },
    stepSimulation(frames = 1) {
      const steps = Math.max(1, Math.round(frames));
      const wasActive = active;
      active = false;
      for (let i = 0; i < steps; i++) renderFrame();
      active = wasActive;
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
