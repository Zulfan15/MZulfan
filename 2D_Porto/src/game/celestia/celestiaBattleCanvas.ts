import { getDigimonById } from '../../engine/digimonCatalog';
import {
  getDigimonSpritesSync,
  requestDigimonSprites,
  selectDigimonOverworldFrame,
} from '../../engine/digiSpriteLoader';

export type BattleVfxStyle = 'strike' | 'break' | 'burst' | 'boss_hit' | 'boss_ult';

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

export interface CelestiaBattleCanvasController {
  setCombatants: (playerId: string, bossId: string, sealAwakened: boolean) => void;
  setBossCharging: (charging: boolean) => void;
  triggerAttack: (side: 'player' | 'boss', style: BattleVfxStyle, popupText: string, color: string) => void;
  triggerShield: (side: 'player' | 'boss', popupText?: string) => void;
  triggerHeal: (side: 'player' | 'boss', popupText: string) => void;
  setActive: (active: boolean) => void;
  destroy: () => void;
}

export function createCelestiaBattleCanvas(canvas: HTMLCanvasElement): CelestiaBattleCanvasController {
  const W = 360;
  const H = 166;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  let playerId = 'omnimon';
  let bossId = 'amaterasumon';
  let sealAwakened = false;
  let bossCharging = false;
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
  let vfxBurst: { x: number; y: number; color: string; style: BattleVfxStyle; age: number } | null = null;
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

  const drawSakuraBranch = (bx: number, flip: boolean) => {
    if (!ctx) return;
    const dir = flip ? -1 : 1;
    const sway = Math.round(Math.sin(tick * 0.04) * 1.4);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(bx, 18, dir * 34, 3);
    ctx.fillRect(bx + dir * 20, 20, dir * 22, 2);
    const blossoms = [
      [bx + dir * 10, 17, 14, 9],
      [bx + dir * 24, 15 + sway, 18, 10],
      [bx + dir * 38, 19 + sway, 14, 8],
    ] as const;
    for (const [cx, cy, w, h] of blossoms) {
      const x0 = Math.min(cx, cx + (flip ? -w : w));
      ctx.fillStyle = '#db2777';
      ctx.fillRect(x0, cy, w, h);
      ctx.fillStyle = '#f472b6';
      ctx.fillRect(x0 + 2, cy + 1, w - 4, h - 3);
      ctx.fillStyle = '#fbcfe8';
      ctx.fillRect(x0 + 4, cy + 2, Math.max(4, w - 9), Math.max(2, h - 6));
    }
  };

  const drawChochinLantern = (lx: number, ly: number, phase: number) => {
    if (!ctx) return;
    const sw = Math.round(Math.sin(tick * 0.05 + phase) * 1.3);
    ctx.fillStyle = 'rgba(253, 224, 71, 0.16)';
    ctx.beginPath();
    ctx.arc(lx + sw, ly + 11, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#09090b';
    ctx.fillRect(lx - 1, ly - 5, 2, 6);
    ctx.fillRect(lx + sw - 5, ly, 10, 14);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(lx + sw - 4, ly + 2, 8, 10);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(lx + sw - 2, ly + 4, 4, 6);
    ctx.fillStyle = '#fbbf24';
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
    } else if (!isAtk && sprites?.largeIdle?.length && sprites.largeIdle.length > 1) {
      frame = sprites.largeIdle[Math.floor(tick / 14) % sprites.largeIdle.length];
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
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('LOADING', cx, fy - 12);
      return;
    }

    const scale = Math.min(maxW / frame.width, maxH / frame.height);
    const dw = Math.max(26, Math.round(frame.width * scale));
    const dh = Math.max(26, Math.round(frame.height * scale));
    const bob = isAtk ? -3 : Math.round(Math.sin(tick * 0.08 + (faceRight ? 0 : 2)) * 1.4);

    // Crisp contact shadow beneath feet
    ctx.fillStyle = 'rgba(15, 23, 42, 0.48)';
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

    // 1. Sunset-Twilight Kyoto Veranda Sky
    const sky = ctx.createLinearGradient(0, 0, 0, 88);
    sky.addColorStop(0, '#0b192c');
    sky.addColorStop(0.45, '#2e173d');
    sky.addColorStop(0.78, '#7c2d3b');
    sky.addColorStop(1, '#d97706');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, 88);

    // Glowing Solar Dusk Moon + Distant Layered Pagoda Roof Silhouettes
    const moonX = 56;
    const moonY = 38;
    ctx.fillStyle = sealAwakened ? 'rgba(253, 224, 71, 0.24)' : 'rgba(254, 243, 199, 0.16)';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 10, 0, Math.PI * 2);
    ctx.fill();

    // Distant horizon clouds
    const cloudShift = (tick * 0.12) % W;
    ctx.fillStyle = 'rgba(253, 186, 116, 0.18)';
    for (const cx of [30, 140, 290] as const) {
      const mx = ((cx + cloudShift) % (W + 70)) - 35;
      ctx.fillRect(Math.round(mx), 52, 46, 4);
      ctx.fillRect(Math.round(mx + 8), 49, 28, 3);
    }

    // Distant Pagoda silhouettes on left & right horizons
    for (const [pxBase, ph] of [
      [12, 34],
      [318, 30],
    ] as const) {
      ctx.fillStyle = '#1e1b2e';
      ctx.fillRect(pxBase, 86 - ph, 26, ph);
      ctx.fillRect(pxBase - 6, 86 - ph, 38, 5);
      ctx.fillRect(pxBase + 2, 86 - ph - 10, 22, 10);
      ctx.fillRect(pxBase - 3, 86 - ph - 10, 32, 4);
      ctx.fillRect(pxBase + 12, 86 - ph - 17, 2, 7);
    }

    // Swaying Sakura Veranda Branches
    drawSakuraBranch(0, false);
    drawSakuraBranch(W, true);

    // 2. Central Pagoda Sanctuary Wall, Sculpted Vermilion Pillars, Shimenawa & Yata Mirror
    ctx.fillStyle = '#fef7ea';
    ctx.fillRect(102, 12, 156, 74);
    // Side Shoji Lattice Panes
    for (const sx of [108, 220] as const) {
      ctx.fillStyle = '#451a03';
      ctx.fillRect(sx, 22, 32, 56);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(sx + 2, 24, 28, 52);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(sx + 11, 24, 1, 52);
      ctx.fillRect(sx + 20, 24, 1, 52);
      ctx.fillRect(sx + 2, 40, 28, 1);
      ctx.fillRect(sx + 2, 58, 28, 1);
    }

    // Yata-no-Kagami Lacquer Tokonoma Stand & Golden Mirror
    const mirX = W / 2;
    const mirY = 48;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(mirX - 31, 18, 62, 62);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(mirX - 28, 21, 56, 56);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(mirX - 24, 25, 48, 48);

    // Radiant Sun-Rays around Mirror
    ctx.fillStyle = sealAwakened ? 'rgba(253, 224, 71, 0.30)' : 'rgba(186, 230, 253, 0.18)';
    ctx.beginPath();
    ctx.arc(mirX, mirY, 20 + Math.sin(tick * 0.06) * 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.arc(mirX, mirY, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = sealAwakened ? '#fde047' : '#e0f2fe';
    ctx.beginPath();
    ctx.arc(mirX, mirY, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = sealAwakened ? '#f97316' : '#38bdf8';
    ctx.fillRect(mirX - 3, mirY - 3, 6, 6);

    // Sculpted Vermilion Columns + Upturned Jade Kawara Roof Beam + Shimenawa & Shide
    for (const colX of [96, 250] as const) {
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(colX, 11, 14, 75);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(colX + 2, 11, 10, 75);
      ctx.fillStyle = '#f87171';
      ctx.fillRect(colX + 3, 11, 2, 74);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(colX, 15, 14, 3);
      ctx.fillRect(colX, 80, 14, 5);
    }
    ctx.fillStyle = '#064e3b';
    ctx.fillRect(0, 0, W, 12);
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(6, 2, W - 12, 7);
    ctx.fillStyle = '#5eead4';
    ctx.fillRect(10, 9, W - 20, 2);
    // Golden Shimenawa across inner altar
    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(110, 14, 140, 3);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(118, 15, 124, 2);
    for (const sx of [136, 180, 224] as const) {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(sx - 1, 17, 3, 5);
      ctx.fillRect(sx, 21, 3, 3);
    }

    // Swaying Chochin Paper Lanterns flanking the pillars
    drawChochinLantern(88, 22, 0);
    drawChochinLantern(272, 22, 2);

    // 3. Perspective Hinoki Cedar Floor, Tatami Wings & Imperial Vermilion Runner
    ctx.fillStyle = '#7c471b';
    ctx.fillRect(0, 86, W, H - 86);
    for (let i = 0; i < 8; i++) {
      const y = 86 + i * 10;
      ctx.fillStyle = i % 2 === 0 ? '#b07840' : '#9c6632';
      ctx.fillRect(0, y, W, 9);
      ctx.fillStyle = '#6d3b14';
      ctx.fillRect(0, y + 9, W, 1);
    }
    // Emerald tatami borders on flanks
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(0, 86, 24, H - 86);
    ctx.fillRect(W - 24, 86, 24, H - 86);
    ctx.fillStyle = '#82a889';
    ctx.fillRect(0, 88, 20, H - 88);
    ctx.fillRect(W - 20, 88, 20, H - 88);

    // Perspective Imperial Crimson-Gold Carpet widening toward viewer
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(mirX - 24, 86);
    ctx.lineTo(mirX + 24, 86);
    ctx.lineTo(mirX + 44, H);
    ctx.lineTo(mirX - 44, H);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.moveTo(mirX - 20, 86);
    ctx.lineTo(mirX + 20, 86);
    ctx.lineTo(mirX + 38, H);
    ctx.lineTo(mirX - 38, H);
    ctx.closePath();
    ctx.fill();

    // 4. HGSS Textured Battle Platforms (Boss far-right, Champion near-left)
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
      ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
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

    drawBattlePlatform(BOSS_X, BOSS_Y, 56, 13, '#1e293b', '#d97706', '#7f1d1d', '#fde047');
    drawBattlePlatform(PLAYER_X, PLAYER_Y, 58, 14, '#0f172a', '#0f766e', '#14532d', '#5eead4');

    // Boss Charging Ult Magic Aura behind Boss
    if (bossCharging) {
      const pulseR = 32 + Math.sin(tick * 0.2) * 5;
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.72)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(BOSS_X, BOSS_Y - 30, pulseR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(BOSS_X, BOSS_Y - 30, Math.max(12, pulseR - 9), 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const ey = BOSS_Y - ((tick * 1.4 + i * 11) % 62);
        const ex = BOSS_X + Math.round(Math.sin(tick * 0.1 + i * 1.4) * 28);
        ctx.fillStyle = i % 2 === 0 ? '#fb7185' : '#fde047';
        ctx.fillRect(ex, Math.round(ey), 2, 3);
      }
    }

    // Drifting Pink Sakura Petals
    for (let i = 0; i < 14; i++) {
      const pxPos = ((i * 37 + tick * 0.52) % (W + 16)) - 8;
      const pyPos = ((i * 23 + Math.sin(tick * 0.03 + i) * 14 + tick * 0.28) % (H - 12)) + 6;
      ctx.fillStyle = i % 2 === 0 ? '#fbcfe8' : '#f472b6';
      ctx.fillRect(Math.round(pxPos), Math.round(pyPos), 2, 2);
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

    // Shield Aura Rings
    if (pShieldTimer > 0) {
      ctx.strokeStyle = `rgba(45, 212, 191, ${(pShieldTimer / 28).toFixed(2)})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(PLAYER_X, PLAYER_Y - 34, 38, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (bShieldTimer > 0) {
      ctx.strokeStyle = `rgba(251, 191, 36, ${(bShieldTimer / 28).toFixed(2)})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(BOSS_X, BOSS_Y - 32, 36, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 6. Impact Multi-Slash & Burst Ring VFX
    if (vfxBurst) {
      vfxBurst.age += 1;
      const p = vfxBurst.age / 20;
      ctx.strokeStyle = vfxBurst.color;
      ctx.globalAlpha = Math.max(0, 1 - p);
      ctx.lineWidth = vfxBurst.style === 'burst' || vfxBurst.style === 'boss_ult' ? 3 : 2;
      ctx.beginPath();
      ctx.arc(vfxBurst.x, vfxBurst.y, 8 + p * 36, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(vfxBurst.x - 24, vfxBurst.y + 18);
      ctx.lineTo(vfxBurst.x + 24, vfxBurst.y - 18);
      ctx.moveTo(vfxBurst.x - 20, vfxBurst.y - 18);
      ctx.lineTo(vfxBurst.x + 20, vfxBurst.y + 18);
      ctx.stroke();
      ctx.globalAlpha = 1;
      if (vfxBurst.age >= 20) vfxBurst = null;
    }

    // Sparks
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

    // Floating Outlined Damage / Buff Popups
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
        popups.push({ x: PLAYER_X, y: PLAYER_Y - 62, text: popupText, color: '#5eead4', age: 0, maxAge: 34 });
      } else {
        bShieldTimer = 28;
        popups.push({ x: BOSS_X, y: BOSS_Y - 58, text: popupText, color: '#fde047', age: 0, maxAge: 34 });
      }
    },
    triggerHeal(side, popupText) {
      const tx = side === 'player' ? PLAYER_X : BOSS_X;
      const ty = side === 'player' ? PLAYER_Y - 36 : BOSS_Y - 34;
      spawnSparks(tx, ty, '#4ade80', 12);
      popups.push({ x: tx, y: ty - 24, text: popupText, color: '#86efac', age: 0, maxAge: 36 });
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
