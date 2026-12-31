import type { ObsidianForgeContractLevel } from '../../engine/digi/obsidianState';

export interface ObsidianForgeCanvasState {
  contractLevel: ObsidianForgeContractLevel;
  sealLit: boolean;
}

export interface ForgeProgressSnapshot {
  active: boolean;
  contractLevel: ObsidianForgeContractLevel;
  score: number;
  qualityPct: number;
  heatPct: number;
  streak: number;
  bestStreak: number;
  strikesDone: number;
  strikesTotal: number;
  feverActive: boolean;
}

export interface ForgeStrikeResult {
  judgment: 'masterwork' | 'forged' | 'slag' | 'cold' | 'overheat';
  score: number;
  qualityPct: number;
  heatPct: number;
  streak: number;
  strikesDone: number;
  strikesTotal: number;
  heatBandOk: boolean;
  feverActive: boolean;
}

export interface ForgeCompleteResult {
  cleared: boolean;
  grade: 'S' | 'A' | 'B' | 'C';
  contractLevel: ObsidianForgeContractLevel;
  score: number;
  qualityPct: number;
  bestStreak: number;
  masterworks: number;
  strikesTotal: number;
}

interface ForgeSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  age: number;
  maxAge: number;
}

interface SteamPuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  age: number;
  maxAge: number;
}

interface JudgePopup {
  x: number;
  y: number;
  text: string;
  color: string;
  age: number;
  maxAge: number;
}

export interface ObsidianForgeCanvasCallbacks {
  onProgress?: (snap: ForgeProgressSnapshot) => void;
  onComplete?: (result: ForgeCompleteResult) => void;
}

export interface ObsidianForgeCanvasController {
  updateState: (patch: Partial<ObsidianForgeCanvasState>) => void;
  setCallbacks: (cbs: ObsidianForgeCanvasCallbacks) => void;
  startContract: (level: ObsidianForgeContractLevel) => void;
  strikeAnvil: () => ForgeStrikeResult;
  pumpBellows: () => number;
  quenchBlade: () => number;
  triggerForgeBurst: (label: string, color?: string) => void;
  stepSimulation: (frames?: number) => void;
  setActive: (active: boolean) => void;
  destroy: () => void;
}

export interface ForgeContractSpec {
  level: ObsidianForgeContractLevel;
  title: string;
  strikes: number;
  cursorSpeed: number;
  passQuality: number;
  coolRate: number;
}

export const FORGE_CONTRACTS: Record<ObsidianForgeContractLevel, ForgeContractSpec> = {
  1: { level: 1, title: 'BASALT EDGE', strikes: 5, cursorSpeed: 0.036, passQuality: 60, coolRate: 0.06 },
  2: { level: 2, title: 'MAGMA FANG', strikes: 7, cursorSpeed: 0.046, passQuality: 65, coolRate: 0.08 },
  3: { level: 3, title: 'DRAGONBLADE', strikes: 9, cursorSpeed: 0.056, passQuality: 70, coolRate: 0.1 },
  4: { level: 4, title: 'DURANDAMON RELIC', strikes: 11, cursorSpeed: 0.064, passQuality: 78, coolRate: 0.12 },
};

const W = 360;
const H = 148;
const ANVIL_X = 180;
const ANVIL_Y = 86;
const BAR_X = 72;
const BAR_Y = 122;
const BAR_W = 216;
const BAR_H = 14;

/**
 * Original Live 2D Volcanic Crucible Anvil & Dragon-Blade Tempering Mini-Game.
 * Balances Crucible Heat (40%..80% Golden Zone via [B] Bellows / [Q] Quench)
 * with sweeping Hammer Reticle timing ([SPACE] Strike Anvil).
 */
export function createObsidianForgeCanvas(canvas: HTMLCanvasElement): ObsidianForgeCanvasController {
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const state: ObsidianForgeCanvasState = {
    contractLevel: 1,
    sealLit: false,
  };

  let callbacks: ObsidianForgeCanvasCallbacks = {};
  let active = false;
  let rafId: number | null = null;
  let tick = 0;

  let contractActive = false;
  let currentLevel: ObsidianForgeContractLevel = 1;
  let strikesDone = 0;
  let strikesTotal = FORGE_CONTRACTS[1].strikes;
  let masterworks = 0;
  let score = 0;
  let qualityPct = 0;
  let heatPct = 58;
  let streak = 0;
  let bestStreak = 0;
  let cursorPhase = 0;

  let hammerTimer = 0;
  let bellowsTimer = 0;
  let quenchTimer = 0;
  let shakeTimer = 0;
  let flashRing: { x: number; y: number; color: string; age: number } | null = null;
  let callout: { text: string; color: string; until: number } | null = null;
  const sparks: ForgeSpark[] = [];
  const steam: SteamPuff[] = [];
  const popups: JudgePopup[] = [];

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
    ctx.fillStyle = '#090608';
    ctx.fillText(txt, x + 1, y + 1);
    ctx.fillStyle = color;
    ctx.fillText(txt, x, y);
  };

  const spawnSparks = (x: number, y: number, color: string, count = 14) => {
    for (let i = 0; i < count; i++) {
      const a = Math.PI + Math.random() * Math.PI; // fan upward/sideways off anvil
      const sp = 0.9 + Math.random() * 2.4;
      sparks.push({
        x: x + (Math.random() - 0.5) * 16,
        y: y + (Math.random() - 0.5) * 4,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 0.5,
        color,
        age: 0,
        maxAge: 26,
      });
    }
  };

  const spawnSteam = (x: number, y: number, count = 8) => {
    for (let i = 0; i < count; i++) {
      steam.push({
        x: x + (Math.random() - 0.5) * 20,
        y: y - Math.random() * 4,
        vx: (Math.random() - 0.5) * 0.5,
        vy: -0.7 - Math.random() * 0.9,
        size: 3 + Math.round(Math.random() * 3),
        age: 0,
        maxAge: 28,
      });
    }
  };

  const emitProgress = () => {
    callbacks.onProgress?.({
      active: contractActive,
      contractLevel: currentLevel,
      score,
      qualityPct: Math.round(qualityPct),
      heatPct: Math.round(heatPct),
      streak,
      bestStreak,
      strikesDone,
      strikesTotal,
      feverActive: streak >= 3,
    });
  };

  const finishContract = () => {
    contractActive = false;
    const spec = FORGE_CONTRACTS[currentLevel];
    const finalQuality = Math.min(100, Math.round(qualityPct));
    const cleared = finalQuality >= spec.passQuality;
    const grade: 'S' | 'A' | 'B' | 'C' =
      finalQuality >= 92 ? 'S' : finalQuality >= 80 ? 'A' : finalQuality >= spec.passQuality ? 'B' : 'C';
    emitProgress();
    callbacks.onComplete?.({
      cleared,
      grade,
      contractLevel: currentLevel,
      score,
      qualityPct: finalQuality,
      bestStreak,
      masterworks,
      strikesTotal,
    });
  };

  const getCursorNorm = (): number => 0.5 + 0.48 * Math.sin(cursorPhase);

  const advanceLogic = () => {
    tick += 1;
    const spec = FORGE_CONTRACTS[currentLevel];
    cursorPhase += contractActive ? spec.cursorSpeed : 0.028;

    if (contractActive) {
      heatPct = Math.max(12, heatPct - spec.coolRate);
      if (tick % 12 === 0) emitProgress();
    } else {
      // Gentle idle crucible pulse toward 58%
      heatPct += (58 - heatPct) * 0.015;
    }

    if (hammerTimer > 0) hammerTimer--;
    if (bellowsTimer > 0) bellowsTimer--;
    if (quenchTimer > 0) quenchTimer--;
    if (shakeTimer > 0) shakeTimer--;

    if (flashRing) {
      flashRing.age += 1;
      if (flashRing.age >= 18) flashRing = null;
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.11;
      s.age += 1;
      if (s.age >= s.maxAge) sparks.splice(i, 1);
    }

    for (let i = steam.length - 1; i >= 0; i--) {
      const st = steam[i];
      st.x += st.vx;
      st.y += st.vy;
      st.age += 1;
      if (st.age >= st.maxAge) steam.splice(i, 1);
    }

    for (let i = popups.length - 1; i >= 0; i--) {
      const p = popups[i];
      p.age += 1;
      p.y -= 0.42;
      if (p.age >= p.maxAge) popups.splice(i, 1);
    }
  };

  const drawFurnaceCoreMini = (cx: number, cy: number) => {
    if (!ctx) return;
    ctx.fillStyle = '#090608';
    ctx.beginPath();
    ctx.arc(cx, cy, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4b3b40';
    ctx.beginPath();
    ctx.arc(cx, cy, 11.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c0f0d';
    ctx.beginPath();
    ctx.arc(cx, cy, 8.5, 0, Math.PI * 2);
    ctx.fill();

    const cols = ['#fbbf24', '#f97316', '#dc2626', '#f97316', '#fbbf24', '#ea580c', '#dc2626', '#ea580c'];
    for (let i = 0; i < 8; i++) {
      const a0 = (i / 8) * Math.PI * 2;
      const a1 = ((i + 1) / 8) * Math.PI * 2;
      ctx.fillStyle = cols[i];
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, 7.5, a0 + 0.12, a1 - 0.12);
      ctx.closePath();
      ctx.fill();
    }
    const glow = Math.min(0.45, 0.14 + (heatPct / 100) * 0.25 + (state.sealLit ? 0.1 : 0));
    ctx.fillStyle = `rgba(249, 115, 22, ${glow.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(cx, cy, 12 + Math.sin(tick * 0.08) * 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = state.sealLit || heatPct >= 60 ? '#fef08a' : '#fb923c';
    ctx.beginPath();
    ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  };

  const renderFrame = () => {
    if (!ctx) return;
    advanceLogic();
    ctx.imageSmoothingEnabled = false;

    const sx = shakeTimer > 0 ? Math.round((Math.random() - 0.5) * 4) : 0;
    const sy = shakeTimer > 0 ? Math.round((Math.random() - 0.5) * 3) : 0;
    ctx.save();
    ctx.translate(sx, sy);

    // 1. Volcanic Foundry Backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#0d0608');
    bg.addColorStop(0.5, '#2b1214');
    bg.addColorStop(1, '#1c0f0e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Basalt Foundry Pillars framing stage
    ctx.fillStyle = '#292023';
    ctx.fillRect(0, 0, 16, H);
    ctx.fillRect(W - 16, 0, 16, H);
    ctx.fillStyle = '#4b3b40';
    ctx.fillRect(3, 14, 10, H - 22);
    ctx.fillRect(W - 13, 14, 10, H - 22);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(13, 14, 2, H - 22);
    ctx.fillRect(W - 15, 14, 2, H - 22);

    // Top Basalt Cornice
    ctx.fillStyle = '#0d0709';
    ctx.fillRect(0, 0, W, 14);
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(16, 2, W - 32, 9);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(16, 11, W - 32, 2);

    // Top HUD Telemetry
    const spec = FORGE_CONTRACTS[currentLevel];
    const fever = streak >= 3;
    drawText(
      contractActive ? `${spec.title} · ${strikesDone}/${strikesTotal}` : `${spec.title} · FREE FORGE`,
      6,
      2,
      '#fde047',
      'left',
      'bold 8px monospace'
    );
    drawText(
      contractActive
        ? `QUAL:${Math.round(qualityPct)}% · ${fever ? `${streak}x FEVER×1.2` : `${streak}x`}`
        : state.sealLit
          ? 'FURNACE AWAKE'
          : 'STRIKE [SPACE]',
      W - 6,
      2,
      fever ? '#fde047' : qualityPct >= spec.passQuality ? '#86efac' : '#fed7aa',
      'right',
      'bold 8px monospace'
    );
    if (fever) {
      ctx.strokeStyle = Math.floor(tick / 8) % 2 === 0 ? '#fde047' : '#f97316';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, W - 2, H - 2);
    }

    // 2. Left Vertical Crucible Heat Gauge (x=22..44, y=24..108) with Optimal 40..80% Band
    const gx = 24;
    const gy = 28;
    const gw = 16;
    const gh = 78;
    ctx.fillStyle = '#090608';
    ctx.fillRect(gx - 2, gy - 2, gw + 4, gh + 4);
    ctx.fillStyle = '#1c1215';
    ctx.fillRect(gx, gy, gw, gh);
    // 40..80% Optimal Gold Temper Bracket (y from 20%..60% down from top)
    const optTop = gy + Math.round(gh * 0.2);
    const optH = Math.round(gh * 0.4);
    ctx.fillStyle = 'rgba(251, 191, 36, 0.24)';
    ctx.fillRect(gx, optTop, gw, optH);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(gx - 3, optTop, gw + 6, 1);
    ctx.fillRect(gx - 3, optTop + optH, gw + 6, 1);

    const fillH = Math.max(2, Math.min(gh, Math.round((heatPct / 100) * gh)));
    const heatInZone = heatPct >= 40 && heatPct <= 80;
    ctx.fillStyle = heatPct > 80 ? '#ef4444' : heatInZone ? '#f97316' : '#38bdf8';
    ctx.fillRect(gx + 2, gy + gh - fillH, gw - 4, fillH);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(gx + 2, gy + gh - fillH, gw - 4, 2);
    drawText(`${Math.round(heatPct)}%`, gx + 8, gy - 11, heatInZone ? '#fde047' : '#fb923c', 'center', 'bold 7px monospace');
    drawText('HEAT', gx + 8, gy + gh + 3, '#cbd5e1', 'center', 'bold 7px monospace');

    // 3. Carved Basalt Brick Furnace Hearth Behind Anvil (separated cleanly above anvil/hammer)
    ctx.fillStyle = '#090608';
    ctx.fillRect(114, 26, 132, 34);
    ctx.fillStyle = '#3b2b2e';
    ctx.fillRect(117, 28, 126, 30);
    // Basalt brick seams & twin brass-tipped dragon horn keystones
    ctx.fillStyle = '#292023';
    ctx.fillRect(117, 38, 126, 1);
    ctx.fillRect(117, 48, 126, 1);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(114, 26, 132, 2);
    ctx.fillRect(120, 23, 5, 4);
    ctx.fillRect(235, 23, 5, 4);
    // Glowing Dragon Furnace Mouth
    const roarBoost = bellowsTimer > 0 ? 1 : 0;
    ctx.fillStyle = '#1c0b08';
    ctx.fillRect(136, 35, 88, 21);
    ctx.fillStyle = '#9a3412';
    ctx.fillRect(140, 38, 80, 15);
    ctx.fillStyle = roarBoost ? '#fbbf24' : '#ea580c';
    ctx.fillRect(146, 41, 68, 10);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(156, 44, 48, 5);
    // Blazing Dragon-Furnace Medallion crowning the furnace hood cleanly
    drawFurnaceCoreMini(W / 2, 23);

    // Left Sculpted Volcanic Leather & Brass Dragon Bellows Rig ([B])
    {
      const squeeze = bellowsTimer > 0 ? 4 : Math.round(Math.sin(tick * 0.08) * 1);
      // Tapered triangular bellows body (wide left wooden paddles -> tapered brass collar -> iron nozzle)
      for (let i = 0; i < 38; i++) {
        const t = i / 38;
        const halfH = Math.max(4, Math.round((12 - squeeze) * (1 - t * 0.65)));
        const bx = 62 + i;
        ctx.fillStyle = '#090608';
        ctx.fillRect(bx, 80 - halfH - 1, 1, halfH * 2 + 2);
        ctx.fillStyle = i % 6 < 2 ? '#5c2410' : '#7c2d12';
        ctx.fillRect(bx, 80 - halfH, 1, halfH * 2);
      }
      // Wooden handles + brass strap + iron tuyere nozzle into furnace
      ctx.fillStyle = '#d97706';
      ctx.fillRect(60, 68 + squeeze, 4, 24 - squeeze * 2);
      ctx.fillRect(96, 75, 4, 10);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(100, 77, 16, 6);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(100, 78, 14, 2);
      drawText('[B]BELLOW', 83, 98, bellowsTimer > 0 ? '#fde047' : '#fdba74', 'center', 'bold 7px monospace');
    }

    // Right Banded-Oak & Iron Quench Trough ([Q])
    {
      ctx.fillStyle = '#090608';
      ctx.fillRect(256, 67, 54, 27);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(258, 69, 50, 23);
      // Vertical iron bands & brass rivets
      ctx.fillStyle = '#4b3b40';
      ctx.fillRect(260, 69, 3, 23);
      ctx.fillRect(303, 69, 3, 23);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(261, 71, 1, 2);
      ctx.fillRect(304, 71, 1, 2);
      // Quench water surface + ripple
      ctx.fillStyle = quenchTimer > 0 ? '#7dd3fc' : '#0284c7';
      ctx.fillRect(263, 73, 40, 14);
      ctx.fillStyle = '#bae6fd';
      const rip = Math.round(Math.sin(tick * 0.1) * 2);
      ctx.fillRect(266 + rip, 75, 32, 2);
      ctx.fillRect(272 - rip, 80, 18, 1);
      drawText('[Q]QUENCH', 283, 98, quenchTimer > 0 ? '#bae6fd' : '#7dd3fc', 'center', 'bold 7px monospace');
    }

    // 4. Center Masterwork Obsidian Anvil (with pointed blacksmith horn) & Glowing Dragon-Blade + Animated Hammer
    ctx.fillStyle = '#090608';
    ctx.fillRect(ANVIL_X - 42, ANVIL_Y + 4, 12, 6); // horn outline
    ctx.fillRect(ANVIL_X - 32, ANVIL_Y + 4, 68, 10);
    ctx.fillRect(ANVIL_X - 20, ANVIL_Y + 14, 40, 14);
    ctx.fillRect(ANVIL_X - 28, ANVIL_Y + 25, 56, 6);
    ctx.fillStyle = '#4b3b40';
    ctx.fillRect(ANVIL_X - 40, ANVIL_Y + 5, 10, 4); // pointed anvil horn
    ctx.fillRect(ANVIL_X - 30, ANVIL_Y + 6, 64, 7);
    ctx.fillStyle = '#7c655c';
    ctx.fillRect(ANVIL_X - 38, ANVIL_Y + 5, 8, 2);
    ctx.fillRect(ANVIL_X - 28, ANVIL_Y + 6, 60, 3);
    ctx.fillStyle = '#292023';
    ctx.fillRect(ANVIL_X - 18, ANVIL_Y + 14, 36, 12);

    // Molten Dragon-Blade resting on Anvil (color shifts with Heat & Temper Quality!)
    const bladeCol =
      heatPct > 80
        ? '#ef4444'
        : heatPct >= 40
          ? qualityPct >= 75
            ? '#fef08a'
            : '#fb923c'
          : '#94a3b8';
    const edgeCol = qualityPct >= 70 ? '#ffffff' : '#fde047';
    ctx.fillStyle = '#090608';
    ctx.fillRect(ANVIL_X - 29, ANVIL_Y - 3, 58, 8);
    ctx.fillStyle = bladeCol;
    ctx.fillRect(ANVIL_X - 26, ANVIL_Y - 1, 46, 4);
    ctx.fillStyle = edgeCol;
    ctx.fillRect(ANVIL_X - 24, ANVIL_Y - 1, 42, 1);
    // Dragon Hilt Guard
    ctx.fillStyle = '#d97706';
    ctx.fillRect(ANVIL_X + 18, ANVIL_Y - 4, 3, 10);
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(ANVIL_X + 21, ANVIL_Y - 1, 7, 4);

    // Animated Swinging Forge Hammer
    const swing = hammerTimer > 0 ? Math.sin((hammerTimer / 14) * Math.PI) : 0;
    const hamX = ANVIL_X - 6;
    const hamY = Math.round(ANVIL_Y - 22 + swing * 18);
    ctx.fillStyle = '#090608';
    ctx.fillRect(hamX + 6, hamY - 10, 4, 16);
    ctx.fillRect(hamX - 7, hamY - 2, 18, 9);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(hamX + 7, hamY - 9, 2, 14);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(hamX - 6, hamY - 1, 16, 7);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(hamX - 5, hamY, 14, 2);

    // 5. Horizontal Sweeping Anvil Strike Timing Bar (y = 122..136)
    ctx.fillStyle = '#090608';
    ctx.fillRect(BAR_X - 2, BAR_Y - 2, BAR_W + 4, BAR_H + 4);
    ctx.fillStyle = '#1c1215';
    ctx.fillRect(BAR_X, BAR_Y, BAR_W, BAR_H);

    // Amber Forged Shoulders (0.32..0.68) + Gold Masterwork Core (0.43..0.57)
    const ambStart = BAR_X + Math.round(BAR_W * 0.32);
    const ambW = Math.round(BAR_W * 0.36);
    ctx.fillStyle = '#c2410c';
    ctx.fillRect(ambStart, BAR_Y + 1, ambW, BAR_H - 2);
    const goldStart = BAR_X + Math.round(BAR_W * 0.43);
    const goldW = Math.round(BAR_W * 0.14);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(goldStart, BAR_Y + 1, goldW, BAR_H - 2);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(BAR_X + Math.round(BAR_W * 0.49), BAR_Y + 1, 4, BAR_H - 2);

    // Sweeping Strike Reticle
    const curNorm = getCursorNorm();
    const curX = Math.round(BAR_X + curNorm * BAR_W);
    ctx.fillStyle = '#090608';
    ctx.fillRect(curX - 3, BAR_Y - 3, 6, BAR_H + 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(curX - 2, BAR_Y - 2, 4, BAR_H + 4);
    ctx.fillStyle = Math.abs(curNorm - 0.5) <= 0.08 ? '#fde047' : '#38bdf8';
    ctx.fillRect(curX - 1, BAR_Y, 2, BAR_H);

    drawText('[SPACE] STRIKE ON GOLD!', W / 2, BAR_Y + BAR_H + 3, '#cbd5e1', 'center', 'bold 7px monospace');

    // Flash Ring + Sparks + Quench Steam + Popups
    if (flashRing) {
      const p = flashRing.age / 18;
      ctx.strokeStyle = flashRing.color;
      ctx.globalAlpha = Math.max(0, 1 - p);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(flashRing.x, flashRing.y, 8 + p * 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    for (const s of sparks) {
      ctx.fillStyle = s.color;
      ctx.globalAlpha = Math.max(0, 1 - s.age / s.maxAge);
      ctx.fillRect(Math.round(s.x), Math.round(s.y), 2, 2);
      ctx.globalAlpha = 1;
    }

    for (const st of steam) {
      ctx.fillStyle = '#e0f2fe';
      ctx.globalAlpha = Math.max(0, 0.65 * (1 - st.age / st.maxAge));
      ctx.fillRect(Math.round(st.x), Math.round(st.y), st.size, st.size);
      ctx.globalAlpha = 1;
    }

    for (const p of popups) {
      ctx.globalAlpha = Math.max(0, 1 - p.age / p.maxAge);
      drawText(p.text, Math.round(p.x), Math.round(p.y), p.color, 'center', 'bold 9px monospace');
      ctx.globalAlpha = 1;
    }

    if (callout && tick < callout.until) {
      ctx.fillStyle = 'rgba(13, 7, 9, 0.86)';
      ctx.fillRect(60, 56, W - 120, 22);
      ctx.strokeStyle = callout.color;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(60, 56, W - 120, 22);
      drawText(callout.text, W / 2, 63, callout.color, 'center', 'bold 9px monospace');
    } else {
      callout = null;
    }

    ctx.restore();
    if (active) rafId = requestAnimationFrame(renderFrame);
  };

  return {
    updateState(patch: Partial<ObsidianForgeCanvasState>) {
      Object.assign(state, patch);
    },
    setCallbacks(cbs: ObsidianForgeCanvasCallbacks) {
      callbacks = cbs;
    },
    startContract(level: ObsidianForgeContractLevel) {
      currentLevel = level;
      const spec = FORGE_CONTRACTS[level];
      contractActive = true;
      strikesDone = 0;
      strikesTotal = spec.strikes;
      masterworks = 0;
      score = 0;
      qualityPct = 0;
      heatPct = 60;
      streak = 0;
      bestStreak = 0;
      cursorPhase = 0;
      callout = { text: `CONTRACT: ${spec.title}!`, color: '#fde047', until: tick + 34 };
      emitProgress();
    },
    pumpBellows() {
      heatPct = Math.min(100, heatPct + 22);
      bellowsTimer = 16;
      spawnSparks(166, 56, '#fde047', 10);
      popups.push({ x: 84, y: 54, text: '+HEAT!', color: '#fb923c', age: 0, maxAge: 28 });
      emitProgress();
      return Math.round(heatPct);
    },
    quenchBlade() {
      heatPct = Math.max(10, heatPct - 20);
      quenchTimer = 18;
      spawnSteam(283, 66, 10);
      popups.push({ x: 283, y: 52, text: '-HEAT STEAM!', color: '#7dd3fc', age: 0, maxAge: 28 });
      emitProgress();
      return Math.round(heatPct);
    },
    strikeAnvil(): ForgeStrikeResult {
      hammerTimer = 14;
      const curNorm = getCursorNorm();
      const dist = Math.abs(curNorm - 0.5);
      const inGold = dist <= 0.085;
      const inAmber = dist <= 0.19;
      const heatCold = heatPct < 40;
      const heatHot = heatPct > 80;
      const heatBandOk = !heatCold && !heatHot;

      let judgment: ForgeStrikeResult['judgment'] = 'slag';
      let pts = 25;
      let qualGain = 4;
      let label = 'SLAG!';
      let col = '#f43f5e';

      const feverMult = streak >= 3 ? 1.2 : 1;
      if (heatCold) {
        judgment = 'cold';
        pts = 20;
        qualGain = 3;
        label = 'TOO COLD! [B]';
        col = '#38bdf8';
        streak = 0;
        spawnSparks(ANVIL_X, ANVIL_Y, '#94a3b8', 6);
      } else if (heatHot) {
        judgment = 'overheat';
        pts = 20;
        qualGain = 3;
        label = 'OVERHEAT! [Q]';
        col = '#ef4444';
        streak = 0;
        shakeTimer = 6;
        spawnSparks(ANVIL_X, ANVIL_Y, '#ef4444', 10);
      } else if (inGold) {
        judgment = 'masterwork';
        streak += 1;
        bestStreak = Math.max(bestStreak, streak);
        pts = Math.round((180 + streak * 25) * feverMult);
        qualGain = (100 / Math.max(4, strikesTotal) + 3.2) * feverMult;
        masterworks += 1;
        label = feverMult > 1 ? 'FEVER MASTERWORK!' : 'MASTERWORK!';
        col = '#fde047';
        shakeTimer = 8;
        flashRing = { x: ANVIL_X, y: ANVIL_Y, color: '#fde047', age: 0 };
        spawnSparks(ANVIL_X, ANVIL_Y, '#fde047', feverMult > 1 ? 24 : 18);
      } else if (inAmber) {
        judgment = 'forged';
        streak += 1;
        bestStreak = Math.max(bestStreak, streak);
        pts = Math.round((115 + streak * 15) * feverMult);
        qualGain = ((100 / Math.max(4, strikesTotal)) * 0.85) * feverMult;
        label = feverMult > 1 ? 'FEVER FORGED!' : 'FORGED!';
        col = '#fb923c';
        shakeTimer = 4;
        flashRing = { x: ANVIL_X, y: ANVIL_Y, color: '#fb923c', age: 0 };
        spawnSparks(ANVIL_X, ANVIL_Y, '#fb923c', 12);
      } else {
        judgment = 'slag';
        streak = 0;
        pts = 30;
        qualGain = 4;
        label = 'GLANCE!';
        col = '#f43f5e';
        spawnSparks(ANVIL_X, ANVIL_Y, '#f97316', 6);
      }

      if (contractActive) {
        score += pts;
        qualityPct = Math.min(100, qualityPct + qualGain);
        strikesDone += 1;
        heatPct = Math.max(12, heatPct - 4);
      } else {
        // Free play demo visual boost
        qualityPct = Math.min(100, (qualityPct + 14) % 101);
      }

      popups.push({ x: ANVIL_X, y: ANVIL_Y - 26, text: label, color: col, age: 0, maxAge: 34 });
      emitProgress();

      const res: ForgeStrikeResult = {
        judgment,
        score,
        qualityPct: Math.round(qualityPct),
        heatPct: Math.round(heatPct),
        streak,
        strikesDone,
        strikesTotal,
        heatBandOk,
        feverActive: streak >= 3,
      };

      if (contractActive && strikesDone >= strikesTotal) {
        finishContract();
      }
      return res;
    },
    triggerForgeBurst(label: string, color = '#fde047') {
      callout = { text: label, color, until: tick + 58 };
      spawnSparks(ANVIL_X, ANVIL_Y, color, 20);
      flashRing = { x: ANVIL_X, y: ANVIL_Y, color, age: 0 };
    },
    stepSimulation(frames = 1) {
      const wasActive = active;
      active = false;
      for (let i = 0; i < frames; i++) {
        renderFrame();
      }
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
