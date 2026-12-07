/**
 * Pokémon Gen 4/5 (Platinum · HGSS · Black & White) Full-Stage Pixel Battle Attack VFX Engine
 *
 * Modular architecture: each signature / bespoke move registers its own multi-phase pixel-art
 * choreography in MOVE_VFX_REGISTRY, making it effortless to craft bespoke animations
 * Pokémon-by-Pokémon (starting with Arceus's complete 4-move kit: Judgment, Hyper Beam, Psychic, Earthquake).
 */

import { sfx } from './sfx';

export interface Vec2 {
  x: number;
  y: number;
}

export interface BattleAttackVfxRequest {
  moveId: string;
  moveType: string;
  attackerSide: 'player' | 'foe';
  attackerSpeciesId?: string;
  effectiveness?: 'super' | 'weak' | 'normal';
  isCrit?: boolean;
  onImpact?: () => void;
}

export interface MoveVfxContext {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  from: Vec2;
  to: Vec2;
  /** Normalized progress 0..1 */
  p: number;
  /** Elapsed milliseconds */
  elapsedMs: number;
  moveType: string;
  attackerSide: 'player' | 'foe';
  attackerSpeciesId?: string;
  isCrit: boolean;
}

export interface MoveVfxDefinition {
  durationMs: number;
  impactAt: number; // normalized 0..1
  quake: 'none' | 'medium' | 'heavy';
  isSelfBuff?: boolean;
  sfxCue:
    | 'judgment'
    | 'hyper_beam'
    | 'psychic'
    | 'earthquake'
    | 'roar_of_time'
    | 'dragon_pulse'
    | 'iron_head'
    | 'spacial_rend'
    | 'surf'
    | 'ice_beam'
    | 'shadow_force'
    | 'shadow_ball'
    | 'crunch'
    | 'blue_flare'
    | 'flamethrower'
    | 'bolt_strike'
    | 'thunderbolt'
    | 'dragon_ascent'
    | 'precipice_blades'
    | 'rock_slide'
    | 'moongeist_beam'
    | 'moonblast'
    | 'sunsteel_strike'
    | 'origin_pulse'
    | 'dark_void'
    | 'psystrike'
    | 'aura_sphere'
    | 'aeroblast'
    | 'glaciate'
    | 'dynamax_cannon'
    | 'collision_course'
    | 'crush_grip'
    | 'luster_purge'
    | 'mist_ball'
    | 'calm_mind'
    | 'electro_shot'
    | 'burning_bulwark'
    | 'headlong_rush'
    | 'surging_strikes'
    | 'razor_shell'
    | 'x_scissor'
    | 'hydro_cannon'
    | 'hydro_pump'
    | 'draco_meteor'
    | 'body_slam'
    | 'dragon_breath'
    | 'metal_claw'
    | 'force_palm'
    | 'quick_attack'
    | 'tackle'
    | 'magical_leaf'
    | 'leaf_blade'
    | 'giga_drain'
    | 'generic';
  render: (c: MoveVfxContext) => void;
}

const LOGICAL_W = 480;
const LOGICAL_H = 270;

const TYPE_VFX_PALETTE: Record<string, { primary: string; bright: string; deep: string }> = {
  Normal: { primary: '#fde047', bright: '#fffbeb', deep: '#ca8a04' },
  Fire: { primary: '#f97316', bright: '#fef08a', deep: '#dc2626' },
  Water: { primary: '#38bdf8', bright: '#e0f2fe', deep: '#1d4ed8' },
  Grass: { primary: '#4ade80', bright: '#dcfce7', deep: '#15803d' },
  Electric: { primary: '#facc15', bright: '#fefce8', deep: '#d97706' },
  Psychic: { primary: '#ec4899', bright: '#fbcfe8', deep: '#7e22ce' },
  Fairy: { primary: '#f472b6', bright: '#fdf2f8', deep: '#db2777' },
  Dragon: { primary: '#6366f1', bright: '#bae6fd', deep: '#312e81' },
  Fighting: { primary: '#ef4444', bright: '#fed7aa', deep: '#991b1b' },
  Steel: { primary: '#cbd5e1', bright: '#ffffff', deep: '#475569' },
  Bug: { primary: '#a3e635', bright: '#ecfccb', deep: '#4d7c0f' },
  Dark: { primary: '#64748b', bright: '#c084fc', deep: '#0f172a' },
  Ghost: { primary: '#a855f7', bright: '#f3e8ff', deep: '#3b0764' },
  Rock: { primary: '#d97706', bright: '#fde68a', deep: '#78350f' },
  Ice: { primary: '#58c8e0', bright: '#e0f2fe', deep: '#0e7490' },
  Ground: { primary: '#c8a048', bright: '#fef3c7', deep: '#78350f' },
  Flying: { primary: '#7898e8', bright: '#eff6ff', deep: '#1e40af' },
  Poison: { primary: '#984098', bright: '#f5d0fe', deep: '#581c87' },
};

// Arceus's 16 Elemental Multitype Plates orbiting the Alpha Creation Wheel
const ARCEUS_PLATE_COLORS = [
  '#ef4444', // Flame
  '#38bdf8', // Splash
  '#22c55e', // Meadow
  '#facc15', // Zap
  '#ec4899', // Mind
  '#6366f1', // Draco
  '#a855f7', // Spooky
  '#cbd5e1', // Iron
  '#f472b6', // Pixie
  '#d97706', // Earth
  '#dc2626', // Fist
  '#9333ea', // Toxic
  '#67e8f9', // Icicle
  '#60a5fa', // Sky
  '#a16207', // Stone
  '#475569', // Dread
];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - clamp01(t), 3);
}

function easeInQuad(t: number): number {
  const c = clamp01(t);
  return c * c;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Draws a crisp pixel-aligned 4-point star flare (classic Gen 4/5 sparkle) */
function drawPixelStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string,
  coreColor = '#ffffff'
) {
  const x = Math.round(cx);
  const y = Math.round(cy);
  const r = Math.max(2, Math.round(radius));
  const arm = Math.max(2, Math.round(r * 0.28));
  ctx.fillStyle = color;
  ctx.fillRect(x - r, y - Math.floor(arm / 2), r * 2, arm);
  ctx.fillRect(x - Math.floor(arm / 2), y - r, arm, r * 2);
  // Diagonal inner diamond
  const d = Math.max(2, Math.round(r * 0.45));
  ctx.fillRect(x - d, y - d, d * 2, d * 2);
  ctx.fillStyle = coreColor;
  const c = Math.max(2, Math.round(r * 0.26));
  ctx.fillRect(x - c, y - c, c * 2, c * 2);
}

/** Draws a crisp pixel circle/orb with outer glow, mid ring, and specular core */
function drawPixelOrb(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  outer: string,
  mid: string,
  core = '#ffffff'
) {
  if (r <= 0.5) return;
  const x = Math.round(cx);
  const y = Math.round(cy);
  ctx.save();
  ctx.globalAlpha *= 0.35;
  ctx.fillStyle = outer;
  ctx.beginPath();
  ctx.arc(x, y, Math.round(r * 1.45), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = mid;
  ctx.beginPath();
  ctx.arc(x, y, Math.round(r), 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(x, y, Math.max(1, Math.round(r * 0.56)), 0, Math.PI * 2);
  ctx.fill();
}

// ═══════════════════════════════════════════════════════════════════════════
// ARCEUS SIGNATURE & FULL 4-MOVE KIT (JUDGMENT · HYPER BEAM · PSYCHIC · EARTHQUAKE)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * 1. JUDGMENT (Arceus's Signature Move)
 *    Phase 1 (0.00–0.32): Alpha Indigo Cosmos dims stage + 16-Plate Golden Creation Wheel
 *                         spins around Arceus as golden starlight converges into an Alpha Core.
 *    Phase 2 (0.32–0.56): Blazing Alpha Orb shoots skyward and detonates into a Sacred Golden
 *                         Sky Halo + 8-Point Celestial Sigil, splitting into 9 spears of light.
 *    Phase 3 (0.56–0.85): 9 Golden-White Meteors rain down onto the defender + 3 towering
 *                         pillars of Divine Alpha Light erupt with double shockwave rings.
 *    Phase 4 (0.85–1.00): Starlight afterglow & rising prismatic sparkles.
 */
function renderJudgmentVfx({ ctx, w, h, from, to, p }: MoveVfxContext) {
  // 1. Sacred Alpha Cosmos backdrop tint (fades in smoothly, peaks during meteor rain, fades out)
  const cosmosAlpha =
    p < 0.14
      ? (p / 0.14) * 0.68
      : p < 0.84
        ? 0.68
        : Math.max(0, (1 - p) / 0.16) * 0.68;

  if (cosmosAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = cosmosAlpha;
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#07061a');
    bgGrad.addColorStop(0.55, '#191242');
    bgGrad.addColorStop(1, '#261a36');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Golden-white pixel cosmos stars
    for (let i = 0; i < 42; i++) {
      const sx = (i * 89 + 23) % w;
      const sy = (i * 53 + 11) % (h - 28);
      const twinkle = Math.sin(p * 26 + i * 1.9);
      if (twinkle > -0.2) {
        ctx.fillStyle = i % 3 === 0 ? '#fde047' : i % 5 === 0 ? '#bae6fd' : '#ffffff';
        const sz = i % 6 === 0 ? 3 : 2;
        ctx.fillRect(sx, sy, sz, sz);
      }
    }
    ctx.restore();
  }

  const coreOriginX = from.x;
  const coreOriginY = from.y - 20;
  const zenithX = lerp(from.x, to.x, 0.72);
  const zenithY = 30;

  // 2. PHASE 1 (0.00 -> 0.40): Arceus's 16-Plate Golden Creation Wheel & Converging Motes
  if (p < 0.44) {
    const t1 = clamp01(p / 0.32);
    const fadeOut = p > 0.32 ? 1 - (p - 0.32) / 0.12 : 1;
    const wheelRadiusX = lerp(16, 46, easeOutCubic(t1));
    const wheelRadiusY = wheelRadiusX * 0.42;
    const spin = p * 9.5;

    ctx.save();
    ctx.globalAlpha = clamp01(t1 * 1.8) * fadeOut;

    // Outer & inner golden Alpha Wheel rings
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(from.x, from.y - 6, wheelRadiusX, wheelRadiusY, -0.14, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#fef9c3';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(from.x, from.y - 6, wheelRadiusX * 0.72, wheelRadiusY * 0.72, -0.14, 0, Math.PI * 2);
    ctx.stroke();

    // 4 Cardinal golden cross-spikes of Arceus's wheel
    for (let k = 0; k < 4; k++) {
      const ang = spin + (k * Math.PI) / 2;
      const gx = from.x + Math.cos(ang) * (wheelRadiusX + 6);
      const gy = from.y - 6 + Math.sin(ang) * (wheelRadiusY + 4);
      drawPixelStar(ctx, gx, gy, 5, '#fde047', '#ffffff');
    }

    // 16 Elemental Multitype Plate gems orbiting Arceus
    for (let i = 0; i < ARCEUS_PLATE_COLORS.length; i++) {
      const ang = spin * 1.15 + (i / ARCEUS_PLATE_COLORS.length) * Math.PI * 2;
      const px = Math.round(from.x + Math.cos(ang) * wheelRadiusX);
      const py = Math.round(from.y - 6 + Math.sin(ang) * wheelRadiusY);
      ctx.fillStyle = '#222633';
      ctx.fillRect(px - 3, py - 3, 6, 6);
      ctx.fillStyle = ARCEUS_PLATE_COLORS[i];
      ctx.fillRect(px - 2, py - 2, 4, 4);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px - 1, py - 1, 2, 1);
    }

    // Inward spiraling starlight motes feeding the Alpha Core
    for (let m = 0; m < 18; m++) {
      const mt = (t1 * 1.6 + m / 18) % 1;
      const dist = lerp(58, 4, easeInQuad(mt));
      const ang = m * 2.1 + p * 12;
      const mx = Math.round(coreOriginX + Math.cos(ang) * dist);
      const my = Math.round(coreOriginY + Math.sin(ang) * dist * 0.7);
      ctx.fillStyle = m % 2 === 0 ? '#fef08a' : '#ffffff';
      ctx.fillRect(mx, my, 3, 3);
    }

    // Growing Alpha Core Orb above Arceus before launch
    if (p < 0.34) {
      const orbR = lerp(4, 15, easeOutCubic(t1));
      drawPixelOrb(ctx, coreOriginX, coreOriginY, orbR, '#f59e0b', '#fde047', '#ffffff');
      drawPixelStar(ctx, coreOriginX, coreOriginY, orbR * 1.45, '#fef08a', '#ffffff');
    }
    ctx.restore();
  }

  // 3. PHASE 2 (0.31 -> 0.56): Ascending Alpha Beam & Sacred Sky Sigil Split
  if (p >= 0.31 && p < 0.62) {
    const ascendT = clamp01((p - 0.31) / 0.16);
    if (p < 0.5) {
      const bx = lerp(coreOriginX, zenithX, easeOutCubic(ascendT));
      const by = lerp(coreOriginY, zenithY, easeOutCubic(ascendT));

      // Glowing golden comet trail from Arceus up to the heavens
      ctx.save();
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(coreOriginX, coreOriginY);
      ctx.lineTo(bx, by);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(coreOriginX, coreOriginY);
      ctx.lineTo(bx, by);
      ctx.stroke();

      drawPixelOrb(ctx, bx, by, 13, '#f59e0b', '#fde047', '#ffffff');
      drawPixelStar(ctx, bx, by, 20, '#fef08a', '#ffffff');
      ctx.restore();
    }

    // Zenith Supernova Halo & Splitting Celestial Sigil (0.44 -> 0.62)
    if (p >= 0.44) {
      const sigT = clamp01((p - 0.44) / 0.14);
      const sigFade = p > 0.56 ? 1 - (p - 0.56) / 0.06 : 1;
      const ringRx = lerp(12, 76, easeOutCubic(sigT));
      const ringRy = ringRx * 0.28;

      ctx.save();
      ctx.globalAlpha = sigFade;
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(zenithX, zenithY, ringRx, ringRy, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(zenithX, zenithY, ringRx * 0.65, ringRy * 0.65, 0, 0, Math.PI * 2);
      ctx.stroke();

      drawPixelStar(ctx, zenithX, zenithY, lerp(18, 30, sigT), '#fde047', '#ffffff');
      ctx.restore();
    }
  }

  // 4. PHASE 3 (0.54 -> 0.94): Cataclysmic Rain of 9 Golden Judgment Spears + 3 Divine Pillars
  if (p >= 0.54) {
    const spears = [
      { ox: -52, oy: -6, delay: 0.00, targetDx: -28, targetDy: -6 },
      { ox: 48, oy: -4, delay: 0.02, targetDx: 26, targetDy: -4 },
      { ox: -24, oy: -10, delay: 0.04, targetDx: -12, targetDy: 4 },
      { ox: 26, oy: -8, delay: 0.05, targetDx: 14, targetDy: 2 },
      { ox: 0, oy: -12, delay: 0.065, targetDx: 0, targetDy: 0 }, // Central main spear!
      { ox: -40, oy: 2, delay: 0.08, targetDx: -18, targetDy: 10 },
      { ox: 42, oy: 2, delay: 0.095, targetDx: 20, targetDy: 8 },
      { ox: -14, oy: -4, delay: 0.11, targetDx: -6, targetDy: -10 },
      { ox: 14, oy: -4, delay: 0.125, targetDx: 8, targetDy: -8 },
    ];

    for (let i = 0; i < spears.length; i++) {
      const sp = spears[i];
      const startP = 0.54 + sp.delay;
      const localT = (p - startP) / 0.14;
      if (localT < 0 || localT > 1.35) continue;

      const sx = zenithX + sp.ox;
      const sy = zenithY + sp.oy;
      const ex = to.x + sp.targetDx;
      const ey = to.y + sp.targetDy;

      if (localT <= 1) {
        const travel = easeInQuad(localT);
        const cx = lerp(sx, ex, travel);
        const cy = lerp(sy, ey, travel);
        const tailT = Math.max(0, travel - 0.36);
        const tx = lerp(sx, ex, tailT);
        const ty = lerp(sy, ey, tailT);

        ctx.save();
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = i === 4 ? 9 : 6;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(cx, cy);
        ctx.stroke();

        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = i === 4 ? 5 : 3;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(cx, cy);
        ctx.stroke();

        drawPixelOrb(ctx, cx, cy, i === 4 ? 9 : 6, '#facc15', '#fef08a', '#ffffff');
        ctx.restore();
      } else {
        // Mini burst on each spear impact
        const burstT = clamp01((localT - 1) / 0.35);
        ctx.save();
        ctx.globalAlpha = 1 - burstT;
        drawPixelStar(ctx, ex, ey, lerp(10, 22, burstT), '#fde047', '#ffffff');
        ctx.restore();
      }
    }

    // Towering Divine Alpha Light Pillars erupting from the target platform (0.62 -> 0.92)
    if (p >= 0.62 && p < 0.94) {
      const pilT = clamp01((p - 0.62) / 0.32);
      const pilFade = pilT < 0.25 ? pilT / 0.25 : 1 - (pilT - 0.25) / 0.75;
      const mainW = Math.round(lerp(18, 42, Math.sin(pilT * Math.PI)));

      ctx.save();
      ctx.globalAlpha = clamp01(pilFade) * 0.92;

      // Side sacred columns
      for (const side of [-1, 1]) {
        const cx = Math.round(to.x + side * 26);
        const sw = Math.max(4, Math.round(mainW * 0.42));
        ctx.fillStyle = 'rgba(250, 204, 21, 0.55)';
        ctx.fillRect(cx - Math.floor(sw / 2) - 3, 0, sw + 6, to.y + 18);
        ctx.fillStyle = '#fef9c3';
        ctx.fillRect(cx - Math.floor(sw / 2), 0, sw, to.y + 18);
      }

      // Main blinding central column of Judgment
      ctx.fillStyle = 'rgba(245, 158, 11, 0.48)';
      ctx.fillRect(Math.round(to.x - mainW * 0.75), 0, Math.round(mainW * 1.5), to.y + 22);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(Math.round(to.x - mainW * 0.45), 0, Math.round(mainW * 0.9), to.y + 22);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(to.x - mainW * 0.22), 0, Math.max(4, Math.round(mainW * 0.44)), to.y + 22);

      // Expanding double concentric golden shockwave rings on the target platform
      const ring1Rx = lerp(12, 86, easeOutCubic(pilT));
      const ring1Ry = ring1Rx * 0.32;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(to.x, to.y + 14, ring1Rx, ring1Ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      const ring2Rx = lerp(6, 56, easeOutCubic(pilT));
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(to.x, to.y + 14, ring2Rx, ring2Rx * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Radiating prismatic starlight embers
      for (let e = 0; e < 24; e++) {
        const ang = (e / 24) * Math.PI * 2 + pilT * 1.5;
        const dist = lerp(8, 74, easeOutCubic(pilT)) * (0.65 + (e % 3) * 0.2);
        const ex = Math.round(to.x + Math.cos(ang) * dist);
        const ey = Math.round(to.y + Math.sin(ang) * dist * 0.65 - pilT * 18);
        ctx.fillStyle = e % 3 === 0 ? '#ffffff' : e % 2 === 0 ? '#fde047' : ARCEUS_PLATE_COLORS[e % ARCEUS_PLATE_COLORS.length];
        ctx.fillRect(ex, ey, 3, 3);
      }
      ctx.restore();
    }

    // Blinding peak flash at exact impact moment (0.62 -> 0.72)
    if (p >= 0.62 && p < 0.73) {
      const fT = (p - 0.62) / 0.11;
      ctx.save();
      ctx.globalAlpha = Math.sin(fT * Math.PI) * 0.72;
      ctx.fillStyle = '#fffbeb';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }
}

/**
 * 2. HYPER BEAM (Arceus Move #2)
 *    Phase 1 (0.00–0.36): Imploding golden-orange plasma charge core at attacker.
 *    Phase 2 (0.36–0.82): Massive multi-layered pulsing laser cannon with double-helix plasma ribbons
 *                         and shock-rings blasting from Attacker -> Defender.
 *    Phase 3 (0.82–1.00): Beam pinch-out & rising scorch embers.
 */
function renderHyperBeamVfx({ ctx, w, h, from, to, p }: MoveVfxContext) {
  const dimAlpha =
    p < 0.15 ? (p / 0.15) * 0.46 : p < 0.82 ? 0.46 : Math.max(0, (1 - p) / 0.18) * 0.46;
  if (dimAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = dimAlpha;
    ctx.fillStyle = '#140c24';
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.max(1, Math.hypot(dx, dy));
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;

  // Phase 1: Charge-up orb & imploding arcs
  if (p < 0.42) {
    const t = clamp01(p / 0.36);
    const r = lerp(3, 17, easeOutCubic(t));
    ctx.save();
    for (let i = 0; i < 16; i++) {
      const it = (t * 1.8 + i / 16) % 1;
      const dist = lerp(52, 6, easeInQuad(it));
      const ang = (i / 16) * Math.PI * 2 + p * 10;
      const px = Math.round(from.x + Math.cos(ang) * dist);
      const py = Math.round(from.y + Math.sin(ang) * dist);
      ctx.fillStyle = i % 2 === 0 ? '#fb923c' : '#fef08a';
      ctx.fillRect(px, py, 3, 3);
    }
    drawPixelOrb(ctx, from.x, from.y, r, '#ef4444', '#facc15', '#ffffff');
    drawPixelStar(ctx, from.x, from.y, r * 1.3, '#fef08a', '#ffffff');
    ctx.restore();
  }

  // Phase 2 & 3: Pulsing Full-Stage Hyper Beam
  if (p >= 0.34) {
    const beamT = clamp01((p - 0.34) / 0.66);
    const reach = clamp01((p - 0.34) / 0.14);
    const pinch = p > 0.8 ? 1 - (p - 0.8) / 0.2 : 1;
    const pulse = 1 + Math.sin(p * 75) * 0.18;
    const endX = lerp(from.x, to.x, easeOutCubic(reach));
    const endY = lerp(from.y, to.y, easeOutCubic(reach));

    ctx.save();
    ctx.lineCap = 'round';

    // Outer crimson-orange glow
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.72)';
    ctx.lineWidth = Math.max(2, 26 * pulse * pinch);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Mid incandescent gold layer
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = Math.max(2, 16 * pulse * pinch);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Inner blinding white plasma core
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1.5, 8 * pulse * pinch);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Double helical energy ribbons spiraling down the beam
    for (const sign of [-1, 1]) {
      ctx.strokeStyle = sign === 1 ? '#fef08a' : '#fb923c';
      ctx.lineWidth = Math.max(1.5, 3 * pinch);
      ctx.beginPath();
      const steps = 22;
      for (let s = 0; s <= steps; s++) {
        const frac = (s / steps) * reach;
        const wave = Math.sin(frac * 18 - p * 45) * 12 * sign * pinch;
        const bx = from.x + dx * frac + nx * wave;
        const by = from.y + dy * frac + ny * wave;
        if (s === 0) ctx.moveTo(bx, by);
        else ctx.lineTo(bx, by);
      }
      ctx.stroke();
    }

    // Traveling shock rings along the beam
    for (let r = 0; r < 4; r++) {
      const rf = (beamT * 2.4 + r * 0.25) % 1;
      if (rf > reach) continue;
      const rx = from.x + dx * rf;
      const ry = from.y + dy * rf;
      ctx.strokeStyle = '#fef9c3';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(rx, ry, 6 * pinch, 15 * pinch, Math.atan2(dy, dx), 0, Math.PI * 2);
      ctx.stroke();
    }

    // Muzzle blast + target impact fireball
    drawPixelOrb(ctx, from.x, from.y, 14 * pinch, '#f97316', '#fde047', '#ffffff');
    if (reach >= 0.85) {
      const impR = (18 + Math.sin(p * 65) * 4) * pinch;
      drawPixelOrb(ctx, to.x, to.y, impR, '#ef4444', '#facc15', '#ffffff');
      drawPixelStar(ctx, to.x, to.y, impR * 1.5, '#fef08a', '#ffffff');

      // Flying radial impact sparks
      for (let k = 0; k < 14; k++) {
        const ang = (k / 14) * Math.PI * 2 + p * 7;
        const dist = 12 + ((beamT * 90 + k * 9) % 44);
        const sx = Math.round(to.x + Math.cos(ang) * dist);
        const sy = Math.round(to.y + Math.sin(ang) * dist);
        ctx.fillStyle = k % 2 === 0 ? '#ffffff' : '#fb923c';
        ctx.fillRect(sx, sy, 3, 3);
      }
    }
    ctx.restore();

    if (p >= 0.47 && p < 0.56) {
      ctx.save();
      ctx.globalAlpha = Math.sin(((p - 0.47) / 0.09) * Math.PI) * 0.48;
      ctx.fillStyle = '#fef9c3';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }
}

/**
 * 3. PSYCHIC (Arceus Move #3)
 *    Phase 1 (0.00–0.42): Expanding magenta-cyan telekinetic wave rings race from Attacker -> Defender.
 *    Phase 2 (0.42–0.84): Chromatic horizontal distortion bands + rotating violet prism diamonds crush target.
 *    Phase 3 (0.84–1.00): Radiant psychic shockwave echo fades cleanly.
 */
function renderPsychicVfx({ ctx, w, h, from, to, p }: MoveVfxContext) {
  const auraAlpha =
    p < 0.16 ? (p / 0.16) * 0.36 : p < 0.82 ? 0.36 : Math.max(0, (1 - p) / 0.18) * 0.36;
  if (auraAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = auraAlpha;
    const g = ctx.createRadialGradient(to.x, to.y, 10, to.x, to.y, 220);
    g.addColorStop(0, '#c026d3');
    g.addColorStop(0.55, '#4c1d95');
    g.addColorStop(1, '#1e1036');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // Traveling concentric telekinetic rings (0.00 -> 0.56)
  for (let i = 0; i < 6; i++) {
    const lt = (p - i * 0.065) / 0.42;
    if (lt < 0 || lt > 1) continue;
    const x = lerp(from.x, to.x, easeOutCubic(lt));
    const y = lerp(from.y, to.y, easeOutCubic(lt));
    const rad = lerp(10, 34, lt);
    ctx.save();
    ctx.globalAlpha = Math.sin(lt * Math.PI) * 0.92;
    ctx.strokeStyle = i % 2 === 0 ? '#f472b6' : '#38bdf8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, rad * 0.72, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Target distortion cage & crushing diamond waves (0.38 -> 0.96)
  if (p >= 0.38) {
    const dt = clamp01((p - 0.38) / 0.58);
    const fade = dt < 0.7 ? 1 : 1 - (dt - 0.7) / 0.3;

    ctx.save();
    ctx.globalAlpha = fade;

    // Chromatic horizontal warp scan-bars across target
    for (let row = -5; row <= 5; row++) {
      const waveX = Math.sin(p * 42 + row * 1.1) * 14 * fade;
      const bw = 54 - Math.abs(row) * 4;
      const by = Math.round(to.y + row * 7);
      ctx.fillStyle = row % 2 === 0 ? 'rgba(244, 114, 182, 0.52)' : 'rgba(56, 189, 248, 0.46)';
      ctx.fillRect(Math.round(to.x - bw / 2 + waveX), by, bw, 3);
    }

    // 3 Nested rotating psychic diamond frames crushing inward then popping
    for (let d = 0; d < 3; d++) {
      const sz = dt < 0.32 ? lerp(48 - d * 10, 14 + d * 4, easeInQuad(dt / 0.32)) : lerp(14 + d * 4, 60 + d * 8, (dt - 0.32) / 0.68);
      const rot = p * (d % 2 === 0 ? 5 : -6) + d;
      ctx.save();
      ctx.translate(to.x, to.y);
      ctx.rotate(rot);
      ctx.strokeStyle = d === 0 ? '#f472b6' : d === 1 ? '#c084fc' : '#67e8f9';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(-sz / 2, -sz / 2, sz, sz);
      ctx.restore();
    }

    if (dt >= 0.25 && dt <= 0.62) {
      drawPixelStar(ctx, to.x, to.y, lerp(14, 28, Math.sin(((dt - 0.25) / 0.37) * Math.PI)), '#f472b6', '#ffffff');
    }
    ctx.restore();
  }
}

/**
 * 4. EARTHQUAKE (Arceus Move #4)
 *    Phase 1 (0.00–0.24): Stomp shock-ring beneath attacker hooves.
 *    Phase 2 (0.24–0.84): Jagged glowing ground fault races across turf + 6 erupting pixel stone
 *                         spires & flying boulders slam the defender's platform.
 *    Phase 3 (0.84–1.00): Dust clouds drift and settle.
 */
function renderEarthquakeVfx({ ctx, from, to, p }: MoveVfxContext) {
  const groundFromY = from.y + 18;
  const groundToY = to.y + 18;

  // Phase 1: Stomp shockwave ring beneath attacker
  if (p < 0.34) {
    const st = clamp01(p / 0.34);
    ctx.save();
    ctx.globalAlpha = 1 - st;
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(from.x, groundFromY, lerp(12, 54, easeOutCubic(st)), lerp(5, 18, easeOutCubic(st)), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Phase 2 & 3: Jagged fault fissure racing from attacker to defender
  if (p >= 0.16) {
    const ft = clamp01((p - 0.16) / 0.34);
    const fade = p > 0.78 ? Math.max(0, 1 - (p - 0.78) / 0.22) : 1;

    ctx.save();
    ctx.globalAlpha = fade;
    const segs = 10;
    const visibleSegs = Math.max(1, Math.floor(segs * ft));

    const drawCrack = (stroke: string, width: number, yOff = 0) => {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.beginPath();
      for (let s = 0; s <= visibleSegs; s++) {
        const f = s / segs;
        const zig = s === 0 || s === segs ? 0 : (s % 2 === 0 ? 1 : -1) * 9;
        const cx = lerp(from.x, to.x, f) + zig * 0.4;
        const cy = lerp(groundFromY, groundToY, f) + zig + yOff;
        if (s === 0) ctx.moveTo(cx, cy);
        else ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    };
    drawCrack('#f59e0b', 8, 1);
    drawCrack('#451a03', 4, 0);

    // 6 Erupting jagged pixel stone pillars along path & surging under target
    const pillars = [
      { f: 0.32, dx: -6, w: 12, maxH: 26, delay: 0.22 },
      { f: 0.56, dx: 8, w: 14, maxH: 34, delay: 0.30 },
      { f: 0.78, dx: -10, w: 16, maxH: 42, delay: 0.38 },
      { f: 1.0, dx: -26, w: 16, maxH: 48, delay: 0.44 },
      { f: 1.0, dx: 0, w: 22, maxH: 64, delay: 0.46 }, // Central towering spire!
      { f: 1.0, dx: 26, w: 16, maxH: 50, delay: 0.49 },
    ];

    for (const pil of pillars) {
      const pt = (p - pil.delay) / 0.38;
      if (pt < 0 || pt > 1.2) continue;
      const rise = pt < 0.28 ? easeOutCubic(pt / 0.28) : pt < 0.75 ? 1 : Math.max(0, 1 - (pt - 0.75) / 0.45);
      const ph = Math.round(pil.maxH * rise);
      if (ph < 3) continue;

      const px = Math.round(lerp(from.x, to.x, pil.f) + pil.dx);
      const py = Math.round(lerp(groundFromY, groundToY, pil.f));
      const hw = Math.floor(pil.w / 2);

      // Dark pixel outline + lit ochre left face + deep umber shadow face
      ctx.fillStyle = '#222633';
      ctx.fillRect(px - hw - 2, py - ph - 2, pil.w + 4, ph + 3);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(px - hw, py - ph, pil.w, ph);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(px - hw, py - ph, Math.max(3, Math.floor(pil.w * 0.42)), ph);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(px + Math.floor(pil.w * 0.15), py - ph + 4, Math.max(3, Math.floor(pil.w * 0.35)), Math.max(0, ph - 4));
      // Cracked peak cap
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(px - hw + 2, py - ph, Math.max(3, pil.w - 6), 3);
    }

    // Flying pixel rocks & sand dust plumes at target impact (0.45 -> 0.96)
    if (p >= 0.45) {
      const bt = clamp01((p - 0.45) / 0.51);
      for (let r = 0; r < 18; r++) {
        const vx = ((r % 9) - 4) * 14;
        const peakY = 26 + (r % 4) * 14;
        const rx = Math.round(to.x + vx * bt);
        const ry = Math.round(groundToY - Math.sin(bt * Math.PI) * peakY - bt * 8);
        ctx.fillStyle = r % 3 === 0 ? '#fde68a' : r % 2 === 0 ? '#b45309' : '#78350f';
        const sz = r % 4 === 0 ? 5 : 3;
        ctx.fillRect(rx, ry, sz, sz);
      }
      // Expanding seismic shockwave ring
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(to.x, groundToY, lerp(14, 82, easeOutCubic(bt)), lerp(5, 24, easeOutCubic(bt)), 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

/**
 * Default crisp elemental projectile + impact burst for moves not yet individually customized.
 * Keeps every battle turn visually responsive while we craft bespoke Pokémon move sets one by one!
 */
function renderDefaultTypeAttackVfx({ ctx, from, to, p, moveType }: MoveVfxContext) {
  const pal = TYPE_VFX_PALETTE[moveType] || TYPE_VFX_PALETTE.Normal;

  if (p < 0.62) {
    const t = clamp01(p / 0.58);
    const x = lerp(from.x, to.x, easeInQuad(t));
    const y = lerp(from.y, to.y, easeInQuad(t)) - Math.sin(t * Math.PI) * 18;
    const tailT = Math.max(0, t - 0.25);
    const tx = lerp(from.x, to.x, easeInQuad(tailT));
    const ty = lerp(from.y, to.y, easeInQuad(tailT)) - Math.sin(tailT * Math.PI) * 18;

    ctx.save();
    ctx.strokeStyle = pal.primary;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(x, y);
    ctx.stroke();

    drawPixelOrb(ctx, x, y, 10, pal.deep, pal.primary, pal.bright);
    drawPixelStar(ctx, x, y, 14, pal.bright, '#ffffff');
    ctx.restore();
  }

  if (p >= 0.52) {
    const bt = clamp01((p - 0.52) / 0.48);
    ctx.save();
    ctx.globalAlpha = 1 - bt;
    ctx.strokeStyle = pal.primary;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(to.x, to.y, lerp(8, 44, easeOutCubic(bt)), 0, Math.PI * 2);
    ctx.stroke();

    drawPixelStar(ctx, to.x, to.y, lerp(14, 26, bt), pal.bright, '#ffffff');

    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2 + bt;
      const dist = lerp(6, 42, easeOutCubic(bt));
      const sx = Math.round(to.x + Math.cos(ang) * dist);
      const sy = Math.round(to.y + Math.sin(ang) * dist);
      ctx.fillStyle = i % 2 === 0 ? pal.bright : pal.primary;
      ctx.fillRect(sx, sy, 3, 3);
    }
    ctx.restore();
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// DIALGA SIGNATURE & FULL 4-MOVE KIT (ROAR OF TIME · DRAGON PULSE · IRON HEAD · EARTHQUAKE)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * 5. ROAR OF TIME (Dialga's Signature Move)
 *    Phase 1 (0.00–0.36): Battlefield freezes into a Chrono Sapphire Void as a giant rotating
 *                         Celestial Clock Face (12 diamond hour marks + backwards-spinning hands)
 *                         awakens around Dialga and charges its chest diamond core.
 *    Phase 2 (0.34–0.78): Colossal cobalt-cyan Temporal Distortion Cannon blasts from Dialga -> Foe
 *                         with 6 expanding elliptical clock-gear rift rings slicing through space-time.
 *    Phase 3 (0.56–1.00): Time-Glass Shatter detonation at target with jagged radial temporal cracks,
 *                         double chrono-gear shockwaves, and briefly rewinding diamond shards.
 */
function renderRoarOfTimeVfx({ ctx, w, h, from, to, p }: MoveVfxContext) {
  // 1. Deep Chrono Sapphire-Teal Temporal Void backdrop
  const voidAlpha =
    p < 0.14
      ? (p / 0.14) * 0.68
      : p < 0.84
        ? 0.68
        : Math.max(0, (1 - p) / 0.16) * 0.68;

  if (voidAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = voidAlpha;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#030817');
    bg.addColorStop(0.5, '#0b1e3d');
    bg.addColorStop(1, '#092e4a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle glowing horizontal time-warp scanlines
    ctx.fillStyle = 'rgba(56, 189, 248, 0.12)';
    for (let y = 6; y < h; y += 12) {
      const drift = Math.round(Math.sin(p * 18 + y * 0.1) * 8);
      ctx.fillRect(drift, y, w, 2);
    }

    // Floating cyan chronon diamond motes (briefly freeze & rewind after p > 0.78!)
    for (let i = 0; i < 34; i++) {
      const timeDir = p > 0.78 ? 0.78 - (p - 0.78) * 1.4 : p;
      const sx = ((i * 97 + Math.round(timeDir * 50)) % w + w) % w;
      const sy = (i * 47 + 13) % (h - 24);
      ctx.fillStyle = i % 3 === 0 ? '#e0f2fe' : i % 2 === 0 ? '#38bdf8' : '#818cf8';
      ctx.fillRect(sx, sy, i % 5 === 0 ? 3 : 2, i % 5 === 0 ? 3 : 2);
    }
    ctx.restore();
  }

  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const angle = Math.atan2(dy, dx);

  // 2. PHASE 1 (0.00 -> 0.48): Giant Celestial Clock Face around Dialga
  if (p < 0.5) {
    const t1 = clamp01(p / 0.34);
    const fadeOut = p > 0.36 ? Math.max(0, 1 - (p - 0.36) / 0.14) : 1;
    const clockR = lerp(14, 48, easeOutCubic(t1));

    ctx.save();
    ctx.globalAlpha = clamp01(t1 * 1.8) * fadeOut;

    // Outer metallic sapphire clock ring + inner bezel
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(from.x, from.y, clockR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(from.x, from.y, clockR * 0.78, 0, Math.PI * 2);
    ctx.stroke();

    // 12 Crisp Glowing Diamond Hour-Tick Marks
    for (let hIdx = 0; hIdx < 12; hIdx++) {
      const a = (hIdx / 12) * Math.PI * 2 - Math.PI / 2;
      const r1 = clockR * (hIdx % 3 === 0 ? 0.72 : 0.82);
      const r2 = clockR * 0.96;
      ctx.strokeStyle = hIdx % 3 === 0 ? '#ffffff' : '#7dd3fc';
      ctx.lineWidth = hIdx % 3 === 0 ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.moveTo(from.x + Math.cos(a) * r1, from.y + Math.sin(a) * r1);
      ctx.lineTo(from.x + Math.cos(a) * r2, from.y + Math.sin(a) * r2);
      ctx.stroke();
    }

    // Minute & Hour Hands spinning rapidly counter-clockwise, then locking upright at 12:00!
    const handSpin = p < 0.3 ? (1 - p / 0.3) * Math.PI * 6 : 0;
    const minAng = -Math.PI / 2 - handSpin;
    const hrAng = -Math.PI / 2 - handSpin * 0.35;

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(from.x + Math.cos(minAng) * (clockR * 0.7), from.y + Math.sin(minAng) * (clockR * 0.7));
    ctx.stroke();

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(from.x + Math.cos(hrAng) * (clockR * 0.46), from.y + Math.sin(hrAng) * (clockR * 0.46));
    ctx.stroke();

    // Dialga's Diamond Chest Core gathering inward chronon streams
    for (let m = 0; m < 16; m++) {
      const mt = (t1 * 1.7 + m / 16) % 1;
      const dist = lerp(56, 5, easeInQuad(mt));
      const ang = m * 1.9 - p * 11;
      ctx.fillStyle = m % 2 === 0 ? '#e0f2fe' : '#38bdf8';
      ctx.fillRect(Math.round(from.x + Math.cos(ang) * dist), Math.round(from.y + Math.sin(ang) * dist), 3, 3);
    }

    const coreR = lerp(4, 15, easeOutCubic(t1));
    drawPixelOrb(ctx, from.x, from.y, coreR, '#2563eb', '#38bdf8', '#ffffff');
    drawPixelStar(ctx, from.x, from.y, coreR * 1.35, '#bae6fd', '#ffffff');
    ctx.restore();
  }

  // 3. PHASE 2 (0.33 -> 0.80): Colossal Temporal Distortion Blast + 6 Clock-Rift Rings
  if (p >= 0.33 && p < 0.86) {
    const reach = clamp01((p - 0.33) / 0.18);
    const pinch = p > 0.72 ? Math.max(0, 1 - (p - 0.72) / 0.14) : 1;
    const pulse = 1 + Math.sin(p * 68) * 0.16;
    const ex = lerp(from.x, to.x, easeOutCubic(reach));
    const ey = lerp(from.y, to.y, easeOutCubic(reach));

    ctx.save();
    ctx.lineCap = 'round';

    // Deep indigo-cobalt outer warp beam
    ctx.strokeStyle = 'rgba(37, 99, 235, 0.72)';
    ctx.lineWidth = Math.max(2, 30 * pulse * pinch);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    // Electric diamond-cyan mid stream
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = Math.max(2, 18 * pulse * pinch);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    // Blinding ice-white temporal core
    ctx.strokeStyle = '#f0f9ff';
    ctx.lineWidth = Math.max(1.5, 8 * pulse * pinch);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    // 6 Elliptical Clock-Gear Rift Rings slicing forward along the beam
    for (let r = 0; r < 6; r++) {
      const rf = ((p - 0.33) * 2.5 + r * 0.17) % 1;
      if (rf > reach) continue;
      const rx = from.x + dx * rf;
      const ry = from.y + dy * rf;
      const ringSize = lerp(12, 24, rf) * pinch;

      ctx.strokeStyle = r % 2 === 0 ? '#bae6fd' : '#818cf8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(rx, ry, ringSize * 0.38, ringSize, angle, 0, Math.PI * 2);
      ctx.stroke();
    }

    drawPixelOrb(ctx, from.x, from.y, 13 * pinch, '#1d4ed8', '#38bdf8', '#ffffff');
    ctx.restore();
  }

  // 4. PHASE 3 (0.52 -> 1.00): Time-Glass Shatter Impact, Radial Cracks & Rewinding Shards
  if (p >= 0.52) {
    const it = clamp01((p - 0.52) / 0.48);
    const fade = it < 0.68 ? 1 : Math.max(0, 1 - (it - 0.68) / 0.32);

    ctx.save();
    ctx.globalAlpha = fade;

    // Fractured Temporal Sphere engulfing target
    const sphereR = it < 0.25 ? lerp(10, 38, easeOutCubic(it / 0.25)) : lerp(38, 54, (it - 0.25) / 0.75);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.beginPath();
    ctx.arc(to.x, to.y, sphereR, 0, Math.PI * 2);
    ctx.fill();

    // Jagged Time-Glass Fracture Cracks radiating from target
    const crackAngles = [0.2, 0.95, 1.75, 2.5, 3.35, 4.1, 4.95, 5.65];
    for (let c = 0; c < crackAngles.length; c++) {
      const ca = crackAngles[c];
      const crackLen = lerp(12, 68, easeOutCubic(Math.min(1, it * 1.8))) * (c % 2 === 0 ? 1 : 0.78);
      const midA = ca + (c % 2 === 0 ? 0.14 : -0.14);
      const mx = to.x + Math.cos(midA) * (crackLen * 0.52);
      const my = to.y + Math.sin(midA) * (crackLen * 0.52);
      const fx = to.x + Math.cos(ca) * crackLen;
      const fy = to.y + Math.sin(ca) * crackLen;

      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(to.x, to.y);
      ctx.lineTo(mx, my);
      ctx.lineTo(fx, fy);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(to.x, to.y);
      ctx.lineTo(mx, my);
      ctx.lineTo(fx, fy);
      ctx.stroke();
    }

    // Twin Expanding Chrono-Gear Shockwaves on Target Platform
    const ring1 = lerp(14, 86, easeOutCubic(it));
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(to.x, to.y + 12, ring1, ring1 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    const ring2 = lerp(8, 56, easeOutCubic(it));
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(to.x, to.y + 12, ring2, ring2 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Shattered Diamond Time Shards bursting outward then subtly reversing!
    const shardTravel = it < 0.72 ? easeOutCubic(it / 0.72) : 1 - ((it - 0.72) / 0.28) * 0.25;
    for (let s = 0; s < 22; s++) {
      const ang = (s / 22) * Math.PI * 2 + 0.3;
      const dist = lerp(8, 72, shardTravel) * (0.65 + (s % 3) * 0.2);
      const sx = Math.round(to.x + Math.cos(ang) * dist);
      const sy = Math.round(to.y + Math.sin(ang) * dist * 0.7);
      ctx.fillStyle = s % 3 === 0 ? '#ffffff' : s % 2 === 0 ? '#7dd3fc' : '#6366f1';
      ctx.fillRect(sx - 2, sy - 2, s % 4 === 0 ? 5 : 3, s % 4 === 0 ? 5 : 3);
    }

    if (it < 0.36) {
      drawPixelStar(ctx, to.x, to.y, lerp(16, 34, Math.sin((it / 0.36) * Math.PI)), '#7dd3fc', '#ffffff');
    }
    ctx.restore();

    // Diamond-Cyan Peak Flash at exact impact (0.56 -> 0.67)
    if (p >= 0.56 && p < 0.67) {
      ctx.save();
      ctx.globalAlpha = Math.sin(((p - 0.56) / 0.11) * Math.PI) * 0.68;
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }
}

/**
 * 6. DRAGON PULSE (Dialga Move #2 — also shared by Dragon Guardians)
 *    Roaring serpentine shockwave of 8 expanding violet-magenta-cyan concentric dragon rings
 *    crackling with draconic energy filaments into a blazing indigo-cyan nova on target.
 */
function renderDragonPulseVfx({ ctx, w, h, from, to, p }: MoveVfxContext) {
  const dim = p < 0.14 ? (p / 0.14) * 0.42 : p < 0.8 ? 0.42 : Math.max(0, (1 - p) / 0.2) * 0.42;
  if (dim > 0.01) {
    ctx.save();
    ctx.globalAlpha = dim;
    ctx.fillStyle = '#140b2e';
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / len;
  const ny = dx / len;
  const angle = Math.atan2(dy, dx);

  // Phase 1: Coiling Dragon Core charge at attacker (0.00 -> 0.34)
  if (p < 0.36) {
    const t = clamp01(p / 0.28);
    ctx.save();
    for (let i = 0; i < 12; i++) {
      const it = (t * 1.6 + i / 12) % 1;
      const dist = lerp(44, 5, easeInQuad(it));
      const ang = (i / 12) * Math.PI * 2 + p * 12;
      ctx.fillStyle = i % 2 === 0 ? '#e879f9' : '#38bdf8';
      ctx.fillRect(Math.round(from.x + Math.cos(ang) * dist), Math.round(from.y + Math.sin(ang) * dist), 3, 3);
    }
    drawPixelOrb(ctx, from.x, from.y, lerp(4, 14, t), '#4f46e5', '#a855f7', '#e0f2fe');
    ctx.restore();
  }

  // Phase 2: 8 Undulating Concentric Dragon Shockwave Rings surging Attacker -> Defender
  if (p >= 0.22 && p < 0.84) {
    ctx.save();
    const reach = clamp01((p - 0.22) / 0.34);
    const fade = p > 0.7 ? Math.max(0, 1 - (p - 0.7) / 0.14) : 1;
    ctx.globalAlpha = fade;

    // Crackling violet-cyan draconic energy filaments
    for (const sign of [-1, 1]) {
      ctx.strokeStyle = sign === 1 ? '#38bdf8' : '#e879f9';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      const steps = 18;
      for (let s = 0; s <= steps; s++) {
        const f = (s / steps) * reach;
        const wob = Math.sin(f * 16 - p * 38) * 11 * sign;
        const x = from.x + dx * f + nx * wob;
        const y = from.y + dy * f + ny * wob;
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    for (let r = 0; r < 8; r++) {
      const lt = (p - 0.22 - r * 0.042) / 0.36;
      if (lt < 0 || lt > 1) continue;
      const tr = easeOutCubic(lt);
      const rx = lerp(from.x, to.x, tr);
      const ry = lerp(from.y, to.y, tr);
      const rad = lerp(9, 28, tr);

      ctx.strokeStyle = r % 3 === 0 ? '#38bdf8' : r % 2 === 0 ? '#e879f9' : '#818cf8';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(rx, ry, rad * 0.45, rad, angle, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(rx, ry, rad * 0.32, rad * 0.76, angle, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Phase 3: Draconic Nova Burst at Defender (0.50 -> 1.00)
  if (p >= 0.5) {
    const bt = clamp01((p - 0.5) / 0.5);
    ctx.save();
    ctx.globalAlpha = 1 - bt;

    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(to.x, to.y, lerp(10, 56, easeOutCubic(bt)), 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(to.x, to.y, lerp(6, 38, easeOutCubic(bt)), 0, Math.PI * 2);
    ctx.stroke();

    drawPixelStar(ctx, to.x, to.y, lerp(16, 32, Math.sin(bt * Math.PI)), '#e879f9', '#ffffff');

    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2 + bt * 1.4;
      const dist = lerp(8, 56, easeOutCubic(bt));
      ctx.fillStyle = i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? '#38bdf8' : '#e879f9';
      ctx.fillRect(Math.round(to.x + Math.cos(ang) * dist), Math.round(to.y + Math.sin(ang) * dist), 3, 3);
    }
    ctx.restore();
  }
}

/**
 * 7. IRON HEAD (Dialga Move #3 — also shared by Steel Guardians)
 *    Chrome steel sheen sweeps across attacker -> high-velocity metallic meteor bash ->
 *    blinding silver-white clang cross-flash & ricocheting sparks!
 */
function renderIronHeadVfx({ ctx, from, to, p }: MoveVfxContext) {
  // Phase 1 (0.00 -> 0.32): Brushed Chrome Hardening Sheen & Glints at Attacker
  if (p < 0.34) {
    const t = clamp01(p / 0.32);
    ctx.save();
    ctx.globalAlpha = Math.sin(t * Math.PI);

    // Sweeping diagonal chrome shine bars across attacker
    const sweepOffset = lerp(-26, 26, t);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(from.x + sweepOffset - 12, from.y - 22);
    ctx.lineTo(from.x + sweepOffset + 12, from.y + 22);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(from.x + sweepOffset - 6, from.y - 22);
    ctx.lineTo(from.x + sweepOffset + 18, from.y + 22);
    ctx.stroke();

    drawPixelStar(ctx, from.x - 14, from.y - 14, lerp(4, 13, t), '#cbd5e1', '#ffffff');
    drawPixelStar(ctx, from.x + 16, from.y - 6, lerp(11, 4, t), '#94a3b8', '#ffffff');
    ctx.restore();
  }

  // Phase 2 (0.28 -> 0.58): High-Speed Armored Steel Charge Wedge & Speed-Lines
  if (p >= 0.28 && p < 0.62) {
    const ct = clamp01((p - 0.28) / 0.25);
    const fade = p > 0.53 ? Math.max(0, 1 - (p - 0.53) / 0.09) : 1;
    const cx = lerp(from.x, to.x, easeInQuad(ct));
    const cy = lerp(from.y, to.y, easeInQuad(ct));
    const tailT = Math.max(0, ct - 0.42);
    const tx = lerp(from.x, to.x, easeInQuad(tailT));
    const ty = lerp(from.y, to.y, easeInQuad(tailT));

    ctx.save();
    ctx.globalAlpha = fade;
    ctx.lineCap = 'round';

    // Metallic blue-silver speed trail
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.72)';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(cx, cy);
    ctx.stroke();

    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(cx, cy);
    ctx.stroke();

    // Gleaming armored impact head orb
    drawPixelOrb(ctx, cx, cy, 13, '#475569', '#cbd5e1', '#ffffff');
    ctx.restore();
  }

  // Phase 3 (0.50 -> 1.00): Heavy Steel Anvil CLANG Burst & Welding Sparks
  if (p >= 0.5) {
    const bt = clamp01((p - 0.5) / 0.5);
    ctx.save();
    ctx.globalAlpha = 1 - bt;

    // Double steel shock-rings
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(to.x, to.y, lerp(10, 58, easeOutCubic(bt)), 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(to.x, to.y, lerp(6, 36, easeOutCubic(bt)), 0, Math.PI * 2);
    ctx.stroke();

    // Sharp metallic clang cross-burst
    if (bt < 0.48) {
      drawPixelStar(ctx, to.x, to.y, lerp(18, 34, Math.sin((bt / 0.48) * Math.PI)), '#e2e8f0', '#ffffff');
    }

    // 20 Ricocheting white-gold & chrome welding sparks with gravity arc
    for (let s = 0; s < 20; s++) {
      const ang = (s / 20) * Math.PI * 2 + 0.15;
      const spd = 28 + (s % 4) * 14;
      const sx = Math.round(to.x + Math.cos(ang) * spd * easeOutCubic(bt));
      const sy = Math.round(to.y + Math.sin(ang) * spd * easeOutCubic(bt) + bt * bt * 22);
      ctx.fillStyle = s % 3 === 0 ? '#ffffff' : s % 2 === 0 ? '#fde047' : '#cbd5e1';
      ctx.fillRect(sx, sy, s % 4 === 0 ? 4 : 3, 3);
    }
    ctx.restore();
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// PALKIA SIGNATURE & FULL 4-MOVE KIT (SPACIAL REND · SURF · ICE BEAM · DRAGON PULSE)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * 8. SPACIAL REND (Palkia's Signature Move)
 *    Phase 1 (0.00–0.34): Astral Magenta-Amethyst Space Nebula + warping glowing spatial grid
 *                         bending toward Palkia as its twin Cosmic Pearls ignite a Crescent Blade.
 *    Phase 2 (0.34–0.58): Razor magenta-white Crescent Spatial Blade slices across the warped grid
 *                         from Palkia -> Defender leaving iridescent violet slash afterimages.
 *    Phase 3 (0.50–1.00): Space itself rips wide open across the opponent into a star-filled
 *                         Outer Dimension Void bordered by jagged neon-fuchsia & pearl-white edges,
 *                         bursting 16 spatial glass shards before snapping shut into stardust!
 */
function renderSpacialRendVfx({ ctx, w, h, from, to, p }: MoveVfxContext) {
  // 1. Magenta-Amethyst Spatial Nebula & Warped Coordinate Grid
  const spaceAlpha =
    p < 0.14
      ? (p / 0.14) * 0.68
      : p < 0.84
        ? 0.68
        : Math.max(0, (1 - p) / 0.16) * 0.68;

  if (spaceAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = spaceAlpha;
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#12031f');
    bg.addColorStop(0.5, '#2b0847');
    bg.addColorStop(1, '#470c5c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Warping Pink-Violet Spatial Coordinate Grid lines curving toward focus
    const focus = p < 0.45 ? from : to;
    const warpStrength = p < 0.45 ? lerp(0, 26, clamp01(p / 0.35)) : lerp(26, 40, Math.sin(clamp01((p - 0.45) / 0.4) * Math.PI));
    ctx.strokeStyle = 'rgba(244, 114, 182, 0.24)';
    ctx.lineWidth = 1.5;

    for (let gx = 0; gx <= w; gx += 40) {
      ctx.beginPath();
      for (let gy = 0; gy <= h; gy += 27) {
        const ddx = gx - focus.x;
        const ddy = gy - focus.y;
        const dist = Math.max(24, Math.hypot(ddx, ddy));
        const pull = (warpStrength * 36) / (dist + 36);
        const wx = gx - (ddx / dist) * pull;
        const wy = gy - (ddy / dist) * pull;
        if (gy === 0) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.stroke();
    }
    for (let gy = 0; gy <= h; gy += 30) {
      ctx.beginPath();
      for (let gx = 0; gx <= w; gx += 40) {
        const ddx = gx - focus.x;
        const ddy = gy - focus.y;
        const dist = Math.max(24, Math.hypot(ddx, ddy));
        const pull = (warpStrength * 36) / (dist + 36);
        const wx = gx - (ddx / dist) * pull;
        const wy = gy - (ddy / dist) * pull;
        if (gx === 0) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const angle = Math.atan2(dy, dx);

  // 2. PHASE 1 (0.00 -> 0.40): Palkia's Twin Glowing Shoulder Pearls & Crescent Blade Charge
  if (p < 0.42) {
    const t1 = clamp01(p / 0.34);
    const fadeOut = p > 0.34 ? Math.max(0, 1 - (p - 0.34) / 0.08) : 1;

    ctx.save();
    ctx.globalAlpha = clamp01(t1 * 1.8) * fadeOut;

    // Twin iridescent Cosmic Shoulder Pearls pulsing on either side of Palkia
    const pearlSpread = lerp(10, 26, easeOutCubic(t1));
    for (const side of [-1, 1]) {
      const px = from.x + side * pearlSpread;
      const py = from.y - 10;
      drawPixelOrb(ctx, px, py, lerp(4, 10, t1), '#c026d3', '#f472b6', '#fdf4ff');
      drawPixelStar(ctx, px, py, lerp(6, 15, t1), '#f9a8d4', '#ffffff');
    }

    // Spatial ring halo tightening around Palkia
    ctx.strokeStyle = '#e879f9';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(from.x, from.y, lerp(52, 22, easeInQuad(t1)), lerp(22, 10, easeInQuad(t1)), angle, 0, Math.PI * 2);
    ctx.stroke();

    // Growing pink-white Crescent Spatial Blade
    ctx.save();
    ctx.translate(from.x, from.y);
    ctx.rotate(angle);
    const crR = lerp(8, 28, easeOutCubic(t1));
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(4, 0, crR, -Math.PI * 0.46, Math.PI * 0.46);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(6, 0, crR, -Math.PI * 0.42, Math.PI * 0.42);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  // 3. PHASE 2 (0.33 -> 0.60): Hyper-Velocity Crescent Spatial Slash across Space
  if (p >= 0.33 && p < 0.62) {
    const st = clamp01((p - 0.33) / 0.21);
    const fade = p > 0.54 ? Math.max(0, 1 - (p - 0.54) / 0.08) : 1;

    ctx.save();
    ctx.globalAlpha = fade;

    // 3 Trailing Crescent Afterimages
    for (let ghost = 2; ghost >= 0; ghost--) {
      const gt = Math.max(0, st - ghost * 0.09);
      const gx = lerp(from.x, to.x, easeInQuad(gt));
      const gy = lerp(from.y, to.y, easeInQuad(gt));
      ctx.save();
      ctx.globalAlpha = fade * (ghost === 0 ? 1 : ghost === 1 ? 0.55 : 0.28);
      ctx.translate(gx, gy);
      ctx.rotate(angle);
      const rad = lerp(24, 38, gt);
      ctx.strokeStyle = ghost === 0 ? '#e879f9' : '#a855f7';
      ctx.lineWidth = ghost === 0 ? 10 : 6;
      ctx.beginPath();
      ctx.arc(0, 0, rad, -Math.PI * 0.48, Math.PI * 0.48);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = ghost === 0 ? 4 : 2;
      ctx.beginPath();
      ctx.arc(3, 0, rad, -Math.PI * 0.44, Math.PI * 0.44);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // 4. PHASE 3 (0.50 -> 1.00): Gaping Star-Filled Dimensional Rift Tear across Opponent!
  if (p >= 0.5) {
    const rt = clamp01((p - 0.5) / 0.5);
    // Rift slashes open quickly (0..0.22), holds gaping open (0.22..0.72), then snaps shut (0.72..1.0)
    const openAmt =
      rt < 0.22
        ? easeOutCubic(rt / 0.22)
        : rt < 0.72
          ? 1
          : Math.max(0, 1 - easeInQuad((rt - 0.72) / 0.28));

    const riftHalfLen = Math.round(lerp(18, 66, Math.min(1, rt * 3.5)));
    const riftHalfW = Math.max(2, Math.round(22 * openAmt));

    ctx.save();
    ctx.translate(to.x, to.y);
    ctx.rotate(-0.62); // Dramatic diagonal rend across opponent

    // Outer neon magenta-violet distortion glow around the torn seam
    ctx.fillStyle = 'rgba(217, 70, 239, 0.45)';
    ctx.beginPath();
    ctx.moveTo(-riftHalfLen - 10, 0);
    ctx.lineTo(-riftHalfLen * 0.35, -riftHalfW - 7);
    ctx.lineTo(riftHalfLen * 0.3, -riftHalfW - 5);
    ctx.lineTo(riftHalfLen + 10, 0);
    ctx.lineTo(riftHalfLen * 0.35, riftHalfW + 7);
    ctx.lineTo(-riftHalfLen * 0.3, riftHalfW + 5);
    ctx.closePath();
    ctx.fill();

    // Pitch-black Star-Filled Outer Dimension Void inside the torn space!
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-riftHalfLen, 0);
    ctx.lineTo(-riftHalfLen * 0.45, -riftHalfW * 0.75);
    ctx.lineTo(0, -riftHalfW);
    ctx.lineTo(riftHalfLen * 0.42, -riftHalfW * 0.7);
    ctx.lineTo(riftHalfLen, 0);
    ctx.lineTo(riftHalfLen * 0.45, riftHalfW * 0.78);
    ctx.lineTo(0, riftHalfW);
    ctx.lineTo(-riftHalfLen * 0.42, riftHalfW * 0.7);
    ctx.closePath();
    ctx.fillStyle = '#060110';
    ctx.fill();
    ctx.clip();

    // Distant cosmic stars & nebula streaks shining INSIDE the torn dimension!
    for (let st = 0; st < 18; st++) {
      const sx = ((st * 37) % (riftHalfLen * 2)) - riftHalfLen;
      const sy = ((st * 19) % Math.max(8, riftHalfW * 2)) - riftHalfW;
      ctx.fillStyle = st % 3 === 0 ? '#ffffff' : st % 2 === 0 ? '#67e8f9' : '#f472b6';
      ctx.fillRect(Math.round(sx), Math.round(sy), st % 4 === 0 ? 3 : 2, 2);
    }
    ctx.restore();

    // Blazing pearl-white & hot-fuchsia jagged tear rim
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-riftHalfLen, 0);
    ctx.lineTo(-riftHalfLen * 0.45, -riftHalfW * 0.75);
    ctx.lineTo(0, -riftHalfW);
    ctx.lineTo(riftHalfLen * 0.42, -riftHalfW * 0.7);
    ctx.lineTo(riftHalfLen, 0);
    ctx.lineTo(riftHalfLen * 0.45, riftHalfW * 0.78);
    ctx.lineTo(0, riftHalfW);
    ctx.lineTo(-riftHalfLen * 0.42, riftHalfW * 0.7);
    ctx.closePath();
    ctx.stroke();

    ctx.strokeStyle = '#fdf4ff';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Secondary cross-slash streak (X rend)
    if (rt < 0.65) {
      ctx.globalAlpha = Math.max(0, 1 - rt / 0.65);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-26, -34);
      ctx.lineTo(26, 34);
      ctx.stroke();
    }
    ctx.restore();

    // 16 Spatial Violet-Pearl Glass Shards bursting outward from the rift
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - rt);
    for (let s = 0; s < 16; s++) {
      const ang = (s / 16) * Math.PI * 2 + 0.2;
      const dist = lerp(10, 74, easeOutCubic(rt)) * (0.7 + (s % 3) * 0.18);
      const sx = Math.round(to.x + Math.cos(ang) * dist);
      const sy = Math.round(to.y + Math.sin(ang) * dist * 0.72);
      ctx.fillStyle = s % 3 === 0 ? '#fdf4ff' : s % 2 === 0 ? '#f472b6' : '#a855f7';
      ctx.fillRect(sx - 2, sy - 2, s % 4 === 0 ? 5 : 3, 3);
    }

    // Expanding spatial pearl ring on platform
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(to.x, to.y + 12, lerp(12, 82, easeOutCubic(rt)), lerp(4, 26, easeOutCubic(rt)), 0, 0, Math.PI * 2);
    ctx.stroke();

    // Snap-shut pearl star pop at end
    if (rt > 0.78) {
      drawPixelStar(ctx, to.x, to.y, lerp(18, 4, (rt - 0.78) / 0.22), '#f472b6', '#ffffff');
    }
    ctx.restore();

    // Blinding Pearl-Magenta Flash at exact impact (0.54 -> 0.65)
    if (p >= 0.54 && p < 0.65) {
      ctx.save();
      ctx.globalAlpha = Math.sin(((p - 0.54) / 0.11) * Math.PI) * 0.66;
      ctx.fillStyle = '#fdf4ff';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }
}

/**
 * 9. SURF (Palkia Move #2 — also shared by Water Legendaries like Kyogre, Lugia, Samurott, Empoleon)
 *    Towering multi-layered pixel Tsunami Wave with frothing white barrel crest surging across
 *    the stage and crashing over the defender in a geyser of aqua spray & ripple rings!
 */
function renderSurfVfx({ ctx, w, h, from, to, p, attackerSide }: MoveVfxContext) {
  const dir = attackerSide === 'player' ? 1 : -1;

  // Subtle deep ocean ambiance tint
  const tint = p < 0.15 ? (p / 0.15) * 0.3 : p < 0.8 ? 0.3 : Math.max(0, (1 - p) / 0.2) * 0.3;
  if (tint > 0.01) {
    ctx.save();
    ctx.globalAlpha = tint;
    const g = ctx.createLinearGradient(0, h * 0.35, 0, h);
    g.addColorStop(0, 'rgba(14, 116, 144, 0)');
    g.addColorStop(1, '#0c4a6e');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // Towering Pixel Tsunami Wave sweeping from Attacker -> Defender (0.04 -> 0.88)
  if (p >= 0.04 && p < 0.92) {
    const wt = clamp01((p - 0.04) / 0.84);
    const fade = wt > 0.76 ? Math.max(0, 1 - (wt - 0.76) / 0.24) : 1;
    const waveX = lerp(from.x - dir * 36, to.x + dir * 24, easeOutCubic(Math.min(1, wt * 1.15)));
    const waveBaseY = lerp(from.y + 24, to.y + 22, easeOutCubic(Math.min(1, wt * 1.15)));
    const waveH = Math.round(lerp(22, 74, Math.sin(Math.min(1, wt * 1.2) * Math.PI * 0.75)));

    ctx.save();
    ctx.globalAlpha = clamp01(wt * 4) * fade;

    // 3 Layered Pixel Wave Columns (Deep Sapphire -> Cerulean -> Bright Aqua)
    const layers = [
      { dy: 0, hScale: 1.0, color: '#1d4ed8' },
      { dy: -4, hScale: 0.82, color: '#0284c7' },
      { dy: -8, hScale: 0.62, color: '#38bdf8' },
    ];

    for (const lay of layers) {
      ctx.fillStyle = lay.color;
      for (let seg = -6; seg <= 6; seg++) {
        const sx = Math.round(waveX + seg * 8 * dir);
        // Asymmetric curling tsunami profile: steeper front crest!
        const norm = (seg + 6) / 12; // 0 = back tail, 1 = front barrel
        const hump = Math.sin(Math.pow(norm, 0.7) * Math.PI);
        const colH = Math.max(6, Math.round(waveH * lay.hScale * hump));
        ctx.fillRect(sx - 4, Math.round(waveBaseY - colH + lay.dy), 9, colH + 10);
      }
    }

    // Frothing White Pixel Seafoam Barrel Crest curling forward
    const crestX = Math.round(waveX + dir * 22);
    const crestY = Math.round(waveBaseY - waveH * 0.82);
    for (let f = 0; f < 10; f++) {
      const fx = Math.round(crestX - dir * f * 6 + Math.sin(p * 30 + f) * 3);
      const fy = Math.round(crestY + f * 2 + Math.cos(p * 25 + f * 1.3) * 3);
      ctx.fillStyle = f % 2 === 0 ? '#ffffff' : '#e0f2fe';
      const sz = f < 4 ? 8 : 5;
      ctx.fillRect(fx - 3, fy - 3, sz, sz);
    }

    // Arcing leading water spray droplets
    for (let d = 0; d < 12; d++) {
      const dt = (wt * 2.2 + d / 12) % 1;
      const dxp = Math.round(crestX + dir * lerp(4, 34, dt));
      const dyp = Math.round(crestY - Math.sin(dt * Math.PI) * 20 + dt * 18);
      ctx.fillStyle = d % 2 === 0 ? '#e0f2fe' : '#38bdf8';
      ctx.fillRect(dxp, dyp, 3, 3);
    }
    ctx.restore();
  }

  // Target Crash Geyser & Expanding Turquoise Ripple Rings (0.48 -> 1.00)
  if (p >= 0.48) {
    const bt = clamp01((p - 0.48) / 0.52);
    ctx.save();
    ctx.globalAlpha = 1 - bt;

    // Expanding aqua water rings on defender's platform
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(to.x, to.y + 16, lerp(14, 84, easeOutCubic(bt)), lerp(5, 25, easeOutCubic(bt)), 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(to.x, to.y + 16, lerp(8, 54, easeOutCubic(bt)), lerp(3, 16, easeOutCubic(bt)), 0, 0, Math.PI * 2);
    ctx.stroke();

    // Splash geyser droplets shooting up and raining down
    for (let s = 0; s < 20; s++) {
      const spread = ((s % 10) - 4.5) * 14;
      const peak = 28 + (s % 4) * 14;
      const sx = Math.round(to.x + spread * bt);
      const sy = Math.round(to.y + 12 - Math.sin(bt * Math.PI) * peak + bt * 10);
      ctx.fillStyle = s % 3 === 0 ? '#ffffff' : s % 2 === 0 ? '#bae6fd' : '#0284c7';
      ctx.fillRect(sx, sy, s % 4 === 0 ? 5 : 3, 4);
    }
    ctx.restore();
  }
}

/**
 * 10. ICE BEAM (Palkia Move #3 — also shared by Kyogre, Kyurem, Lugia, Samurott, Empoleon, Gyarados)
 *     Frost snowflake core -> zig-zagging crystalline cryo laser -> 5 jagged translucent
 *     glacial spikes encase defender then shatter into 18 sparkling ice shards!
 */
function renderIceBeamVfx({ ctx, w, h, from, to, p }: MoveVfxContext) {
  const frostTint = p < 0.14 ? (p / 0.14) * 0.34 : p < 0.8 ? 0.34 : Math.max(0, (1 - p) / 0.2) * 0.34;
  if (frostTint > 0.01) {
    ctx.save();
    ctx.globalAlpha = frostTint;
    ctx.fillStyle = '#082f49';
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / len;
  const ny = dx / len;

  // Phase 1: Sparkling Hexagonal Frost Core at Attacker (0.00 -> 0.32)
  if (p < 0.34) {
    const t = clamp01(p / 0.26);
    ctx.save();
    ctx.globalAlpha = p > 0.26 ? 1 - (p - 0.26) / 0.08 : 1;
    drawPixelOrb(ctx, from.x, from.y, lerp(3, 12, t), '#0284c7', '#67e8f9', '#ffffff');
    drawPixelStar(ctx, from.x, from.y, lerp(6, 18, t), '#bae6fd', '#ffffff');
    ctx.restore();
  }

  // Phase 2: Zig-Zagging Crystalline Ice Laser (0.22 -> 0.74)
  if (p >= 0.22 && p < 0.78) {
    const reach = clamp01((p - 0.22) / 0.2);
    const pinch = p > 0.64 ? Math.max(0, 1 - (p - 0.64) / 0.14) : 1;
    const ex = lerp(from.x, to.x, easeOutCubic(reach));
    const ey = lerp(from.y, to.y, easeOutCubic(reach));

    ctx.save();
    ctx.lineCap = 'round';
    // Outer frost-blue aura
    ctx.strokeStyle = 'rgba(2, 132, 199, 0.65)';
    ctx.lineWidth = Math.max(2, 18 * pinch);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    // Mid ice-cyan beam
    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = Math.max(2, 10 * pinch);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    // Jagged Zig-Zagging Pure-White Frost Lightning Core
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1.5, 3 * pinch);
    ctx.beginPath();
    const zigs = 14;
    for (let z = 0; z <= zigs; z++) {
      const f = (z / zigs) * reach;
      const jag = z === 0 || z === zigs ? 0 : (z % 2 === 0 ? 1 : -1) * (5 + Math.sin(p * 50 + z) * 2) * pinch;
      const zx = from.x + dx * f + nx * jag;
      const zy = from.y + dy * f + ny * jag;
      if (z === 0) ctx.moveTo(zx, zy);
      else ctx.lineTo(zx, zy);
    }
    ctx.stroke();

    // Orbiting pixel frost snowflakes along the beam
    for (let fl = 0; fl < 7; fl++) {
      const ff = ((p - 0.22) * 2.2 + fl * 0.14) % 1;
      if (ff > reach) continue;
      const side = Math.sin(fl * 2.3 + p * 22) * 13 * pinch;
      const fx = from.x + dx * ff + nx * side;
      const fy = from.y + dy * ff + ny * side;
      drawPixelStar(ctx, fx, fy, 5 * pinch, '#bae6fd', '#ffffff');
    }
    ctx.restore();
  }

  // Phase 3: 5 Jagged Glacial Ice Spikes Freeze Around Target -> Shatter (0.46 -> 1.00)
  if (p >= 0.46) {
    const it = clamp01((p - 0.46) / 0.54);
    const shattered = it > 0.52;

    ctx.save();
    if (!shattered) {
      const grow = easeOutCubic(clamp01(it / 0.34));
      const spikes = [
        { ox: -24, w: 12, h: 36, tilt: -0.22 },
        { ox: -12, w: 14, h: 48, tilt: -0.08 },
        { ox: 0, w: 18, h: 58, tilt: 0 },
        { ox: 13, w: 14, h: 46, tilt: 0.1 },
        { ox: 25, w: 12, h: 34, tilt: 0.24 },
      ];
      for (const sp of spikes) {
        const sh = Math.round(sp.h * grow);
        ctx.save();
        ctx.translate(to.x + sp.ox, to.y + 18);
        ctx.rotate(sp.tilt);
        // Translucent cyan crystal polygon + white specular edge
        ctx.fillStyle = 'rgba(56, 189, 248, 0.72)';
        ctx.beginPath();
        ctx.moveTo(-sp.w / 2, 0);
        ctx.lineTo(-sp.w * 0.35, -sh * 0.72);
        ctx.lineTo(0, -sh);
        ctx.lineTo(sp.w * 0.35, -sh * 0.72);
        ctx.lineTo(sp.w / 2, 0);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.fillRect(-Math.floor(sp.w * 0.25), -Math.round(sh * 0.75), 3, Math.round(sh * 0.6));
        ctx.restore();
      }
      drawPixelStar(ctx, to.x, to.y - 8, lerp(8, 22, grow), '#bae6fd', '#ffffff');
    } else {
      // Ice Shatter into 18 sparkling cyan-white shards!
      const st = clamp01((it - 0.52) / 0.48);
      ctx.globalAlpha = 1 - st;

      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(to.x, to.y, lerp(12, 62, easeOutCubic(st)), 0, Math.PI * 2);
      ctx.stroke();

      for (let s = 0; s < 18; s++) {
        const ang = (s / 18) * Math.PI * 2 + 0.1;
        const dist = lerp(8, 66, easeOutCubic(st)) * (0.65 + (s % 3) * 0.2);
        const sx = Math.round(to.x + Math.cos(ang) * dist);
        const sy = Math.round(to.y + Math.sin(ang) * dist * 0.75 + st * st * 20);
        ctx.fillStyle = s % 3 === 0 ? '#ffffff' : s % 2 === 0 ? '#67e8f9' : '#38bdf8';
        ctx.fillRect(sx - 2, sy - 2, s % 4 === 0 ? 5 : 3, 4);
      }
    }
    ctx.restore();
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// GIRATINA SIGNATURE & FULL 4-MOVE KIT (SHADOW FORCE · SHADOW BALL · CRUNCH · DRAGON PULSE)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * 11. SHADOW FORCE (Giratina's Signature Move)
 *     Phase 1 (0.00–0.34): Distortion World Abyss descends with floating inverted crimson-obsidian
 *                          monoliths; an antimatter vortex swallows Giratina into the shadow realm.
 *     Phase 2 (0.34–0.60): A jagged shadow pool spreads beneath the defender as Giratina's glowing
 *                          crimson eyes & 6 spectral wing-claws flare ominously out of the dark.
 *     Phase 3 (0.58–1.00): Cataclysmic Antimatter Ambush! 6 jagged obsidian-crimson shadow claws &
 *                          violet lightning erupt through the defender with inverted crimson flash!
 */
function renderShadowForceVfx({ ctx, w, h, from, to, p }: MoveVfxContext) {
  // 1. Distortion World Abyss Backdrop + Floating Inverted Monoliths
  const abyssAlpha =
    p < 0.14
      ? (p / 0.14) * 0.78
      : p < 0.85
        ? 0.78
        : Math.max(0, (1 - p) / 0.15) * 0.78;

  if (abyssAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = abyssAlpha;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#04010a');
    bg.addColorStop(0.5, '#190624');
    bg.addColorStop(1, '#2b0614');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Floating Distortion World inverted obsidian monolith islands & upward shadow wisps
    const monoliths = [
      { x: 54, y: 42, mw: 36, mh: 14, spd: 12 },
      { x: 184, y: 24, mw: 44, mh: 12, spd: -9 },
      { x: 356, y: 36, mw: 38, mh: 15, spd: 11 },
      { x: 422, y: 128, mw: 30, mh: 12, spd: -14 },
      { x: 78, y: 156, mw: 32, mh: 11, spd: 10 },
    ];
    for (let i = 0; i < monoliths.length; i++) {
      const m = monoliths[i];
      const bob = Math.round(Math.sin(p * 10 + i * 1.4) * 7);
      const mx = Math.round(m.x + p * m.spd);
      const my = Math.round(m.y + bob);
      ctx.fillStyle = '#090312';
      ctx.fillRect(mx, my, m.mw, m.mh);
      ctx.fillStyle = i % 2 === 0 ? '#dc2626' : '#9333ea';
      ctx.fillRect(mx, my + m.mh - 2, m.mw, 2);
      // Upward-falling distortion mist particles
      ctx.fillStyle = 'rgba(168, 85, 247, 0.35)';
      ctx.fillRect(mx + 6, my - 10, 3, 10);
      ctx.fillRect(mx + m.mw - 10, my - 14, 2, 14);
    }
    ctx.restore();
  }

  // 2. PHASE 1 (0.00 -> 0.38): Antimatter Portal Swallows Giratina into Distortion World
  if (p < 0.4) {
    const t1 = clamp01(p / 0.34);
    const collapse = p > 0.24 ? Math.max(0, 1 - (p - 0.24) / 0.16) : 1;
    const portalRx = lerp(10, 52, easeOutCubic(Math.min(1, t1 * 1.4))) * collapse;
    const portalRy = portalRx * 0.38;

    ctx.save();
    ctx.globalAlpha = clamp01(t1 * 2.2) * collapse;

    // Pitch-black vortex pool bordered by blood-crimson & violet antimatter rings
    ctx.fillStyle = '#030108';
    ctx.beginPath();
    ctx.ellipse(from.x, from.y + 12, portalRx, portalRy, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(from.x, from.y + 12, portalRx * 1.24, portalRy * 1.24, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 6 Shadow Tendrils spiraling upward around Giratina as it vanishes
    for (let k = 0; k < 6; k++) {
      const ang = (k / 6) * Math.PI * 2 + p * 12;
      const sx = from.x + Math.cos(ang) * portalRx * 0.8;
      const sy = from.y + 10 + Math.sin(ang) * portalRy * 0.8;
      ctx.strokeStyle = k % 2 === 0 ? '#11041c' : '#991b1b';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(from.x + Math.cos(ang + 0.5) * 14, from.y - 34 * t1);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 3. PHASE 2 (0.34 -> 0.62): Ominous Shadow Pool & Giratina's Glowing Crimson Eyes at Target
  if (p >= 0.34 && p < 0.66) {
    const t2 = clamp01((p - 0.34) / 0.24);
    const poolRx = lerp(8, 64, easeOutCubic(t2));
    const poolRy = poolRx * 0.34;

    ctx.save();
    // Pitch-black distortion rift pool expanding underneath the opponent
    ctx.fillStyle = 'rgba(5, 1, 12, 0.92)';
    ctx.beginPath();
    ctx.ellipse(to.x, to.y + 14, poolRx, poolRy, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(to.x, to.y + 14, poolRx * 0.72, poolRy * 0.72, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Giratina's 2 glowing crimson-red eyes flaring behind the opponent in the dark!
    if (t2 > 0.25) {
      const eyeAlpha = Math.sin(clamp01((t2 - 0.25) / 0.75) * Math.PI);
      ctx.save();
      ctx.globalAlpha = eyeAlpha;
      const eyeY = Math.round(to.y - 26);
      for (const side of [-1, 1]) {
        const ex = Math.round(to.x + side * 12);
        // Slanted menacing crimson eye glow
        ctx.fillStyle = 'rgba(239, 68, 68, 0.55)';
        ctx.fillRect(ex - 6, eyeY - 3, 12, 6);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(ex - 4, eyeY - 2, 8, 4);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(ex - 2, eyeY - 1, 4, 2);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // 4. PHASE 3 (0.56 -> 1.00): Cataclysmic 6-Wing Antimatter Ambush Eruption!
  if (p >= 0.56) {
    const et = clamp01((p - 0.56) / 0.44);
    const fade = et < 0.65 ? 1 : Math.max(0, 1 - (et - 0.65) / 0.35);

    ctx.save();
    ctx.globalAlpha = fade;

    // Towering Obsidian-Crimson Shadow Eruption Column from the rift
    const colW = Math.round(lerp(24, 58, Math.sin(Math.min(1, et * 1.4) * Math.PI * 0.65)));
    ctx.fillStyle = 'rgba(10, 2, 18, 0.82)';
    ctx.fillRect(Math.round(to.x - colW / 2), to.y - 84, colW, 102);
    ctx.fillStyle = 'rgba(220, 38, 38, 0.45)';
    ctx.fillRect(Math.round(to.x - colW * 0.36), to.y - 84, Math.round(colW * 0.72), 102);

    // 6 Jagged Obsidian-Crimson Shadow Wing Claws tearing diagonally through target!
    const slashes = [
      { x1: -56, y1: -44, x2: 52, y2: 36, col: '#ef4444' },
      { x1: 56, y1: -42, x2: -52, y2: 38, col: '#dc2626' },
      { x1: -44, y1: 32, x2: 48, y2: -46, col: '#a855f7' },
      { x1: 44, y1: 34, x2: -46, y2: -44, col: '#ef4444' },
      { x1: -62, y1: -8, x2: 62, y2: 8, col: '#f43f5e' },
      { x1: 0, y1: -60, x2: 0, y2: 42, col: '#c084fc' },
    ];
    for (let s = 0; s < slashes.length; s++) {
      const sl = slashes[s];
      const st = clamp01((et - s * 0.035) / 0.24);
      if (st <= 0) continue;
      const sx = to.x + sl.x1;
      const sy = to.y + sl.y1;
      const ex = lerp(sx, to.x + sl.x2, easeOutCubic(st));
      const ey = lerp(sy, to.y + sl.y2, easeOutCubic(st));

      ctx.strokeStyle = '#090212';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      ctx.strokeStyle = sl.col;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      ctx.strokeStyle = '#fee2e2';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
    }

    // Double Jagged Abyssal Shockwave Rings on platform
    const r1 = lerp(16, 92, easeOutCubic(et));
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(to.x, to.y + 14, r1, r1 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    const r2 = lerp(10, 62, easeOutCubic(et));
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(to.x, to.y + 14, r2, r2 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 24 Antimatter Embers (obsidian, blood-crimson & neon violet) exploding upward
    for (let e = 0; e < 24; e++) {
      const ang = (e / 24) * Math.PI * 2 + et * 1.3;
      const dist = lerp(10, 78, easeOutCubic(et)) * (0.65 + (e % 3) * 0.2);
      const ex = Math.round(to.x + Math.cos(ang) * dist);
      const ey = Math.round(to.y + Math.sin(ang) * dist * 0.68 - et * 20);
      ctx.fillStyle = e % 3 === 0 ? '#ef4444' : e % 2 === 0 ? '#a855f7' : '#090312';
      ctx.fillRect(ex - 2, ey - 2, e % 4 === 0 ? 5 : 3, e % 4 === 0 ? 5 : 3);
    }
    ctx.restore();

    // Inverted Antimatter Impact Flash at exact impact (0.60 -> 0.71)
    if (p >= 0.6 && p < 0.71) {
      const ft = (p - 0.6) / 0.11;
      ctx.save();
      ctx.globalAlpha = Math.sin(ft * Math.PI) * 0.68;
      ctx.fillStyle = ft < 0.45 ? '#1c0416' : '#fecaca';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }
}

/**
 * 12. SHADOW BALL (Giratina Move #2 — also shared by Lunala, Darkrai, Mewtwo, Eternatus)
 *     Pitch-black void core ringed by blazing neon violet & lavender spectral wisps,
 *     weaving eerily toward target and detonating in a black-violet ghost implosion!
 */
function renderShadowBallVfx({ ctx, w, h, from, to, p }: MoveVfxContext) {
  const dusk = p < 0.14 ? (p / 0.14) * 0.44 : p < 0.8 ? 0.44 : Math.max(0, (1 - p) / 0.2) * 0.44;
  if (dusk > 0.01) {
    ctx.save();
    ctx.globalAlpha = dusk;
    ctx.fillStyle = '#120524';
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / len;
  const ny = dx / len;

  // Phase 1: Spectral Condensation (0.00 -> 0.30)
  if (p < 0.32) {
    const t = clamp01(p / 0.28);
    ctx.save();
    for (let i = 0; i < 14; i++) {
      const it = (t * 1.7 + i / 14) % 1;
      const dist = lerp(46, 6, easeInQuad(it));
      const ang = (i / 14) * Math.PI * 2 - p * 13;
      ctx.fillStyle = i % 2 === 0 ? '#a855f7' : '#e9d5ff';
      ctx.fillRect(Math.round(from.x + Math.cos(ang) * dist), Math.round(from.y + Math.sin(ang) * dist), 3, 3);
    }
    const r = lerp(4, 15, easeOutCubic(t));
    // Signature Shadow Ball look: glowing lavender/violet halo around pitch-black void center!
    drawPixelOrb(ctx, from.x, from.y, r, '#7e22ce', '#c084fc', '#0b0318');
    ctx.restore();
  }

  // Phase 2: Weaving Spectral Shadow Ball Flight (0.28 -> 0.60)
  if (p >= 0.28 && p < 0.62) {
    const ft = clamp01((p - 0.28) / 0.29);
    const wave = Math.sin(ft * Math.PI * 2.5) * 10;
    const bx = lerp(from.x, to.x, easeInQuad(ft)) + nx * wave;
    const by = lerp(from.y, to.y, easeInQuad(ft)) + ny * wave;

    ctx.save();
    // Trailing ghostly violet-black wisps
    for (let tr = 5; tr >= 1; tr--) {
      const tt = Math.max(0, ft - tr * 0.055);
      const tw = Math.sin(tt * Math.PI * 2.5) * 10;
      const tx = lerp(from.x, to.x, easeInQuad(tt)) + nx * tw;
      const ty = lerp(from.y, to.y, easeInQuad(tt)) + ny * tw;
      ctx.globalAlpha = (1 - tr / 6) * 0.65;
      drawPixelOrb(ctx, tx, ty, 13 - tr * 1.6, '#581c87', '#9333ea', '#0b0318');
    }
    ctx.globalAlpha = 1;
    // Main crackling Shadow Ball
    const rad = 14 + Math.sin(p * 60) * 2;
    drawPixelOrb(ctx, bx, by, rad, '#7e22ce', '#d8b4fe', '#090214');
    // Crackling outer violet arcs
    ctx.strokeStyle = '#e9d5ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(bx, by, rad + 4, p * 18, p * 18 + Math.PI * 0.9);
    ctx.stroke();
    ctx.restore();
  }

  // Phase 3: Spectral Implosion & Ghostly Mist Burst (0.54 -> 1.00)
  if (p >= 0.54) {
    const bt = clamp01((p - 0.54) / 0.46);
    ctx.save();
    ctx.globalAlpha = 1 - bt;

    // Dark spectral nova circle + bright lavender shockwave rings
    ctx.fillStyle = 'rgba(15, 4, 30, 0.72)';
    ctx.beginPath();
    ctx.arc(to.x, to.y, lerp(14, 42, easeOutCubic(bt)), 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(to.x, to.y, lerp(10, 62, easeOutCubic(bt)), 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#f3e8ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(to.x, to.y, lerp(6, 40, easeOutCubic(bt)), 0, Math.PI * 2);
    ctx.stroke();

    // 18 Rising ghostly purple-black embers
    for (let i = 0; i < 18; i++) {
      const ang = (i / 18) * Math.PI * 2 + bt * 1.5;
      const dist = lerp(8, 60, easeOutCubic(bt));
      const sx = Math.round(to.x + Math.cos(ang) * dist);
      const sy = Math.round(to.y + Math.sin(ang) * dist - bt * 16);
      ctx.fillStyle = i % 3 === 0 ? '#f3e8ff' : i % 2 === 0 ? '#a855f7' : '#1e1036';
      ctx.fillRect(sx - 2, sy - 2, 4, 4);
    }
    ctx.restore();
  }
}

/**
 * 13. CRUNCH (Giratina Move #3 — also shared by Zekrom, Darkrai, Garchomp, Tyranitar, Gyarados, Snorlax, Salamence)
 *     Giant jagged ivory-white Pixel Upper & Lower Fangs materialize around the defender
 *     and violently CHOMP shut with a crimson-violet armor-cracking impact flash!
 */
function renderCrunchVfx({ ctx, to, p }: MoveVfxContext) {
  // Subtle dark predator aura around defender
  const spotAlpha = p < 0.15 ? (p / 0.15) * 0.48 : p < 0.78 ? 0.48 : Math.max(0, (1 - p) / 0.22) * 0.48;
  if (spotAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = spotAlpha;
    const g = ctx.createRadialGradient(to.x, to.y, 8, to.x, to.y, 74);
    g.addColorStop(0, '#1e1b4b');
    g.addColorStop(1, 'rgba(9, 6, 20, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(to.x - 76, to.y - 76, 152, 152);
    ctx.restore();
  }

  // Helper to draw crisp pixel fangs for upper (-1) or lower (+1) jaw
  const drawJaw = (jawY: number, dir: 1 | -1, alpha: number) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    const jawW = 68;
    const gumH = 8;

    // Dark obsidian-violet jaw rim
    ctx.fillStyle = '#181425';
    ctx.fillRect(Math.round(to.x - jawW / 2 - 2), Math.round(jawY - (dir === 1 ? gumH : 0) - 2), jawW + 4, gumH + 4);
    ctx.fillStyle = '#4c1d95';
    ctx.fillRect(Math.round(to.x - jawW / 2), Math.round(jawY - (dir === 1 ? gumH : 0)), jawW, gumH);

    // 5 Razor-Sharp Pixel Fangs (outer canines longer!)
    const fangSpecs = [
      { ox: -26, fw: 10, fh: 22 },
      { ox: -13, fw: 8, fh: 15 },
      { ox: 0, fw: 8, fh: 14 },
      { ox: 13, fw: 8, fh: 15 },
      { ox: 26, fw: 10, fh: 22 },
    ];
    for (const f of fangSpecs) {
      const fx = Math.round(to.x + f.ox);
      ctx.beginPath();
      ctx.moveTo(fx - f.fw / 2, jawY);
      ctx.lineTo(fx, jawY + dir * f.fh);
      ctx.lineTo(fx + f.fw / 2, jawY);
      ctx.closePath();
      ctx.fillStyle = '#f8fafc';
      ctx.fill();
      ctx.strokeStyle = '#181425';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Specular fang highlight
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(fx - 1, Math.round(jawY + dir * 4), 2, Math.round(f.fh * 0.45));
    }
    ctx.restore();
  };

  // Jaws open wide (0.00 -> 0.26), SNAP violently shut (0.26 -> 0.48), hold bite (0.48 -> 0.70), fade (0.70 -> 0.90)
  if (p < 0.9) {
    const jawAlpha = p < 0.14 ? p / 0.14 : p < 0.7 ? 1 : Math.max(0, 1 - (p - 0.7) / 0.2);
    const gap =
      p < 0.26
        ? lerp(44, 34, easeOutCubic(p / 0.26))
        : p < 0.48
          ? lerp(34, 4, easeInQuad((p - 0.26) / 0.22))
          : 4;
    drawJaw(to.y - gap, 1, jawAlpha);
    drawJaw(to.y + gap, -1, jawAlpha);
  }

  // Impact Bite Crunch Flash & Flying Splinters (0.46 -> 1.00)
  if (p >= 0.46) {
    const bt = clamp01((p - 0.46) / 0.54);
    ctx.save();
    ctx.globalAlpha = 1 - bt;

    // Jagged crimson-white bite impact burst
    if (bt < 0.44) {
      drawPixelStar(ctx, to.x, to.y, lerp(18, 34, Math.sin((bt / 0.44) * Math.PI)), '#f43f5e', '#ffffff');
    }

    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(to.x, to.y, lerp(10, 56, easeOutCubic(bt)), 0, Math.PI * 2);
    ctx.stroke();

    // 16 Dark-Crimson & Bone-White impact splinters blasting sideways
    for (let s = 0; s < 16; s++) {
      const ang = (s / 16) * Math.PI * 2 + 0.1;
      const dist = lerp(8, 60, easeOutCubic(bt)) * (0.7 + (s % 3) * 0.18);
      const sx = Math.round(to.x + Math.cos(ang) * dist);
      const sy = Math.round(to.y + Math.sin(ang) * dist * 0.65);
      ctx.fillStyle = s % 3 === 0 ? '#ffffff' : s % 2 === 0 ? '#f43f5e' : '#6d28d9';
      ctx.fillRect(sx - 2, sy - 2, 4, 3);
    }
    ctx.restore();
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// RESHIRAM SIGNATURE & FULL 4-MOVE KIT (BLUE FLARE · FLAMETHROWER · DRAGON PULSE · PSYCHIC)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * 14. BLUE FLARE (Reshiram's Signature Move)
 *     Phase 1 (0.00–0.34): Deep Cobalt Truthfire Crucible dims the stage as Reshiram's jet-turbine
 *                          vortex ignites concentric azure flame rings & condenses a massive
 *                          sapphire-white Blue Flare fireball.
 *     Phase 2 (0.34–0.60): Blazing white-cyan-sapphire Blue Flare comet rockets from Reshiram -> Foe
 *                          trailing flickering cobalt pixel flame plumes & sparks.
 *     Phase 3 (0.54–1.00): Towering spiraling Blue Flame Tornado erupts around the defender with
 *                          blinding azure-white flash, double fire rings, and 26 rising blue embers!
 */
function renderBlueFlareVfx({ ctx, w, h, from, to, p }: MoveVfxContext) {
  // 1. Deep Cobalt Truthfire Crucible Backdrop + Rising Sapphire Sparks
  const bgAlpha =
    p < 0.14
      ? (p / 0.14) * 0.66
      : p < 0.84
        ? 0.66
        : Math.max(0, (1 - p) / 0.16) * 0.66;

  if (bgAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = bgAlpha;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#040a1f');
    bg.addColorStop(0.55, '#0d2254');
    bg.addColorStop(1, '#1a3a7a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Rising incandescent sapphire & white truthfire sparks
    for (let i = 0; i < 32; i++) {
      const sx = (i * 83 + 17) % w;
      const sy = ((h - ((i * 39 + Math.round(p * 170)) % h)) + h) % h;
      ctx.fillStyle = i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? '#7dd3fc' : '#3b82f6';
      ctx.fillRect(sx, sy, i % 5 === 0 ? 3 : 2, i % 5 === 0 ? 4 : 2);
    }
    ctx.restore();
  }

  // 2. PHASE 1 (0.00 -> 0.38): Reshiram's Turbine Vortex & Gathering Blue Flare Core
  if (p < 0.4) {
    const t1 = clamp01(p / 0.34);
    const fadeOut = p > 0.34 ? Math.max(0, 1 - (p - 0.34) / 0.06) : 1;

    ctx.save();
    ctx.globalAlpha = clamp01(t1 * 1.8) * fadeOut;

    // Concentric spinning sapphire turbine fire rings around Reshiram
    const rOuter = lerp(50, 22, easeInQuad(t1));
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(from.x, from.y + 4, rOuter, rOuter * 0.45, -0.18, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(from.x, from.y + 4, rOuter * 0.68, rOuter * 0.32, 0.18, 0, Math.PI * 2);
    ctx.stroke();

    // 18 Spiraling Cobalt-White Flame Motes feeding the Blue Flare sphere
    for (let m = 0; m < 18; m++) {
      const mt = (t1 * 1.7 + m / 18) % 1;
      const dist = lerp(56, 6, easeInQuad(mt));
      const ang = m * 2.0 + p * 14;
      const mx = Math.round(from.x + Math.cos(ang) * dist);
      const my = Math.round(from.y - 6 + Math.sin(ang) * dist * 0.72);
      ctx.fillStyle = m % 3 === 0 ? '#ffffff' : m % 2 === 0 ? '#7dd3fc' : '#2563eb';
      ctx.fillRect(mx - 1, my - 1, 3, 4);
    }

    // Roaring Blue Flare Orb condensing at Reshiram
    const orbR = lerp(5, 19, easeOutCubic(t1));
    drawPixelOrb(ctx, from.x, from.y - 6, orbR, '#1d4ed8', '#38bdf8', '#ffffff');
    drawPixelStar(ctx, from.x, from.y - 6, orbR * 1.35, '#bae6fd', '#ffffff');
    ctx.restore();
  }

  // 3. PHASE 2 (0.33 -> 0.60): Blazing Blue Flare Comet Flight
  if (p >= 0.33 && p < 0.62) {
    const ft = clamp01((p - 0.33) / 0.24);
    const fade = p > 0.56 ? Math.max(0, 1 - (p - 0.56) / 0.06) : 1;
    const bx = lerp(from.x, to.x, easeInQuad(ft));
    const by = lerp(from.y - 6, to.y, easeInQuad(ft)) - Math.sin(ft * Math.PI) * 14;

    ctx.save();
    ctx.globalAlpha = fade;

    // Flickering multi-layered cobalt-cyan flame tail plumes
    for (let tr = 8; tr >= 1; tr--) {
      const tt = Math.max(0, ft - tr * 0.045);
      const tx = lerp(from.x, to.x, easeInQuad(tt)) + Math.sin(p * 42 + tr) * 3;
      const ty = lerp(from.y - 6, to.y, easeInQuad(tt)) - Math.sin(tt * Math.PI) * 14 - tr * 1.4;
      const trR = Math.max(4, 20 - tr * 1.8);
      ctx.globalAlpha = fade * (1 - tr / 9.5);
      drawPixelOrb(ctx, tx, ty, trR, '#1e3a8a', tr % 2 === 0 ? '#2563eb' : '#38bdf8', '#e0f2fe');
    }

    ctx.globalAlpha = fade;
    const headR = 20 + Math.sin(p * 65) * 2.5;
    drawPixelOrb(ctx, bx, by, headR, '#2563eb', '#7dd3fc', '#ffffff');
    drawPixelStar(ctx, bx, by, headR * 1.4, '#e0f2fe', '#ffffff');
    ctx.restore();
  }

  // 4. PHASE 3 (0.54 -> 1.00): Towering Spiraling Blue Flame Tornado & Truthfire Eruption!
  if (p >= 0.54) {
    const et = clamp01((p - 0.54) / 0.46);
    const fade = et < 0.66 ? 1 : Math.max(0, 1 - (et - 0.66) / 0.34);

    ctx.save();
    ctx.globalAlpha = fade;

    // Spiraling Multi-Tiered Sapphire-White Flame Tornado rising from Defender's platform
    const tiers = 14;
    const vortexH = lerp(26, 118, easeOutCubic(Math.min(1, et * 1.5)));
    for (let t = 0; t < tiers; t++) {
      const frac = t / (tiers - 1);
      const ty = Math.round(to.y + 18 - frac * vortexH);
      const twist = Math.sin(frac * 9 - p * 36) * (6 + frac * 12);
      const tierW = Math.round(lerp(24, 58, frac) * (0.85 + Math.sin(p * 45 + t) * 0.15));

      // Outer deep sapphire flame band
      ctx.fillStyle = 'rgba(37, 99, 235, 0.72)';
      ctx.fillRect(Math.round(to.x + twist - tierW / 2), ty - 5, tierW, 11);
      // Mid electric ice-cyan band
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(Math.round(to.x + twist * 0.85 - tierW * 0.34), ty - 4, Math.round(tierW * 0.68), 9);
      // Blinding white-hot truthfire spine
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(to.x + twist * 0.6 - tierW * 0.16), ty - 3, Math.max(4, Math.round(tierW * 0.32)), 7);
    }

    // Double Expanding Blazing Blue Shockwave Rings on platform
    const r1 = lerp(14, 92, easeOutCubic(et));
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(to.x, to.y + 16, r1, r1 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    const r2 = lerp(8, 60, easeOutCubic(et));
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(to.x, to.y + 16, r2, r2 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 26 Rising Glowing Blue-White Truthfire Embers
    for (let e = 0; e < 26; e++) {
      const ang = (e / 26) * Math.PI * 2 + et * 2.2;
      const dist = lerp(10, 74, easeOutCubic(et)) * (0.65 + (e % 3) * 0.2);
      const ex = Math.round(to.x + Math.cos(ang) * dist);
      const ey = Math.round(to.y + 8 + Math.sin(ang) * dist * 0.5 - et * 42);
      ctx.fillStyle = e % 3 === 0 ? '#ffffff' : e % 2 === 0 ? '#7dd3fc' : '#2563eb';
      ctx.fillRect(ex - 2, ey - 2, e % 4 === 0 ? 5 : 3, 4);
    }

    if (et < 0.35) {
      drawPixelStar(ctx, to.x, to.y - 6, lerp(16, 34, Math.sin((et / 0.35) * Math.PI)), '#7dd3fc', '#ffffff');
    }
    ctx.restore();

    // Blinding Azure-White Flash at exact impact (0.56 -> 0.67)
    if (p >= 0.56 && p < 0.67) {
      ctx.save();
      ctx.globalAlpha = Math.sin(((p - 0.56) / 0.11) * Math.PI) * 0.65;
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }
}

/**
 * 15. FLAMETHROWER (Reshiram Move #2 — also shared by Charizard, Rayquaza, Groudon, Solgaleo, Eternatus, Koraidon, Salamence, Gouging Fire)
 *     Continuous billowing stream of 14 overlapping crimson-orange-gold pixel fire plumes
 *     roaring from Attacker -> Defender and engulfing target in flickering flames & rising cinders!
 */
function renderFlamethrowerVfx({ ctx, w, h, from, to, p }: MoveVfxContext) {
  const heat = p < 0.14 ? (p / 0.14) * 0.34 : p < 0.8 ? 0.34 : Math.max(0, (1 - p) / 0.2) * 0.34;
  if (heat > 0.01) {
    ctx.save();
    ctx.globalAlpha = heat;
    ctx.fillStyle = '#3b0a04';
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / len;
  const ny = dx / len;

  // Continuous Billowing Pixel Fire Jet (0.08 -> 0.80)
  if (p >= 0.08 && p < 0.84) {
    const fade = p > 0.7 ? Math.max(0, 1 - (p - 0.7) / 0.14) : 1;
    ctx.save();
    ctx.globalAlpha = fade;

    for (let i = 0; i < 14; i++) {
      const lt = (p - 0.08 - i * 0.032) / 0.38;
      if (lt < 0 || lt > 1) continue;
      const tr = easeOutCubic(lt);
      const sway = Math.sin(tr * 10 - p * 34 + i) * (4 + tr * 10);
      const fx = lerp(from.x, to.x, tr) + nx * sway;
      const fy = lerp(from.y, to.y, tr) + ny * sway;
      const r = lerp(7, 20, tr);

      // Crimson outer edge -> orange body -> blazing gold-white core
      drawPixelOrb(ctx, fx, fy, r, '#dc2626', '#f97316', '#fde047');
      if (i % 2 === 0) {
        ctx.fillStyle = '#fef9c3';
        ctx.fillRect(Math.round(fx - 3), Math.round(fy - 3), 6, 6);
      }
    }
    ctx.restore();
  }

  // Engulfing Flame Wall & Floating Cinders on Target (0.44 -> 1.00)
  if (p >= 0.44) {
    const bt = clamp01((p - 0.44) / 0.56);
    const fade = bt < 0.65 ? 1 : Math.max(0, 1 - (bt - 0.65) / 0.35);

    ctx.save();
    ctx.globalAlpha = fade;

    // 7 Flickering Pixel Flame Tongues dancing around target
    for (let fl = -3; fl <= 3; fl++) {
      const fx = Math.round(to.x + fl * 10);
      const fH = Math.round((34 - Math.abs(fl) * 5 + Math.sin(p * 44 + fl * 2) * 8) * Math.min(1, bt * 3));
      const fW = 12 - Math.abs(fl);
      const baseY = to.y + 16;

      ctx.fillStyle = '#dc2626';
      ctx.fillRect(fx - Math.floor(fW / 2) - 1, baseY - fH, fW + 2, fH);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(fx - Math.floor(fW / 2) + 1, baseY - Math.round(fH * 0.78), Math.max(3, fW - 2), Math.round(fH * 0.78));
      ctx.fillStyle = '#fde047';
      ctx.fillRect(fx - Math.floor(fW / 4), baseY - Math.round(fH * 0.48), Math.max(2, Math.floor(fW / 2)), Math.round(fH * 0.48));
    }

    // Fiery shock-ring on turf pad
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(to.x, to.y + 16, lerp(12, 74, easeOutCubic(bt)), lerp(4, 22, easeOutCubic(bt)), 0, 0, Math.PI * 2);
    ctx.stroke();

    // 18 Rising Glowing Fire Cinders
    for (let c = 0; c < 18; c++) {
      const spread = ((c % 9) - 4) * 14;
      const cx = Math.round(to.x + spread * bt + Math.sin(p * 20 + c) * 4);
      const cy = Math.round(to.y + 10 - bt * (34 + (c % 4) * 14));
      ctx.fillStyle = c % 3 === 0 ? '#fef9c3' : c % 2 === 0 ? '#facc15' : '#ef4444';
      ctx.fillRect(cx, cy, 3, 3);
    }
    ctx.restore();
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// ZEKROM SIGNATURE & FULL 4-MOVE KIT (BOLT STRIKE · THUNDERBOLT · DRAGON PULSE · CRUNCH)
// ═══════════════════════════════════════════════════════════════════════════

/** Builds a deterministic jagged lightning polyline between two points */
function buildLightningPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  segments: number,
  amp: number,
  seed: number
): Vec2[] {
  const pts: Vec2[] = [];
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / len;
  const ny = dx / len;
  for (let i = 0; i <= segments; i++) {
    const f = i / segments;
    const jitter =
      i === 0 || i === segments ? 0 : Math.sin(seed * 12.9898 + i * 78.233) * amp * (1 - Math.abs(f - 0.5) * 0.6);
    pts.push({ x: x1 + dx * f + nx * jitter, y: y1 + dy * f + ny * jitter });
  }
  return pts;
}

function strokeLightning(
  ctx: CanvasRenderingContext2D,
  pts: Vec2[],
  glow: string,
  mid: string,
  core: string,
  width: number
) {
  const trace = () => {
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) ctx.moveTo(pts[i].x, pts[i].y);
      else ctx.lineTo(pts[i].x, pts[i].y);
    }
  };
  ctx.lineJoin = 'miter';
  ctx.strokeStyle = glow;
  ctx.lineWidth = width * 2.4;
  trace();
  ctx.stroke();
  ctx.strokeStyle = mid;
  ctx.lineWidth = width * 1.3;
  trace();
  ctx.stroke();
  ctx.strokeStyle = core;
  ctx.lineWidth = Math.max(1, width * 0.55);
  trace();
  ctx.stroke();
}

/**
 * 16. BOLT STRIKE (Zekrom's Signature Move)
 *     Phase 1 (0.00–0.36): Pitch-black Storm of Ideals rolls in with flickering cyan sheet lightning;
 *                          Zekrom's generator tail spins up an electric dynamo vortex & 6 arcs crackle around it.
 *     Phase 2 (0.34–0.58): Zekrom cloaks itself in a blazing cyan-white plasma shell and rockets
 *                          across the stage as a lightning comet trailing jagged electric arcs.
 *     Phase 3 (0.54–1.00): Colossal Thunderclap! 5 sky-splitting lightning pillars strike the defender,
 *                          branching ground arcs race outward with double shock rings & blinding flash.
 */
function renderBoltStrikeVfx({ ctx, w, h, from, to, p }: MoveVfxContext) {
  // 1. Storm of Ideals backdrop + flickering sheet lightning
  const stormAlpha =
    p < 0.14 ? (p / 0.14) * 0.72 : p < 0.84 ? 0.72 : Math.max(0, (1 - p) / 0.16) * 0.72;

  if (stormAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = stormAlpha;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#02040c');
    bg.addColorStop(0.55, '#0a1430');
    bg.addColorStop(1, '#0f1d3d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Dark rolling pixel storm clouds
    for (let c = 0; c < 7; c++) {
      const cx = Math.round(((c * 82 + p * 60) % (w + 80)) - 40);
      const cy = 12 + (c % 3) * 12;
      ctx.fillStyle = c % 2 === 0 ? '#111827' : '#1e293b';
      ctx.fillRect(cx, cy, 64, 14);
      ctx.fillRect(cx + 10, cy - 7, 40, 8);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
      ctx.fillRect(cx, cy + 12, 64, 2);
    }

    // Flickering distant sheet lightning
    const flicker = Math.sin(p * 90) > 0.82 ? 0.22 : 0;
    if (flicker > 0) {
      ctx.fillStyle = `rgba(186, 230, 253, ${flicker})`;
      ctx.fillRect(0, 0, w, h * 0.5);
    }
    ctx.restore();
  }

  // 2. PHASE 1 (0.00 -> 0.40): Generator Dynamo Vortex & Crackling Arcs around Zekrom
  if (p < 0.42) {
    const t1 = clamp01(p / 0.34);
    const fadeOut = p > 0.34 ? Math.max(0, 1 - (p - 0.34) / 0.08) : 1;

    ctx.save();
    ctx.globalAlpha = clamp01(t1 * 1.8) * fadeOut;

    // Spinning electric dynamo rings
    const spin = p * 26;
    for (let r = 0; r < 3; r++) {
      const rx = lerp(44, 18, easeInQuad(t1)) + r * 8;
      ctx.strokeStyle = r === 0 ? '#38bdf8' : r === 1 ? '#60a5fa' : '#e0f2fe';
      ctx.lineWidth = r === 0 ? 3 : 1.6;
      ctx.beginPath();
      ctx.ellipse(from.x, from.y + 4, rx, rx * 0.42, spin * (r % 2 === 0 ? 0.05 : -0.05), spin + r, spin + r + Math.PI * 1.5);
      ctx.stroke();
    }

    // 6 Crackling lightning arcs leaping off Zekrom
    for (let a = 0; a < 6; a++) {
      const ang = (a / 6) * Math.PI * 2 + spin * 0.4;
      const reachR = lerp(18, 42, t1);
      const ex = from.x + Math.cos(ang) * reachR;
      const ey = from.y + Math.sin(ang) * reachR * 0.75;
      const pts = buildLightningPath(from.x, from.y, ex, ey, 5, 6, Math.floor(p * 40) + a);
      strokeLightning(ctx, pts, 'rgba(56, 189, 248, 0.45)', '#7dd3fc', '#ffffff', 1.6);
    }

    const coreR = lerp(5, 17, easeOutCubic(t1));
    drawPixelOrb(ctx, from.x, from.y, coreR, '#1d4ed8', '#38bdf8', '#ffffff');
    drawPixelStar(ctx, from.x, from.y, coreR * 1.4, '#bae6fd', '#ffffff');
    ctx.restore();
  }

  // 3. PHASE 2 (0.34 -> 0.60): Plasma-Cloaked Lightning Comet Charge
  if (p >= 0.34 && p < 0.62) {
    const ct = clamp01((p - 0.34) / 0.22);
    const fade = p > 0.56 ? Math.max(0, 1 - (p - 0.56) / 0.06) : 1;
    const cx = lerp(from.x, to.x, easeInQuad(ct));
    const cy = lerp(from.y, to.y, easeInQuad(ct));

    ctx.save();
    ctx.globalAlpha = fade;

    // Trailing jagged electric arcs behind the comet
    for (let tr = 0; tr < 3; tr++) {
      const tailT = Math.max(0, ct - 0.28 - tr * 0.06);
      const tx = lerp(from.x, to.x, easeInQuad(tailT));
      const ty = lerp(from.y, to.y, easeInQuad(tailT));
      const pts = buildLightningPath(tx, ty, cx, cy, 8, 9 + tr * 3, Math.floor(p * 50) + tr * 7);
      strokeLightning(ctx, pts, 'rgba(37, 99, 235, 0.5)', tr === 0 ? '#38bdf8' : '#818cf8', '#ffffff', tr === 0 ? 2.6 : 1.6);
    }

    // Blazing cyan-white plasma shell
    const shellR = 22 + Math.sin(p * 80) * 3;
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, shellR, 0, Math.PI * 2);
    ctx.stroke();
    drawPixelOrb(ctx, cx, cy, shellR * 0.72, '#1e3a8a', '#38bdf8', '#ffffff');
    drawPixelStar(ctx, cx, cy, shellR * 1.3, '#e0f2fe', '#ffffff');
    ctx.restore();
  }

  // 4. PHASE 3 (0.54 -> 1.00): Colossal Thunderclap — 5 Sky-Splitting Lightning Pillars
  if (p >= 0.54) {
    const et = clamp01((p - 0.54) / 0.46);
    const fade = et < 0.6 ? 1 : Math.max(0, 1 - (et - 0.6) / 0.4);

    ctx.save();
    ctx.globalAlpha = fade;

    // 5 Lightning bolts crashing down from the storm clouds (re-rolled each few frames for flicker)
    const boltOffsets = [-34, -16, 0, 17, 35];
    const reroll = Math.floor(p * 36);
    for (let b = 0; b < boltOffsets.length; b++) {
      const startDelay = Math.abs(boltOffsets[b]) * 0.0022;
      if (et < startDelay) continue;
      const tx = to.x + boltOffsets[b] * 0.6;
      const pts = buildLightningPath(to.x + boltOffsets[b] * 1.8, 0, tx, to.y + 10, 11, b === 2 ? 14 : 10, reroll + b * 13);
      strokeLightning(
        ctx,
        pts,
        'rgba(56, 189, 248, 0.55)',
        b === 2 ? '#7dd3fc' : '#60a5fa',
        '#ffffff',
        b === 2 ? 3.4 : 2
      );
    }

    // Branching ground arcs racing outward across the platform
    for (let g = 0; g < 6; g++) {
      const ang = g < 3 ? Math.PI + (g - 1) * 0.22 : (g - 4) * 0.22;
      const reach = lerp(10, 86, easeOutCubic(Math.min(1, et * 1.6)));
      const gx = to.x + Math.cos(ang) * reach;
      const gy = to.y + 16 + Math.sin(ang) * reach * 0.3;
      const pts = buildLightningPath(to.x, to.y + 16, gx, gy, 6, 5, reroll + g * 5);
      strokeLightning(ctx, pts, 'rgba(56, 189, 248, 0.4)', '#93c5fd', '#ffffff', 1.4);
    }

    // Double electric shock rings
    const r1 = lerp(14, 94, easeOutCubic(et));
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(to.x, to.y + 16, r1, r1 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    const r2 = lerp(8, 60, easeOutCubic(et));
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(to.x, to.y + 16, r2, r2 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 22 electric sparks scattering
    for (let s = 0; s < 22; s++) {
      const ang = (s / 22) * Math.PI * 2 + et * 2;
      const dist = lerp(8, 72, easeOutCubic(et)) * (0.65 + (s % 3) * 0.2);
      const sx = Math.round(to.x + Math.cos(ang) * dist);
      const sy = Math.round(to.y + Math.sin(ang) * dist * 0.62 - et * 10);
      ctx.fillStyle = s % 3 === 0 ? '#ffffff' : s % 2 === 0 ? '#38bdf8' : '#facc15';
      ctx.fillRect(sx - 1, sy - 1, s % 4 === 0 ? 4 : 3, 3);
    }

    if (et < 0.36) {
      drawPixelStar(ctx, to.x, to.y, lerp(18, 36, Math.sin((et / 0.36) * Math.PI)), '#7dd3fc', '#ffffff');
    }
    ctx.restore();

    // Double strobe flash at impact (0.56 -> 0.70)
    if (p >= 0.56 && p < 0.7) {
      const ft = (p - 0.56) / 0.14;
      const strobe = ft < 0.35 || (ft > 0.55 && ft < 0.8) ? 0.7 : 0.12;
      ctx.save();
      ctx.globalAlpha = strobe * (1 - ft * 0.5);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }
}

/**
 * 17. THUNDERBOLT (Zekrom Move #2 — also shared by Kyogre, Archaludon, Pikachu)
 *     Electric charge sparks -> crackling yellow-white lightning bolt arcs Attacker -> Defender
 *     with an overhead strike bolt, electric cage around target & scattering sparks.
 */
function renderThunderboltVfx({ ctx, w, h, from, to, p }: MoveVfxContext) {
  const dim = p < 0.12 ? (p / 0.12) * 0.42 : p < 0.8 ? 0.42 : Math.max(0, (1 - p) / 0.2) * 0.42;
  if (dim > 0.01) {
    ctx.save();
    ctx.globalAlpha = dim;
    ctx.fillStyle = '#0b1020';
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // Phase 1: Static charge sparks on attacker (0.00 -> 0.32)
  if (p < 0.34) {
    const t = clamp01(p / 0.3);
    ctx.save();
    for (let a = 0; a < 5; a++) {
      const ang = (a / 5) * Math.PI * 2 + p * 20;
      const r = lerp(14, 30, t);
      const pts = buildLightningPath(from.x, from.y, from.x + Math.cos(ang) * r, from.y + Math.sin(ang) * r, 4, 5, Math.floor(p * 45) + a);
      strokeLightning(ctx, pts, 'rgba(250, 204, 21, 0.45)', '#fde047', '#ffffff', 1.4);
    }
    drawPixelOrb(ctx, from.x, from.y, lerp(4, 12, t), '#ca8a04', '#facc15', '#ffffff');
    ctx.restore();
  }

  // Phase 2: Main crackling bolt Attacker -> Defender + overhead strike (0.28 -> 0.78)
  if (p >= 0.28 && p < 0.8) {
    const reach = clamp01((p - 0.28) / 0.14);
    const fade = p > 0.66 ? Math.max(0, 1 - (p - 0.66) / 0.14) : 1;
    const ex = lerp(from.x, to.x, easeOutCubic(reach));
    const ey = lerp(from.y, to.y, easeOutCubic(reach));
    const reroll = Math.floor(p * 40);

    ctx.save();
    ctx.globalAlpha = fade;
    strokeLightning(ctx, buildLightningPath(from.x, from.y, ex, ey, 12, 14, reroll), 'rgba(250, 204, 21, 0.5)', '#fde047', '#ffffff', 3);
    strokeLightning(ctx, buildLightningPath(from.x, from.y, ex, ey, 10, 20, reroll + 9), 'rgba(250, 204, 21, 0.3)', '#facc15', '#fef9c3', 1.4);

    if (reach >= 1) {
      strokeLightning(ctx, buildLightningPath(to.x + 10, 0, to.x, to.y, 10, 12, reroll + 21), 'rgba(250, 204, 21, 0.5)', '#fde047', '#ffffff', 2.6);
    }
    ctx.restore();
  }

  // Phase 3: Electric cage & scattering sparks on Defender (0.48 -> 1.00)
  if (p >= 0.48) {
    const bt = clamp01((p - 0.48) / 0.52);
    const reroll = Math.floor(p * 34);
    ctx.save();
    ctx.globalAlpha = 1 - bt;

    for (let c = 0; c < 6; c++) {
      const a1 = (c / 6) * Math.PI * 2;
      const a2 = a1 + Math.PI / 3;
      const r = 30 + Math.sin(p * 30 + c) * 4;
      const pts = buildLightningPath(
        to.x + Math.cos(a1) * r,
        to.y + Math.sin(a1) * r * 0.8,
        to.x + Math.cos(a2) * r,
        to.y + Math.sin(a2) * r * 0.8,
        4,
        4,
        reroll + c
      );
      strokeLightning(ctx, pts, 'rgba(250, 204, 21, 0.4)', '#fde047', '#ffffff', 1.3);
    }

    if (bt < 0.4) {
      drawPixelStar(ctx, to.x, to.y, lerp(16, 30, Math.sin((bt / 0.4) * Math.PI)), '#fde047', '#ffffff');
    }

    for (let s = 0; s < 18; s++) {
      const ang = (s / 18) * Math.PI * 2 + bt;
      const dist = lerp(8, 60, easeOutCubic(bt));
      ctx.fillStyle = s % 3 === 0 ? '#ffffff' : s % 2 === 0 ? '#fde047' : '#facc15';
      ctx.fillRect(Math.round(to.x + Math.cos(ang) * dist), Math.round(to.y + Math.sin(ang) * dist), 3, 3);
    }
    ctx.restore();
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// RAYQUAZA SIGNATURE & FULL 4-MOVE KIT (DRAGON ASCENT · DRAGON PULSE · FLAMETHROWER · HYPER BEAM)
// ═══════════════════════════════════════════════════════════════════════════

/** Draws Rayquaza's iconic glowing Delta (Δ) crest in crisp pixel-aligned lines */
function drawDeltaGlyph(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  outerColor: string,
  innerColor: string,
  lineWidth = 3
) {
  if (radius < 4) return;
  const topX = cx;
  const topY = cy - radius;
  const leftX = cx - radius * 0.92;
  const leftY = cy + radius * 0.68;
  const rightX = cx + radius * 0.92;
  const rightY = cy + radius * 0.68;

  ctx.save();
  ctx.lineJoin = 'miter';
  ctx.strokeStyle = outerColor;
  ctx.lineWidth = lineWidth + 2;
  ctx.beginPath();
  ctx.moveTo(topX, topY);
  ctx.lineTo(rightX, rightY);
  ctx.lineTo(leftX, leftY);
  ctx.closePath();
  ctx.stroke();

  ctx.strokeStyle = innerColor;
  ctx.lineWidth = Math.max(1.2, lineWidth * 0.65);
  ctx.beginPath();
  ctx.moveTo(topX, topY + radius * 0.24);
  ctx.lineTo(rightX - radius * 0.22, rightY - radius * 0.14);
  ctx.lineTo(leftX + radius * 0.22, leftY - radius * 0.14);
  ctx.closePath();
  ctx.stroke();

  // Horizontal Delta crossbar accent
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = Math.max(1.2, lineWidth * 0.55);
  ctx.beginPath();
  ctx.moveTo(cx - radius * 0.52, cy + radius * 0.2);
  ctx.lineTo(cx + radius * 0.52, cy + radius * 0.2);
  ctx.stroke();
  ctx.restore();
}

/**
 * 18. DRAGON ASCENT (Rayquaza's Signature Move)
 *     Phase 1 (0.00–0.38): Stratospheric ozone sky + emerald Delta (Δ) glyph & hurricane coils
 *                          wrap Rayquaza as it rockets straight upward in an emerald cyclone pillar.
 *     Phase 2 (0.34–0.64): Upper ozone clouds part in a blazing golden-emerald Delta Sky Rift,
 *                          then Rayquaza plunges diagonally as a supersonic emerald-gold meteor hurricane
 *                          with Mach shock cones and golden-crimson helical trails.
 *     Phase 3 (0.58–1.00): Cataclysmic Delta Impact — towering emerald hurricane vortex erupts,
 *                          triple emerald/gold/white shockwaves, ground wind-fissures, 28 swirling
 *                          gale sparks, shimmering Delta crest & mint-white strobe flash.
 */
function renderDragonAscentVfx({ ctx, w, h, from, to, p, attackerSide }: MoveVfxContext) {
  // 1. Ozone Stratosphere & Delta Stream Aurora Backdrop (0.00 -> 1.00)
  const skyAlpha =
    p < 0.12
      ? (p / 0.12) * 0.72
      : p < 0.84
        ? 0.72
        : Math.max(0, (1 - p) / 0.16) * 0.72;

  if (skyAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = skyAlpha;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#021216');
    bg.addColorStop(0.45, '#042f2e');
    bg.addColorStop(1, '#09382e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // 3 Shimmering Emerald-Gold Delta Stream Aurora Ribbons across the stratosphere
    for (let r = 0; r < 3; r++) {
      const baseY = 26 + r * 24;
      ctx.strokeStyle =
        r === 0 ? 'rgba(52, 211, 153, 0.28)' : r === 1 ? 'rgba(16, 185, 129, 0.22)' : 'rgba(250, 204, 21, 0.18)';
      ctx.lineWidth = r === 0 ? 10 : 7;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 24) {
        const y = baseY + Math.sin(x * 0.022 + p * 10 + r * 1.7) * 9;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // High-altitude ozone stars
    for (let i = 0; i < 28; i++) {
      const sx = (i * 83 + 17) % w;
      const sy = (i * 41 + 9) % (h - 54);
      const twinkle = Math.sin(p * 24 + i * 2.3);
      if (twinkle > -0.25) {
        ctx.fillStyle = i % 4 === 0 ? '#fde047' : i % 2 === 0 ? '#a7f3d0' : '#ffffff';
        ctx.fillRect(sx, sy, i % 5 === 0 ? 3 : 2, i % 5 === 0 ? 3 : 2);
      }
    }

    // Racing stratospheric wind streaks during ascent & dive
    if (p >= 0.12 && p < 0.72) {
      const isDiving = p >= 0.38;
      ctx.fillStyle = 'rgba(167, 243, 208, 0.22)';
      for (let s = 0; s < 14; s++) {
        const sx = (s * 43 + Math.round(p * (isDiving ? -260 : 120)) + w * 4) % w;
        const sy = (s * 29 + Math.round(p * (isDiving ? 420 : -380)) + h * 4) % h;
        ctx.fillRect(sx, sy, isDiving ? 3 : 2, isDiving ? 20 : 18);
      }
    }
    ctx.restore();
  }

  // 2. PHASE 1 (0.00 -> 0.38): Emerald Delta Spiral & Stratospheric Takeoff Pillar
  if (p < 0.38) {
    const t1 = clamp01(p / 0.22);
    const launchT = clamp01((p - 0.14) / 0.22);
    const fadeOut = p > 0.3 ? Math.max(0, 1 - (p - 0.3) / 0.08) : 1;

    ctx.save();
    ctx.globalAlpha = clamp01(t1 * 2) * fadeOut;

    // Spinning emerald & gold Delta wind coils around Rayquaza before takeoff
    if (p < 0.28) {
      const coilFade = p > 0.2 ? Math.max(0, 1 - (p - 0.2) / 0.08) : 1;
      ctx.save();
      ctx.globalAlpha *= coilFade;
      const spin = p * 22;
      for (let ring = 0; ring < 3; ring++) {
        const rx = lerp(46, 20, easeInQuad(t1)) + ring * 7;
        ctx.strokeStyle = ring === 0 ? '#10b981' : ring === 1 ? '#fde047' : '#a7f3d0';
        ctx.lineWidth = ring === 0 ? 3 : 1.8;
        ctx.beginPath();
        ctx.ellipse(from.x, from.y + 8 - ring * 7, rx, rx * 0.34, 0, spin + ring * 1.4, spin + ring * 1.4 + Math.PI * 1.55);
        ctx.stroke();
      }

      // Glowing Emerald Delta Crest (Δ) manifesting behind Rayquaza
      const deltaR = lerp(12, 34, easeOutCubic(t1));
      drawDeltaGlyph(ctx, from.x, from.y - 6, deltaR, '#10b981', '#ecfdf5', 2.8);

      // 14 Spiraling emerald-gold gale motes pulling into Rayquaza
      for (let m = 0; m < 14; m++) {
        const mt = (t1 * 1.5 + m / 14) % 1;
        const dist = lerp(54, 6, easeInQuad(mt));
        const ang = m * 1.8 + p * 16;
        ctx.fillStyle = m % 3 === 0 ? '#fde047' : m % 2 === 0 ? '#34d399' : '#ffffff';
        ctx.fillRect(Math.round(from.x + Math.cos(ang) * dist), Math.round(from.y + Math.sin(ang) * dist * 0.65), 3, 3);
      }
      ctx.restore();
    }

    // Vertical Emerald Cyclone Launch Pillar rocketing straight into the stratosphere (0.14 -> 0.38)
    if (p >= 0.14) {
      const topY = lerp(from.y, -24, easeOutCubic(launchT));
      const colW = Math.round(lerp(14, 34, Math.sin(launchT * Math.PI)) * fadeOut);

      // Outer emerald gale column
      ctx.fillStyle = 'rgba(5, 150, 105, 0.68)';
      ctx.fillRect(Math.round(from.x - colW * 0.72), Math.round(topY), Math.round(colW * 1.44), Math.round(from.y + 18 - topY));

      // Bright jade inner beam
      ctx.fillStyle = '#34d399';
      ctx.fillRect(Math.round(from.x - colW * 0.4), Math.round(topY), Math.round(colW * 0.8), Math.round(from.y + 18 - topY));

      // Blinding mint-white core
      ctx.fillStyle = '#ecfdf5';
      ctx.fillRect(Math.round(from.x - Math.max(2, colW * 0.16)), Math.round(topY), Math.max(4, Math.round(colW * 0.32)), Math.round(from.y + 18 - topY));

      // Dual counter-winding emerald & gold helical wind ribbons rising up the pillar
      for (let strand = 0; strand < 2; strand++) {
        ctx.strokeStyle = strand === 0 ? '#fde047' : '#a7f3d0';
        ctx.lineWidth = strand === 0 ? 2.4 : 2;
        ctx.beginPath();
        const steps = 16;
        for (let k = 0; k <= steps; k++) {
          const frac = k / steps;
          const py = lerp(from.y + 14, topY, frac);
          const phase = frac * Math.PI * 4.5 - p * 34 + strand * Math.PI;
          const px = from.x + Math.sin(phase) * (colW * 0.68);
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }

      // Rising emerald dragon-comet head & liftoff ground ring
      drawPixelOrb(ctx, from.x, topY + 6, 13 * fadeOut, '#059669', '#34d399', '#ffffff');
      drawPixelStar(ctx, from.x, topY + 6, 18 * fadeOut, '#fde047', '#ffffff');

      const liftoffR = lerp(12, 58, easeOutCubic(launchT));
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(from.x, from.y + 16, liftoffR, liftoffR * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Diagonal stratospheric dive origin above & slightly offset from defender
  const diveStartX = Math.max(42, Math.min(w - 42, to.x + (attackerSide === 'player' ? -76 : 76)));
  const diveStartY = 16;
  const diveDx = to.x - diveStartX;
  const diveDy = to.y - diveStartY;
  const diveAngle = Math.atan2(diveDy, diveDx);

  // 3. PHASE 2 (0.34 -> 0.64): Ozone Delta Sky Rift & Supersonic Emerald Meteor Dive
  if (p >= 0.34 && p < 0.65) {
    // 3a. Stratospheric Sky Rift + Delta Crest Flare at Apex (0.34 -> 0.54)
    if (p < 0.54) {
      const rt = clamp01((p - 0.34) / 0.14);
      const rFade = p > 0.46 ? Math.max(0, 1 - (p - 0.46) / 0.08) : 1;
      const haloRx = lerp(10, 62, easeOutCubic(rt));

      ctx.save();
      ctx.globalAlpha = clamp01(rt * 2) * rFade;
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(diveStartX, diveStartY + 8, haloRx, haloRx * 0.3, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(diveStartX, diveStartY + 8, haloRx * 0.64, haloRx * 0.2, 0, 0, Math.PI * 2);
      ctx.stroke();

      drawDeltaGlyph(ctx, diveStartX, diveStartY + 12, lerp(10, 26, rt), '#34d399', '#ffffff', 2.4);
      drawPixelStar(ctx, diveStartX, diveStartY + 8, lerp(14, 28, rt), '#fde047', '#ffffff');
      ctx.restore();
    }

    // 3b. Supersonic Emerald-Gold Meteor Hurricane Plunge (0.40 -> 0.64)
    if (p >= 0.4) {
      const dt = clamp01((p - 0.4) / 0.21);
      const dFade = p > 0.6 ? Math.max(0, 1 - (p - 0.6) / 0.05) : 1;
      const travel = easeInQuad(dt);
      const headX = lerp(diveStartX, to.x, travel);
      const headY = lerp(diveStartY, to.y, travel);
      const tailTravel = Math.max(0, travel - 0.58);
      const tailX = lerp(diveStartX, to.x, tailTravel);
      const tailY = lerp(diveStartY, to.y, tailTravel);

      ctx.save();
      ctx.globalAlpha = dFade;
      ctx.lineCap = 'round';

      // Outer emerald hurricane shockwake
      ctx.strokeStyle = 'rgba(5, 150, 105, 0.75)';
      ctx.lineWidth = 30;
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(headX, headY);
      ctx.stroke();

      // Vibrant jade plasma stream
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 19;
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(headX, headY);
      ctx.stroke();

      // Bright mint inner lance
      ctx.strokeStyle = '#6ee7b7';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(headX, headY);
      ctx.stroke();

      // Blinding white-gold dragon core
      ctx.strokeStyle = '#fef9c3';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(headX, headY);
      ctx.stroke();

      // 2 Helical gold & crimson-accent trails (Rayquaza's iconic gold rings & red fin trim!)
      const perpX = -Math.sin(diveAngle);
      const perpY = Math.cos(diveAngle);
      for (let hIdx = 0; hIdx < 2; hIdx++) {
        ctx.strokeStyle = hIdx === 0 ? '#facc15' : '#f43f5e';
        ctx.lineWidth = hIdx === 0 ? 2.6 : 1.8;
        ctx.beginPath();
        const segs = 14;
        for (let k = 0; k <= segs; k++) {
          const f = k / segs;
          const bx = lerp(tailX, headX, f);
          const by = lerp(tailY, headY, f);
          const wave = Math.sin(f * Math.PI * 3.5 - p * 44 + hIdx * Math.PI) * (15 * (1 - f * 0.45));
          const wx = bx + perpX * wave;
          const wy = by + perpY * wave;
          if (k === 0) ctx.moveTo(wx, wy);
          else ctx.lineTo(wx, wy);
        }
        ctx.stroke();
      }

      // 4 Supersonic Mach shock-cone rings slicing perpendicular to the plunge vector
      for (let ring = 0; ring < 4; ring++) {
        const rf = Math.max(0, travel - ring * 0.12);
        if (rf <= 0.02) continue;
        const rx = lerp(diveStartX, to.x, rf);
        const ry = lerp(diveStartY, to.y, rf);
        const rSize = lerp(12, 28, ring / 3);
        ctx.strokeStyle = ring === 0 ? '#ffffff' : ring % 2 === 1 ? '#fde047' : '#6ee7b7';
        ctx.lineWidth = ring === 0 ? 2.6 : 1.8;
        ctx.beginPath();
        ctx.ellipse(rx, ry, rSize * 0.36, rSize, diveAngle, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Blazing emerald-gold comet head
      drawPixelOrb(ctx, headX, headY, 17, '#059669', '#34d399', '#ffffff');
      drawPixelStar(ctx, headX, headY, 26, '#fde047', '#ffffff');
      ctx.restore();
    }
  }

  // 4. PHASE 3 (0.58 -> 1.00): Cataclysmic Delta Impact & Emerald Hurricane Vortex Eruption
  if (p >= 0.58) {
    const et = clamp01((p - 0.58) / 0.42);
    const fade = et < 0.6 ? 1 : Math.max(0, 1 - (et - 0.6) / 0.4);

    ctx.save();
    ctx.globalAlpha = fade;

    // Towering Emerald Hurricane Pillar erupting from the impact crater up to the clouds
    const vortexW = Math.round(lerp(24, 62, Math.sin(Math.min(1, et * 1.25) * Math.PI)));
    if (vortexW > 3) {
      ctx.fillStyle = 'rgba(5, 150, 105, 0.52)';
      ctx.fillRect(Math.round(to.x - vortexW * 0.62), 0, Math.round(vortexW * 1.24), Math.round(to.y + 18));

      ctx.fillStyle = 'rgba(52, 211, 153, 0.76)';
      ctx.fillRect(Math.round(to.x - vortexW * 0.34), 0, Math.round(vortexW * 0.68), Math.round(to.y + 18));

      ctx.fillStyle = '#ecfdf5';
      ctx.fillRect(Math.round(to.x - Math.max(2, vortexW * 0.14)), 0, Math.max(4, Math.round(vortexW * 0.28)), Math.round(to.y + 18));

      // 6 Swirling diagonal hurricane wind-ribbons whipping up the vortex column
      for (let wv = 0; wv < 6; wv++) {
        const wy = ((to.y + 12 - (et * 210 + wv * 42)) % (to.y + 30) + (to.y + 30)) % (to.y + 30);
        const span = vortexW * (0.65 + (1 - wy / Math.max(1, to.y + 20)) * 0.45);
        ctx.strokeStyle = wv % 3 === 0 ? '#fde047' : wv % 2 === 0 ? '#ffffff' : '#6ee7b7';
        ctx.lineWidth = wv % 3 === 0 ? 2.4 : 1.8;
        ctx.beginPath();
        ctx.ellipse(to.x, wy, span, Math.max(4, span * 0.24), -0.18, 0.15, Math.PI * 1.15);
        ctx.stroke();
      }
    }

    // 8 Radial emerald-gold ground wind-fissures slicing outward along the platform
    for (let f = 0; f < 8; f++) {
      const ang = (f / 8) * Math.PI * 2;
      const reach = lerp(12, 88, easeOutCubic(Math.min(1, et * 1.55)));
      const fx = to.x + Math.cos(ang) * reach;
      const fy = to.y + 16 + Math.sin(ang) * reach * 0.32;
      ctx.strokeStyle = f % 2 === 0 ? '#34d399' : '#fde047';
      ctx.lineWidth = f % 2 === 0 ? 2.6 : 1.8;
      ctx.beginPath();
      ctx.moveTo(to.x, to.y + 16);
      ctx.lineTo(fx, fy);
      ctx.stroke();
    }

    // Triple nested Delta shockwave rings expanding across the arena floor
    const r1 = lerp(14, 102, easeOutCubic(et));
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(to.x, to.y + 16, r1, r1 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    const r2 = lerp(10, 74, easeOutCubic(et));
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(to.x, to.y + 16, r2, r2 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    const r3 = lerp(6, 48, easeOutCubic(et));
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(to.x, to.y + 16, r3, r3 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Shimmering Emerald Delta Crest (Δ) burning over the blast crater (0.06 -> 0.62)
    if (et >= 0.04 && et < 0.64) {
      const gt = clamp01((et - 0.04) / 0.6);
      ctx.save();
      ctx.globalAlpha = Math.sin(gt * Math.PI) * 0.9;
      drawDeltaGlyph(ctx, to.x, to.y - 6, lerp(16, 44, easeOutCubic(gt)), '#10b981', '#ecfdf5', 3);
      ctx.restore();
    }

    // 28 Swirling emerald, gold, mint-white & crimson-trim wind sparks & gale shards
    for (let s = 0; s < 28; s++) {
      const ang = (s / 28) * Math.PI * 2 + et * 3.8;
      const dist = lerp(8, 84, easeOutCubic(et)) * (0.62 + (s % 4) * 0.16);
      const sx = Math.round(to.x + Math.cos(ang) * dist);
      const sy = Math.round(to.y + Math.sin(ang) * dist * 0.56 - et * 28);
      ctx.fillStyle =
        s % 7 === 0 ? '#f43f5e' : s % 3 === 0 ? '#fde047' : s % 2 === 0 ? '#34d399' : '#ffffff';
      ctx.fillRect(sx - 2, sy - 1, s % 4 === 0 ? 5 : 3, s % 3 === 0 ? 4 : 3);
    }

    if (et < 0.38) {
      drawPixelStar(ctx, to.x, to.y, lerp(20, 42, Math.sin((et / 0.38) * Math.PI)), '#6ee7b7', '#ffffff');
    }
    ctx.restore();

    // Blinding mint-white atmospheric strobe flash at impact (0.60 -> 0.72)
    if (p >= 0.6 && p < 0.72) {
      const ft = (p - 0.6) / 0.12;
      const strobe = ft < 0.38 || (ft > 0.58 && ft < 0.82) ? 0.68 : 0.14;
      ctx.save();
      ctx.globalAlpha = strobe * (1 - ft * 0.45);
      ctx.fillStyle = '#d1fae5';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// GROUDON SIGNATURE & FULL 4-MOVE KIT (PRECIPICE BLADES · ROCK SLIDE · EARTHQUAKE · FLAMETHROWER)
// ═══════════════════════════════════════════════════════════════════════════

/** Draws Groudon's iconic glowing Primal Omega (Ω) crest */
function drawOmegaGlyph(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  outerColor: string,
  innerColor: string,
  lineWidth = 3.2
) {
  if (radius < 4) return;
  const footY = cy + radius * 0.78;
  const gapX = radius * 0.36;
  const footOuterX = radius * 0.96;

  const traceOmega = () => {
    ctx.beginPath();
    ctx.moveTo(cx - footOuterX, footY);
    ctx.lineTo(cx - gapX, footY);
    ctx.arc(cx, cy - radius * 0.04, radius * 0.82, Math.PI * 0.72, Math.PI * 2.28, false);
    ctx.lineTo(cx + footOuterX, footY);
  };

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = outerColor;
  ctx.lineWidth = lineWidth + 2.4;
  traceOmega();
  ctx.stroke();

  ctx.strokeStyle = innerColor;
  ctx.lineWidth = Math.max(1.4, lineWidth * 0.68);
  traceOmega();
  ctx.stroke();
  ctx.restore();
}

/** Draws a jagged angular Obsidian-Magma Tectonic Blade erupting from the crust */
function drawObsidianMagmaBlade(
  ctx: CanvasRenderingContext2D,
  baseX: number,
  baseY: number,
  width: number,
  height: number,
  leanX: number,
  magmaIntensity: number
) {
  if (height < 4 || width < 3) return;
  const hw = width * 0.5;
  const tipX = baseX + leanX;
  const tipY = baseY - height;
  const midL_x = baseX - hw * 0.82 + leanX * 0.42;
  const midL_y = baseY - height * 0.46;
  const midR_x = baseX + hw * 0.76 + leanX * 0.48;
  const midR_y = baseY - height * 0.52;

  ctx.save();
  // 1. Dark volcanic obsidian blade body + crimson edge bevel
  ctx.fillStyle = '#18131a';
  ctx.strokeStyle = '#7f1d1d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(baseX - hw, baseY);
  ctx.lineTo(midL_x, midL_y);
  ctx.lineTo(tipX, tipY);
  ctx.lineTo(midR_x, midR_y);
  ctx.lineTo(baseX + hw, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 2. Lit volcanic crimson facet on the left face
  ctx.fillStyle = '#b91c1c';
  ctx.beginPath();
  ctx.moveTo(baseX - hw * 0.85, baseY);
  ctx.lineTo(midL_x + 2, midL_y);
  ctx.lineTo(tipX, tipY + 3);
  ctx.lineTo(baseX + leanX * 0.12, baseY);
  ctx.closePath();
  ctx.fill();

  // 3. Incandescent molten magma fissure spine burning up the center of the blade
  if (magmaIntensity > 0.05) {
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = Math.max(2, width * 0.24) * magmaIntensity;
    ctx.beginPath();
    ctx.moveTo(baseX, baseY - 2);
    ctx.lineTo(baseX + leanX * 0.46 - 2, baseY - height * 0.48);
    ctx.lineTo(tipX, tipY + 4);
    ctx.stroke();

    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = Math.max(1.2, width * 0.11) * magmaIntensity;
    ctx.beginPath();
    ctx.moveTo(baseX, baseY - 2);
    ctx.lineTo(baseX + leanX * 0.46 - 2, baseY - height * 0.48);
    ctx.lineTo(tipX, tipY + 5);
    ctx.stroke();
  }
  ctx.restore();
}

/** Draws a faceted Gen 4/5 pixel boulder with sunlit edge & shadow bevel */
function drawPixelBoulder(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  rot: number,
  warmTint = false
) {
  if (radius < 3) return;
  const pts: Vec2[] = [];
  const sides = 7;
  for (let i = 0; i < sides; i++) {
    const a = rot + (i / sides) * Math.PI * 2;
    const rad = radius * (i % 2 === 0 ? 1 : 0.78);
    pts.push({ x: Math.round(cx + Math.cos(a) * rad), y: Math.round(cy + Math.sin(a) * rad) });
  }

  ctx.save();
  // Dark pixel ink shell + stone body
  ctx.fillStyle = warmTint ? '#92400e' : '#78716c';
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  pts.forEach((pt, idx) => {
    if (idx === 0) ctx.moveTo(pt.x, pt.y);
    else ctx.lineTo(pt.x, pt.y);
  });
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Top-left sunlit rock facet
  ctx.fillStyle = warmTint ? '#f59e0b' : '#d6d3d1';
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(pts[4].x, pts[4].y);
  ctx.lineTo(pts[5].x, pts[5].y);
  ctx.lineTo(pts[6].x, pts[6].y);
  ctx.closePath();
  ctx.fill();

  // Bottom-right deep umber shadow facet
  ctx.fillStyle = warmTint ? '#451a03' : '#44403c';
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(pts[1].x, pts[1].y);
  ctx.lineTo(pts[2].x, pts[2].y);
  ctx.lineTo(pts[3].x, pts[3].y);
  ctx.closePath();
  ctx.fill();

  // Crisp highlight speck
  ctx.fillStyle = warmTint ? '#fef3c7' : '#f5f5f4';
  ctx.fillRect(Math.round(cx - radius * 0.35), Math.round(cy - radius * 0.35), 3, 2);
  ctx.restore();
}

/**
 * 19. PRECIPICE BLADES (Groudon's Signature Move)
 *     Phase 1 (0.00–0.34): Desolate Land caldera dims stage + rising volcanic ash + glowing Primal
 *                          Omega (Ω) seal behind Groudon & searing magma stomp ring.
 *     Phase 2 (0.24–0.62): Glowing molten lava trench tears across the arena with 3 vanguard
 *                          obsidian-magma blades erupting along the fault line toward the defender.
 *     Phase 3 (0.48–1.00): Cataclysmic eruption of 7 colossal jagged obsidian-magma blades beneath
 *                          the target + lava geyser pillars, double magma shockwaves, Omega crest flare,
 *                          28 flying volcanic shards & molten-amber double flash.
 */
function renderPrecipiceBladesVfx({ ctx, w, h, from, to, p }: MoveVfxContext) {
  const groundFromY = from.y + 18;
  const groundToY = to.y + 18;

  // 1. Desolate Land Volcanic Caldera Backdrop (0.00 -> 1.00)
  const hazeAlpha =
    p < 0.14
      ? (p / 0.14) * 0.7
      : p < 0.84
        ? 0.7
        : Math.max(0, (1 - p) / 0.16) * 0.7;

  if (hazeAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = hazeAlpha;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#140406');
    bg.addColorStop(0.55, '#3b0a0a');
    bg.addColorStop(1, '#5c180c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle rising scorching heat-wave shimmer bands
    ctx.fillStyle = 'rgba(249, 115, 22, 0.11)';
    for (let b = 0; b < 5; b++) {
      const by = (b * 48 + Math.round((1 - p) * 70)) % h;
      ctx.fillRect(0, by, w, 6);
    }

    // 26 Rising volcanic ash & ember sparks drifting across the darkened caldera
    for (let e = 0; e < 26; e++) {
      const ex = (e * 79 + Math.round(Math.sin(p * 10 + e) * 10) + w) % w;
      const ey = ((e * 37 - Math.round(p * 170)) % h + h) % h;
      ctx.fillStyle = e % 4 === 0 ? '#fef08a' : e % 2 === 0 ? '#f97316' : '#ef4444';
      ctx.fillRect(ex, ey, e % 5 === 0 ? 3 : 2, e % 5 === 0 ? 3 : 2);
    }
    ctx.restore();
  }

  // 2. PHASE 1 (0.00 -> 0.38): Primal Omega (Ω) Awakening & Volcanic Stomp beneath Groudon
  if (p < 0.38) {
    const t1 = clamp01(p / 0.28);
    const fadeOut = p > 0.28 ? Math.max(0, 1 - (p - 0.28) / 0.1) : 1;

    ctx.save();
    ctx.globalAlpha = clamp01(t1 * 1.9) * fadeOut;

    // Glowing Primal Omega (Ω) crest surging behind Groudon
    drawOmegaGlyph(ctx, from.x, from.y - 6, lerp(14, 38, easeOutCubic(t1)), '#dc2626', '#fef08a', 3.4);

    // Scorching magma stomp ring + glowing radial cracks under Groudon's feet
    const stompR = lerp(12, 62, easeOutCubic(t1));
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(from.x, groundFromY, stompR, stompR * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(from.x, groundFromY, stompR * 0.62, stompR * 0.22, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 14 Rising magma embers spiraling up around Groudon
    for (let m = 0; m < 14; m++) {
      const ang = (m / 14) * Math.PI * 2 + p * 12;
      const r = lerp(34, 16, t1);
      const mx = Math.round(from.x + Math.cos(ang) * r);
      const my = Math.round(groundFromY - ((t1 * 48 + m * 5) % 52));
      ctx.fillStyle = m % 2 === 0 ? '#fde047' : '#f97316';
      ctx.fillRect(mx, my, 3, 3);
    }
    ctx.restore();
  }

  // 3. PHASE 2 (0.22 -> 0.86): Searing Molten Lava Trench & 3 Advancing Vanguard Blades
  if (p >= 0.22) {
    const ft = clamp01((p - 0.22) / 0.3);
    const fade = p > 0.78 ? Math.max(0, 1 - (p - 0.78) / 0.22) : 1;

    ctx.save();
    ctx.globalAlpha = fade;

    const segs = 12;
    const vis = Math.max(1, Math.floor(segs * ft));
    const drawLavaRift = (stroke: string, width: number, yOff = 0) => {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'miter';
      ctx.beginPath();
      for (let s = 0; s <= vis; s++) {
        const f = s / segs;
        const zig = s === 0 || s === segs ? 0 : (s % 2 === 0 ? 1 : -1) * 8;
        const cx = lerp(from.x, to.x, f) + zig * 0.35;
        const cy = lerp(groundFromY, groundToY, f) + zig + yOff;
        if (s === 0) ctx.moveTo(cx, cy);
        else ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    };

    // Deep obsidian trench -> crimson lava -> blazing molten yellow-white core
    drawLavaRift('#1c1917', 14, 1);
    drawLavaRift('#dc2626', 9, 0);
    drawLavaRift('#f97316', 5, 0);
    drawLavaRift('#fef08a', 2.2, 0);

    // 3 Advancing Vanguard Magma Blades bursting up along the tearing fault line
    const vanguards = [
      { f: 0.32, w: 18, maxH: 40, lean: -8, delay: 0.28 },
      { f: 0.56, w: 22, maxH: 52, lean: 10, delay: 0.35 },
      { f: 0.78, w: 24, maxH: 60, lean: -12, delay: 0.42 },
    ];
    for (const vg of vanguards) {
      const vt = (p - vg.delay) / 0.38;
      if (vt < 0 || vt > 1.2) continue;
      const rise = vt < 0.24 ? easeOutCubic(vt / 0.24) : vt < 0.7 ? 1 : Math.max(0, 1 - (vt - 0.7) / 0.5);
      const bx = lerp(from.x, to.x, vg.f);
      const by = lerp(groundFromY, groundToY, vg.f);
      drawObsidianMagmaBlade(ctx, bx, by, vg.w, vg.maxH * rise, vg.lean * rise, rise);
    }

    ctx.restore();
  }

  // 4. PHASE 3 (0.48 -> 1.00): Cataclysmic 7-Blade Precipice Eruption & Caldera Plume
  if (p >= 0.48) {
    const et = clamp01((p - 0.48) / 0.52);
    const fade = et < 0.64 ? 1 : Math.max(0, 1 - (et - 0.64) / 0.36);

    ctx.save();
    ctx.globalAlpha = fade;

    // Glowing molten magma caldera pool opening beneath the defender
    const poolR = lerp(18, 72, easeOutCubic(Math.min(1, et * 1.8)));
    ctx.fillStyle = 'rgba(220, 38, 38, 0.55)';
    ctx.beginPath();
    ctx.ellipse(to.x, groundToY, poolR, poolR * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(250, 204, 21, 0.72)';
    ctx.beginPath();
    ctx.ellipse(to.x, groundToY, poolR * 0.58, poolR * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Vertical blazing lava geysers jetting up between the blades (0.52 -> 0.88)
    if (p >= 0.52 && p < 0.9) {
      const gt = clamp01((p - 0.52) / 0.38);
      const gFade = gt < 0.25 ? gt / 0.25 : 1 - (gt - 0.25) / 0.75;
      const gH = lerp(24, 118, Math.sin(gt * Math.PI));
      ctx.save();
      ctx.globalAlpha = clamp01(gFade) * 0.85;
      for (const gxOff of [-22, 0, 22]) {
        const colW = gxOff === 0 ? 22 : 12;
        ctx.fillStyle = '#ea580c';
        ctx.fillRect(Math.round(to.x + gxOff - colW * 0.5), Math.round(groundToY - gH), colW, Math.round(gH));
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(Math.round(to.x + gxOff - colW * 0.24), Math.round(groundToY - gH * 0.92), Math.max(3, Math.round(colW * 0.48)), Math.round(gH * 0.92));
      }
      ctx.restore();
    }

    // 7 Colossal Jagged Obsidian-Magma Blades erupting in a razor crown around & through the target!
    const crownBlades = [
      { dx: -44, w: 18, maxH: 58, lean: -28, delay: 0.02 },
      { dx: 44, w: 18, maxH: 60, lean: 28, delay: 0.03 },
      { dx: -26, w: 22, maxH: 76, lean: -14, delay: 0.05 },
      { dx: 26, w: 22, maxH: 78, lean: 14, delay: 0.06 },
      { dx: -12, w: 20, maxH: 68, lean: -5, delay: 0.07 },
      { dx: 12, w: 20, maxH: 70, lean: 5, delay: 0.08 },
      { dx: 0, w: 28, maxH: 98, lean: 0, delay: 0.04 }, // Central colossal Precipice apex blade!
    ];
    for (const bl of crownBlades) {
      const bt = (et - bl.delay) / 0.92;
      if (bt <= 0) continue;
      const thrust = bt < 0.22 ? easeOutCubic(bt / 0.22) : bt < 0.72 ? 1 : Math.max(0, 1 - (bt - 0.72) / 0.28);
      drawObsidianMagmaBlade(ctx, to.x + bl.dx, groundToY, bl.w, bl.maxH * thrust, bl.lean * thrust, thrust);
    }

    // Double scorching magma shockwave rings
    const r1 = lerp(16, 102, easeOutCubic(et));
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(to.x, groundToY, r1, r1 * 0.35, 0, 0, Math.PI * 2);
    ctx.stroke();

    const r2 = lerp(10, 68, easeOutCubic(et));
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(to.x, groundToY, r2, r2 * 0.35, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Glowing Omega (Ω) sigil flaring above the magma eruption (et: 0.06 -> 0.56)
    if (et >= 0.06 && et < 0.58) {
      const ot = clamp01((et - 0.06) / 0.52);
      ctx.save();
      ctx.globalAlpha = Math.sin(ot * Math.PI) * 0.85;
      drawOmegaGlyph(ctx, to.x, to.y - 26, lerp(14, 34, easeOutCubic(ot)), '#f97316', '#fef08a', 2.8);
      ctx.restore();
    }

    // 28 Flying volcanic obsidian shards & incandescent magma droplets
    for (let s = 0; s < 28; s++) {
      const ang = (s / 28) * Math.PI * 2 + et * 1.4;
      const spread = lerp(10, 88, easeOutCubic(et)) * (0.58 + (s % 4) * 0.16);
      const arcLift = Math.sin(Math.min(1, et * 1.15) * Math.PI) * (34 + (s % 3) * 16);
      const sx = Math.round(to.x + Math.cos(ang) * spread);
      const sy = Math.round(groundToY - arcLift + Math.sin(ang) * spread * 0.25);
      ctx.fillStyle =
        s % 5 === 0 ? '#18131a' : s % 3 === 0 ? '#fef08a' : s % 2 === 0 ? '#f97316' : '#dc2626';
      ctx.fillRect(sx - 2, sy - 2, s % 4 === 0 ? 5 : 3, s % 3 === 0 ? 4 : 3);
    }

    if (et < 0.34) {
      drawPixelStar(ctx, to.x, to.y, lerp(18, 38, Math.sin((et / 0.34) * Math.PI)), '#f97316', '#ffffff');
    }
    ctx.restore();

    // Blinding molten-amber double strobe impact flash (0.55 -> 0.68)
    if (p >= 0.55 && p < 0.68) {
      const ft = (p - 0.55) / 0.13;
      const strobe = ft < 0.36 || (ft > 0.56 && ft < 0.82) ? 0.64 : 0.12;
      ctx.save();
      ctx.globalAlpha = strobe * (1 - ft * 0.45);
      ctx.fillStyle = '#fed7aa';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }
}

/**
 * 20. ROCK SLIDE (Groudon Move #4 — also shared by Regigigas, Tyranitar, Great Tusk, Omastar, Kabutops, Aerodactyl)
 *     Phase 1 (0.00–0.28): Dusty canyon haze + tremor dust beneath attacker + ominous expanding
 *                          rockfall cast shadow on the target platform.
 *     Phase 2 (0.16–0.76): Tumbling avalanche of 9 faceted pixel boulders plummeting from above
 *                          with speed streaks, slamming sequentially onto the defender.
 *     Phase 3 (0.48–1.00): Ground shockwave ring, 22 bouncing stone shards & billowing dust clouds.
 */
function renderRockSlideVfx({ ctx, w, h, from, to, p }: MoveVfxContext) {
  const groundToY = to.y + 18;

  // 1. Dusty canyon landslide atmospheric dim
  const dim = p < 0.12 ? (p / 0.12) * 0.34 : p < 0.8 ? 0.34 : Math.max(0, (1 - p) / 0.2) * 0.34;
  if (dim > 0.01) {
    ctx.save();
    ctx.globalAlpha = dim;
    ctx.fillStyle = '#291c11';
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // 2. Phase 1: Tremor ring beneath attacker + ominous rockfall shadow beneath defender (0.00 -> 0.55)
  if (p < 0.32) {
    const t = clamp01(p / 0.32);
    ctx.save();
    ctx.globalAlpha = 1 - t;
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(from.x, from.y + 18, lerp(10, 44, easeOutCubic(t)), lerp(4, 14, easeOutCubic(t)), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (p < 0.78) {
    const shT = clamp01(p / 0.45);
    const shFade = p > 0.62 ? Math.max(0, 1 - (p - 0.62) / 0.16) : 1;
    ctx.save();
    ctx.globalAlpha = 0.48 * shFade;
    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.ellipse(to.x, groundToY, lerp(14, 58, easeOutCubic(shT)), lerp(5, 19, easeOutCubic(shT)), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 3. Phase 2: Avalanche of 9 Faceted Pixel Boulders plummeting from above (0.14 -> 0.82)
  const boulders = [
    { ox: -34, dx: -24, dy: -6, r: 12, delay: 0.14, warm: false },
    { ox: 28, dx: 20, dy: -8, r: 13, delay: 0.18, warm: true },
    { ox: -8, dx: -4, dy: -4, r: 16, delay: 0.22, warm: true }, // Heavy core boulder
    { ox: 42, dx: 30, dy: 4, r: 11, delay: 0.26, warm: false },
    { ox: -44, dx: -30, dy: 6, r: 11, delay: 0.3, warm: true },
    { ox: 12, dx: 8, dy: 0, r: 17, delay: 0.34, warm: false }, // Colossal central boulder!
    { ox: -22, dx: -14, dy: 8, r: 13, delay: 0.38, warm: true },
    { ox: 26, dx: 18, dy: 10, r: 12, delay: 0.42, warm: false },
    { ox: 0, dx: 0, dy: 4, r: 14, delay: 0.46, warm: true },
  ];

  for (let i = 0; i < boulders.length; i++) {
    const b = boulders[i];
    const lt = (p - b.delay) / 0.22;
    if (lt < 0 || lt > 1.45) continue;

    const sx = to.x + b.ox;
    const sy = -20;
    const ex = to.x + b.dx;
    const ey = to.y + b.dy;

    if (lt <= 1) {
      const fall = easeInQuad(lt);
      const cx = lerp(sx, ex, fall);
      const cy = lerp(sy, ey, fall);
      const rot = fall * (i % 2 === 0 ? 5.2 : -4.8) + i;

      // Motion speed lines streaking behind the falling boulder
      ctx.save();
      ctx.strokeStyle = 'rgba(253, 230, 138, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 4, cy - b.r - 18);
      ctx.lineTo(cx - 2, cy - b.r * 0.5);
      ctx.moveTo(cx + 5, cy - b.r - 14);
      ctx.lineTo(cx + 3, cy - b.r * 0.4);
      ctx.stroke();

      drawPixelBoulder(ctx, cx, cy, b.r, rot, b.warm);
      ctx.restore();
    } else {
      // Bounce & shatter impact spark for each landing boulder
      const bt = clamp01((lt - 1) / 0.45);
      ctx.save();
      ctx.globalAlpha = 1 - bt;
      const bounceX = ex + (i % 2 === 0 ? -1 : 1) * bt * 24;
      const bounceY = ey - Math.sin(bt * Math.PI) * 16 + bt * 14;
      drawPixelBoulder(ctx, bounceX, bounceY, b.r * (0.7 - bt * 0.35), bt * 6 + i, b.warm);
      if (bt < 0.42) {
        drawPixelStar(ctx, ex, ey, lerp(8, 18, bt / 0.42), '#fde68a', '#ffffff');
      }
      ctx.restore();
    }
  }

  // 4. Phase 3: Heavy Ground Shock Ring, Flying Rubble Chips & Billowing Dust Clouds (0.46 -> 1.00)
  if (p >= 0.46) {
    const et = clamp01((p - 0.46) / 0.54);
    ctx.save();
    ctx.globalAlpha = 1 - et * 0.92;

    // Expanding ground shock ring
    const ringR = lerp(14, 84, easeOutCubic(et));
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(to.x, groundToY, ringR, ringR * 0.32, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Billowing pixel dust puffs spreading across the target platform
    for (let d = 0; d < 8; d++) {
      const dir = d < 4 ? -1 : 1;
      const step = (d % 4) + 1;
      const dx = dir * lerp(8, 22 * step, easeOutCubic(et));
      const dy = -lerp(2, 18 + (d % 3) * 6, easeOutCubic(et));
      const rad = lerp(6, 15, Math.sin(et * Math.PI));
      ctx.fillStyle = d % 2 === 0 ? 'rgba(214, 211, 209, 0.58)' : 'rgba(180, 83, 9, 0.44)';
      ctx.beginPath();
      ctx.arc(Math.round(to.x + dx), Math.round(groundToY + dy), Math.max(2, rad), 0, Math.PI * 2);
      ctx.fill();
    }

    // 22 Scattering rock chips
    for (let c = 0; c < 22; c++) {
      const vx = ((c % 11) - 5) * 14;
      const peak = 22 + (c % 4) * 12;
      const rx = Math.round(to.x + vx * et);
      const ry = Math.round(groundToY - Math.sin(et * Math.PI) * peak);
      ctx.fillStyle = c % 3 === 0 ? '#fde68a' : c % 2 === 0 ? '#a16207' : '#57534e';
      ctx.fillRect(rx, ry, c % 4 === 0 ? 5 : 3, c % 3 === 0 ? 4 : 3);
    }
    ctx.restore();
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// LUNALA SIGNATURE & FULL 4-MOVE KIT (MOONGEIST BEAM · MOONBLAST · SHADOW BALL · PSYCHIC)
// ═══════════════════════════════════════════════════════════════════════════

/** Draws a crisp pixel-shaded Full Moon (or eerie violet Spectral Eclipse Moon) */
function drawLunarDisc(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  haloColor: string,
  bodyColor: string,
  craterColor: string,
  eclipseProgress = 0
) {
  if (radius < 4) return;
  const x = Math.round(cx);
  const y = Math.round(cy);

  ctx.save();
  // Soft outer moonlight corona
  ctx.globalAlpha *= 0.34;
  ctx.fillStyle = haloColor;
  ctx.beginPath();
  ctx.arc(x, y, Math.round(radius * 1.55), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  // Luminous full-moon body
  ctx.fillStyle = bodyColor;
  ctx.beginPath();
  ctx.arc(x, y, Math.round(radius), 0, Math.PI * 2);
  ctx.fill();

  // Subtle pixel lunar maria craters
  ctx.fillStyle = craterColor;
  ctx.beginPath();
  ctx.arc(x - Math.round(radius * 0.28), y - Math.round(radius * 0.16), Math.max(2, Math.round(radius * 0.24)), 0, Math.PI * 2);
  ctx.arc(x + Math.round(radius * 0.26), y + Math.round(radius * 0.2), Math.max(2, Math.round(radius * 0.18)), 0, Math.PI * 2);
  ctx.arc(x + Math.round(radius * 0.12), y - Math.round(radius * 0.34), Math.max(1.5, Math.round(radius * 0.12)), 0, Math.PI * 2);
  ctx.fill();

  // Spectral eclipse shadow + violet corona when Lunala channels Moongeist Beam
  if (eclipseProgress > 0.02) {
    ctx.fillStyle = `rgba(22, 10, 52, ${(eclipseProgress * 0.82).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(x + Math.round(radius * (1 - eclipseProgress) * 0.5), y, Math.round(radius * 0.86), 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(x, y, Math.round(radius * 1.06), 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/** Draws Lunala's razor-sharp golden/spectral Crescent Moon crest */
function drawCrescentGlyph(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  rot: number,
  outerColor: string,
  coreColor: string,
  lineWidth = 3
) {
  if (radius < 4) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.lineCap = 'round';

  ctx.strokeStyle = outerColor;
  ctx.lineWidth = lineWidth + 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, radius, -Math.PI * 0.68, Math.PI * 0.68, false);
  ctx.stroke();

  ctx.strokeStyle = coreColor;
  ctx.lineWidth = Math.max(1.4, lineWidth * 0.65);
  ctx.beginPath();
  ctx.arc(0, 0, radius, -Math.PI * 0.64, Math.PI * 0.64, false);
  ctx.stroke();
  ctx.restore();
}

/**
 * 21. MOONGEIST BEAM (Lunala's Signature Move)
 *     Phase 1 (0.00–0.42): Midnight cosmos + radiant Full Moon shifting into a violet Spectral Eclipse;
 *                          Lunala's twin golden crescent halos & glowing cyan-gold third eye gather
 *                          18 spectral starlight wisps into a dense cosmic singularity.
 *     Phase 2 (0.34–0.80): Colossal 4-layer Moongeist spectral beam (obsidian-violet -> amethyst ->
 *                          lunar cyan -> blinding white) fires Attacker -> Defender with twin helical
 *                          golden-violet starlight ribbons & 6 slicing crescent shock rings.
 *     Phase 3 (0.54–1.00): Spectral Lunar Nova engulfs target with moonlight column, triple shockwave
 *                          rings, shimmering eclipse crescent seal, 28 rising astral wisps & double flash.
 */
function renderMoongeistBeamVfx({ ctx, w, h, from, to, p }: MoveVfxContext) {
  // 1. Midnight Eclipse Cosmos & Radiant Full Moon Backdrop (0.00 -> 1.00)
  const skyAlpha =
    p < 0.14
      ? (p / 0.14) * 0.76
      : p < 0.84
        ? 0.76
        : Math.max(0, (1 - p) / 0.16) * 0.76;

  const moonX = Math.round(w * 0.5);
  const moonY = 44;

  if (skyAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = skyAlpha;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#040314');
    bg.addColorStop(0.5, '#150b38');
    bg.addColorStop(1, '#261152');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // 38 Twinkling cosmic indigo, cyan & golden nebula stars
    for (let i = 0; i < 38; i++) {
      const sx = (i * 89 + 19) % w;
      const sy = (i * 43 + 11) % (h - 32);
      const tw = Math.sin(p * 24 + i * 2.1);
      if (tw > -0.25) {
        ctx.fillStyle = i % 5 === 0 ? '#fde047' : i % 3 === 0 ? '#67e8f9' : i % 2 === 0 ? '#c084fc' : '#ffffff';
        const sz = i % 7 === 0 ? 3 : 2;
        ctx.fillRect(sx, sy, sz, sz);
      }
    }

    // Full Moon shifting into Spectral Violet Eclipse as Lunala fires!
    const eclipseT = clamp01((p - 0.24) / 0.22);
    drawLunarDisc(ctx, moonX, moonY, 26, '#a855f7', '#eef2ff', '#c7d2fe', eclipseT);

    // Golden lunar halo ring orbiting the eclipsed moon
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.45)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 34 + Math.sin(p * 18) * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const angle = Math.atan2(dy, dx);
  const perpX = -Math.sin(angle);
  const perpY = Math.cos(angle);

  // 2. PHASE 1 (0.00 -> 0.44): Full-Moon Awakening — Twin Golden Crescents & Third-Eye Singularity
  if (p < 0.44) {
    const t1 = clamp01(p / 0.34);
    const fadeOut = p > 0.34 ? Math.max(0, 1 - (p - 0.34) / 0.1) : 1;

    ctx.save();
    ctx.globalAlpha = clamp01(t1 * 1.9) * fadeOut;

    // Lunar starlight tether pouring down from the Eclipse Moon into Lunala's third eye
    ctx.strokeStyle = 'rgba(192, 132, 252, 0.38)';
    ctx.lineWidth = lerp(3, 12, easeOutCubic(t1));
    ctx.beginPath();
    ctx.moveTo(moonX, moonY + 12);
    ctx.lineTo(from.x, from.y - 4);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(moonX, moonY + 12);
    ctx.lineTo(from.x, from.y - 4);
    ctx.stroke();

    // Twin opposing golden crescent halos flanking Lunala (mirroring its golden wing crescents!)
    const haloR = lerp(18, 42, easeOutCubic(t1));
    const spin = p * 5.2;
    drawCrescentGlyph(ctx, from.x, from.y - 2, haloR, spin, '#f59e0b', '#fef08a', 2.6);
    drawCrescentGlyph(ctx, from.x, from.y - 2, haloR, spin + Math.PI, '#7c3aed', '#e9d5ff', 2.4);

    // 18 Spectral cyan-violet starlight wisps spiraling into Lunala's third eye
    for (let m = 0; m < 18; m++) {
      const mt = (t1 * 1.65 + m / 18) % 1;
      const dist = lerp(58, 5, easeInQuad(mt));
      const ang = m * 1.7 + p * 14;
      ctx.fillStyle = m % 4 === 0 ? '#fde047' : m % 2 === 0 ? '#67e8f9' : '#c084fc';
      ctx.fillRect(Math.round(from.x + Math.cos(ang) * dist), Math.round(from.y - 4 + Math.sin(ang) * dist * 0.72), 3, 3);
    }

    // Pulsing Third-Eye Spectral Singularity Core
    const coreR = lerp(4, 16, easeOutCubic(t1));
    drawPixelOrb(ctx, from.x, from.y - 4, coreR, '#4c1d95', '#7c3aed', '#e0f2fe');
    drawPixelStar(ctx, from.x, from.y - 4, coreR * 1.45, '#fde047', '#ffffff');
    ctx.restore();
  }

  // 3. PHASE 2 (0.34 -> 0.82): Sinister Full-Moon Spectral Starlight Beam (4-Layer + Twin Helices)
  if (p >= 0.34 && p < 0.82) {
    const reach = clamp01((p - 0.34) / 0.18);
    const pinch = p > 0.68 ? Math.max(0, 1 - (p - 0.68) / 0.14) : 1;
    const pulse = 1 + Math.sin(p * 64) * 0.14;
    const ex = lerp(from.x, to.x, easeOutCubic(reach));
    const ey = lerp(from.y, to.y, easeOutCubic(reach));

    ctx.save();
    ctx.lineCap = 'round';

    // Outer pitch-violet spectral cloak
    ctx.strokeStyle = 'rgba(76, 29, 149, 0.76)';
    ctx.lineWidth = Math.max(2, 36 * pulse * pinch);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y - 4);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    // Amethyst ghost-starlight mid layer
    ctx.strokeStyle = '#7c3aed';
    ctx.lineWidth = Math.max(2, 22 * pulse * pinch);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y - 4);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    // Eerie lunar-cyan inner beam
    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = Math.max(1.5, 11 * pulse * pinch);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y - 4);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    // Blinding silver-white starlight core
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1.2, 4.5 * pulse * pinch);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y - 4);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    // Twin golden & lavender starlight helices coiling along the beam
    for (let hIdx = 0; hIdx < 2; hIdx++) {
      ctx.strokeStyle = hIdx === 0 ? '#fde047' : '#e9d5ff';
      ctx.lineWidth = hIdx === 0 ? 2.4 * pinch : 1.8 * pinch;
      ctx.beginPath();
      const segs = 18;
      for (let k = 0; k <= segs; k++) {
        const f = (k / segs) * reach;
        const bx = lerp(from.x, to.x, f);
        const by = lerp(from.y - 4, to.y, f);
        const amp = (15 * pinch) * (0.4 + Math.sin(f * Math.PI) * 0.7);
        const wave = Math.sin(f * Math.PI * 5 - p * 42 + hIdx * Math.PI) * amp;
        const wx = bx + perpX * wave;
        const wy = by + perpY * wave;
        if (k === 0) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.stroke();
    }

    // 6 Rotating Crescent Shock-Rings surging forward down the beam
    for (let r = 0; r < 6; r++) {
      const rf = ((p - 0.34) * 2.4 + r * 0.165) % 1;
      if (rf > reach) continue;
      const rx = from.x + dx * rf;
      const ry = from.y - 4 + (to.y - (from.y - 4)) * rf;
      const ringSize = lerp(12, 26, rf) * pinch;
      ctx.strokeStyle = r % 2 === 0 ? '#fde047' : '#c084fc';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(rx, ry, Math.max(1, ringSize * 0.36), Math.max(1, ringSize), angle, 0, Math.PI * 2);
      ctx.stroke();
    }

    drawPixelOrb(ctx, from.x, from.y - 4, 14 * pinch, '#4c1d95', '#a855f7', '#ffffff');
    ctx.restore();
  }

  // 4. PHASE 3 (0.54 -> 1.00): Spectral Lunar Nova, Eclipse Seal & Astral Starfall
  if (p >= 0.54) {
    const et = clamp01((p - 0.54) / 0.46);
    const fade = et < 0.62 ? 1 : Math.max(0, 1 - (et - 0.62) / 0.38);

    ctx.save();
    ctx.globalAlpha = fade;

    // Towering translucent spectral moonlight pillar rising from the target
    const pilW = Math.round(lerp(20, 52, Math.sin(Math.min(1, et * 1.25) * Math.PI)));
    if (pilW > 3) {
      ctx.fillStyle = 'rgba(124, 58, 237, 0.42)';
      ctx.fillRect(Math.round(to.x - pilW * 0.62), 0, Math.round(pilW * 1.24), Math.round(to.y + 18));
      ctx.fillStyle = 'rgba(103, 232, 249, 0.48)';
      ctx.fillRect(Math.round(to.x - pilW * 0.28), 0, Math.round(pilW * 0.56), Math.round(to.y + 18));
    }

    // Expanding dark-violet eclipse aura sphere engulfing target
    const sphereR = lerp(12, 54, easeOutCubic(et));
    ctx.fillStyle = 'rgba(88, 28, 135, 0.34)';
    ctx.beginPath();
    ctx.arc(to.x, to.y, sphereR, 0, Math.PI * 2);
    ctx.fill();

    // Triple nested lunar shockwave rings on the platform
    const r1 = lerp(14, 98, easeOutCubic(et));
    ctx.strokeStyle = '#7c3aed';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.ellipse(to.x, to.y + 16, r1, r1 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    const r2 = lerp(10, 70, easeOutCubic(et));
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(to.x, to.y + 16, r2, r2 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    const r3 = lerp(6, 44, easeOutCubic(et));
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(to.x, to.y + 16, r3, r3 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Shimmering Golden-Violet Lunar Crescent Seal burning over the impact site (et: 0.04 -> 0.62)
    if (et >= 0.04 && et < 0.64) {
      const ct = clamp01((et - 0.04) / 0.6);
      ctx.save();
      ctx.globalAlpha = Math.sin(ct * Math.PI) * 0.92;
      drawCrescentGlyph(ctx, to.x, to.y - 4, lerp(16, 42, easeOutCubic(ct)), -0.35 + ct * 0.8, '#a855f7', '#fde047', 3.2);
      ctx.restore();
    }

    // 28 Swirling amethyst, cyan starlight, gold & silver astral wisps rising into the night
    for (let s = 0; s < 28; s++) {
      const ang = (s / 28) * Math.PI * 2 + et * 3.4;
      const dist = lerp(8, 82, easeOutCubic(et)) * (0.6 + (s % 4) * 0.16);
      const sx = Math.round(to.x + Math.cos(ang) * dist);
      const sy = Math.round(to.y + Math.sin(ang) * dist * 0.58 - et * 24);
      ctx.fillStyle =
        s % 5 === 0 ? '#fde047' : s % 3 === 0 ? '#67e8f9' : s % 2 === 0 ? '#c084fc' : '#ffffff';
      ctx.fillRect(sx - 1, sy - 1, s % 4 === 0 ? 4 : 3, 3);
    }

    if (et < 0.36) {
      drawPixelStar(ctx, to.x, to.y, lerp(20, 40, Math.sin((et / 0.36) * Math.PI)), '#c084fc', '#ffffff');
    }
    ctx.restore();

    // Crisp violet-silver double strobe impact flash (0.56 -> 0.69)
    if (p >= 0.56 && p < 0.69) {
      const ft = (p - 0.56) / 0.13;
      const strobe = ft < 0.38 || (ft > 0.58 && ft < 0.82) ? 0.64 : 0.14;
      ctx.save();
      ctx.globalAlpha = strobe * (1 - ft * 0.45);
      ctx.fillStyle = '#ede9fe';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }
}

/**
 * 22. MOONBLAST (Lunala Move #4 — also shared by Latias & Fairy Pokémon)
 *     Phase 1 (0.00–0.38): Rose-twilight glow + pastel Rosy-Pearl Full Moon shining above attacker,
 *                          channeling soft moonlight rays into a radiant Fairy Moon Sphere.
 *     Phase 2 (0.30–0.58): Glowing rose-pearl Moon Sphere arcs swiftly Attacker -> Defender with
 *                          orbiting fairy sparkles and a shimmering stardust ribbon trail.
 *     Phase 3 (0.52–1.00): Luminous pastel Moonburst explosion with rose/pearl shock rings, giant
 *                          star flare & 22 drifting fairy sparkles and moon-petals.
 */
function renderMoonblastVfx({ ctx, w, h, from, to, p, attackerSide }: MoveVfxContext) {
  // 1. Soft rose-indigo twilight glow backdrop
  const dim = p < 0.14 ? (p / 0.14) * 0.46 : p < 0.8 ? 0.46 : Math.max(0, (1 - p) / 0.2) * 0.46;
  const skyMoonX = attackerSide === 'player' ? Math.round(w * 0.24) : Math.round(w * 0.76);
  const skyMoonY = 42;

  if (dim > 0.01) {
    ctx.save();
    ctx.globalAlpha = dim;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#1c0b2e');
    bg.addColorStop(0.6, '#3b124a');
    bg.addColorStop(1, '#4c1650');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // Radiant pastel Rosy-Pearl Full Moon shining above attacker
  const moonFade = p < 0.14 ? p / 0.14 : p < 0.72 ? 1 : Math.max(0, (1 - p) / 0.28);
  if (moonFade > 0.02) {
    ctx.save();
    ctx.globalAlpha = moonFade * 0.94;
    drawLunarDisc(ctx, skyMoonX, skyMoonY, 24, '#f472b6', '#fdf2f8', '#fbcfe8', 0);
    ctx.restore();
  }

  // 2. PHASE 1 (0.00 -> 0.38): Soft Moonlight Rays pouring into a Fairy Moon Orb
  if (p < 0.38) {
    const t1 = clamp01(p / 0.3);
    const fadeOut = p > 0.3 ? Math.max(0, 1 - (p - 0.3) / 0.08) : 1;

    ctx.save();
    ctx.globalAlpha = clamp01(t1 * 1.8) * fadeOut;

    // Soft pastel moonlight beam from sky moon down to attacker
    ctx.strokeStyle = 'rgba(244, 114, 182, 0.32)';
    ctx.lineWidth = lerp(8, 22, easeOutCubic(t1));
    ctx.beginPath();
    ctx.moveTo(skyMoonX, skyMoonY + 10);
    ctx.lineTo(from.x, from.y);
    ctx.stroke();

    // 14 Spiraling fairy rose-gold sparkles feeding the orb
    for (let m = 0; m < 14; m++) {
      const mt = (t1 * 1.5 + m / 14) % 1;
      const dist = lerp(46, 5, easeInQuad(mt));
      const ang = m * 1.9 + p * 12;
      ctx.fillStyle = m % 3 === 0 ? '#fef08a' : m % 2 === 0 ? '#f472b6' : '#ffffff';
      ctx.fillRect(Math.round(from.x + Math.cos(ang) * dist), Math.round(from.y + Math.sin(ang) * dist * 0.75), 3, 3);
    }

    const orbR = lerp(4, 15, easeOutCubic(t1));
    drawPixelOrb(ctx, from.x, from.y, orbR, '#db2777', '#f472b6', '#ffffff');
    drawPixelStar(ctx, from.x, from.y, orbR * 1.3, '#fbcfe8', '#ffffff');
    ctx.restore();
  }

  // 3. PHASE 2 (0.30 -> 0.58): Glowing Rose-Pearl Moon Orb Launch with Stardust Ribbon
  if (p >= 0.3 && p < 0.6) {
    const lt = clamp01((p - 0.3) / 0.25);
    const lFade = p > 0.55 ? Math.max(0, 1 - (p - 0.55) / 0.05) : 1;
    const travel = easeInQuad(lt);
    const arcLift = Math.sin(travel * Math.PI) * 26;
    const cx = lerp(from.x, to.x, travel);
    const cy = lerp(from.y, to.y, travel) - arcLift;

    ctx.save();
    ctx.globalAlpha = lFade;

    // Luminous pastel stardust ribbon tail
    ctx.strokeStyle = 'rgba(244, 114, 182, 0.58)';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    const steps = 10;
    for (let k = 0; k <= steps; k++) {
      const tf = Math.max(0, travel - (1 - k / steps) * 0.34);
      const tx = lerp(from.x, to.x, tf);
      const ty = lerp(from.y, to.y, tf) - Math.sin(tf * Math.PI) * 26;
      if (k === 0) ctx.moveTo(tx, ty);
      else ctx.lineTo(tx, ty);
    }
    ctx.stroke();

    ctx.strokeStyle = '#fdf2f8';
    ctx.lineWidth = 5;
    ctx.stroke();

    // 2 Orbiting fairy starlight motes swirling around the Moon Orb
    for (let orb = 0; orb < 2; orb++) {
      const oa = p * 28 + orb * Math.PI;
      drawPixelStar(ctx, cx + Math.cos(oa) * 18, cy + Math.sin(oa) * 12, 6, '#fef08a', '#ffffff');
    }

    drawPixelOrb(ctx, cx, cy, 16, '#db2777', '#f472b6', '#ffffff');
    drawPixelStar(ctx, cx, cy, 22, '#fbcfe8', '#ffffff');
    ctx.restore();
  }

  // 4. PHASE 3 (0.52 -> 1.00): Fairy Moonburst Explosion & Drifting Starlight Petals
  if (p >= 0.52) {
    const et = clamp01((p - 0.52) / 0.48);
    ctx.save();
    ctx.globalAlpha = 1 - et * 0.92;

    // Radiant rose-pearl explosion aura
    const auraR = lerp(12, 54, easeOutCubic(et));
    ctx.fillStyle = 'rgba(244, 114, 182, 0.32)';
    ctx.beginPath();
    ctx.arc(to.x, to.y, auraR, 0, Math.PI * 2);
    ctx.fill();

    // Double fairy moonlight shockwave rings
    const r1 = lerp(10, 74, easeOutCubic(et));
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(to.x, to.y, r1, 0, Math.PI * 2);
    ctx.stroke();

    const r2 = lerp(6, 52, easeOutCubic(et));
    ctx.strokeStyle = '#fdf2f8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(to.x, to.y, r2, 0, Math.PI * 2);
    ctx.stroke();

    // 22 Drifting fairy rose-gold sparkles & glowing moon-petals
    for (let s = 0; s < 22; s++) {
      const ang = (s / 22) * Math.PI * 2 + et * 2.2;
      const dist = lerp(8, 68, easeOutCubic(et)) * (0.65 + (s % 3) * 0.18);
      const sx = Math.round(to.x + Math.cos(ang) * dist);
      const sy = Math.round(to.y + Math.sin(ang) * dist - et * 18);
      ctx.fillStyle = s % 4 === 0 ? '#fef08a' : s % 3 === 0 ? '#ffffff' : s % 2 === 0 ? '#f472b6' : '#fbcfe8';
      ctx.fillRect(sx - 1, sy - 1, s % 3 === 0 ? 4 : 3, 3);
    }

    if (et < 0.42) {
      drawPixelStar(ctx, to.x, to.y, lerp(16, 34, Math.sin((et / 0.42) * Math.PI)), '#f472b6', '#ffffff');
    }
    ctx.restore();

    // Soft pastel pearl flash at impact (0.54 -> 0.64)
    if (p >= 0.54 && p < 0.64) {
      const ft = (p - 0.54) / 0.1;
      ctx.save();
      ctx.globalAlpha = (1 - ft) * 0.42;
      ctx.fillStyle = '#fdf2f8';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// SOLGALEO & DUSK MANE NECROZMA SIGNATURE KIT (SUNSTEEL STRIKE · IRON HEAD · PSYCHIC · FLAMETHROWER / EARTHQUAKE)
// ═══════════════════════════════════════════════════════════════════════════

/** Draws Solgaleo's iconic Radiant Sun Phase 8-Pointed Solar Mane Corona Crest */
function drawSolarCoronaCrest(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  rot: number,
  outerColor: string,
  midColor: string,
  coreColor = '#ffffff'
) {
  if (radius < 5) return;
  const spikes = 8;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);

  // 8 Alternating long/short blazing solar flare spikes
  for (let i = 0; i < spikes; i++) {
    const ang = (i / spikes) * Math.PI * 2;
    const isMajor = i % 2 === 0;
    const tipR = radius * (isMajor ? 1.48 : 1.15);
    const baseHalfW = radius * (isMajor ? 0.24 : 0.16);
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    const px = -sinA;
    const py = cosA;

    ctx.fillStyle = isMajor ? outerColor : midColor;
    ctx.beginPath();
    ctx.moveTo(cosA * (radius * 0.58) + px * baseHalfW, sinA * (radius * 0.58) + py * baseHalfW);
    ctx.lineTo(cosA * tipR, sinA * tipR);
    ctx.lineTo(cosA * (radius * 0.58) - px * baseHalfW, sinA * (radius * 0.58) - py * baseHalfW);
    ctx.closePath();
    ctx.fill();

    // Inner incandescent highlight along major spikes
    if (isMajor) {
      ctx.fillStyle = coreColor;
      ctx.beginPath();
      ctx.moveTo(cosA * (radius * 0.65) + px * (baseHalfW * 0.45), sinA * (radius * 0.65) + py * (baseHalfW * 0.45));
      ctx.lineTo(cosA * (tipR * 0.88), sinA * (tipR * 0.88));
      ctx.lineTo(cosA * (radius * 0.65) - px * (baseHalfW * 0.45), sinA * (radius * 0.65) - py * (baseHalfW * 0.45));
      ctx.closePath();
      ctx.fill();
    }
  }

  // Forged steel-gold solar halo bezel
  ctx.strokeStyle = outerColor;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.64, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = coreColor;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.52, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/**
 * 23. SUNSTEEL STRIKE (Solgaleo & Dusk Mane Necrozma's Signature Move)
 *     Phase 1 (0.00–0.42): Scorched solar cosmos + blazing upper Sun pours solar light down onto
 *                          attacker; Solgaleo's Radiant Sun Phase 8-point Solar Corona Crest &
 *                          forged-steel orbital rings ignite around its forehead Third-Eye core.
 *     Phase 2 (0.34–0.62): Blazing unstoppable Solar-Steel Meteor rockets Attacker -> Defender with
 *                          4-layer flare wake, twin gold/steel helical streams (prismatic cyan accent
 *                          for Necrozma!), 4 supersonic Mach shock cones & solar flare head.
 *     Phase 3 (0.56–1.00): Supernova Solar Detonation — 8 blinding radial sun-flare beams slice across
 *                          the stage, golden solar pillar erupts, triple shockwave rings, shimmering
 *                          Solar Corona seal, 28 steel shards/plasma embers & golden double flash.
 */
function renderSunsteelStrikeVfx({ ctx, w, h, from, to, p, attackerSpeciesId }: MoveVfxContext) {
  const isNecrozma = (attackerSpeciesId || '').toLowerCase() === 'necrozma';
  const sunX = Math.round(w * 0.5);
  const sunY = 42;

  // 1. Radiant Solar Cosmos & Blazing Upper Sun Backdrop (0.00 -> 1.00)
  const skyAlpha =
    p < 0.13
      ? (p / 0.13) * 0.72
      : p < 0.84
        ? 0.72
        : Math.max(0, (1 - p) / 0.16) * 0.72;

  if (skyAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = skyAlpha;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#160702');
    bg.addColorStop(0.5, '#431407');
    bg.addColorStop(1, '#6c2208');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // 32 Shimmering golden-amber stellar plasma motes drifting across solar space
    for (let i = 0; i < 32; i++) {
      const sx = (i * 83 + 17) % w;
      const sy = (i * 47 + 13) % (h - 32);
      const tw = Math.sin(p * 24 + i * 2.2);
      if (tw > -0.25) {
        ctx.fillStyle =
          isNecrozma && i % 5 === 0
            ? '#38bdf8'
            : i % 4 === 0
              ? '#ffffff'
              : i % 2 === 0
                ? '#fde047'
                : '#fb923c';
        ctx.fillRect(sx, sy, i % 6 === 0 ? 3 : 2, i % 6 === 0 ? 3 : 2);
      }
    }

    // Blazing Radiant Sun shining high at the apex of the battlefield
    drawSolarCoronaCrest(ctx, sunX, sunY, 22 + Math.sin(p * 18) * 2, p * 2.4, '#ea580c', '#facc15', '#ffffff');
    drawPixelOrb(ctx, sunX, sunY, 15, '#ea580c', '#fde047', '#ffffff');
    ctx.restore();
  }

  // 2. PHASE 1 (0.00 -> 0.42): Radiant Sun Phase Ignition & Forged-Steel Mane Compression
  if (p < 0.42) {
    const t1 = clamp01(p / 0.34);
    const fadeOut = p > 0.34 ? Math.max(0, 1 - (p - 0.34) / 0.08) : 1;

    ctx.save();
    ctx.globalAlpha = clamp01(t1 * 1.9) * fadeOut;

    // Blinding Solar Corona pillar pouring straight down from the Sun onto attacker
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.34)';
    ctx.lineWidth = lerp(6, 20, easeOutCubic(t1));
    ctx.beginPath();
    ctx.moveTo(sunX, sunY + 12);
    ctx.lineTo(from.x, from.y);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.68)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(sunX, sunY + 12);
    ctx.lineTo(from.x, from.y);
    ctx.stroke();

    // Solgaleo's 8-Point Radiant Solar Corona Crest igniting behind attacker
    const crestR = lerp(16, 44, easeOutCubic(t1));
    drawSolarCoronaCrest(ctx, from.x, from.y - 2, crestR, p * 6.5, '#f97316', '#facc15', '#ffffff');

    // Twin forged brushed-steel metallic rings compressing around attacker
    for (let r = 0; r < 2; r++) {
      const rx = lerp(52, 20, easeInQuad(t1)) + r * 8;
      ctx.strokeStyle = r === 0 ? '#e2e8f0' : isNecrozma ? '#38bdf8' : '#fde047';
      ctx.lineWidth = r === 0 ? 2.6 : 1.8;
      ctx.beginPath();
      ctx.ellipse(from.x, from.y + 4, rx, rx * 0.38, r === 0 ? -0.2 : 0.2, p * 18 + r, p * 18 + r + Math.PI * 1.55);
      ctx.stroke();
    }

    // 18 Molten-gold & forged-steel sparks converging into Third-Eye Solar Core
    for (let m = 0; m < 18; m++) {
      const mt = (t1 * 1.6 + m / 18) % 1;
      const dist = lerp(58, 5, easeInQuad(mt));
      const ang = m * 1.8 + p * 14;
      ctx.fillStyle = m % 4 === 0 ? '#f8fafc' : m % 2 === 0 ? '#fde047' : '#f97316';
      ctx.fillRect(Math.round(from.x + Math.cos(ang) * dist), Math.round(from.y + Math.sin(ang) * dist * 0.72), 3, 3);
    }

    const coreR = lerp(5, 17, easeOutCubic(t1));
    drawPixelOrb(ctx, from.x, from.y - 2, coreR, '#ea580c', '#facc15', '#ffffff');
    drawPixelStar(ctx, from.x, from.y - 2, coreR * 1.4, '#fef08a', '#ffffff');
    ctx.restore();
  }

  // 3. PHASE 2 (0.34 -> 0.62): Unstoppable Meteoric Sunsteel Charge (Attacker -> Defender)
  if (p >= 0.34 && p < 0.63) {
    const ct = clamp01((p - 0.34) / 0.24);
    const cFade = p > 0.58 ? Math.max(0, 1 - (p - 0.58) / 0.05) : 1;
    const travel = easeInQuad(ct);
    const headX = lerp(from.x, to.x, travel);
    const headY = lerp(from.y, to.y, travel);
    const tailTravel = Math.max(0, travel - 0.6);
    const tailX = lerp(from.x, to.x, tailTravel);
    const tailY = lerp(from.y, to.y, tailTravel);

    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const chargeAngle = Math.atan2(dy, dx);
    const perpX = -Math.sin(chargeAngle);
    const perpY = Math.cos(chargeAngle);

    ctx.save();
    ctx.globalAlpha = cFade;
    ctx.lineCap = 'round';

    // 4-Layer blazing solar-steel comet wake
    ctx.strokeStyle = 'rgba(234, 88, 12, 0.76)';
    ctx.lineWidth = 34;
    ctx.beginPath();
    ctx.moveTo(tailX, tailY);
    ctx.lineTo(headX, headY);
    ctx.stroke();

    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(tailX, tailY);
    ctx.lineTo(headX, headY);
    ctx.stroke();

    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(tailX, tailY);
    ctx.lineTo(headX, headY);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(tailX, tailY);
    ctx.lineTo(headX, headY);
    ctx.stroke();

    // Twin Gold & Forged-Steel (or Necrozma Prismatic Cyan) helical flare trails
    for (let hIdx = 0; hIdx < 2; hIdx++) {
      ctx.strokeStyle = hIdx === 0 ? '#fde047' : isNecrozma ? '#38bdf8' : '#cbd5e1';
      ctx.lineWidth = hIdx === 0 ? 2.6 : 2;
      ctx.beginPath();
      const segs = 14;
      for (let k = 0; k <= segs; k++) {
        const f = k / segs;
        const bx = lerp(tailX, headX, f);
        const by = lerp(tailY, headY, f);
        const wave = Math.sin(f * Math.PI * 3.8 - p * 46 + hIdx * Math.PI) * (15 * (1 - f * 0.42));
        const wx = bx + perpX * wave;
        const wy = by + perpY * wave;
        if (k === 0) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.stroke();
    }

    // 4 Supersonic Solar-Steel Mach Shock Cones piercing forward around the meteor head
    for (let ring = 0; ring < 4; ring++) {
      const rf = Math.max(0, travel - ring * 0.12);
      if (rf <= 0.02) continue;
      const rx = lerp(from.x, to.x, rf);
      const ry = lerp(from.y, to.y, rf);
      const rSize = lerp(12, 28, ring / 3);
      ctx.strokeStyle = ring === 0 ? '#ffffff' : ring % 2 === 1 ? '#fde047' : '#cbd5e1';
      ctx.lineWidth = ring === 0 ? 2.6 : 1.8;
      ctx.beginPath();
      ctx.ellipse(rx, ry, Math.max(1, rSize * 0.36), Math.max(1, rSize), chargeAngle, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Blazing Sunsteel Meteor Head + Rotating Solar Corona Flare
    drawSolarCoronaCrest(ctx, headX, headY, 20, p * 18, '#f97316', '#fde047', '#ffffff');
    drawPixelOrb(ctx, headX, headY, 15, '#ea580c', '#fde047', '#ffffff');
    ctx.restore();
  }

  // 4. PHASE 3 (0.56 -> 1.00): Supernova Solar Detonation, 8 Flare Beams & Steel Shards
  if (p >= 0.56) {
    const et = clamp01((p - 0.56) / 0.44);
    const fade = et < 0.62 ? 1 : Math.max(0, 1 - (et - 0.62) / 0.38);

    ctx.save();
    ctx.globalAlpha = fade;

    // Towering Golden-White Solar Corona Pillar erupting skyward from the impact crater
    const pilW = Math.round(lerp(22, 58, Math.sin(Math.min(1, et * 1.25) * Math.PI)));
    if (pilW > 3) {
      ctx.fillStyle = 'rgba(234, 88, 12, 0.48)';
      ctx.fillRect(Math.round(to.x - pilW * 0.65), 0, Math.round(pilW * 1.3), Math.round(to.y + 18));
      ctx.fillStyle = 'rgba(250, 204, 21, 0.72)';
      ctx.fillRect(Math.round(to.x - pilW * 0.34), 0, Math.round(pilW * 0.68), Math.round(to.y + 18));
      ctx.fillStyle = '#fffbeb';
      ctx.fillRect(Math.round(to.x - Math.max(2, pilW * 0.14)), 0, Math.max(4, Math.round(pilW * 0.28)), Math.round(to.y + 18));
    }

    // 8 Blinding Radial Sun-Flare Beams slicing outward from the supernova epicenter
    if (et < 0.72) {
      const rayFade = 1 - et / 0.72;
      ctx.save();
      ctx.globalAlpha = fade * rayFade;
      for (let ray = 0; ray < 8; ray++) {
        const ra = (ray / 8) * Math.PI * 2 + et * 0.6;
        const reach = lerp(22, 168, easeOutCubic(et));
        const rx = to.x + Math.cos(ra) * reach;
        const ry = to.y + Math.sin(ra) * reach;
        ctx.strokeStyle = ray % 2 === 0 ? '#fde047' : '#f97316';
        ctx.lineWidth = ray % 2 === 0 ? 5.5 : 3.2;
        ctx.beginPath();
        ctx.moveTo(to.x, to.y);
        ctx.lineTo(rx, ry);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(to.x, to.y);
        ctx.lineTo(rx, ry);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Expanding Supernova Plasma Sphere
    const sphereR = lerp(14, 58, easeOutCubic(et));
    ctx.fillStyle = 'rgba(250, 204, 21, 0.34)';
    ctx.beginPath();
    ctx.arc(to.x, to.y, sphereR, 0, Math.PI * 2);
    ctx.fill();

    // Triple nested impact shockwaves across the arena floor (Flare -> Gold -> Forged Steel)
    const r1 = lerp(16, 106, easeOutCubic(et));
    ctx.strokeStyle = '#ea580c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(to.x, to.y + 16, r1, r1 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    const r2 = lerp(10, 76, easeOutCubic(et));
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(to.x, to.y + 16, r2, r2 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    const r3 = lerp(6, 50, easeOutCubic(et));
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(to.x, to.y + 16, r3, r3 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Shimmering Radiant Solar Corona Crest burning above the impact site (et: 0.04 -> 0.62)
    if (et >= 0.04 && et < 0.64) {
      const gt = clamp01((et - 0.04) / 0.6);
      ctx.save();
      ctx.globalAlpha = Math.sin(gt * Math.PI) * 0.92;
      drawSolarCoronaCrest(ctx, to.x, to.y - 4, lerp(16, 40, easeOutCubic(gt)), gt * 2.2, '#f97316', '#fde047', '#ffffff');
      ctx.restore();
    }

    // 28 Flying forged-steel shards & incandescent solar plasma embers
    for (let s = 0; s < 28; s++) {
      const ang = (s / 28) * Math.PI * 2 + et * 2.4;
      const dist = lerp(8, 86, easeOutCubic(et)) * (0.62 + (s % 4) * 0.16);
      const sx = Math.round(to.x + Math.cos(ang) * dist);
      const sy = Math.round(to.y + Math.sin(ang) * dist * 0.58 - et * 20);
      ctx.fillStyle =
        isNecrozma && s % 6 === 0
          ? '#38bdf8'
          : s % 4 === 0
            ? '#f8fafc'
            : s % 3 === 0
              ? '#fde047'
              : s % 2 === 0
                ? '#f97316'
                : '#cbd5e1';
      ctx.fillRect(sx - 2, sy - 1, s % 4 === 0 ? 5 : 3, s % 3 === 0 ? 4 : 3);
    }

    if (et < 0.36) {
      drawPixelStar(ctx, to.x, to.y, lerp(22, 44, Math.sin((et / 0.36) * Math.PI)), '#fde047', '#ffffff');
    }
    ctx.restore();

    // Blinding golden-white supernova double strobe flash at impact (0.57 -> 0.71)
    if (p >= 0.57 && p < 0.71) {
      const ft = (p - 0.57) / 0.14;
      const strobe = ft < 0.38 || (ft > 0.58 && ft < 0.82) ? 0.72 : 0.14;
      ctx.save();
      ctx.globalAlpha = strobe * (1 - ft * 0.45);
      ctx.fillStyle = '#fef9c3';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// KYOGRE SIGNATURE & FULL 4-MOVE KIT (ORIGIN PULSE · SURF · ICE BEAM · THUNDERBOLT)
// ═══════════════════════════════════════════════════════════════════════════

/** Draws Kyogre's iconic glowing Primal Alpha (α) crest */
function drawAlphaGlyph(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  outerColor: string,
  innerColor: string,
  lineWidth = 3.2
) {
  if (radius < 5) return;
  const traceAlpha = () => {
    ctx.beginPath();
    const steps = 28;
    const maxT = Math.PI * 0.78;
    for (let i = 0; i <= steps; i++) {
      const t = lerp(-maxT, maxT, i / steps);
      const px = cx - Math.cos(t) * radius * 0.96;
      const py = cy + Math.sin(t * 2) * radius * 0.56;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
  };

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = outerColor;
  ctx.lineWidth = lineWidth + 2.4;
  traceAlpha();
  ctx.stroke();

  ctx.strokeStyle = innerColor;
  ctx.lineWidth = Math.max(1.4, lineWidth * 0.65);
  traceAlpha();
  ctx.stroke();
  ctx.restore();
}

/**
 * 24. ORIGIN PULSE (Kyogre's Signature Move)
 *     Phase 1 (0.00–0.42): Primordial Sea abyssal storm deluge + slanted rain + glowing Primal
 *                          Alpha (α) rune behind Kyogre; 5 luminous deep-sea light orbs form a
 *                          crescent battery around Kyogre gathering bioluminescent energy.
 *     Phase 2 (0.34–0.74): All 5 abyssal orbs fire converging curved beams of primordial ocean
 *                          light arcing gracefully across the battle sky into the defender with
 *                          racing cyan-white pulse beads.
 *     Phase 3 (0.54–1.00): Abyssal Tidal Maelstrom — towering bioluminescent waterspout pillar
 *                          with 6 swirling foam currents, triple oceanic shockwave rings, Primal
 *                          Alpha (α) seal flare, 30 glowing sea bubbles & cyan double flash.
 */
function renderOriginPulseVfx({ ctx, w, h, from, to, p, attackerSide }: MoveVfxContext) {
  const groundFromY = from.y + 18;
  const groundToY = to.y + 18;

  // 1. Primordial Sea Abyssal Trench & Torrential Storm Backdrop (0.00 -> 1.00)
  const seaAlpha =
    p < 0.14
      ? (p / 0.14) * 0.74
      : p < 0.84
        ? 0.74
        : Math.max(0, (1 - p) / 0.16) * 0.74;

  if (seaAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = seaAlpha;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#020b1c');
    bg.addColorStop(0.52, '#07224d');
    bg.addColorStop(1, '#0c3d6e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle shimmering bioluminescent ocean-floor caustics
    ctx.fillStyle = 'rgba(34, 211, 238, 0.11)';
    for (let c = 0; c < 4; c++) {
      const cy = h - 54 + c * 14;
      const shift = Math.round(Math.sin(p * 12 + c * 1.5) * 14);
      ctx.fillRect(shift, cy, w, 3);
    }

    // 28 Slanted torrential primordial rain streaks pouring across the sky
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.34)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let r = 0; r < 28; r++) {
      const rx = ((r * 57 - Math.round(p * 190)) % (w + 60) + (w + 60)) % (w + 60) - 30;
      const ry = ((r * 37 + Math.round(p * 340)) % (h + 40) + (h + 40)) % (h + 40) - 20;
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry + 16);
    }
    ctx.stroke();
    ctx.restore();
  }

  // 5 Primordial Deep-Sea Orb emitter positions arcing cleanly around Kyogre
  const dirSign = attackerSide === 'player' ? 1 : -1;
  const orbNodes = [
    { ox: -34 * dirSign, oy: -44, ctrlX: 0.36, ctrlY: -86, delay: 0.00 },
    { ox: 10 * dirSign, oy: -54, ctrlX: 0.48, ctrlY: -62, delay: 0.025 },
    { ox: 44 * dirSign, oy: -20, ctrlX: 0.52, ctrlY: -12, delay: 0.05 },
    { ox: 36 * dirSign, oy: 20, ctrlX: 0.56, ctrlY: 42, delay: 0.075 },
    { ox: -16 * dirSign, oy: 34, ctrlX: 0.44, ctrlY: 66, delay: 0.1 },
  ];

  // 2. PHASE 1 (0.00 -> 0.48): Primal Alpha (α) Awakening & 5 Deep-Sea Light Orbs Charging
  if (p < 0.56) {
    const t1 = clamp01(p / 0.34);
    const fadeOut = p > 0.42 ? Math.max(0, 1 - (p - 0.42) / 0.14) : 1;

    ctx.save();
    ctx.globalAlpha = clamp01(t1 * 1.9) * fadeOut;

    // Glowing Primal Alpha (α) rune pulsing behind Kyogre
    drawAlphaGlyph(ctx, from.x, from.y - 4, lerp(14, 40, easeOutCubic(t1)), '#0284c7', '#e0f2fe', 3.4);

    // Bioluminescent tidal surge rings rippling beneath Kyogre
    const surgeR = lerp(14, 62, easeOutCubic(t1));
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(from.x, groundFromY, surgeR, surgeR * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(from.x, groundFromY, surgeR * 0.62, surgeR * 0.22, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 18 Bioluminescent aqua light motes spiraling into Kyogre's orbital battery
    for (let m = 0; m < 18; m++) {
      const mt = (t1 * 1.55 + m / 18) % 1;
      const dist = lerp(60, 8, easeInQuad(mt));
      const ang = m * 1.85 - p * 13;
      ctx.fillStyle = m % 3 === 0 ? '#ffffff' : m % 2 === 0 ? '#22d3ee' : '#60a5fa';
      ctx.fillRect(Math.round(from.x + Math.cos(ang) * dist), Math.round(from.y + Math.sin(ang) * dist * 0.72), 3, 3);
    }

    // 5 Luminous Primordial Orbs manifesting in a crescent around Kyogre
    for (let i = 0; i < orbNodes.length; i++) {
      const node = orbNodes[i];
      const spawnT = clamp01((p - i * 0.03) / 0.2);
      if (spawnT <= 0) continue;
      const nx = from.x + node.ox;
      const ny = from.y + node.oy;
      const r = lerp(3, 11, easeOutCubic(spawnT)) * (1 + Math.sin(p * 42 + i) * 0.14);
      drawPixelOrb(ctx, nx, ny, r, '#1d4ed8', '#22d3ee', '#ffffff');
      drawPixelStar(ctx, nx, ny, r * 1.35, '#bae6fd', '#ffffff');
    }
    ctx.restore();
  }

  // 3. PHASE 2 (0.32 -> 0.76): 5 Converging Curved Beams of Primordial Deep-Sea Light
  if (p >= 0.32 && p < 0.78) {
    const beamFade = p > 0.64 ? Math.max(0, 1 - (p - 0.64) / 0.14) : 1;
    const midX = lerp(from.x, to.x, 0.5);
    const midY = lerp(from.y, to.y, 0.5);

    ctx.save();
    ctx.globalAlpha = beamFade;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let i = 0; i < orbNodes.length; i++) {
      const node = orbNodes[i];
      const startP = 0.32 + node.delay;
      const reach = clamp01((p - startP) / 0.2);
      if (reach <= 0.01) continue;

      const x0 = from.x + node.ox;
      const y0 = from.y + node.oy;
      const cx = lerp(x0, midX, node.ctrlX * 1.4);
      const cy = midY + node.ctrlY;
      const x2 = to.x;
      const y2 = to.y;

      const evalCurve = (t: number): Vec2 => {
        const u = 1 - t;
        return {
          x: u * u * x0 + 2 * u * t * cx + t * t * x2,
          y: u * u * y0 + 2 * u * t * cy + t * t * y2,
        };
      };

      const traceBeam = () => {
        ctx.beginPath();
        const segs = 14;
        for (let k = 0; k <= segs; k++) {
          const pt = evalCurve((k / segs) * easeOutCubic(reach));
          if (k === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
      };

      const pulse = 1 + Math.sin(p * 54 + i * 1.4) * 0.14;
      // Outer deep sapphire halo
      ctx.strokeStyle = 'rgba(29, 78, 216, 0.72)';
      ctx.lineWidth = Math.max(2, 16 * pulse * beamFade);
      traceBeam();
      ctx.stroke();

      // Bioluminescent cyan energy stream
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = Math.max(1.5, 9 * pulse * beamFade);
      traceBeam();
      ctx.stroke();

      // Pure aqua-white core
      ctx.strokeStyle = '#ecfeff';
      ctx.lineWidth = Math.max(1, 3.6 * pulse * beamFade);
      traceBeam();
      ctx.stroke();

      // Racing bright primordial pulse-bead surging down each beam into the target
      const beadT = ((p - startP) * 3.4) % 1;
      if (beadT <= reach) {
        const bp = evalCurve(beadT);
        drawPixelOrb(ctx, bp.x, bp.y, 7 * beamFade, '#0284c7', '#67e8f9', '#ffffff');
      }

      // Leading tip flare while beam is extending
      if (reach < 0.99) {
        const tip = evalCurve(easeOutCubic(reach));
        drawPixelStar(ctx, tip.x, tip.y, 13, '#67e8f9', '#ffffff');
      }
    }
    ctx.restore();
  }

  // 4. PHASE 3 (0.54 -> 1.00): Abyssal Tidal Maelstrom, Waterspout Pillar & Alpha Seal
  if (p >= 0.54) {
    const et = clamp01((p - 0.54) / 0.46);
    const fade = et < 0.62 ? 1 : Math.max(0, 1 - (et - 0.62) / 0.38);

    ctx.save();
    ctx.globalAlpha = fade;

    // Colossal Bioluminescent Waterspout Pillar erupting skyward from target platform
    const spoutW = Math.round(lerp(24, 62, Math.sin(Math.min(1, et * 1.25) * Math.PI)));
    if (spoutW > 3) {
      ctx.fillStyle = 'rgba(29, 78, 216, 0.54)';
      ctx.fillRect(Math.round(to.x - spoutW * 0.64), 0, Math.round(spoutW * 1.28), Math.round(groundToY));

      ctx.fillStyle = 'rgba(34, 211, 238, 0.74)';
      ctx.fillRect(Math.round(to.x - spoutW * 0.34), 0, Math.round(spoutW * 0.68), Math.round(groundToY));

      ctx.fillStyle = '#ecfeff';
      ctx.fillRect(Math.round(to.x - Math.max(2, spoutW * 0.14)), 0, Math.max(4, Math.round(spoutW * 0.28)), Math.round(groundToY));

      // 6 Swirling sea-foam spiral bands whipping up the abyssal waterspout
      for (let sw = 0; sw < 6; sw++) {
        const sy = ((groundToY - (et * 220 + sw * 42)) % (groundToY + 26) + (groundToY + 26)) % (groundToY + 26);
        const span = spoutW * (0.62 + (1 - sy / Math.max(1, groundToY + 18)) * 0.42);
        ctx.strokeStyle = sw % 2 === 0 ? '#ffffff' : '#67e8f9';
        ctx.lineWidth = sw % 2 === 0 ? 2.4 : 1.8;
        ctx.beginPath();
        ctx.ellipse(to.x, sy, Math.max(2, span), Math.max(3, span * 0.24), 0.14, 0.15, Math.PI * 1.15);
        ctx.stroke();
      }
    }

    // Triple nested oceanic shockwave rings rippling outward across the stage
    const r1 = lerp(16, 104, easeOutCubic(et));
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(to.x, groundToY, r1, r1 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    const r2 = lerp(10, 74, easeOutCubic(et));
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(to.x, groundToY, r2, r2 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    const r3 = lerp(6, 48, easeOutCubic(et));
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(to.x, groundToY, r3, r3 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Shimmering Primal Alpha (α) Seal blazing over the tidal maelstrom (et: 0.05 -> 0.62)
    if (et >= 0.05 && et < 0.63) {
      const at = clamp01((et - 0.05) / 0.58);
      ctx.save();
      ctx.globalAlpha = Math.sin(at * Math.PI) * 0.92;
      drawAlphaGlyph(ctx, to.x, to.y - 6, lerp(16, 42, easeOutCubic(at)), '#0284c7', '#ecfeff', 3.2);
      ctx.restore();
    }

    // 30 Bioluminescent water droplets, glowing sea bubbles & aqua sparkles spraying outward
    for (let s = 0; s < 30; s++) {
      const ang = (s / 30) * Math.PI * 2 + et * 3.2;
      const dist = lerp(8, 86, easeOutCubic(et)) * (0.6 + (s % 4) * 0.16);
      const sx = Math.round(to.x + Math.cos(ang) * dist);
      const sy = Math.round(to.y + Math.sin(ang) * dist * 0.56 - et * 24);
      if (s % 5 === 0) {
        // Crisp pixel bubble ring
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = s % 3 === 0 ? '#ffffff' : s % 2 === 0 ? '#22d3ee' : '#3b82f6';
        ctx.fillRect(sx - 1, sy - 1, s % 4 === 0 ? 4 : 3, 3);
      }
    }

    if (et < 0.36) {
      drawPixelStar(ctx, to.x, to.y, lerp(20, 42, Math.sin((et / 0.36) * Math.PI)), '#22d3ee', '#ffffff');
    }
    ctx.restore();

    // Blinding aqua-white double strobe impact flash (0.57 -> 0.70)
    if (p >= 0.57 && p < 0.7) {
      const ft = (p - 0.57) / 0.13;
      const strobe = ft < 0.38 || (ft > 0.58 && ft < 0.82) ? 0.68 : 0.14;
      ctx.save();
      ctx.globalAlpha = strobe * (1 - ft * 0.45);
      ctx.fillStyle = '#cffafe';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// DARKRAI SIGNATURE & FULL 4-MOVE KIT (DARK VOID · SHADOW BALL · CRUNCH · PSYCHIC)
// ═══════════════════════════════════════════════════════════════════════════

/** Draws a piercing pixel-art Nightmare Eye slit (honoring Darkrai's iconic icy-blue eye) */
function drawNightmareEye(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  irisColor: string,
  pupilColor = '#ffffff'
) {
  if (size < 3) return;
  const x = Math.round(cx);
  const y = Math.round(cy);
  const hw = Math.round(size);
  const hh = Math.max(2, Math.round(size * 0.42));

  ctx.save();
  // Dark shadowed socket
  ctx.fillStyle = '#090414';
  ctx.beginPath();
  ctx.moveTo(x - hw - 2, y);
  ctx.lineTo(x, y - hh - 2);
  ctx.lineTo(x + hw + 2, y);
  ctx.lineTo(x, y + hh + 2);
  ctx.closePath();
  ctx.fill();

  // Luminous nightmare iris
  ctx.fillStyle = irisColor;
  ctx.beginPath();
  ctx.moveTo(x - hw, y);
  ctx.lineTo(x, y - hh);
  ctx.lineTo(x + hw, y);
  ctx.lineTo(x, y + hh);
  ctx.closePath();
  ctx.fill();

  // Sharp vertical glowing slit pupil
  ctx.fillStyle = pupilColor;
  ctx.fillRect(x - 1, y - Math.max(1, hh - 1), 2, Math.max(2, (hh - 1) * 2));
  ctx.restore();
}

/** Draws a tiny pixel-art glowing 'Z' nightmare-slumber glyph rising from Dark Void */
function drawPixelSleepZ(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  sz: number,
  color: string
) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const s = Math.max(4, Math.round(sz));
  ctx.save();
  ctx.strokeStyle = '#090414';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(rx, ry);
  ctx.lineTo(rx + s, ry);
  ctx.lineTo(rx, ry + s);
  ctx.lineTo(rx + s, ry + s);
  ctx.stroke();

  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(rx, ry);
  ctx.lineTo(rx + s, ry);
  ctx.lineTo(rx, ry + s);
  ctx.lineTo(rx + s, ry + s);
  ctx.stroke();
  ctx.restore();
}

/**
 * 25. DARK VOID (Darkrai's Signature Move)
 *     Phase 1 (0.00–0.38): Moonless Newmoon Island abyss + pitch-black eclipsed New Moon ringed
 *                          in crimson-violet; swirling ink-black tendrils & Darkrai's icy-blue eye
 *                          glint forge a dense Pitch-Black Event Horizon Singularity.
 *     Phase 2 (0.28–0.58): The pitch-black Void Orb rockets Attacker -> Defender trailing dark
 *                          ink shock-rings, jagged crimson-violet nightmare sparks & twin tendrils.
 *     Phase 3 (0.50–1.00): Bottomless Dark Void Abyss tears wide open beneath the defender —
 *                          8 grasping curved shadow tendrils drag inward, 6 piercing nightmare eyes
 *                          glint in the blackness, void implodes in crimson-violet rings + floating
 *                          sleep 'Z' glyphs & crimson-obsidian strobe flash.
 */
function renderDarkVoidVfx({ ctx, w, h, from, to, p }: MoveVfxContext) {
  const groundToY = to.y + 18;
  const moonX = Math.round(w * 0.5);
  const moonY = 44;

  // 1. Moonless Pitch-Black Newmoon Abyss & Blood-Eclipse Moon Backdrop (0.00 -> 1.00)
  const voidAlpha =
    p < 0.14
      ? (p / 0.14) * 0.82
      : p < 0.84
        ? 0.82
        : Math.max(0, (1 - p) / 0.16) * 0.82;

  if (voidAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = voidAlpha;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#020108');
    bg.addColorStop(0.55, '#0d041a');
    bg.addColorStop(1, '#1a0624');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Drifting ghostly Newmoon mist wisps across the darkened arena
    ctx.fillStyle = 'rgba(124, 58, 237, 0.12)';
    for (let m = 0; m < 6; m++) {
      const mx = ((m * 95 - Math.round(p * 110)) % (w + 120) + (w + 120)) % (w + 120) - 60;
      const my = 80 + m * 30;
      ctx.fillRect(mx, my, 84, 5);
    }

    // Pitch-Black New Moon rimmed by a haunting crimson-violet corona
    ctx.strokeStyle = 'rgba(220, 38, 38, 0.52)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 26, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#020106';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 24, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 25, 0, Math.PI * 2);
    ctx.stroke();

    // Lone icy-cyan starlight glint near the pitch-black New Moon
    drawPixelStar(ctx, moonX + 34, moonY - 12, 6 + Math.sin(p * 24) * 1.5, '#38bdf8', '#ffffff');
    ctx.restore();
  }

  // 2. PHASE 1 (0.00 -> 0.38): Abyssal Singularity & Darkrai's Piercing Ice-Blue Gaze
  if (p < 0.38) {
    const t1 = clamp01(p / 0.3);
    const fadeOut = p > 0.3 ? Math.max(0, 1 - (p - 0.3) / 0.08) : 1;

    ctx.save();
    ctx.globalAlpha = clamp01(t1 * 1.9) * fadeOut;

    // 4 Swirling pitch-black vortex arcs with crimson-violet rims compressing around Darkrai
    const spin = p * 18;
    for (let v = 0; v < 4; v++) {
      const rx = lerp(52, 18, easeInQuad(t1)) + v * 6;
      const startA = spin + (v * Math.PI) / 2;
      ctx.strokeStyle = v % 2 === 0 ? '#dc2626' : '#9333ea';
      ctx.lineWidth = v === 0 ? 3.2 : 2;
      ctx.beginPath();
      ctx.ellipse(from.x, from.y, rx, rx * 0.58, 0.2, startA, startA + Math.PI * 1.15);
      ctx.stroke();
    }

    // 16 Shadow-ash & crimson wisps pulled inward into the Event Horizon Orb
    for (let m = 0; m < 16; m++) {
      const mt = (t1 * 1.65 + m / 16) % 1;
      const dist = lerp(56, 6, easeInQuad(mt));
      const ang = m * 1.9 - p * 15;
      ctx.fillStyle = m % 4 === 0 ? '#f43f5e' : m % 2 === 0 ? '#a855f7' : '#090414';
      ctx.fillRect(Math.round(from.x + Math.cos(ang) * dist), Math.round(from.y + Math.sin(ang) * dist * 0.72), 3, 3);
    }

    // Pitch-Black Event Horizon Core Orb (black center, bright crimson-violet rim!)
    const coreR = lerp(5, 18, easeOutCubic(t1));
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(from.x, from.y, coreR + 2, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#020108';
    ctx.beginPath();
    ctx.arc(from.x, from.y, coreR, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(from.x, from.y, coreR * 0.72, 0, Math.PI * 2);
    ctx.stroke();

    // Piercing Icy-Blue Nightmare Eye Glint flashing above Darkrai (0.08 -> 0.28)
    if (p >= 0.08 && p < 0.29) {
      const et = clamp01((p - 0.08) / 0.21);
      const eyeSize = Math.sin(et * Math.PI) * 14;
      drawNightmareEye(ctx, from.x, from.y - 26, eyeSize, '#38bdf8', '#ffffff');
    }
    ctx.restore();
  }

  // 3. PHASE 2 (0.28 -> 0.58): Pitch-Black Singularity Orb & Shadow Rift Launch
  if (p >= 0.28 && p < 0.59) {
    const lt = clamp01((p - 0.28) / 0.26);
    const lFade = p > 0.54 ? Math.max(0, 1 - (p - 0.54) / 0.05) : 1;
    const travel = easeInQuad(lt);
    const cx = lerp(from.x, to.x, travel);
    const cy = lerp(from.y, to.y, travel) - Math.sin(travel * Math.PI) * 14;
    const tailT = Math.max(0, travel - 0.42);
    const tx = lerp(from.x, to.x, tailT);
    const ty = lerp(from.y, to.y, tailT) - Math.sin(tailT * Math.PI) * 14;

    ctx.save();
    ctx.globalAlpha = lFade;
    ctx.lineCap = 'round';

    // Shadow-ink trailing wake rimmed with crimson-violet nightmare static
    ctx.strokeStyle = 'rgba(147, 51, 234, 0.55)';
    ctx.lineWidth = 24;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(cx, cy);
    ctx.stroke();

    ctx.strokeStyle = '#05020d';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(cx, cy);
    ctx.stroke();

    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(cx, cy);
    ctx.stroke();

    // 3 Trailing dark eclipse rings peeling behind the orb
    for (let r = 0; r < 3; r++) {
      const rf = Math.max(0, travel - (r + 1) * 0.11);
      const rx = lerp(from.x, to.x, rf);
      const ry = lerp(from.y, to.y, rf) - Math.sin(rf * Math.PI) * 14;
      ctx.strokeStyle = r % 2 === 0 ? '#a855f7' : '#dc2626';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(rx, ry, 10 + r * 4, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Leading Pitch-Black Event Horizon Orb
    const orbR = 17 + Math.sin(p * 70) * 2;
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(cx, cy, orbR + 2, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#020108';
    ctx.beginPath();
    ctx.arc(cx, cy, orbR, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, orbR * 0.68, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 4. PHASE 3 (0.50 -> 1.00): Bottomless Dark Void Abyss, Grasping Tendrils & Nightmare Implosion
  if (p >= 0.5) {
    const et = clamp01((p - 0.5) / 0.5);
    const fade = et < 0.68 ? 1 : Math.max(0, 1 - (et - 0.68) / 0.32);

    ctx.save();
    ctx.globalAlpha = fade;

    // Expanding & pulsing Bottomless Pitch-Black Void Hole swallowing the target platform
    const openT = easeOutCubic(Math.min(1, et * 2.1));
    const implodeScale = et > 0.2 && et < 0.34 ? 1 - Math.sin(((et - 0.2) / 0.14) * Math.PI) * 0.24 : 1;
    const holeRx = lerp(16, 86, openT) * implodeScale;
    const holeRy = holeRx * 0.38;

    // Crimson-violet event-horizon rim around the bottomless hole
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(to.x, groundToY, holeRx + 4, holeRy + 2, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#020108';
    ctx.beginPath();
    ctx.ellipse(to.x, groundToY, holeRx, holeRy, 0, 0, Math.PI * 2);
    ctx.fill();

    // Inner swirling nightmare vortex rings descending into the pit
    for (let ring = 0; ring < 3; ring++) {
      const f = ((1 - et * 1.8) + ring * 0.33 + 10) % 1;
      const rx = Math.max(4, holeRx * f);
      const ry = Math.max(2, holeRy * f);
      ctx.strokeStyle = ring === 0 ? '#a855f7' : ring === 1 ? '#ef4444' : '#38bdf8';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(to.x, groundToY, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Translucent pitch-black nightmare dome rising around the target
    const domeR = lerp(14, 58, easeOutCubic(Math.min(1, et * 1.4)));
    ctx.fillStyle = 'rgba(5, 2, 16, 0.54)';
    ctx.beginPath();
    ctx.arc(to.x, to.y, domeR, 0, Math.PI * 2);
    ctx.fill();

    // 8 Grasping Curved Nightmare Shadow Tendrils erupting from the void rim & curling inward around target!
    for (let tIdx = 0; tIdx < 8; tIdx++) {
      const baseAng = (tIdx / 8) * Math.PI * 2 + et * 1.4;
      const bx = to.x + Math.cos(baseAng) * (holeRx * 0.85);
      const by = groundToY + Math.sin(baseAng) * (holeRy * 0.72);
      const reach = Math.sin(Math.min(1, et * 1.25) * Math.PI);
      if (reach <= 0.05) continue;

      const tipX = lerp(bx, to.x + Math.cos(baseAng + 0.5) * 14, reach * 0.85);
      const tipY = lerp(by, to.y - 26 - (tIdx % 3) * 12, reach);
      const midX = lerp(bx, tipX, 0.5) + Math.cos(baseAng + Math.PI * 0.5) * 18 * reach;
      const midY = lerp(by, tipY, 0.5) - 10 * reach;

      const traceTendril = () => {
        ctx.beginPath();
        const segs = 10;
        for (let k = 0; k <= segs; k++) {
          const u = k / segs;
          const inv = 1 - u;
          const px = inv * inv * bx + 2 * inv * u * midX + u * u * tipX;
          const py = inv * inv * by + 2 * inv * u * midY + u * u * tipY;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
      };

      ctx.lineCap = 'round';
      ctx.strokeStyle = tIdx % 2 === 0 ? '#7c3aed' : '#dc2626';
      ctx.lineWidth = 7 * reach;
      traceTendril();
      ctx.stroke();

      ctx.strokeStyle = '#05020d';
      ctx.lineWidth = 3.5 * reach;
      traceTendril();
      ctx.stroke();
    }

    // 6 Haunting Nightmare Eyes flickering open inside the abyss around target (et: 0.14 -> 0.66)
    if (et >= 0.14 && et < 0.66) {
      const eyeT = clamp01((et - 0.14) / 0.52);
      const eyeScale = Math.sin(eyeT * Math.PI);
      const eyePos = [
        { dx: -38, dy: -22, col: '#38bdf8' },
        { dx: 36, dy: -26, col: '#f43f5e' },
        { dx: -48, dy: 4, col: '#c084fc' },
        { dx: 46, dy: 2, col: '#38bdf8' },
        { dx: -22, dy: -40, col: '#f43f5e' },
        { dx: 24, dy: -38, col: '#c084fc' },
      ];
      for (let e = 0; e < eyePos.length; e++) {
        const ep = eyePos[e];
        drawNightmareEye(ctx, to.x + ep.dx, to.y + ep.dy, 9 * eyeScale, ep.col, '#ffffff');
      }
    }

    // Implosion Burst Shockwaves (crimson -> spectral violet) firing at impact (et >= 0.18)
    if (et >= 0.18) {
      const bt = clamp01((et - 0.18) / 0.82);
      const r1 = lerp(14, 104, easeOutCubic(bt));
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.ellipse(to.x, groundToY, r1, r1 * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();

      const r2 = lerp(10, 74, easeOutCubic(bt));
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(to.x, groundToY, r2, r2 * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();

      // 26 Swirling shadow-ash, crimson & icy-blue nightmare sparks
      for (let s = 0; s < 26; s++) {
        const ang = (s / 26) * Math.PI * 2 - bt * 3.6;
        const dist = lerp(10, 82, easeOutCubic(bt)) * (0.62 + (s % 4) * 0.15);
        const sx = Math.round(to.x + Math.cos(ang) * dist);
        const sy = Math.round(to.y + Math.sin(ang) * dist * 0.58 - bt * 20);
        ctx.fillStyle =
          s % 6 === 0 ? '#38bdf8' : s % 3 === 0 ? '#ef4444' : s % 2 === 0 ? '#a855f7' : '#090414';
        ctx.fillRect(sx - 1, sy - 1, s % 4 === 0 ? 4 : 3, 3);
      }
    }

    // 3 Floating Nightmare Slumber 'Z' Glyphs drifting up from Dark Void (et: 0.42 -> 0.94)
    if (et >= 0.42 && et < 0.96) {
      const zt = clamp01((et - 0.42) / 0.54);
      ctx.save();
      ctx.globalAlpha = Math.sin(zt * Math.PI) * 0.92;
      drawPixelSleepZ(ctx, to.x - 24 - zt * 10, to.y - 22 - zt * 28, 7, '#c084fc');
      drawPixelSleepZ(ctx, to.x + 14 + zt * 12, to.y - 30 - zt * 36, 9, '#38bdf8');
      drawPixelSleepZ(ctx, to.x - 2 + Math.sin(zt * 5) * 6, to.y - 42 - zt * 44, 6, '#f43f5e');
      ctx.restore();
    }

    if (et >= 0.16 && et < 0.46) {
      drawPixelStar(ctx, to.x, to.y, lerp(18, 38, Math.sin(((et - 0.16) / 0.3) * Math.PI)), '#ef4444', '#ffffff');
    }
    ctx.restore();

    // Haunting crimson-violet strobe flash at nightmare implosion (0.59 -> 0.72)
    if (p >= 0.59 && p < 0.72) {
      const ft = (p - 0.59) / 0.13;
      const strobe = ft < 0.38 || (ft > 0.58 && ft < 0.82) ? 0.58 : 0.14;
      ctx.save();
      ctx.globalAlpha = strobe * (1 - ft * 0.45);
      ctx.fillStyle = ft < 0.45 ? '#7f1d1d' : '#c084fc';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// MEWTWO SIGNATURE & FULL 4-MOVE KIT (PSYSTRIKE · AURA SPHERE · PSYCHIC · SHADOW BALL)
// ═══════════════════════════════════════════════════════════════════════════

/** Draws Mewtwo's glowing Psychic Psi (Ψ) Trident Crest */
function drawPsiGlyph(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  outerColor: string,
  innerColor: string,
  lineWidth = 3.2
) {
  if (radius < 5) return;
  const tracePsi = () => {
    ctx.beginPath();
    // Central vertical psionic lance
    ctx.moveTo(cx, cy - radius * 0.96);
    ctx.lineTo(cx, cy + radius * 0.92);
    // Base serif bar
    ctx.moveTo(cx - radius * 0.32, cy + radius * 0.92);
    ctx.lineTo(cx + radius * 0.32, cy + radius * 0.92);
    // Curved trident cup cradling the central lance
    ctx.moveTo(cx - radius * 0.76, cy - radius * 0.62);
    ctx.arc(cx, cy - radius * 0.22, radius * 0.76, Math.PI * 0.95, Math.PI * 0.05, true);
  };

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = outerColor;
  ctx.lineWidth = lineWidth + 2.4;
  tracePsi();
  ctx.stroke();

  ctx.strokeStyle = innerColor;
  ctx.lineWidth = Math.max(1.4, lineWidth * 0.65);
  tracePsi();
  ctx.stroke();
  ctx.restore();
}

/**
 * 26. PSYSTRIKE (Mewtwo's Signature Move)
 *     Phase 1 (0.00–0.42): Ultraviolet psionic mindscape + neon perspective wave grid + glowing
 *                          Psi (Ψ) trident behind Mewtwo; twin telekinetic beams rise to forge a
 *                          colossal materialized Crystalline Psy-Meteor Sphere high above the target.
 *     Phase 2 (0.36–0.60): Crushing telekinetic slam — the materialized Psy-Meteor plunges straight
 *                          down onto the defender leaving 4 expanding compression rings.
 *     Phase 3 (0.56–1.00): Physical Psionic Shatter — crystalline shock-dome cracks open with 8
 *                          radial mind-glass fractures, triple shockwaves, glowing Psi (Ψ) seal,
 *                          30 shattering diamond shards & magenta-white double flash.
 */
function renderPsystrikeVfx({ ctx, w, h, from, to, p }: MoveVfxContext) {
  const groundToY = to.y + 18;
  const apexX = to.x;
  const apexY = 46;

  // 1. Ultraviolet Psionic Mindscape & Warped Wave Grid Backdrop (0.00 -> 1.00)
  const psiAlpha =
    p < 0.13
      ? (p / 0.13) * 0.74
      : p < 0.84
        ? 0.74
        : Math.max(0, (1 - p) / 0.16) * 0.74;

  if (psiAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = psiAlpha;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#0a031c');
    bg.addColorStop(0.5, '#250a47');
    bg.addColorStop(1, '#3d0e59');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Rippling psionic wave grid lines (classic Gen 5 Psystrike mind-warp feel)
    ctx.strokeStyle = 'rgba(236, 72, 153, 0.18)';
    ctx.lineWidth = 1.4;
    for (let row = 0; row < 7; row++) {
      const baseY = 24 + row * 38;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 24) {
        const y = baseY + Math.sin(x * 0.028 + p * 12 + row) * 6;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // 26 Floating ultraviolet & diamond-pink psionic dust motes
    for (let i = 0; i < 26; i++) {
      const sx = (i * 89 + 13) % w;
      const sy = ((i * 43 - Math.round(p * 120)) % h + h) % h;
      ctx.fillStyle = i % 4 === 0 ? '#ffffff' : i % 2 === 0 ? '#f472b6' : '#c084fc';
      ctx.fillRect(sx, sy, i % 5 === 0 ? 3 : 2, 2);
    }
    ctx.restore();
  }

  // 2. PHASE 1 (0.00 -> 0.42): Psi (Ψ) Awakening & Materializing Giant Crystalline Psy-Meteor
  if (p < 0.42) {
    const t1 = clamp01(p / 0.36);
    const fadeOut = p > 0.36 ? Math.max(0, 1 - (p - 0.36) / 0.06) : 1;

    ctx.save();
    ctx.globalAlpha = clamp01(t1 * 1.9) * fadeOut;

    // Glowing Psi (Ψ) crest blazing behind Mewtwo
    drawPsiGlyph(ctx, from.x, from.y - 4, lerp(14, 38, easeOutCubic(t1)), '#a855f7', '#fbcfe8', 3.4);

    // Kinetic psychic pulse ring rippling from Mewtwo
    const kR = lerp(16, 56, easeOutCubic(t1));
    ctx.strokeStyle = '#ec4899';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(from.x, from.y, kR, 0, Math.PI * 2);
    ctx.stroke();

    // Twin telekinetic energy ribbons rising from Mewtwo to condense the Psy-Meteor above target
    for (let rib = 0; rib < 2; rib++) {
      ctx.strokeStyle = rib === 0 ? 'rgba(192, 132, 252, 0.72)' : 'rgba(244, 114, 182, 0.65)';
      ctx.lineWidth = rib === 0 ? 4 : 2.5;
      ctx.beginPath();
      const segs = 14;
      for (let k = 0; k <= segs; k++) {
        const f = k / segs;
        const bx = lerp(from.x, apexX, f);
        const by = lerp(from.y, apexY, f) - Math.sin(f * Math.PI) * 28;
        const wave = Math.sin(f * Math.PI * 4 - p * 32 + rib * Math.PI) * 10;
        if (k === 0) ctx.moveTo(bx + wave, by);
        else ctx.lineTo(bx + wave, by);
      }
      ctx.stroke();
    }

    // Materializing Giant Crystalline Psy-Meteor Sphere at (apexX, apexY)
    const metR = lerp(5, 31, easeOutCubic(t1));
    // Outer crystalline aura + faceted diamond sheen
    drawPixelOrb(ctx, apexX, apexY, metR, '#7e22ce', '#ec4899', '#fdf4ff');

    // Faceted crystalline inner prism lines
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(apexX, apexY - metR);
    ctx.lineTo(apexX + metR * 0.72, apexY);
    ctx.lineTo(apexX, apexY + metR);
    ctx.lineTo(apexX - metR * 0.72, apexY);
    ctx.closePath();
    ctx.stroke();

    // Twin tilted orbital kinetic gyro-rings spinning around the materialized sphere
    const spin = p * 14;
    for (let g = 0; g < 2; g++) {
      ctx.strokeStyle = g === 0 ? '#e879f9' : '#67e8f9';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(apexX, apexY, metR * 1.42, metR * 0.42, g === 0 ? 0.35 : -0.35, spin + g, spin + g + Math.PI * 1.55);
      ctx.stroke();
    }

    // 16 Upward-rising crystalline shards feeding the sphere
    for (let s = 0; s < 16; s++) {
      const st = (t1 * 1.5 + s / 16) % 1;
      const dist = lerp(54, 8, easeInQuad(st));
      const ang = s * 1.9 + p * 11;
      ctx.fillStyle = s % 3 === 0 ? '#67e8f9' : s % 2 === 0 ? '#f472b6' : '#ffffff';
      ctx.fillRect(Math.round(apexX + Math.cos(ang) * dist), Math.round(apexY + Math.sin(ang) * dist * 0.8), 3, 3);
    }
    ctx.restore();
  }

  // 3. PHASE 2 (0.36 -> 0.60): Crushing Telekinetic Slam — Materialized Psy-Meteor Plunge
  if (p >= 0.36 && p < 0.61) {
    const dt = clamp01((p - 0.36) / 0.21);
    const dFade = p > 0.57 ? Math.max(0, 1 - (p - 0.57) / 0.04) : 1;
    const travel = easeInQuad(dt);
    const cy = lerp(apexY, to.y, travel);
    const tailY = lerp(apexY, to.y, Math.max(0, travel - 0.65));

    ctx.save();
    ctx.globalAlpha = dFade;
    ctx.lineCap = 'round';

    // Crushing vertical psionic meteor wake
    ctx.strokeStyle = 'rgba(168, 85, 247, 0.72)';
    ctx.lineWidth = 44;
    ctx.beginPath();
    ctx.moveTo(apexX, tailY);
    ctx.lineTo(apexX, cy);
    ctx.stroke();

    ctx.strokeStyle = '#ec4899';
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.moveTo(apexX, tailY);
    ctx.lineTo(apexX, cy);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(apexX, tailY);
    ctx.lineTo(apexX, cy);
    ctx.stroke();

    // 4 Horizontal psionic compression rings snapping around the plummeting crystal sphere
    for (let r = 0; r < 4; r++) {
      const rf = Math.max(0, travel - r * 0.13);
      if (rf <= 0.02) continue;
      const ry = lerp(apexY, to.y, rf);
      const rx = lerp(24, 52, r / 3);
      ctx.strokeStyle = r === 0 ? '#ffffff' : r % 2 === 1 ? '#f472b6' : '#67e8f9';
      ctx.lineWidth = r === 0 ? 2.8 : 1.8;
      ctx.beginPath();
      ctx.ellipse(apexX, ry, rx, rx * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Colossal plunging Crystalline Psy-Sphere head
    drawPixelOrb(ctx, apexX, cy, 26, '#7e22ce', '#ec4899', '#ffffff');
    drawPixelStar(ctx, apexX, cy, 34, '#fbcfe8', '#ffffff');
    ctx.restore();
  }

  // 4. PHASE 3 (0.56 -> 1.00): Physical Psionic Shatter, Cracked Mind-Glass Dome & Shards
  if (p >= 0.56) {
    const et = clamp01((p - 0.56) / 0.44);
    const fade = et < 0.64 ? 1 : Math.max(0, 1 - (et - 0.64) / 0.36);

    ctx.save();
    ctx.globalAlpha = fade;

    // Towering translucent Psi-Shockwave Beam rebounding upward
    const beamW = Math.round(lerp(20, 56, Math.sin(Math.min(1, et * 1.25) * Math.PI)));
    if (beamW > 3) {
      ctx.fillStyle = 'rgba(168, 85, 247, 0.42)';
      ctx.fillRect(Math.round(to.x - beamW * 0.6), 0, Math.round(beamW * 1.2), Math.round(groundToY));
      ctx.fillStyle = 'rgba(244, 114, 182, 0.58)';
      ctx.fillRect(Math.round(to.x - beamW * 0.28), 0, Math.round(beamW * 0.56), Math.round(groundToY));
    }

    // Shattering Crystalline Mind-Glass Dome + 8 Jagged Radial Fracture Cracks!
    const domeR = lerp(16, 62, easeOutCubic(et));
    ctx.fillStyle = 'rgba(236, 72, 153, 0.26)';
    ctx.beginPath();
    ctx.arc(to.x, to.y, domeR, 0, Math.PI * 2);
    ctx.fill();

    const crackAngles = [0.15, 0.92, 1.68, 2.45, 3.25, 4.05, 4.88, 5.62];
    for (let c = 0; c < crackAngles.length; c++) {
      const ca = crackAngles[c];
      const len = lerp(14, 78, easeOutCubic(Math.min(1, et * 1.75))) * (c % 2 === 0 ? 1 : 0.78);
      const midA = ca + (c % 2 === 0 ? 0.16 : -0.16);
      const mx = to.x + Math.cos(midA) * (len * 0.52);
      const my = to.y + Math.sin(midA) * (len * 0.52);
      const ex = to.x + Math.cos(ca) * len;
      const ey = to.y + Math.sin(ca) * len;

      ctx.strokeStyle = c % 2 === 0 ? '#ffffff' : '#67e8f9';
      ctx.lineWidth = c % 2 === 0 ? 2.6 : 1.8;
      ctx.beginPath();
      ctx.moveTo(to.x, to.y);
      ctx.lineTo(mx, my);
      ctx.lineTo(ex, ey);
      ctx.stroke();
    }

    // Triple nested physical-kinetic shockwaves ripping across the arena floor
    const r1 = lerp(16, 104, easeOutCubic(et));
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(to.x, groundToY, r1, r1 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    const r2 = lerp(10, 74, easeOutCubic(et));
    ctx.strokeStyle = '#ec4899';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(to.x, groundToY, r2, r2 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    const r3 = lerp(6, 48, easeOutCubic(et));
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(to.x, groundToY, r3, r3 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Glowing Psi (Ψ) Crest burning above the shattered dome (et: 0.04 -> 0.62)
    if (et >= 0.04 && et < 0.64) {
      const gt = clamp01((et - 0.04) / 0.6);
      ctx.save();
      ctx.globalAlpha = Math.sin(gt * Math.PI) * 0.92;
      drawPsiGlyph(ctx, to.x, to.y - 8, lerp(16, 40, easeOutCubic(gt)), '#ec4899', '#ffffff', 3.2);
      ctx.restore();
    }

    // 30 Shattering iridescent mind-glass crystalline diamond shards exploding outward
    for (let s = 0; s < 30; s++) {
      const ang = (s / 30) * Math.PI * 2 + et * 1.8;
      const dist = lerp(10, 92, easeOutCubic(et)) * (0.58 + (s % 4) * 0.16);
      const sx = Math.round(to.x + Math.cos(ang) * dist);
      const sy = Math.round(to.y + Math.sin(ang) * dist * 0.62 - et * 14);
      ctx.fillStyle =
        s % 5 === 0 ? '#67e8f9' : s % 3 === 0 ? '#ffffff' : s % 2 === 0 ? '#ec4899' : '#c084fc';
      const sz = s % 4 === 0 ? 5 : 3;
      ctx.fillRect(sx - 1, sy - 1, sz, sz);
    }

    if (et < 0.36) {
      drawPixelStar(ctx, to.x, to.y, lerp(20, 42, Math.sin((et / 0.36) * Math.PI)), '#f472b6', '#ffffff');
    }
    ctx.restore();

    // Blinding magenta-white double strobe impact flash (0.57 -> 0.70)
    if (p >= 0.57 && p < 0.7) {
      const ft = (p - 0.57) / 0.13;
      const strobe = ft < 0.38 || (ft > 0.58 && ft < 0.82) ? 0.68 : 0.14;
      ctx.save();
      ctx.globalAlpha = strobe * (1 - ft * 0.45);
      ctx.fillStyle = '#fae8ff';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }
}

/**
 * 27. AURA SPHERE (Mewtwo Move #3 & Lucario's Signature Move — also shared by Koraidon & Urshifu)
 *     Phase 1 (0.00–0.38): Focused cobalt spirit dim + twin rotating azure aura rings compressing
 *                          into a blazing Cobalt-Cyan Aura Sphere in front of the attacker.
 *     Phase 2 (0.30–0.58): Homing supersonic Aura Sphere launches Attacker -> Defender wrapped in
 *                          twin sky-blue spirit helices & trailing sonic aura rings.
 *     Phase 3 (0.52–1.00): Concussive Cobalt Aura Burst — azure-white energy dome, double spirit
 *                          shockwave rings, crisp star flare, 22 swirling aura sparks & flash.
 */
function renderAuraSphereVfx({ ctx, w, h, from, to, p }: MoveVfxContext) {
  // 1. Focused cobalt spirit backdrop dim
  const dim = p < 0.12 ? (p / 0.12) * 0.42 : p < 0.8 ? 0.42 : Math.max(0, (1 - p) / 0.2) * 0.42;
  if (dim > 0.01) {
    ctx.save();
    ctx.globalAlpha = dim;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#040b24');
    bg.addColorStop(1, '#0c234d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // 2. PHASE 1 (0.00 -> 0.38): Focused Spirit Charge — Twin Aura Rings & Cobalt Core
  if (p < 0.38) {
    const t1 = clamp01(p / 0.3);
    const fadeOut = p > 0.3 ? Math.max(0, 1 - (p - 0.3) / 0.08) : 1;

    ctx.save();
    ctx.globalAlpha = clamp01(t1 * 1.9) * fadeOut;

    const spin = p * 22;
    for (let r = 0; r < 2; r++) {
      const rx = lerp(44, 16, easeInQuad(t1)) + r * 6;
      ctx.strokeStyle = r === 0 ? '#38bdf8' : '#e0f2fe';
      ctx.lineWidth = r === 0 ? 2.8 : 1.6;
      ctx.beginPath();
      ctx.ellipse(from.x, from.y, rx, rx * 0.48, r === 0 ? 0.25 : -0.25, spin + r, spin + r + Math.PI * 1.5);
      ctx.stroke();
    }

    // 16 Spiraling cobalt-white aura wisps pulled into the sphere
    for (let m = 0; m < 16; m++) {
      const mt = (t1 * 1.6 + m / 16) % 1;
      const dist = lerp(52, 5, easeInQuad(mt));
      const ang = m * 1.85 + p * 15;
      ctx.fillStyle = m % 3 === 0 ? '#ffffff' : m % 2 === 0 ? '#38bdf8' : '#2563eb';
      ctx.fillRect(Math.round(from.x + Math.cos(ang) * dist), Math.round(from.y + Math.sin(ang) * dist * 0.78), 3, 3);
    }

    const orbR = lerp(4, 16, easeOutCubic(t1));
    drawPixelOrb(ctx, from.x, from.y, orbR, '#1d4ed8', '#38bdf8', '#ffffff');
    drawPixelStar(ctx, from.x, from.y, orbR * 1.35, '#bae6fd', '#ffffff');
    ctx.restore();
  }

  // 3. PHASE 2 (0.30 -> 0.58): Homing Supersonic Aura Sphere Launch
  if (p >= 0.3 && p < 0.6) {
    const lt = clamp01((p - 0.3) / 0.25);
    const lFade = p > 0.55 ? Math.max(0, 1 - (p - 0.55) / 0.05) : 1;
    const travel = easeInQuad(lt);
    const arcLift = Math.sin(travel * Math.PI) * 18;
    const cx = lerp(from.x, to.x, travel);
    const cy = lerp(from.y, to.y, travel) - arcLift;

    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const angle = Math.atan2(dy, dx);
    const perpX = -Math.sin(angle);
    const perpY = Math.cos(angle);

    ctx.save();
    ctx.globalAlpha = lFade;
    ctx.lineCap = 'round';

    // Blazing cobalt-cyan spirit comet trail
    ctx.strokeStyle = 'rgba(37, 99, 235, 0.68)';
    ctx.lineWidth = 18;
    ctx.beginPath();
    const steps = 12;
    for (let k = 0; k <= steps; k++) {
      const tf = Math.max(0, travel - (1 - k / steps) * 0.38);
      const tx = lerp(from.x, to.x, tf);
      const ty = lerp(from.y, to.y, tf) - Math.sin(tf * Math.PI) * 18;
      if (k === 0) ctx.moveTo(tx, ty);
      else ctx.lineTo(tx, ty);
    }
    ctx.stroke();

    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 7;
    ctx.stroke();

    // Twin helical sky-blue aura streams wrapping around the comet wake
    for (let hIdx = 0; hIdx < 2; hIdx++) {
      ctx.strokeStyle = hIdx === 0 ? '#bae6fd' : '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let k = 0; k <= steps; k++) {
        const f = k / steps;
        const tf = Math.max(0, travel - (1 - f) * 0.38);
        const bx = lerp(from.x, to.x, tf);
        const by = lerp(from.y, to.y, tf) - Math.sin(tf * Math.PI) * 18;
        const wave = Math.sin(f * Math.PI * 3.5 - p * 40 + hIdx * Math.PI) * (12 * (1 - f * 0.35));
        if (k === 0) ctx.moveTo(bx + perpX * wave, by + perpY * wave);
        else ctx.lineTo(bx + perpX * wave, by + perpY * wave);
      }
      ctx.stroke();
    }

    // 3 Expanding sonic aura rings trailing behind the sphere
    for (let ring = 0; ring < 3; ring++) {
      const rf = Math.max(0, travel - (ring + 1) * 0.11);
      const rx = lerp(from.x, to.x, rf);
      const ry = lerp(from.y, to.y, rf) - Math.sin(rf * Math.PI) * 18;
      const rSize = 11 + ring * 5;
      ctx.strokeStyle = ring === 0 ? '#ffffff' : '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(rx, ry, Math.max(1, rSize * 0.38), rSize, angle, 0, Math.PI * 2);
      ctx.stroke();
    }

    drawPixelOrb(ctx, cx, cy, 16, '#1d4ed8', '#38bdf8', '#ffffff');
    drawPixelStar(ctx, cx, cy, 22, '#bae6fd', '#ffffff');
    ctx.restore();
  }

  // 4. PHASE 3 (0.52 -> 1.00): Concussive Cobalt Aura Burst & Spirit Shockwaves
  if (p >= 0.52) {
    const et = clamp01((p - 0.52) / 0.48);
    ctx.save();
    ctx.globalAlpha = 1 - et * 0.92;

    // Dense cobalt-cyan energy dome blooming on target
    const domeR = lerp(12, 54, easeOutCubic(et));
    ctx.fillStyle = 'rgba(56, 189, 248, 0.34)';
    ctx.beginPath();
    ctx.arc(to.x, to.y, domeR, 0, Math.PI * 2);
    ctx.fill();

    // Double spirit shockwave rings
    const r1 = lerp(12, 82, easeOutCubic(et));
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.arc(to.x, to.y, r1, 0, Math.PI * 2);
    ctx.stroke();

    const r2 = lerp(8, 56, easeOutCubic(et));
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(to.x, to.y, r2, 0, Math.PI * 2);
    ctx.stroke();

    // 22 Swirling cobalt-white spirit sparks
    for (let s = 0; s < 22; s++) {
      const ang = (s / 22) * Math.PI * 2 + et * 2.8;
      const dist = lerp(8, 72, easeOutCubic(et)) * (0.64 + (s % 3) * 0.18);
      const sx = Math.round(to.x + Math.cos(ang) * dist);
      const sy = Math.round(to.y + Math.sin(ang) * dist - et * 14);
      ctx.fillStyle = s % 3 === 0 ? '#ffffff' : s % 2 === 0 ? '#38bdf8' : '#2563eb';
      ctx.fillRect(sx - 1, sy - 1, s % 4 === 0 ? 4 : 3, 3);
    }

    if (et < 0.4) {
      drawPixelStar(ctx, to.x, to.y, lerp(16, 36, Math.sin((et / 0.4) * Math.PI)), '#38bdf8', '#ffffff');
    }
    ctx.restore();

    // Crisp ice-blue flash at impact (0.53 -> 0.63)
    if (p >= 0.53 && p < 0.63) {
      const ft = (p - 0.53) / 0.1;
      ctx.save();
      ctx.globalAlpha = (1 - ft) * 0.46;
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// LUGIA SIGNATURE & FULL 4-MOVE KIT (AEROBLAST · PSYCHIC · SURF · ICE BEAM)
// ═══════════════════════════════════════════════════════════════════════════

/** Draws a crisp pixel-art Silver Wing Feather (Lugia's iconic SoulSilver plume) */
function drawSilverFeather(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  len: number,
  rot: number,
  outerColor = '#93c5fd',
  coreColor = '#ffffff'
) {
  if (len < 4) return;
  const hw = len * 0.3;
  ctx.save();
  ctx.translate(Math.round(cx), Math.round(cy));
  ctx.rotate(rot);

  // Outer silver-azure plume blade
  ctx.fillStyle = outerColor;
  ctx.beginPath();
  ctx.moveTo(-len * 0.5, 0);
  ctx.lineTo(-len * 0.1, -hw);
  ctx.lineTo(len * 0.55, 0);
  ctx.lineTo(-len * 0.1, hw);
  ctx.closePath();
  ctx.fill();

  // Luminous pearl-white feather quill & sheen
  ctx.fillStyle = coreColor;
  ctx.fillRect(-Math.round(len * 0.36), -1, Math.round(len * 0.78), 2);
  ctx.restore();
}

/**
 * 28. AEROBLAST (Lugia's Signature Move)
 *     Phase 1 (0.00–0.40): Forty-day ocean tempest backdrop + slanted silver gale streaks;
 *                          twin Silver Wing wind arcs & 3 pressurized suction rings compress
 *                          12 swirling Silver Wing Feathers into a vacuum cyclone core.
 *     Phase 2 (0.32–0.78): Iconic pressurized Aeroblast Vortex Beam fires Attacker -> Defender —
 *                          3-layer silver-sky cannon, 3 fast corkscrewing wind ribbons & 7 rapid
 *                          expanding pressurized sonic vortex rings.
 *     Phase 3 (0.54–1.00): Roaring Silver Cyclone Pillar engulfs target with 5 tilting storm
 *                          hoops, razor gale slashes, triple shockwave rings, 14 spinning Silver
 *                          Wing Feathers, 24 sea-spray sparkles & pearl-silver double flash.
 */
function renderAeroblastVfx({ ctx, w, h, from, to, p, attackerSide }: MoveVfxContext) {
  const groundToY = to.y + 18;
  const dirSign = attackerSide === 'player' ? 1 : -1;

  // 1. Forty-Day Ocean Tempest & Horizontal Silver Wind-Shear Backdrop (0.00 -> 1.00)
  const stormAlpha =
    p < 0.13
      ? (p / 0.13) * 0.72
      : p < 0.84
        ? 0.72
        : Math.max(0, (1 - p) / 0.16) * 0.72;

  if (stormAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = stormAlpha;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#050e21');
    bg.addColorStop(0.52, '#0f284a');
    bg.addColorStop(1, '#1d4269');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // 18 High-velocity silver-cyan gale streaks tearing across the arena sky
    ctx.fillStyle = 'rgba(224, 242, 254, 0.24)';
    for (let s = 0; s < 18; s++) {
      const sx = ((s * 67 + Math.round(p * 520 * dirSign)) % (w + 100) + (w + 100)) % (w + 100) - 50;
      const sy = (s * 29 + 14) % (h - 20);
      ctx.fillRect(sx, sy, 28 + (s % 4) * 10, s % 3 === 0 ? 3 : 2);
    }
    ctx.restore();
  }

  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const angle = Math.atan2(dy, dx);
  const perpX = -Math.sin(angle);
  const perpY = Math.cos(angle);

  // 2. PHASE 1 (0.00 -> 0.40): Silver Wing Gale Vortex & Vacuum Core Compression
  if (p < 0.4) {
    const t1 = clamp01(p / 0.32);
    const fadeOut = p > 0.32 ? Math.max(0, 1 - (p - 0.32) / 0.08) : 1;

    ctx.save();
    ctx.globalAlpha = clamp01(t1 * 1.9) * fadeOut;

    // Twin sweeping Silver-Wing wind-crest arcs flaring behind Lugia
    for (let side = -1; side <= 1; side += 2) {
      const wingSpan = lerp(18, 48, easeOutCubic(t1));
      ctx.strokeStyle = side === -1 ? '#bae6fd' : '#e0f2fe';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(from.x + side * 14, from.y - 6, wingSpan, side === -1 ? Math.PI * 0.75 : -Math.PI * 0.25, side === -1 ? Math.PI * 1.45 : Math.PI * 0.45);
      ctx.stroke();
    }

    // 3 Tight counter-rotating pressurized air suction rings around Lugia
    const spin = p * 24;
    for (let r = 0; r < 3; r++) {
      const rx = lerp(52, 18, easeInQuad(t1)) + r * 7;
      ctx.strokeStyle = r === 0 ? '#ffffff' : r === 1 ? '#93c5fd' : '#38bdf8';
      ctx.lineWidth = r === 0 ? 2.6 : 1.6;
      ctx.beginPath();
      ctx.ellipse(from.x, from.y, rx, rx * 0.44, r % 2 === 0 ? 0.16 : -0.16, spin + r * 1.6, spin + r * 1.6 + Math.PI * 1.5);
      ctx.stroke();
    }

    // 10 Swirling Silver Wing Feathers & wind motes pulling into the core
    for (let f = 0; f < 10; f++) {
      const ft = (t1 * 1.5 + f / 10) % 1;
      const dist = lerp(58, 8, easeInQuad(ft));
      const ang = f * 1.9 + p * 14;
      const fx = from.x + Math.cos(ang) * dist;
      const fy = from.y + Math.sin(ang) * dist * 0.72;
      drawSilverFeather(ctx, fx, fy, 10, ang + Math.PI * 0.5, f % 2 === 0 ? '#93c5fd' : '#cbd5e1', '#ffffff');
    }

    // Pressurized Vacuum Cyclone Core Orb
    const coreR = lerp(5, 16, easeOutCubic(t1));
    drawPixelOrb(ctx, from.x, from.y, coreR, '#2563eb', '#93c5fd', '#ffffff');
    drawPixelStar(ctx, from.x, from.y, coreR * 1.45, '#e0f2fe', '#ffffff');
    ctx.restore();
  }

  // 3. PHASE 2 (0.32 -> 0.78): Iconic Pressurized Aeroblast Vortex Cannon + 7 Sonic Rings
  if (p >= 0.32 && p < 0.79) {
    const reach = clamp01((p - 0.32) / 0.18);
    const pinch = p > 0.65 ? Math.max(0, 1 - (p - 0.65) / 0.14) : 1;
    const pulse = 1 + Math.sin(p * 66) * 0.14;
    const ex = lerp(from.x, to.x, easeOutCubic(reach));
    const ey = lerp(from.y, to.y, easeOutCubic(reach));

    ctx.save();
    ctx.lineCap = 'round';

    // Outer silver-navy gale sheath
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.54)';
    ctx.lineWidth = Math.max(2, 34 * pulse * pinch);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    // Sky-silver high-pressure air stream
    ctx.strokeStyle = '#93c5fd';
    ctx.lineWidth = Math.max(2, 20 * pulse * pinch);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    // Blinding pearl-white vacuum core
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = Math.max(1.4, 9 * pulse * pinch);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    // 3 Fast corkscrewing gale-ribbon strands twisting down the entire vortex tunnel
    for (let strand = 0; strand < 3; strand++) {
      ctx.strokeStyle = strand === 0 ? '#ffffff' : strand === 1 ? '#bae6fd' : '#38bdf8';
      ctx.lineWidth = strand === 0 ? 2.4 * pinch : 1.8 * pinch;
      ctx.beginPath();
      const segs = 20;
      for (let k = 0; k <= segs; k++) {
        const f = (k / segs) * reach;
        const bx = from.x + dx * f;
        const by = from.y + dy * f;
        const amp = (14 + f * 12) * pinch;
        const wave = Math.sin(f * Math.PI * 6 - p * 54 + (strand * Math.PI * 2) / 3) * amp;
        const wx = bx + perpX * wave;
        const wy = by + perpY * wave;
        if (k === 0) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.stroke();
    }

    // 7 Classic Aeroblast Pressurized Sonic Vortex Rings rocketing forward along the blast axis!
    for (let r = 0; r < 7; r++) {
      const rf = ((p - 0.32) * 2.8 + r * 0.142) % 1;
      if (rf > reach) continue;
      const rx = from.x + dx * rf;
      const ry = from.y + dy * rf;
      const ringSize = lerp(12, 32, rf) * pinch;
      ctx.strokeStyle = r % 2 === 0 ? '#ffffff' : '#bae6fd';
      ctx.lineWidth = r % 2 === 0 ? 2.8 : 2;
      ctx.beginPath();
      ctx.ellipse(rx, ry, Math.max(1, ringSize * 0.34), Math.max(1, ringSize), angle, 0, Math.PI * 2);
      ctx.stroke();
    }

    drawPixelOrb(ctx, from.x, from.y, 13 * pinch, '#1d4ed8', '#93c5fd', '#ffffff');
    ctx.restore();
  }

  // 4. PHASE 3 (0.54 -> 1.00): Roaring Silver Cyclone Vortex, Gale Slashes & Silver Feather Flurry
  if (p >= 0.54) {
    const et = clamp01((p - 0.54) / 0.46);
    const fade = et < 0.62 ? 1 : Math.max(0, 1 - (et - 0.62) / 0.38);

    ctx.save();
    ctx.globalAlpha = fade;

    // Towering translucent silver-azure storm cyclone engulfing the target
    const cycW = Math.round(lerp(22, 60, Math.sin(Math.min(1, et * 1.22) * Math.PI)));
    if (cycW > 3) {
      ctx.fillStyle = 'rgba(59, 130, 246, 0.34)';
      ctx.fillRect(Math.round(to.x - cycW * 0.62), 0, Math.round(cycW * 1.24), Math.round(groundToY));
      ctx.fillStyle = 'rgba(224, 242, 254, 0.52)';
      ctx.fillRect(Math.round(to.x - cycW * 0.28), 0, Math.round(cycW * 0.56), Math.round(groundToY));
    }

    // 5 Layered tilting wind-shear tornado hoops spinning rapidly around & above target
    for (let hp = 0; hp < 5; hp++) {
      const hy = groundToY - 6 - hp * 24 - et * 16;
      const rx = (22 + hp * 10) * (0.85 + Math.sin(et * Math.PI) * 0.35);
      const spin = p * 26 + hp * 1.2;
      ctx.strokeStyle = hp % 2 === 0 ? '#ffffff' : '#93c5fd';
      ctx.lineWidth = hp === 0 ? 3 : 2;
      ctx.beginPath();
      ctx.ellipse(to.x + Math.sin(p * 20 + hp) * 5, hy, Math.max(4, rx), Math.max(3, rx * 0.26), -0.1, spin, spin + Math.PI * 1.45);
      ctx.stroke();
    }

    // 4 Razor diagonal critical wind-blade slashes carving across the defender (et: 0.02 -> 0.52)
    if (et < 0.54) {
      const slT = clamp01(et / 0.54);
      const slFade = 1 - slT;
      ctx.save();
      ctx.globalAlpha = fade * slFade;
      const slashes = [
        { x1: -44, y1: -34, x2: 46, y2: 26 },
        { x1: 42, y1: -36, x2: -44, y2: 28 },
        { x1: -50, y1: 6, x2: 52, y2: -14 },
        { x1: -30, y1: -44, x2: 34, y2: 38 },
      ];
      for (let i = 0; i < slashes.length; i++) {
        const sl = slashes[i];
        ctx.strokeStyle = i % 2 === 0 ? '#ffffff' : '#bae6fd';
        ctx.lineWidth = i % 2 === 0 ? 3.4 : 2.2;
        ctx.beginPath();
        ctx.moveTo(to.x + sl.x1, to.y + sl.y1);
        ctx.lineTo(to.x + lerp(sl.x1, sl.x2, easeOutCubic(Math.min(1, slT * 1.8))), to.y + lerp(sl.y1, sl.y2, easeOutCubic(Math.min(1, slT * 1.8))));
        ctx.stroke();
      }
      ctx.restore();
    }

    // Triple nested pressurized shockwave rings blasting across the platform
    const r1 = lerp(16, 106, easeOutCubic(et));
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.ellipse(to.x, groundToY, r1, r1 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    const r2 = lerp(10, 76, easeOutCubic(et));
    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(to.x, groundToY, r2, r2 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    const r3 = lerp(6, 50, easeOutCubic(et));
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(to.x, groundToY, r3, r3 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 14 Spinning Silver Wing Feathers whisked outward in the cyclone!
    for (let f = 0; f < 14; f++) {
      const ang = (f / 14) * Math.PI * 2 + et * 3.4;
      const dist = lerp(12, 92, easeOutCubic(et)) * (0.64 + (f % 3) * 0.18);
      const fx = to.x + Math.cos(ang) * dist;
      const fy = to.y + Math.sin(ang) * dist * 0.58 - et * 26;
      drawSilverFeather(ctx, fx, fy, 11 + (f % 3) * 2, ang + et * 8, f % 2 === 0 ? '#bae6fd' : '#cbd5e1', '#ffffff');
    }

    // 24 Sparkling sea-spray gale droplets
    for (let s = 0; s < 24; s++) {
      const ang = (s / 24) * Math.PI * 2 - et * 2.8;
      const dist = lerp(10, 82, easeOutCubic(et)) * (0.62 + (s % 4) * 0.14);
      const sx = Math.round(to.x + Math.cos(ang) * dist);
      const sy = Math.round(to.y + Math.sin(ang) * dist * 0.58 - et * 18);
      ctx.fillStyle = s % 3 === 0 ? '#ffffff' : s % 2 === 0 ? '#bae6fd' : '#60a5fa';
      ctx.fillRect(sx - 1, sy - 1, s % 4 === 0 ? 4 : 3, 3);
    }

    if (et < 0.36) {
      drawPixelStar(ctx, to.x, to.y, lerp(20, 42, Math.sin((et / 0.36) * Math.PI)), '#bae6fd', '#ffffff');
    }
    ctx.restore();

    // Crisp pearl-silver double strobe impact flash (0.56 -> 0.69)
    if (p >= 0.56 && p < 0.69) {
      const ft = (p - 0.56) / 0.13;
      const strobe = ft < 0.38 || (ft > 0.58 && ft < 0.82) ? 0.68 : 0.14;
      ctx.save();
      ctx.globalAlpha = strobe * (1 - ft * 0.45);
      ctx.fillStyle = '#f0f9ff';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// WAVE 1 LEGENDARY SIGNATURES: KYUREM · ETERNATUS · KORAIDON · REGIGIGAS · LATIOS
// ═══════════════════════════════════════════════════════════════════════════

/** Draws a faceted translucent Glacial Ice Spire rising from the frozen turf */
function drawIceSpire(
  ctx: CanvasRenderingContext2D,
  baseX: number,
  baseY: number,
  width: number,
  height: number,
  leanX: number
) {
  if (height < 4 || width < 3) return;
  const hw = width * 0.5;
  const tipX = baseX + leanX;
  const tipY = baseY - height;
  const midLx = baseX - hw * 0.72 + leanX * 0.42;
  const midLy = baseY - height * 0.48;
  const midRx = baseX + hw * 0.68 + leanX * 0.46;
  const midRy = baseY - height * 0.52;

  ctx.save();
  ctx.fillStyle = 'rgba(56, 189, 248, 0.78)';
  ctx.strokeStyle = '#e0f2fe';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(baseX - hw, baseY);
  ctx.lineTo(midLx, midLy);
  ctx.lineTo(tipX, tipY);
  ctx.lineTo(midRx, midRy);
  ctx.lineTo(baseX + hw, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bright frozen highlight facet
  ctx.fillStyle = 'rgba(224, 242, 254, 0.85)';
  ctx.beginPath();
  ctx.moveTo(baseX - hw * 0.7, baseY);
  ctx.lineTo(midLx + 2, midLy);
  ctx.lineTo(tipX, tipY + 2);
  ctx.lineTo(baseX, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Draws a crisp hexagonal prism ring (used by Eternatus Dynamax Cannon & crystalline effects) */
function drawHexRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  rot: number,
  stroke: string,
  lineWidth = 2.4
) {
  if (radius < 4) return;
  ctx.save();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = rot + (i / 6) * Math.PI * 2;
    const x = cx + Math.cos(a) * radius;
    const y = cy + Math.sin(a) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

/**
 * 29. GLACIATE (Kyurem's Signature Move)
 *     Sub-zero arctic blizzard dims the stage -> sweeping freezing gale ribbons rush across
 *     the battlefield -> 7 colossal faceted glacial ice spires erupt around the target and
 *     shatter in a blinding permafrost frost-nova!
 */
function renderGlaciateVfx({ ctx, w, h, from, to, p, attackerSide }: MoveVfxContext) {
  const groundToY = to.y + 18;
  const dirSign = attackerSide === 'player' ? 1 : -1;

  // 1. Sub-Zero Arctic Permafrost Blizzard Backdrop
  const coldAlpha = p < 0.14 ? (p / 0.14) * 0.74 : p < 0.84 ? 0.74 : Math.max(0, (1 - p) / 0.16) * 0.74;
  if (coldAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = coldAlpha;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#041226');
    bg.addColorStop(0.55, '#0b2d4d');
    bg.addColorStop(1, '#164e63');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // 32 Driving sub-zero blizzard snow & frost streaks
    for (let i = 0; i < 32; i++) {
      const sx = ((i * 53 + Math.round(p * 420 * dirSign)) % (w + 60) + (w + 60)) % (w + 60) - 30;
      const sy = ((i * 31 + Math.round(p * 120)) % h + h) % h;
      ctx.fillStyle = i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? '#bae6fd' : '#67e8f9';
      ctx.fillRect(sx, sy, i % 4 === 0 ? 12 : 4, i % 4 === 0 ? 2 : 3);
    }
    ctx.restore();
  }

  // 2. Phase 1 (0.00 -> 0.42): Absolute-Zero Hexagonal Frost Crest & Chilling Vortex around Kyurem
  if (p < 0.42) {
    const t1 = clamp01(p / 0.34);
    const fade = p > 0.34 ? Math.max(0, 1 - (p - 0.34) / 0.08) : 1;
    ctx.save();
    ctx.globalAlpha = clamp01(t1 * 1.9) * fade;
    drawHexRing(ctx, from.x, from.y, lerp(14, 44, easeOutCubic(t1)), p * 6, '#67e8f9', 3);
    drawHexRing(ctx, from.x, from.y, lerp(10, 30, easeOutCubic(t1)), -p * 8, '#ffffff', 1.8);
    drawPixelOrb(ctx, from.x, from.y, lerp(4, 15, t1), '#0284c7', '#67e8f9', '#ffffff');
    ctx.restore();
  }

  // 3. Phase 2 (0.24 -> 0.72): Sweeping Sub-Zero Crystalline Wind Ribbons Attacker -> Defender
  if (p >= 0.24 && p < 0.74) {
    const reach = clamp01((p - 0.24) / 0.28);
    const wFade = p > 0.6 ? Math.max(0, 1 - (p - 0.6) / 0.14) : 1;
    ctx.save();
    ctx.globalAlpha = wFade;
    ctx.lineCap = 'round';
    for (let rib = 0; rib < 4; rib++) {
      ctx.strokeStyle = rib === 0 ? '#ffffff' : rib % 2 === 1 ? '#67e8f9' : '#38bdf8';
      ctx.lineWidth = rib === 0 ? 5 : 9 - rib * 1.5;
      ctx.beginPath();
      const segs = 16;
      for (let k = 0; k <= segs; k++) {
        const f = (k / segs) * easeOutCubic(reach);
        const bx = lerp(from.x, to.x, f);
        const by = lerp(from.y, to.y, f) + Math.sin(f * Math.PI * 3.5 - p * 34 + rib * 1.5) * (16 + rib * 4);
        if (k === 0) ctx.moveTo(bx, by);
        else ctx.lineTo(bx, by);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // 4. Phase 3 (0.48 -> 1.00): 7 Erupting Glacial Ice Spires, Permafrost Floor & Frost Shatter
  if (p >= 0.48) {
    const et = clamp01((p - 0.48) / 0.52);
    const fade = et < 0.68 ? 1 : Math.max(0, 1 - (et - 0.68) / 0.32);

    ctx.save();
    ctx.globalAlpha = fade;

    // Spreading frozen permafrost sheet across the target's ground
    const iceR = lerp(16, 94, easeOutCubic(Math.min(1, et * 1.6)));
    ctx.fillStyle = 'rgba(186, 230, 253, 0.44)';
    ctx.beginPath();
    ctx.ellipse(to.x, groundToY, iceR, iceR * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();

    // 7 Towering Glacial Ice Spires erupting around and through the target
    const spires = [
      { dx: -44, w: 18, maxH: 54, lean: -22, delay: 0.02 },
      { dx: 44, w: 18, maxH: 56, lean: 22, delay: 0.04 },
      { dx: -24, w: 22, maxH: 76, lean: -10, delay: 0.06 },
      { dx: 24, w: 22, maxH: 78, lean: 10, delay: 0.07 },
      { dx: -10, w: 18, maxH: 64, lean: -4, delay: 0.09 },
      { dx: 10, w: 18, maxH: 66, lean: 4, delay: 0.1 },
      { dx: 0, w: 26, maxH: 94, lean: 0, delay: 0.05 },
    ];
    for (const sp of spires) {
      const st = (et - sp.delay) / 0.9;
      if (st <= 0) continue;
      const thrust = st < 0.24 ? easeOutCubic(st / 0.24) : st < 0.72 ? 1 : Math.max(0, 1 - (st - 0.72) / 0.28);
      drawIceSpire(ctx, to.x + sp.dx, groundToY, sp.w, sp.maxH * thrust, sp.lean * thrust);
    }

    // Double glacial shockwave rings & hexagonal frost seal
    const r1 = lerp(14, 102, easeOutCubic(et));
    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(to.x, groundToY, r1, r1 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    drawHexRing(ctx, to.x, to.y, lerp(16, 54, easeOutCubic(et)), et * 3, '#e0f2fe', 2.4);

    // 26 Shattering glacial ice crystal chips
    for (let s = 0; s < 26; s++) {
      const ang = (s / 26) * Math.PI * 2 + et * 2.2;
      const dist = lerp(8, 84, easeOutCubic(et)) * (0.6 + (s % 4) * 0.15);
      const sx = Math.round(to.x + Math.cos(ang) * dist);
      const sy = Math.round(to.y + Math.sin(ang) * dist * 0.6 - et * 16);
      ctx.fillStyle = s % 3 === 0 ? '#ffffff' : s % 2 === 0 ? '#bae6fd' : '#06b6d4';
      ctx.fillRect(sx - 1, sy - 1, s % 4 === 0 ? 5 : 3, 3);
    }

    if (et < 0.34) {
      drawPixelStar(ctx, to.x, to.y, lerp(18, 38, Math.sin((et / 0.34) * Math.PI)), '#67e8f9', '#ffffff');
    }
    ctx.restore();

    if (p >= 0.56 && p < 0.68) {
      const ft = (p - 0.56) / 0.12;
      ctx.save();
      ctx.globalAlpha = (1 - ft) * 0.56;
      ctx.fillStyle = '#ecfeff';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }
}

/**
 * 30. DYNAMAX CANNON (Eternatus's Signature Move)
 *     Swirling crimson Galar Dynamax storm clouds overhead -> hexagonal cosmic core ignites ->
 *     colossal 4-layer crimson-violet reality beam rips across the arena with spinning hex rings ->
 *     cataclysmic Galar energy pillar & hexagonal shatter nova!
 */
function renderDynamaxCannonVfx({ ctx, w, h, from, to, p }: MoveVfxContext) {
  const groundToY = to.y + 18;

  // 1. Galar Crimson-Violet Dynamax Storm Clouds Backdrop
  const skyAlpha = p < 0.14 ? (p / 0.14) * 0.78 : p < 0.84 ? 0.78 : Math.max(0, (1 - p) / 0.16) * 0.78;
  if (skyAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = skyAlpha;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#190314');
    bg.addColorStop(0.48, '#3b072e');
    bg.addColorStop(1, '#1e0836');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Swirling Galar crimson Dynamax cloud rings high in the sky
    for (let c = 0; c < 3; c++) {
      ctx.strokeStyle = c === 0 ? 'rgba(244, 63, 94, 0.45)' : 'rgba(192, 38, 211, 0.34)';
      ctx.lineWidth = 6 - c * 1.4;
      ctx.beginPath();
      ctx.ellipse(w * 0.5, 34 + c * 10, 145 - c * 28, 18 - c * 3, 0, p * 8 + c, p * 8 + c + Math.PI * 1.5);
      ctx.stroke();
    }
    ctx.restore();
  }

  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const angle = Math.atan2(dy, dx);

  // 2. Phase 1 (0.00 -> 0.42): Eternatus Cosmic Hexagonal Ribcage Core Ignition
  if (p < 0.42) {
    const t1 = clamp01(p / 0.34);
    const fade = p > 0.34 ? Math.max(0, 1 - (p - 0.34) / 0.08) : 1;
    ctx.save();
    ctx.globalAlpha = clamp01(t1 * 1.9) * fade;
    drawHexRing(ctx, from.x, from.y, lerp(52, 18, easeInQuad(t1)), p * 10, '#f43f5e', 3.4);
    drawHexRing(ctx, from.x, from.y, lerp(36, 12, easeInQuad(t1)), -p * 12, '#e879f9', 2);
    for (let m = 0; m < 16; m++) {
      const mt = (t1 * 1.6 + m / 16) % 1;
      const dist = lerp(60, 5, easeInQuad(mt));
      const ang = m * 1.8 + p * 14;
      ctx.fillStyle = m % 2 === 0 ? '#f43f5e' : '#e879f9';
      ctx.fillRect(Math.round(from.x + Math.cos(ang) * dist), Math.round(from.y + Math.sin(ang) * dist * 0.72), 3, 3);
    }
    drawPixelOrb(ctx, from.x, from.y, lerp(5, 18, easeOutCubic(t1)), '#881337', '#f43f5e', '#fdf4ff');
    ctx.restore();
  }

  // 3. Phase 2 (0.34 -> 0.80): Colossal 4-Layer Crimson-Violet Dynamax Cannon Beam + 6 Hex Rings
  if (p >= 0.34 && p < 0.82) {
    const reach = clamp01((p - 0.34) / 0.18);
    const pinch = p > 0.68 ? Math.max(0, 1 - (p - 0.68) / 0.14) : 1;
    const pulse = 1 + Math.sin(p * 68) * 0.16;
    const ex = lerp(from.x, to.x, easeOutCubic(reach));
    const ey = lerp(from.y, to.y, easeOutCubic(reach));

    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(136, 19, 55, 0.78)';
    ctx.lineWidth = Math.max(2, 40 * pulse * pinch);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    ctx.strokeStyle = '#e11d48';
    ctx.lineWidth = Math.max(2, 24 * pulse * pinch);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    ctx.strokeStyle = '#d946ef';
    ctx.lineWidth = Math.max(1.5, 13 * pulse * pinch);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1.2, 5 * pulse * pinch);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    // 6 Spinning Galar Crimson-Violet Vortex Rings along the cannon
    for (let r = 0; r < 6; r++) {
      const rf = ((p - 0.34) * 2.6 + r * 0.166) % 1;
      if (rf > reach) continue;
      const rx = from.x + dx * rf;
      const ry = from.y + dy * rf;
      const sz = lerp(14, 30, rf) * pinch;
      ctx.strokeStyle = r % 2 === 0 ? '#fb7185' : '#e879f9';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(rx, ry, Math.max(1, sz * 0.36), Math.max(1, sz), angle, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 4. Phase 3 (0.54 -> 1.00): Galar Crimson-Violet Pillar & Hexagonal Reality Shatter
  if (p >= 0.54) {
    const et = clamp01((p - 0.54) / 0.46);
    const fade = et < 0.62 ? 1 : Math.max(0, 1 - (et - 0.62) / 0.38);

    ctx.save();
    ctx.globalAlpha = fade;
    const pilW = Math.round(lerp(24, 64, Math.sin(Math.min(1, et * 1.25) * Math.PI)));
    if (pilW > 3) {
      ctx.fillStyle = 'rgba(225, 29, 72, 0.54)';
      ctx.fillRect(Math.round(to.x - pilW * 0.64), 0, Math.round(pilW * 1.28), Math.round(groundToY));
      ctx.fillStyle = 'rgba(232, 121, 249, 0.72)';
      ctx.fillRect(Math.round(to.x - pilW * 0.32), 0, Math.round(pilW * 0.64), Math.round(groundToY));
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(to.x - Math.max(2, pilW * 0.12)), 0, Math.max(4, Math.round(pilW * 0.24)), Math.round(groundToY));
    }

    drawHexRing(ctx, to.x, to.y, lerp(16, 62, easeOutCubic(et)), et * 4, '#f43f5e', 3.4);
    drawHexRing(ctx, to.x, to.y, lerp(10, 44, easeOutCubic(et)), -et * 5, '#fdf4ff', 2);

    const r1 = lerp(16, 108, easeOutCubic(et));
    ctx.strokeStyle = '#e11d48';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(to.x, groundToY, r1, r1 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    for (let s = 0; s < 28; s++) {
      const ang = (s / 28) * Math.PI * 2 + et * 2.8;
      const dist = lerp(10, 88, easeOutCubic(et)) * (0.62 + (s % 4) * 0.15);
      ctx.fillStyle = s % 4 === 0 ? '#ffffff' : s % 2 === 0 ? '#f43f5e' : '#d946ef';
      ctx.fillRect(Math.round(to.x + Math.cos(ang) * dist), Math.round(to.y + Math.sin(ang) * dist * 0.58 - et * 18), 4, 3);
    }
    ctx.restore();

    if (p >= 0.57 && p < 0.7) {
      const ft = (p - 0.57) / 0.13;
      const strobe = ft < 0.38 || (ft > 0.58 && ft < 0.82) ? 0.66 : 0.14;
      ctx.save();
      ctx.globalAlpha = strobe * (1 - ft * 0.45);
      ctx.fillStyle = '#ffe4e6';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }
}

/**
 * 31. COLLISION COURSE (Koraidon's Signature Move)
 *     Ancient Scarlet Orichalcum blaze -> Koraidon rockets skyward (using `ascend` sprite pose) ->
 *     dives diagonally spinning as a blazing Crimson-Gold Fighting Comet -> ancient apex crater slam!
 */
function renderCollisionCourseVfx({ ctx, w, h, from, to, p, attackerSide }: MoveVfxContext) {
  const groundToY = to.y + 18;
  const skyAlpha = p < 0.12 ? (p / 0.12) * 0.68 : p < 0.84 ? 0.68 : Math.max(0, (1 - p) / 0.16) * 0.68;
  if (skyAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = skyAlpha;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#1f0706');
    bg.addColorStop(0.55, '#59110d');
    bg.addColorStop(1, '#7c2d12');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // Phase 1 (0.00 -> 0.36): Scarlet Orichalcum Vault straight into the prehistoric sky
  if (p < 0.36) {
    const lt = clamp01((p - 0.1) / 0.24);
    const fade = p > 0.28 ? Math.max(0, 1 - (p - 0.28) / 0.08) : 1;
    const topY = lerp(from.y, -24, easeOutCubic(lt));
    const colW = Math.round(lerp(14, 34, Math.sin(lt * Math.PI)) * fade);
    ctx.save();
    ctx.globalAlpha = fade;
    if (colW > 2) {
      ctx.fillStyle = 'rgba(220, 38, 38, 0.72)';
      ctx.fillRect(Math.round(from.x - colW * 0.7), Math.round(topY), Math.round(colW * 1.4), Math.round(from.y + 18 - topY));
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(Math.round(from.x - colW * 0.32), Math.round(topY), Math.round(colW * 0.64), Math.round(from.y + 18 - topY));
    }
    const ringR = lerp(12, 62, easeOutCubic(lt));
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(from.x, from.y + 16, ringR, ringR * 0.32, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Phase 2 (0.36 -> 0.62): Spinning Crimson-Amber Apex Dive Comet
  const diveStartX = Math.max(42, Math.min(w - 42, to.x + (attackerSide === 'player' ? -70 : 70)));
  const diveStartY = 14;
  if (p >= 0.36 && p < 0.63) {
    const dt = clamp01((p - 0.36) / 0.23);
    const fade = p > 0.59 ? Math.max(0, 1 - (p - 0.59) / 0.04) : 1;
    const travel = easeInQuad(dt);
    const hx = lerp(diveStartX, to.x, travel);
    const hy = lerp(diveStartY, to.y, travel);
    const tailT = Math.max(0, travel - 0.58);
    const tx = lerp(diveStartX, to.x, tailT);
    const ty = lerp(diveStartY, to.y, tailT);
    const diveAngle = Math.atan2(to.y - diveStartY, to.x - diveStartX);

    ctx.save();
    ctx.globalAlpha = fade;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(220, 38, 38, 0.78)';
    ctx.lineWidth = 34;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(hx, hy);
    ctx.stroke();

    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 20;
    ctx.stroke();

    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 8;
    ctx.stroke();

    // 4 Spinning Fighting-Flame Mach rings
    for (let r = 0; r < 4; r++) {
      const rf = Math.max(0, travel - r * 0.12);
      if (rf <= 0.02) continue;
      const rx = lerp(diveStartX, to.x, rf);
      const ry = lerp(diveStartY, to.y, rf);
      const sz = lerp(12, 30, r / 3);
      ctx.strokeStyle = r === 0 ? '#ffffff' : r % 2 === 1 ? '#fde047' : '#ef4444';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(rx, ry, Math.max(1, sz * 0.36), sz, diveAngle, 0, Math.PI * 2);
      ctx.stroke();
    }
    drawPixelOrb(ctx, hx, hy, 18, '#b91c1c', '#f97316', '#ffffff');
    drawPixelStar(ctx, hx, hy, 26, '#fde047', '#ffffff');
    ctx.restore();
  }

  // Phase 3 (0.58 -> 1.00): Ancient Apex Crater Explosion & Fighting Shockwaves
  if (p >= 0.58) {
    const et = clamp01((p - 0.58) / 0.42);
    const fade = et < 0.62 ? 1 : Math.max(0, 1 - (et - 0.62) / 0.38);
    ctx.save();
    ctx.globalAlpha = fade;

    // 8 Radial tectonic impact rays exploding outward
    for (let f = 0; f < 8; f++) {
      const a = (f / 8) * Math.PI * 2;
      const reach = lerp(16, 112, easeOutCubic(et));
      ctx.strokeStyle = f % 2 === 0 ? '#ef4444' : '#fde047';
      ctx.lineWidth = f % 2 === 0 ? 4 : 2.4;
      ctx.beginPath();
      ctx.moveTo(to.x, to.y);
      ctx.lineTo(to.x + Math.cos(a) * reach, to.y + Math.sin(a) * reach * 0.65);
      ctx.stroke();
    }

    const r1 = lerp(16, 108, easeOutCubic(et));
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.ellipse(to.x, groundToY, r1, r1 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    const r2 = lerp(10, 74, easeOutCubic(et));
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(to.x, groundToY, r2, r2 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    for (let s = 0; s < 26; s++) {
      const ang = (s / 26) * Math.PI * 2 + et * 2;
      const dist = lerp(10, 88, easeOutCubic(et)) * (0.6 + (s % 4) * 0.16);
      ctx.fillStyle = s % 4 === 0 ? '#ffffff' : s % 3 === 0 ? '#fde047' : s % 2 === 0 ? '#ef4444' : '#f97316';
      ctx.fillRect(Math.round(to.x + Math.cos(ang) * dist), Math.round(to.y + Math.sin(ang) * dist * 0.56 - et * 22), 4, 3);
    }

    if (et < 0.36) {
      drawPixelStar(ctx, to.x, to.y, lerp(22, 44, Math.sin((et / 0.36) * Math.PI)), '#fb923c', '#ffffff');
    }
    ctx.restore();

    if (p >= 0.59 && p < 0.71) {
      const ft = (p - 0.59) / 0.12;
      ctx.save();
      ctx.globalAlpha = (1 - ft) * 0.62;
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }
}

/**
 * 32. CRUSH GRIP (Regigigas's Signature Move)
 *     6 Iconic Regi-Braille elemental dots light up -> two colossal Titanic Energy-Gauntlet
 *     Hands materialize on both sides of the defender and slam together in a continent-crushing
 *     vice grip with shockwaves & shattering rubble!
 */
function renderCrushGripVfx({ ctx, w, h, from, to, p }: MoveVfxContext) {
  const groundToY = to.y + 18;

  const dim = p < 0.12 ? (p / 0.12) * 0.62 : p < 0.84 ? 0.62 : Math.max(0, (1 - p) / 0.16) * 0.62;
  if (dim > 0.01) {
    ctx.save();
    ctx.globalAlpha = dim;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#12101a');
    bg.addColorStop(1, '#292218');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // Phase 1 (0.00 -> 0.42): Regigigas's 6 Iconic Braille Elemental Dots igniting sequentially!
  if (p < 0.44) {
    const fade = p > 0.34 ? Math.max(0, 1 - (p - 0.34) / 0.1) : 1;
    const dots = [
      { dx: -16, dy: -22, col: '#38bdf8' }, // Regice
      { dx: 16, dy: -22, col: '#d97706' }, // Regirock
      { dx: -22, dy: -6, col: '#cbd5e1' }, // Registeel
      { dx: 22, dy: -6, col: '#facc15' }, // Regieleki
      { dx: -14, dy: 10, col: '#ef4444' }, // Regidrago
      { dx: 14, dy: 10, col: '#4ade80' }, // Moss/Gigas Heart
    ];
    ctx.save();
    ctx.globalAlpha = fade;
    for (let i = 0; i < dots.length; i++) {
      if (p < i * 0.045) continue;
      const d = dots[i];
      drawPixelOrb(ctx, from.x + d.dx, from.y + d.dy, 5.5, '#1e293b', d.col, '#ffffff');
    }
    ctx.restore();
  }

  // Phase 2 (0.28 -> 0.72): Twin Colossal Titanic Energy-Gauntlet Hands Clamping the Defender!
  if (p >= 0.28 && p < 0.78) {
    const clampT = clamp01((p - 0.36) / 0.22);
    const fade = p > 0.66 ? Math.max(0, 1 - (p - 0.66) / 0.12) : 1;
    const gap = lerp(74, 14, easeInQuad(clampT));
    const shake = clampT >= 0.95 ? Math.sin(p * 120) * 3 : 0;

    ctx.save();
    ctx.globalAlpha = clamp01((p - 0.28) / 0.1) * fade;
    for (const side of [-1, 1]) {
      const gx = Math.round(to.x + side * gap + shake);
      const gy = Math.round(to.y);

      // Colossal armored pixel palm + 3 giant titan fingers clamping inward
      ctx.fillStyle = '#292524';
      ctx.fillRect(gx - (side === -1 ? 26 : 0) - 2, gy - 32, 30, 64);
      ctx.fillStyle = '#eab308';
      ctx.fillRect(gx - (side === -1 ? 24 : 0), gy - 30, 26, 60);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(gx - (side === -1 ? 22 : -4), gy - 26, 10, 52);

      // 3 Titan Knuckle Plates
      for (let k = -1; k <= 1; k++) {
        ctx.fillStyle = '#78716c';
        ctx.fillRect(gx + (side === -1 ? 2 : -10), gy + k * 18 - 6, 8, 12);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(gx + (side === -1 ? 4 : -8), gy + k * 18 - 4, 4, 8);
      }
    }
    ctx.restore();
  }

  // Phase 3 (0.56 -> 1.00): Continental Vice-Clap Shockwaves & Shattering Rubble
  if (p >= 0.56) {
    const et = clamp01((p - 0.56) / 0.44);
    ctx.save();
    ctx.globalAlpha = 1 - et * 0.92;

    // Vertical continental pressure shock-column bursting out of the clap
    const r1 = lerp(14, 108, easeOutCubic(et));
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.ellipse(to.x, groundToY, r1, r1 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    const r2 = lerp(10, 74, easeOutCubic(et));
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(to.x, to.y, r2, 0, Math.PI * 2);
    ctx.stroke();

    for (let s = 0; s < 24; s++) {
      const ang = (s / 24) * Math.PI * 2 + et * 1.4;
      const dist = lerp(8, 86, easeOutCubic(et)) * (0.62 + (s % 4) * 0.16);
      ctx.fillStyle = s % 3 === 0 ? '#ffffff' : s % 2 === 0 ? '#facc15' : '#a8a29e';
      ctx.fillRect(Math.round(to.x + Math.cos(ang) * dist), Math.round(to.y + Math.sin(ang) * dist * 0.72), 4, 4);
    }

    if (et < 0.38) {
      drawPixelStar(ctx, to.x, to.y, lerp(22, 46, Math.sin((et / 0.38) * Math.PI)), '#facc15', '#ffffff');
    }
    ctx.restore();

    if (p >= 0.57 && p < 0.69) {
      const ft = (p - 0.57) / 0.12;
      ctx.save();
      ctx.globalAlpha = (1 - ft) * 0.65;
      ctx.fillStyle = '#fef9c3';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }
}

/**
 * 33. LUSTER PURGE (Latios's Signature Move)
 *     Eon Soul Dew crystal orb gathers dazzling prism light -> fires a supersonic iridescent
 *     azure-white dawn flash beam -> detonates in a radiant screen-wide prismatic starburst &
 *     26 refractive diamond shards!
 */
function renderLusterPurgeVfx({ ctx, w, h, from, to, p }: MoveVfxContext) {
  const skyAlpha = p < 0.14 ? (p / 0.14) * 0.62 : p < 0.82 ? 0.62 : Math.max(0, (1 - p) / 0.18) * 0.62;
  if (skyAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = skyAlpha;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#071330');
    bg.addColorStop(0.5, '#172554');
    bg.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // Phase 1 (0.00 -> 0.40): Soul Dew Prismatic Orb Charge around Latios
  if (p < 0.4) {
    const t1 = clamp01(p / 0.32);
    const fade = p > 0.32 ? Math.max(0, 1 - (p - 0.32) / 0.08) : 1;
    ctx.save();
    ctx.globalAlpha = clamp01(t1 * 1.9) * fade;
    const r = lerp(46, 14, easeInQuad(t1));
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(from.x, from.y, r, 0, Math.PI * 2);
    ctx.stroke();

    drawPixelOrb(ctx, from.x, from.y, lerp(5, 17, easeOutCubic(t1)), '#2563eb', '#7dd3fc', '#ffffff');
    drawPixelStar(ctx, from.x, from.y, lerp(10, 28, t1), '#e0f2fe', '#ffffff');
    ctx.restore();
  }

  // Phase 2 (0.32 -> 0.74): Supersonic Dazzling Prism-White Light Lance
  if (p >= 0.32 && p < 0.76) {
    const reach = clamp01((p - 0.32) / 0.16);
    const pinch = p > 0.62 ? Math.max(0, 1 - (p - 0.62) / 0.14) : 1;
    const ex = lerp(from.x, to.x, easeOutCubic(reach));
    const ey = lerp(from.y, to.y, easeOutCubic(reach));

    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
    ctx.lineWidth = Math.max(2, 34 * pinch);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = Math.max(1.5, 18 * pinch);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1.2, 8 * pinch);
    ctx.stroke();
    ctx.restore();
  }

  // Phase 3 (0.50 -> 1.00): Dazzling Prismatic Starburst Halo & 26 Refractive Shards
  if (p >= 0.5) {
    const et = clamp01((p - 0.5) / 0.5);
    const fade = et < 0.58 ? 1 : Math.max(0, 1 - (et - 0.58) / 0.42);
    const prismColors = ['#38bdf8', '#f472b6', '#fde047', '#a7f3d0', '#c084fc', '#ffffff'];

    ctx.save();
    ctx.globalAlpha = fade;
    // 10 Rotating iridescent prism rays blazing outward from target
    for (let ray = 0; ray < 10; ray++) {
      const a = (ray / 10) * Math.PI * 2 + et * 1.1;
      const reach = lerp(18, 165, easeOutCubic(et));
      ctx.strokeStyle = prismColors[ray % prismColors.length];
      ctx.lineWidth = ray % 2 === 0 ? 5 : 2.6;
      ctx.beginPath();
      ctx.moveTo(to.x, to.y);
      ctx.lineTo(to.x + Math.cos(a) * reach, to.y + Math.sin(a) * reach);
      ctx.stroke();
    }

    const r1 = lerp(14, 96, easeOutCubic(et));
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(to.x, to.y, r1, 0, Math.PI * 2);
    ctx.stroke();

    for (let s = 0; s < 26; s++) {
      const ang = (s / 26) * Math.PI * 2 + et * 2.4;
      const dist = lerp(8, 86, easeOutCubic(et)) * (0.6 + (s % 4) * 0.16);
      ctx.fillStyle = prismColors[s % prismColors.length];
      ctx.fillRect(Math.round(to.x + Math.cos(ang) * dist), Math.round(to.y + Math.sin(ang) * dist), 4, 3);
    }

    if (et < 0.42) {
      drawPixelStar(ctx, to.x, to.y, lerp(22, 46, Math.sin((et / 0.42) * Math.PI)), '#bae6fd', '#ffffff');
    }
    ctx.restore();

    if (p >= 0.52 && p < 0.68) {
      const ft = (p - 0.52) / 0.16;
      ctx.save();
      ctx.globalAlpha = (1 - ft) * 0.78;
      ctx.fillStyle = '#f0f9ff';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// WAVE 2: LATIAS (MIST BALL · CALM MIND) · ARCHALUDON · GOUGING FIRE · GREAT TUSK
// ═══════════════════════════════════════════════════════════════════════════

/**
 * 34. MIST BALL (Latias's Signature Move)
 *     Rose-silver starlit mist sphere forms amid glowing down feathers -> swirls gracefully
 *     Attacker -> Defender -> bursts into an enchanting shimmering pastel-mist cloud & feather snow!
 */
function renderMistBallVfx({ ctx, w, h, from, to, p }: MoveVfxContext) {
  const dim = p < 0.14 ? (p / 0.14) * 0.42 : p < 0.82 ? 0.42 : Math.max(0, (1 - p) / 0.18) * 0.42;
  if (dim > 0.01) {
    ctx.save();
    ctx.globalAlpha = dim;
    ctx.fillStyle = '#291038';
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // Phase 1 (0.00 -> 0.38): Starlit Down Mist Orb gathering around Latias
  if (p < 0.38) {
    const t1 = clamp01(p / 0.3);
    const fade = p > 0.3 ? Math.max(0, 1 - (p - 0.3) / 0.08) : 1;
    ctx.save();
    ctx.globalAlpha = clamp01(t1 * 1.9) * fade;
    for (let f = 0; f < 8; f++) {
      const ft = (t1 * 1.4 + f / 8) % 1;
      const dist = lerp(52, 8, easeInQuad(ft));
      const ang = f * 1.9 + p * 12;
      drawSilverFeather(ctx, from.x + Math.cos(ang) * dist, from.y + Math.sin(ang) * dist * 0.75, 9, ang + 1.4, '#f9a8d4', '#ffffff');
    }
    drawPixelOrb(ctx, from.x, from.y, lerp(5, 16, easeOutCubic(t1)), '#db2777', '#f9a8d4', '#ffffff');
    ctx.restore();
  }

  // Phase 2 (0.30 -> 0.60): Swirling Pastel Mist Sphere arcing into Defender
  if (p >= 0.3 && p < 0.61) {
    const lt = clamp01((p - 0.3) / 0.27);
    const fade = p > 0.56 ? Math.max(0, 1 - (p - 0.56) / 0.05) : 1;
    const travel = easeInQuad(lt);
    const cx = lerp(from.x, to.x, travel);
    const cy = lerp(from.y, to.y, travel) - Math.sin(travel * Math.PI) * 28;

    ctx.save();
    ctx.globalAlpha = fade;
    for (let k = 1; k <= 5; k++) {
      const tf = Math.max(0, travel - k * 0.065);
      const tx = lerp(from.x, to.x, tf);
      const ty = lerp(from.y, to.y, tf) - Math.sin(tf * Math.PI) * 28;
      ctx.fillStyle = k % 2 === 0 ? 'rgba(249, 168, 212, 0.45)' : 'rgba(224, 242, 254, 0.42)';
      ctx.beginPath();
      ctx.arc(tx, ty, Math.max(3, 15 - k * 2), 0, Math.PI * 2);
      ctx.fill();
    }
    drawPixelOrb(ctx, cx, cy, 16, '#ec4899', '#fbcfe8', '#ffffff');
    drawPixelStar(ctx, cx, cy, 22, '#f9a8d4', '#ffffff');
    ctx.restore();
  }

  // Phase 3 (0.54 -> 1.00): Shimmering Mist Cloud Veil & Starlit Feather Flurry
  if (p >= 0.54) {
    const et = clamp01((p - 0.54) / 0.46);
    ctx.save();
    ctx.globalAlpha = 1 - et * 0.9;

    // Billowing luminescent pastel mist puffs enveloping the defender
    for (let m = 0; m < 8; m++) {
      const a = (m / 8) * Math.PI * 2 + et * 1.4;
      const dist = lerp(8, 48, easeOutCubic(et));
      ctx.fillStyle = m % 2 === 0 ? 'rgba(251, 207, 232, 0.52)' : 'rgba(224, 242, 254, 0.46)';
      ctx.beginPath();
      ctx.arc(Math.round(to.x + Math.cos(a) * dist), Math.round(to.y + Math.sin(a) * dist * 0.65), Math.max(4, 20 * Math.sin(et * Math.PI)), 0, Math.PI * 2);
      ctx.fill();
    }

    for (let f = 0; f < 12; f++) {
      const a = (f / 12) * Math.PI * 2 + et * 2.8;
      const dist = lerp(10, 74, easeOutCubic(et));
      drawSilverFeather(ctx, to.x + Math.cos(a) * dist, to.y + Math.sin(a) * dist * 0.6 - et * 18, 10, a + et * 6, '#f9a8d4', '#ffffff');
    }

    if (et < 0.4) {
      drawPixelStar(ctx, to.x, to.y, lerp(16, 32, Math.sin((et / 0.4) * Math.PI)), '#f472b6', '#ffffff');
    }
    ctx.restore();
  }
}

/**
 * 35. CALM MIND (Latias & Psychic/Fairy Self-Buff / Heal Move — isSelfBuff: true)
 *     Serene Zen amethyst aura -> 4 rising lotus-meditation rings & orbiting golden-pink
 *     spirit motes ascend gracefully around the ATTACKER (from), restoring HP & boosting power!
 */
function renderCalmMindVfx({ ctx, w, h, from, p }: MoveVfxContext) {
  const dim = p < 0.16 ? (p / 0.16) * 0.38 : p < 0.8 ? 0.38 : Math.max(0, (1 - p) / 0.2) * 0.38;
  if (dim > 0.01) {
    ctx.save();
    ctx.globalAlpha = dim;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#120829');
    bg.addColorStop(1, '#2d1247');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  const fade = p < 0.15 ? p / 0.15 : p > 0.82 ? Math.max(0, (1 - p) / 0.18) : 1;
  ctx.save();
  ctx.globalAlpha = fade;

  // Serene vertical Zen light aura bathing the attacker
  const auraW = Math.round(lerp(28, 56, Math.sin(p * Math.PI)));
  ctx.fillStyle = 'rgba(192, 132, 252, 0.24)';
  ctx.fillRect(Math.round(from.x - auraW * 0.5), Math.round(from.y - 68), auraW, 90);

  // 4 Rising amethyst-gold Zen meditation rings floating upward around the attacker
  for (let r = 0; r < 4; r++) {
    const rt = (p * 1.45 + r * 0.25) % 1;
    const ry = lerp(from.y + 20, from.y - 54, rt);
    const rx = lerp(42, 22, rt);
    ctx.save();
    ctx.globalAlpha = fade * Math.sin(rt * Math.PI);
    ctx.strokeStyle = r % 2 === 0 ? '#e879f9' : '#fde047';
    ctx.lineWidth = r % 2 === 0 ? 2.8 : 2;
    ctx.beginPath();
    ctx.ellipse(from.x, ry, rx, rx * 0.32, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 16 Healing emerald-pink-gold sparkles & '+' vitality motes rising around attacker
  for (let s = 0; s < 16; s++) {
    const st = (p * 1.3 + s / 16) % 1;
    const ang = s * 1.7 + p * 6;
    const rx = Math.round(from.x + Math.cos(ang) * lerp(36, 14, st));
    const ry = Math.round(from.y + 18 - st * 72);
    ctx.fillStyle = s % 3 === 0 ? '#4ade80' : s % 2 === 0 ? '#fde047' : '#f472b6';
    if (s % 4 === 0) {
      // Crisp tiny pixel '+' heal cross
      ctx.fillRect(rx - 2, ry, 5, 1);
      ctx.fillRect(rx, ry - 2, 1, 5);
    } else {
      ctx.fillRect(rx, ry, 3, 3);
    }
  }

  // Subtle tranquil star shimmer at peak focus
  if (p >= 0.4 && p < 0.72) {
    drawPixelStar(ctx, from.x, from.y - 18, lerp(8, 22, Math.sin(((p - 0.4) / 0.32) * Math.PI)), '#e879f9', '#ffffff');
  }
  ctx.restore();
}

/**
 * 36. ELECTRO SHOT (Archaludon's Signature Move)
 *     4 Metallic Bridge-Railgun capacitor rings snap into alignment & supercharge with storm
 *     lightning -> fires a blistering hyper-velocity cyan-white Railgun Laser + crackling side arcs!
 */
function renderElectroShotVfx({ ctx, w, h, from, to, p }: MoveVfxContext) {
  const skyAlpha = p < 0.12 ? (p / 0.12) * 0.64 : p < 0.84 ? 0.64 : Math.max(0, (1 - p) / 0.16) * 0.64;
  if (skyAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = skyAlpha;
    ctx.fillStyle = '#071224';
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const angle = Math.atan2(dy, dx);
  const ux = dx / Math.max(1, Math.hypot(dx, dy));
  const uy = dy / Math.max(1, Math.hypot(dx, dy));

  // Phase 1 (0.00 -> 0.44): 4 Metallic Railgun Capacitor Rings snapping & charging along barrel
  if (p < 0.48) {
    const t1 = clamp01(p / 0.36);
    const fade = p > 0.38 ? Math.max(0, 1 - (p - 0.38) / 0.1) : 1;
    const reroll = Math.floor(p * 42);
    ctx.save();
    ctx.globalAlpha = clamp01(t1 * 1.9) * fade;

    for (let ring = 0; ring < 4; ring++) {
      const dist = 12 + ring * 18;
      const rx = from.x + ux * dist;
      const ry = from.y + uy * dist;
      const sz = lerp(26, 15, easeOutCubic(t1)) - ring * 1.5;
      ctx.strokeStyle = ring % 2 === 0 ? '#cbd5e1' : '#38bdf8';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(rx, ry, Math.max(2, sz * 0.36), Math.max(4, sz), angle, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Crackling storm arcs feeding the railgun barrel
    for (let a = 0; a < 4; a++) {
      const ang = (a / 4) * Math.PI * 2 + p * 16;
      const pts = buildLightningPath(from.x + Math.cos(ang) * 44, from.y + Math.sin(ang) * 34, from.x + ux * 20, from.y + uy * 20, 5, 6, reroll + a);
      strokeLightning(ctx, pts, 'rgba(56, 189, 248, 0.4)', '#38bdf8', '#ffffff', 1.6);
    }

    drawPixelOrb(ctx, from.x + ux * 16, from.y + uy * 16, lerp(4, 15, easeOutCubic(t1)), '#0284c7', '#facc15', '#ffffff');
    ctx.restore();
  }

  // Phase 2 (0.38 -> 0.78): Hyper-Velocity Piercing Railgun Beam + Twin Crackling Rail Arcs
  if (p >= 0.38 && p < 0.8) {
    const reach = clamp01((p - 0.38) / 0.12);
    const pinch = p > 0.66 ? Math.max(0, 1 - (p - 0.66) / 0.14) : 1;
    const ex = lerp(from.x, to.x, easeOutCubic(reach));
    const ey = lerp(from.y, to.y, easeOutCubic(reach));
    const reroll = Math.floor(p * 48);

    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.68)';
    ctx.lineWidth = Math.max(2, 28 * pinch);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = Math.max(1.5, 13 * pinch);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1.2, 5.5 * pinch);
    ctx.stroke();

    // Jagged electric discharge wrapping the railgun trajectory
    const boltPts = buildLightningPath(from.x, from.y, ex, ey, 12, 16 * pinch, reroll);
    strokeLightning(ctx, boltPts, 'rgba(56, 189, 248, 0.35)', '#7dd3fc', '#ffffff', 1.8 * pinch);
    ctx.restore();
  }

  // Phase 3 (0.50 -> 1.00): High-Voltage Railgun Detonation & Metallic Sparks
  if (p >= 0.5) {
    const et = clamp01((p - 0.5) / 0.5);
    const reroll = Math.floor(p * 36);
    ctx.save();
    ctx.globalAlpha = 1 - et * 0.92;

    const r1 = lerp(12, 92, easeOutCubic(et));
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(to.x, to.y, r1, 0, Math.PI * 2);
    ctx.stroke();

    for (let a = 0; a < 5; a++) {
      const ang = (a / 5) * Math.PI * 2 + et * 2;
      const reach = lerp(14, 68, easeOutCubic(et));
      const pts = buildLightningPath(to.x, to.y, to.x + Math.cos(ang) * reach, to.y + Math.sin(ang) * reach * 0.7, 5, 7, reroll + a);
      strokeLightning(ctx, pts, 'rgba(250, 204, 21, 0.35)', '#fde047', '#ffffff', 1.5);
    }

    if (et < 0.38) {
      drawPixelStar(ctx, to.x, to.y, lerp(18, 38, Math.sin((et / 0.38) * Math.PI)), '#38bdf8', '#ffffff');
    }
    ctx.restore();

    if (p >= 0.52 && p < 0.64) {
      const ft = (p - 0.52) / 0.12;
      ctx.save();
      ctx.globalAlpha = (1 - ft) * 0.6;
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }
}

/**
 * 37. BURNING BULWARK (Gouging Fire's Signature Move)
 *     Ancient hexagonal volcanic bastion shield blazes around the attacker -> erupts outward
 *     as a ring of 6 primeval fiery flame-bastion pillars engulfing the target!
 */
function renderBurningBulwarkVfx({ ctx, w, h, from, to, p }: MoveVfxContext) {
  const groundToY = to.y + 18;
  const dim = p < 0.14 ? (p / 0.14) * 0.58 : p < 0.84 ? 0.58 : Math.max(0, (1 - p) / 0.16) * 0.58;
  if (dim > 0.01) {
    ctx.save();
    ctx.globalAlpha = dim;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#1c0603');
    bg.addColorStop(1, '#4c1406');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // Phase 1 (0.00 -> 0.42): Primeval Hexagonal Volcanic Shield Dome around Gouging Fire
  if (p < 0.42) {
    const t1 = clamp01(p / 0.32);
    const fade = p > 0.32 ? Math.max(0, 1 - (p - 0.32) / 0.1) : 1;
    ctx.save();
    ctx.globalAlpha = clamp01(t1 * 2) * fade;
    drawHexRing(ctx, from.x, from.y, lerp(18, 46, easeOutCubic(t1)), p * 3.5, '#f97316', 4);
    drawHexRing(ctx, from.x, from.y, lerp(12, 34, easeOutCubic(t1)), -p * 4.5, '#fde047', 2);
    ctx.fillStyle = 'rgba(234, 88, 12, 0.25)';
    ctx.beginPath();
    ctx.arc(from.x, from.y, lerp(16, 42, easeOutCubic(t1)), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Phase 2 (0.30 -> 0.58): Fiery Bastion Wave surging Attacker -> Defender
  if (p >= 0.3 && p < 0.6) {
    const wt = clamp01((p - 0.3) / 0.26);
    const cx = lerp(from.x, to.x, easeInQuad(wt));
    const cy = lerp(from.y, to.y, easeInQuad(wt));
    ctx.save();
    ctx.globalAlpha = p > 0.54 ? Math.max(0, 1 - (p - 0.54) / 0.06) : 1;
    drawHexRing(ctx, cx, cy, 24, p * 12, '#fde047', 3);
    drawPixelOrb(ctx, cx, cy, 16, '#dc2626', '#f97316', '#fef08a');
    ctx.restore();
  }

  // Phase 3 (0.48 -> 1.00): Ring of 6 Primeval Volcanic Flame Pillars encasing the Defender
  if (p >= 0.48) {
    const et = clamp01((p - 0.48) / 0.52);
    const fade = et < 0.64 ? 1 : Math.max(0, 1 - (et - 0.64) / 0.36);
    ctx.save();
    ctx.globalAlpha = fade;

    const ringR = lerp(52, 26, Math.sin(Math.min(1, et * 1.4) * Math.PI * 0.5));
    for (let pIdx = 0; pIdx < 6; pIdx++) {
      const a = (pIdx / 6) * Math.PI * 2 + et * 2.2;
      const px = Math.round(to.x + Math.cos(a) * ringR);
      const py = Math.round(groundToY + Math.sin(a) * (ringR * 0.34));
      const pH = Math.round(lerp(18, 76, Math.sin(Math.min(1, et * 1.15) * Math.PI)));
      if (pH < 4) continue;
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(px - 8, py - pH, 16, pH);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(px - 5, py - Math.round(pH * 0.88), 10, Math.round(pH * 0.88));
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(px - 2, py - Math.round(pH * 0.72), 4, Math.round(pH * 0.72));
    }

    const r1 = lerp(16, 98, easeOutCubic(et));
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.ellipse(to.x, groundToY, r1, r1 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    for (let s = 0; s < 24; s++) {
      const ang = (s / 24) * Math.PI * 2 + et * 2.5;
      const dist = lerp(10, 82, easeOutCubic(et));
      ctx.fillStyle = s % 3 === 0 ? '#fef08a' : s % 2 === 0 ? '#f97316' : '#dc2626';
      ctx.fillRect(Math.round(to.x + Math.cos(ang) * dist), Math.round(to.y + Math.sin(ang) * dist * 0.55 - et * 24), 4, 3);
    }
    ctx.restore();

    if (p >= 0.54 && p < 0.66) {
      const ft = (p - 0.54) / 0.12;
      ctx.save();
      ctx.globalAlpha = (1 - ft) * 0.55;
      ctx.fillStyle = '#ffedd5';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }
}

/**
 * 38. HEADLONG RUSH (Great Tusk's Signature Move)
 *     Prehistoric seismic dust wall & rushing orange-ochre stampede comet (using `solar-rush`
 *     sprite sprint) -> twin ivory tusk-slash arcs & earth-splitting fighting impact!
 */
function renderHeadlongRushVfx({ ctx, w, h, from, to, p }: MoveVfxContext) {
  const groundToY = to.y + 18;
  const dim = p < 0.12 ? (p / 0.12) * 0.45 : p < 0.8 ? 0.45 : Math.max(0, (1 - p) / 0.2) * 0.45;
  if (dim > 0.01) {
    ctx.save();
    ctx.globalAlpha = dim;
    ctx.fillStyle = '#26140a';
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // Phase 1 & 2 (0.00 -> 0.58): Seismic Stampede Charge & Dust Wall Trail
  if (p < 0.59) {
    const ct = clamp01((p - 0.16) / 0.38);
    const travel = easeInQuad(ct);
    const cx = lerp(from.x, to.x, travel);
    const cy = lerp(from.y, to.y, travel);
    const tailT = Math.max(0, travel - 0.48);
    const tx = lerp(from.x, to.x, tailT);
    const ty = lerp(from.y, to.y, tailT);

    ctx.save();
    ctx.globalAlpha = p > 0.54 ? Math.max(0, 1 - (p - 0.54) / 0.05) : 1;
    ctx.lineCap = 'round';

    // Thick ochre-crimson prehistoric charge wake
    ctx.strokeStyle = 'rgba(180, 83, 9, 0.72)';
    ctx.lineWidth = 34;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(cx, cy);
    ctx.stroke();

    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 18;
    ctx.stroke();

    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 7;
    ctx.stroke();

    // Kicked-up stampede dust puffs trailing behind
    for (let d = 0; d < 5; d++) {
      const df = Math.max(0, travel - (d + 1) * 0.1);
      ctx.fillStyle = 'rgba(214, 211, 209, 0.55)';
      ctx.beginPath();
      ctx.arc(lerp(from.x, to.x, df), lerp(from.y + 14, to.y + 14, df) - d * 2, 8 + d * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    drawPixelOrb(ctx, cx, cy, 17, '#991b1b', '#f97316', '#fef3c7');
    ctx.restore();
  }

  // Phase 3 (0.50 -> 1.00): Twin Ivory Tusk-Gouge Crescent Arcs & Seismic Crater
  if (p >= 0.5) {
    const et = clamp01((p - 0.5) / 0.5);
    ctx.save();
    ctx.globalAlpha = 1 - et * 0.9;

    // Twin upward-curving ivory tusk slashes ripping through the defender!
    if (et < 0.6) {
      const slT = clamp01(et / 0.35);
      for (const side of [-1, 1]) {
        ctx.strokeStyle = '#fef3c7';
        ctx.lineWidth = 6 * (1 - et * 0.8);
        ctx.beginPath();
        ctx.arc(to.x + side * 26, to.y + 8, 34, side === -1 ? -Math.PI * 0.45 : Math.PI * 0.85, side === -1 ? lerp(-Math.PI * 0.45, Math.PI * 0.35, slT) : lerp(Math.PI * 0.85, Math.PI * 1.45, slT));
        ctx.stroke();
      }
    }

    const r1 = lerp(16, 102, easeOutCubic(et));
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(to.x, groundToY, r1, r1 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    for (let s = 0; s < 24; s++) {
      const ang = (s / 24) * Math.PI * 2 + et * 1.8;
      const dist = lerp(10, 84, easeOutCubic(et));
      ctx.fillStyle = s % 3 === 0 ? '#fef3c7' : s % 2 === 0 ? '#ef4444' : '#b45309';
      ctx.fillRect(Math.round(to.x + Math.cos(ang) * dist), Math.round(to.y + Math.sin(ang) * dist * 0.6 - et * 18), 4, 4);
    }

    if (et < 0.36) {
      drawPixelStar(ctx, to.x, to.y, lerp(20, 42, Math.sin((et / 0.36) * Math.PI)), '#f97316', '#ffffff');
    }
    ctx.restore();

    if (p >= 0.53 && p < 0.65) {
      const ft = (p - 0.53) / 0.12;
      ctx.save();
      ctx.globalAlpha = (1 - ft) * 0.58;
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// WAVE 3: URSHIFU · SAMUROTT (RAZOR SHELL · X-SCISSOR) · EMPOLEON · GYARADOS
// ═══════════════════════════════════════════════════════════════════════════

/**
 * 39. SURGING STRIKES (Urshifu Rapid Strike's Signature 3-Hit Combo)
 *     Three crisp rhythmic martial water-wave strikes (1 -> 2 -> 3!) slicing across the
 *     target with flowing indigo-aqua calligraphy splash arcs & a roaring surging finale!
 */
function renderSurgingStrikesVfx({ ctx, w, h, to, p }: MoveVfxContext) {
  const groundToY = to.y + 18;
  const dim = p < 0.1 ? (p / 0.1) * 0.42 : p < 0.86 ? 0.42 : Math.max(0, (1 - p) / 0.14) * 0.42;
  if (dim > 0.01) {
    ctx.save();
    ctx.globalAlpha = dim;
    ctx.fillStyle = '#04142b';
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // Three staggered flowing Rapid-Strike wave blows!
  const hits = [
    { start: 0.1, dur: 0.3, a1: -Math.PI * 0.78, a2: Math.PI * 0.15, dx: -12, dy: -6, r: 42 },
    { start: 0.34, dur: 0.3, a1: Math.PI * 0.2, a2: Math.PI * 1.15, dx: 12, dy: 4, r: 46 },
    { start: 0.58, dur: 0.42, a1: -Math.PI * 0.9, a2: Math.PI * 0.85, dx: 0, dy: 0, r: 58 }, // Critical 3rd Finisher!
  ];

  for (let i = 0; i < hits.length; i++) {
    const ht = hits[i];
    const lt = (p - ht.start) / ht.dur;
    if (lt < 0 || lt > 1) continue;

    const fade = lt < 0.7 ? 1 : Math.max(0, 1 - (lt - 0.7) / 0.3);
    const sweep = easeOutCubic(Math.min(1, lt * 2.1));
    const endAng = lerp(ht.a1, ht.a2, sweep);

    ctx.save();
    ctx.globalAlpha = fade;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#1d4ed8';
    ctx.lineWidth = i === 2 ? 14 : 10;
    ctx.beginPath();
    ctx.arc(to.x + ht.dx, to.y + ht.dy, ht.r, ht.a1, endAng);
    ctx.stroke();

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = i === 2 ? 8 : 5.5;
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = i === 2 ? 3 : 2;
    ctx.stroke();

    // Crisp critical starburst + aqua droplets on each of the 3 hits!
    if (lt >= 0.25 && lt < 0.75) {
      const bt = (lt - 0.25) / 0.5;
      drawPixelStar(ctx, to.x + ht.dx * 0.6, to.y + ht.dy * 0.6, lerp(14, i === 2 ? 36 : 24, Math.sin(bt * Math.PI)), '#38bdf8', '#ffffff');
      for (let d = 0; d < 10; d++) {
        const ang = (d / 10) * Math.PI * 2 + i;
        const dist = lerp(8, i === 2 ? 78 : 50, easeOutCubic(bt));
        ctx.fillStyle = d % 2 === 0 ? '#ffffff' : '#38bdf8';
        ctx.fillRect(Math.round(to.x + Math.cos(ang) * dist), Math.round(to.y + Math.sin(ang) * dist * 0.7), 3, 3);
      }
    }
    ctx.restore();
  }

  // Final surging ring on 3rd strike
  if (p >= 0.64) {
    const ft = clamp01((p - 0.64) / 0.36);
    ctx.save();
    ctx.globalAlpha = 1 - ft;
    const r = lerp(16, 98, easeOutCubic(ft));
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(to.x, groundToY, r, r * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * 40. RAZOR SHELL (Samurott's Signature Move)
 *     Dual glowing cobalt-white curved seamitar shell-blade cross-slashes carving through
 *     the target with high-pressure aqua spray & shimmering shell-edge sparks!
 */
function renderRazorShellVfx({ ctx, to, p }: MoveVfxContext) {
  const slashes = [
    { start: 0.14, x1: -44, y1: -34, x2: 42, y2: 34 },
    { start: 0.36, x1: 42, y1: -36, x2: -44, y2: 32 },
  ];

  for (let i = 0; i < slashes.length; i++) {
    const sl = slashes[i];
    const lt = (p - sl.start) / 0.44;
    if (lt < 0 || lt > 1) continue;
    const drawT = easeOutCubic(Math.min(1, lt * 2.4));
    const fade = lt < 0.55 ? 1 : Math.max(0, 1 - (lt - 0.55) / 0.45);
    const ex = lerp(sl.x1, sl.x2, drawT);
    const ey = lerp(sl.y1, sl.y2, drawT);

    ctx.save();
    ctx.globalAlpha = fade;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#1d4ed8';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(to.x + sl.x1, to.y + sl.y1);
    ctx.lineTo(to.x + ex, to.y + ey);
    ctx.stroke();

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 6.5;
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.restore();
  }

  if (p >= 0.46) {
    const et = clamp01((p - 0.46) / 0.54);
    ctx.save();
    ctx.globalAlpha = 1 - et;
    drawPixelStar(ctx, to.x, to.y, lerp(14, 30, Math.sin(Math.min(1, et * 2) * Math.PI)), '#7dd3fc', '#ffffff');
    for (let s = 0; s < 20; s++) {
      const a = (s / 20) * Math.PI * 2 + et * 2;
      const d = lerp(8, 70, easeOutCubic(et));
      ctx.fillStyle = s % 3 === 0 ? '#ffffff' : s % 2 === 0 ? '#38bdf8' : '#2563eb';
      ctx.fillRect(Math.round(to.x + Math.cos(a) * d), Math.round(to.y + Math.sin(a) * d * 0.72), 3, 3);
    }
    ctx.restore();
  }
}

/**
 * 41. X-SCISSOR (Samurott & Bug Scythe Strike)
 *     Blinding neon-lime crossed mantis-scythe blades cleave a razor glowing X right
 *     across the defender with emerald shock sparks!
 */
function renderXScissorVfx({ ctx, to, p }: MoveVfxContext) {
  const blades = [
    { start: 0.16, x1: -46, y1: -40, x2: 46, y2: 40 },
    { start: 0.28, x1: 46, y1: -40, x2: -46, y2: 40 },
  ];

  for (let i = 0; i < blades.length; i++) {
    const bl = blades[i];
    const lt = (p - bl.start) / 0.54;
    if (lt < 0 || lt > 1) continue;
    const sweep = easeOutCubic(Math.min(1, lt * 2.8));
    const fade = lt < 0.5 ? 1 : Math.max(0, 1 - (lt - 0.5) / 0.5);
    const ex = lerp(bl.x1, bl.x2, sweep);
    const ey = lerp(bl.y1, bl.y2, sweep);

    ctx.save();
    ctx.globalAlpha = fade;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#3f6212';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(to.x + bl.x1, to.y + bl.y1);
    ctx.lineTo(to.x + ex, to.y + ey);
    ctx.stroke();

    ctx.strokeStyle = '#a3e635';
    ctx.lineWidth = 7.5;
    ctx.stroke();

    ctx.strokeStyle = '#f7fee7';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }

  if (p >= 0.42) {
    const et = clamp01((p - 0.42) / 0.58);
    ctx.save();
    ctx.globalAlpha = 1 - et;
    ctx.strokeStyle = '#a3e635';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(to.x, to.y, lerp(10, 62, easeOutCubic(et)), 0, Math.PI * 2);
    ctx.stroke();

    for (let s = 0; s < 18; s++) {
      const a = (s / 18) * Math.PI * 2 + et * 2;
      const d = lerp(8, 66, easeOutCubic(et));
      ctx.fillStyle = s % 2 === 0 ? '#ecfccb' : '#84cc16';
      ctx.fillRect(Math.round(to.x + Math.cos(a) * d), Math.round(to.y + Math.sin(a) * d), 3, 3);
    }
    ctx.restore();
  }
}

/**
 * 42. HYDRO CANNON (Empoleon's Signature Move)
 *     Golden Royal Trident crest flares behind Empoleon -> colossal spiral-pressurized
 *     icy-ocean torrent cannon blasts Attacker -> Defender with foaming splash burst!
 */
function renderHydroCannonVfx({ ctx, w, h, from, to, p }: MoveVfxContext) {
  const groundToY = to.y + 18;
  const dim = p < 0.14 ? (p / 0.14) * 0.56 : p < 0.84 ? 0.56 : Math.max(0, (1 - p) / 0.16) * 0.56;
  if (dim > 0.01) {
    ctx.save();
    ctx.globalAlpha = dim;
    ctx.fillStyle = '#071a38';
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const angle = Math.atan2(dy, dx);
  const perpX = -Math.sin(angle);
  const perpY = Math.cos(angle);

  // Phase 1 (0.00 -> 0.38): Golden Royal Trident Crown Charge & Hydro Pressure Core
  if (p < 0.38) {
    const t1 = clamp01(p / 0.3);
    const fade = p > 0.3 ? Math.max(0, 1 - (p - 0.3) / 0.08) : 1;
    ctx.save();
    ctx.globalAlpha = clamp01(t1 * 1.9) * fade;
    drawPsiGlyph(ctx, from.x, from.y - 10, lerp(14, 34, easeOutCubic(t1)), '#eab308', '#fef08a', 2.8);
    drawPixelOrb(ctx, from.x, from.y, lerp(5, 17, easeOutCubic(t1)), '#1d4ed8', '#38bdf8', '#ffffff');
    ctx.restore();
  }

  // Phase 2 (0.30 -> 0.78): Colossal Pressurized Spiral Ocean Cannon Beam
  if (p >= 0.3 && p < 0.8) {
    const reach = clamp01((p - 0.3) / 0.2);
    const pinch = p > 0.66 ? Math.max(0, 1 - (p - 0.66) / 0.14) : 1;
    const pulse = 1 + Math.sin(p * 56) * 0.14;
    const ex = lerp(from.x, to.x, easeOutCubic(reach));
    const ey = lerp(from.y, to.y, easeOutCubic(reach));

    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(29, 78, 216, 0.78)';
    ctx.lineWidth = Math.max(2, 34 * pulse * pinch);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = Math.max(2, 20 * pulse * pinch);
    ctx.stroke();

    ctx.strokeStyle = '#f0f9ff';
    ctx.lineWidth = Math.max(1.4, 8 * pulse * pinch);
    ctx.stroke();

    // Twin swirling white sea-foam currents wrapping down the hydro cannon
    for (let strand = 0; strand < 2; strand++) {
      ctx.strokeStyle = strand === 0 ? '#ffffff' : '#bae6fd';
      ctx.lineWidth = 2.6 * pinch;
      ctx.beginPath();
      const segs = 18;
      for (let k = 0; k <= segs; k++) {
        const f = (k / segs) * reach;
        const bx = from.x + dx * f;
        const by = from.y + dy * f;
        const wave = Math.sin(f * Math.PI * 5 - p * 44 + strand * Math.PI) * (15 * pinch);
        if (k === 0) ctx.moveTo(bx + perpX * wave, by + perpY * wave);
        else ctx.lineTo(bx + perpX * wave, by + perpY * wave);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // Phase 3 (0.50 -> 1.00): Royal Ocean Geyser Splash & Foaming Shockwaves
  if (p >= 0.5) {
    const et = clamp01((p - 0.5) / 0.5);
    ctx.save();
    ctx.globalAlpha = 1 - et * 0.9;
    const r1 = lerp(14, 98, easeOutCubic(et));
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.ellipse(to.x, groundToY, r1, r1 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    for (let s = 0; s < 26; s++) {
      const ang = (s / 26) * Math.PI * 2 + et * 2.2;
      const dist = lerp(8, 84, easeOutCubic(et));
      ctx.fillStyle = s % 3 === 0 ? '#ffffff' : s % 2 === 0 ? '#7dd3fc' : '#2563eb';
      ctx.fillRect(Math.round(to.x + Math.cos(ang) * dist), Math.round(to.y + Math.sin(ang) * dist * 0.6 - et * 22), 4, 3);
    }
    if (et < 0.36) {
      drawPixelStar(ctx, to.x, to.y, lerp(18, 36, Math.sin((et / 0.36) * Math.PI)), '#bae6fd', '#ffffff');
    }
    ctx.restore();
  }
}

/**
 * 43. HYDRO PUMP (Gyarados's Signature Torrent)
 *     Raging high-pressure sea-serpent jet stream hammering Attacker -> Defender with
 *     rapid foaming water rings & explosive vertical splash burst!
 */
function renderHydroPumpVfx({ ctx, from, to, p }: MoveVfxContext) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const angle = Math.atan2(dy, dx);

  // Phase 1 & 2 (0.10 -> 0.78): High-Pressure Foaming Sea-Jet Stream
  if (p >= 0.1 && p < 0.78) {
    const reach = clamp01((p - 0.1) / 0.24);
    const pinch = p > 0.62 ? Math.max(0, 1 - (p - 0.62) / 0.16) : 1;
    const ex = lerp(from.x, to.x, easeOutCubic(reach));
    const ey = lerp(from.y, to.y, easeOutCubic(reach));

    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(2, 132, 199, 0.78)';
    ctx.lineWidth = Math.max(2, 26 * pinch);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = Math.max(1.6, 14 * pinch);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1.2, 5 * pinch);
    ctx.stroke();

    for (let r = 0; r < 5; r++) {
      const rf = ((p - 0.1) * 3.1 + r * 0.2) % 1;
      if (rf > reach) continue;
      const rx = from.x + dx * rf;
      const ry = from.y + dy * rf;
      const sz = lerp(10, 22, rf) * pinch;
      ctx.strokeStyle = r % 2 === 0 ? '#ffffff' : '#bae6fd';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(rx, ry, Math.max(1, sz * 0.36), Math.max(1, sz), angle, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Phase 3 (0.44 -> 1.00): Explosive Foaming Water Burst
  if (p >= 0.44) {
    const et = clamp01((p - 0.44) / 0.56);
    ctx.save();
    ctx.globalAlpha = 1 - et * 0.92;
    const r = lerp(12, 82, easeOutCubic(et));
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(to.x, to.y, r, 0, Math.PI * 2);
    ctx.stroke();

    for (let s = 0; s < 22; s++) {
      const a = (s / 22) * Math.PI * 2 + et * 2;
      const d = lerp(8, 74, easeOutCubic(et));
      ctx.fillStyle = s % 3 === 0 ? '#ffffff' : s % 2 === 0 ? '#7dd3fc' : '#0284c7';
      ctx.fillRect(Math.round(to.x + Math.cos(a) * d), Math.round(to.y + Math.sin(a) * d * 0.7 - et * 16), 4, 3);
    }
    ctx.restore();
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// WAVE 4: GARCHOMP · SALAMENCE · SNORLAX · CHARIZARD · LUCARIO
// ═══════════════════════════════════════════════════════════════════════════

/**
 * 44. DRACO METEOR (Garchomp & Salamence's Ultimate Dragon Attack)
 *     Crimson-indigo cosmos darkens -> draconic energy flare shoots skyward -> 7 colossal
 *     blazing crimson-amber draconic comets rain diagonally onto the target with cascading explosions!
 */
function renderDracoMeteorVfx({ ctx, w, h, from, to, p, attackerSide }: MoveVfxContext) {
  const groundToY = to.y + 18;
  const dirSign = attackerSide === 'player' ? 1 : -1;

  const skyAlpha = p < 0.14 ? (p / 0.14) * 0.72 : p < 0.84 ? 0.72 : Math.max(0, (1 - p) / 0.16) * 0.72;
  if (skyAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = skyAlpha;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#12031f');
    bg.addColorStop(0.5, '#3b0736');
    bg.addColorStop(1, '#541219');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // Phase 1 (0.00 -> 0.34): Draconic Signal Flare shooting straight into the heavens
  if (p < 0.36) {
    const t1 = clamp01(p / 0.28);
    const fade = p > 0.28 ? Math.max(0, 1 - (p - 0.28) / 0.08) : 1;
    const fy = lerp(from.y, 12, easeOutCubic(t1));
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.strokeStyle = 'rgba(249, 115, 22, 0.75)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(from.x, fy);
    ctx.stroke();

    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 3;
    ctx.stroke();
    drawPixelOrb(ctx, from.x, fy, 11, '#7c3aed', '#f97316', '#ffffff');
    ctx.restore();
  }

  // Phase 2 & 3 (0.28 -> 1.00): 7 Blazing Draconic Comets raining diagonally from upper heavens
  const meteors = [
    { ox: -54 * dirSign, dx: -26, dy: -6, r: 12, delay: 0.28 },
    { ox: -16 * dirSign, dx: 24, dy: -4, r: 13, delay: 0.34 },
    { ox: -42 * dirSign, dx: -10, dy: 4, r: 15, delay: 0.4 },
    { ox: -8 * dirSign, dx: 14, dy: 8, r: 13, delay: 0.46 },
    { ox: -30 * dirSign, dx: 0, dy: 0, r: 19, delay: 0.5 }, // Colossal central Draco Comet!
    { ox: -60 * dirSign, dx: -22, dy: 10, r: 12, delay: 0.56 },
    { ox: -18 * dirSign, dx: 22, dy: 6, r: 14, delay: 0.62 },
  ];

  for (let i = 0; i < meteors.length; i++) {
    const m = meteors[i];
    const lt = (p - m.delay) / 0.22;
    if (lt < 0 || lt > 1.5) continue;
    const sx = to.x + m.ox;
    const sy = -20;
    const ex = to.x + m.dx;
    const ey = to.y + m.dy;

    if (lt <= 1) {
      const tr = easeInQuad(lt);
      const cx = lerp(sx, ex, tr);
      const cy = lerp(sy, ey, tr);
      const tailT = Math.max(0, tr - 0.5);
      const tx = lerp(sx, ex, tailT);
      const ty = lerp(sy, ey, tailT);

      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(124, 58, 237, 0.68)';
      ctx.lineWidth = m.r * 1.45;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(cx, cy);
      ctx.stroke();

      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = m.r * 0.9;
      ctx.stroke();

      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = m.r * 0.4;
      ctx.stroke();

      drawPixelBoulder(ctx, cx, cy, m.r * 0.72, tr * 6 + i, true);
      drawPixelOrb(ctx, cx, cy, m.r * 0.52, '#dc2626', '#f97316', '#ffffff');
      ctx.restore();
    } else {
      const bt = clamp01((lt - 1) / 0.5);
      ctx.save();
      ctx.globalAlpha = 1 - bt;
      const blastR = lerp(m.r, m.r * 3.4, easeOutCubic(bt));
      ctx.strokeStyle = i === 4 ? '#fde047' : '#f97316';
      ctx.lineWidth = i === 4 ? 3.8 : 2.4;
      ctx.beginPath();
      ctx.ellipse(ex, ey + 10, blastR, blastR * 0.38, 0, 0, Math.PI * 2);
      ctx.stroke();
      if (bt < 0.45) {
        drawPixelStar(ctx, ex, ey, lerp(12, i === 4 ? 38 : 24, bt / 0.45), '#f97316', '#ffffff');
      }
      ctx.restore();
    }
  }

  if (p >= 0.56) {
    const et = clamp01((p - 0.56) / 0.44);
    ctx.save();
    ctx.globalAlpha = 1 - et * 0.9;
    const r = lerp(18, 108, easeOutCubic(et));
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(to.x, groundToY, r, r * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    if (p >= 0.58 && p < 0.7) {
      const ft = (p - 0.58) / 0.12;
      ctx.save();
      ctx.globalAlpha = (1 - ft) * 0.56;
      ctx.fillStyle = '#fed7aa';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }
}

/**
 * 45. BODY SLAM (Snorlax's Colossal Heavyweight Drop)
 *     Giant looming shadow balloons under the defender -> colossal kinetic weight ring slams
 *     down from above -> earth-shaking ground shockwaves, billowing dust & impact stars!
 */
function renderBodySlamVfx({ ctx, w, h, to, p }: MoveVfxContext) {
  const groundToY = to.y + 18;

  // Phase 1 (0.00 -> 0.50): Ominous colossal shadow swelling beneath defender + falling speed lines
  if (p < 0.54) {
    const st = clamp01(p / 0.46);
    ctx.save();
    ctx.globalAlpha = 0.52;
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(to.x, groundToY, lerp(14, 72, easeInQuad(st)), lerp(5, 22, easeInQuad(st)), 0, 0, Math.PI * 2);
    ctx.fill();

    // Vertical speed lines rushing down from the upper sky
    const dropY = lerp(-24, to.y - 6, easeInQuad(st));
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.78)';
    ctx.lineWidth = 3;
    for (let l = -2; l <= 2; l++) {
      ctx.beginPath();
      ctx.moveTo(to.x + l * 16, Math.max(0, dropY - 46));
      ctx.lineTo(to.x + l * 16, dropY);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Phase 2 (0.46 -> 1.00): Ground-Shaking Heavyweight Impact, Triple Shock Rings & Impact Stars
  if (p >= 0.46) {
    const et = clamp01((p - 0.46) / 0.54);
    ctx.save();
    ctx.globalAlpha = 1 - et * 0.92;

    const r1 = lerp(18, 114, easeOutCubic(et));
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.ellipse(to.x, groundToY, r1, r1 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    const r2 = lerp(12, 78, easeOutCubic(et));
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(to.x, groundToY, r2, r2 * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Billowing dust clouds blasting left & right
    for (let d = 0; d < 8; d++) {
      const side = d < 4 ? -1 : 1;
      const step = (d % 4) + 1;
      const dx = side * lerp(14, 26 * step, easeOutCubic(et));
      const dy = -lerp(2, 22, Math.sin(et * Math.PI));
      ctx.fillStyle = d % 2 === 0 ? 'rgba(241, 245, 249, 0.65)' : 'rgba(203, 213, 225, 0.52)';
      ctx.beginPath();
      ctx.arc(Math.round(to.x + dx), Math.round(groundToY + dy), Math.max(3, 15 * Math.sin(et * Math.PI)), 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp cartoon-RPG impact stars bouncing outward
    for (let s = 0; s < 6; s++) {
      const a = (s / 6) * Math.PI * 2 + et * 1.4;
      const dist = lerp(14, 72, easeOutCubic(et));
      drawPixelStar(ctx, to.x + Math.cos(a) * dist, to.y + Math.sin(a) * dist * 0.6 - et * 12, 8, '#fde047', '#ffffff');
    }
    ctx.restore();

    if (p >= 0.48 && p < 0.58) {
      const ft = (p - 0.48) / 0.1;
      ctx.save();
      ctx.globalAlpha = (1 - ft) * 0.46;
      ctx.fillStyle = '#fef9c3';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }
}

/**
 * 46. DRAGON BREATH (Charizard & Draconic Flame Wave)
 *     Swirling emerald-violet draconic fire wave curling smoothly Attacker -> Defender with
 *     flickering golden paralysis static sparks!
 */
function renderDragonBreathVfx({ ctx, from, to, p }: MoveVfxContext) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const angle = Math.atan2(dy, dx);
  const perpX = -Math.sin(angle);
  const perpY = Math.cos(angle);

  if (p < 0.8) {
    const reach = clamp01(p / 0.42);
    const fade = p > 0.62 ? Math.max(0, 1 - (p - 0.62) / 0.18) : 1;
    ctx.save();
    ctx.globalAlpha = fade;
    const puffs = 14;
    for (let i = 0; i < puffs; i++) {
      const f = (i / puffs) * easeOutCubic(reach);
      const wave = Math.sin(f * Math.PI * 4 - p * 30) * (10 + f * 12);
      const px = from.x + dx * f + perpX * wave;
      const py = from.y + dy * f + perpY * wave;
      const r = lerp(7, 17, f);
      drawPixelOrb(ctx, px, py, r, i % 2 === 0 ? '#6d28d9' : '#059669', i % 2 === 0 ? '#a855f7' : '#34d399', '#ecfdf5');
    }
    ctx.restore();
  }

  if (p >= 0.44) {
    const et = clamp01((p - 0.44) / 0.56);
    const reroll = Math.floor(p * 36);
    ctx.save();
    ctx.globalAlpha = 1 - et * 0.9;
    for (let z = 0; z < 4; z++) {
      const a = (z / 4) * Math.PI * 2 + et * 2;
      const pts = buildLightningPath(to.x, to.y, to.x + Math.cos(a) * 44, to.y + Math.sin(a) * 34, 4, 6, reroll + z);
      strokeLightning(ctx, pts, 'rgba(52, 211, 153, 0.35)', '#34d399', '#fef08a', 1.5);
    }
    for (let s = 0; s < 16; s++) {
      const a = (s / 16) * Math.PI * 2 + et * 2;
      const d = lerp(8, 62, easeOutCubic(et));
      ctx.fillStyle = s % 3 === 0 ? '#fef08a' : s % 2 === 0 ? '#34d399' : '#c084fc';
      ctx.fillRect(Math.round(to.x + Math.cos(a) * d), Math.round(to.y + Math.sin(a) * d * 0.7), 3, 3);
    }
    ctx.restore();
  }
}

/**
 * 47. METAL CLAW (Lucario & Steel-Type Claw Rake)
 *     Three gleaming brushed-steel parallel claw arcs rip diagonally across the target,
 *     spraying white-hot metallic anvil sparks!
 */
function renderMetalClawVfx({ ctx, to, p }: MoveVfxContext) {
  const clawOffsets = [-16, 0, 16];
  if (p < 0.76) {
    const lt = clamp01((p - 0.1) / 0.36);
    const fade = p > 0.52 ? Math.max(0, 1 - (p - 0.52) / 0.24) : 1;
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.lineCap = 'round';
    for (let i = 0; i < clawOffsets.length; i++) {
      const st = clamp01((lt - i * 0.14) / 0.7);
      if (st <= 0) continue;
      const off = clawOffsets[i];
      const x1 = to.x - 36 + off;
      const y1 = to.y - 34 - off * 0.4;
      const x2 = to.x + 36 + off * 0.7;
      const y2 = to.y + 34 - off * 0.4;
      const ex = lerp(x1, x2, easeOutCubic(st));
      const ey = lerp(y1, y2, easeOutCubic(st));

      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 5;
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }

  if (p >= 0.38) {
    const et = clamp01((p - 0.38) / 0.62);
    ctx.save();
    ctx.globalAlpha = 1 - et;
    for (let s = 0; s < 16; s++) {
      const a = (s / 16) * Math.PI * 2 + et * 1.8;
      const d = lerp(6, 60, easeOutCubic(et));
      ctx.fillStyle = s % 3 === 0 ? '#fef08a' : s % 2 === 0 ? '#ffffff' : '#94a3b8';
      ctx.fillRect(Math.round(to.x + Math.cos(a) * d), Math.round(to.y + Math.sin(a) * d), 3, 3);
    }
    ctx.restore();
  }
}

/**
 * 48. FORCE PALM (Lucario & Great Tusk Martial Chi Shockwave)
 *     Focused crimson-amber chi ring flashes on target -> concussive open-palm shockwave cone
 *     blasts outward with stun-static sparks!
 */
function renderForcePalmVfx({ ctx, to, p }: MoveVfxContext) {
  // Phase 1 (0.00 -> 0.42): Focused crimson-amber martial palm imprint flashing onto target
  if (p < 0.48) {
    const t = clamp01(p / 0.38);
    const fade = p > 0.38 ? Math.max(0, 1 - (p - 0.38) / 0.1) : 1;
    ctx.save();
    ctx.globalAlpha = clamp01(t * 2.2) * fade;
    drawPixelOrb(ctx, to.x, to.y, lerp(6, 22, easeOutCubic(t)), '#b91c1c', '#f97316', '#fef08a');
    drawPixelStar(ctx, to.x, to.y, lerp(10, 28, t), '#fde047', '#ffffff');
    ctx.restore();
  }

  // Phase 2 (0.34 -> 1.00): Concussive Chi Shockwave Rings & Static Sparks
  if (p >= 0.34) {
    const et = clamp01((p - 0.34) / 0.66);
    const reroll = Math.floor(p * 34);
    ctx.save();
    ctx.globalAlpha = 1 - et * 0.92;

    const r1 = lerp(12, 86, easeOutCubic(et));
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(to.x, to.y, r1, 0, Math.PI * 2);
    ctx.stroke();

    const r2 = lerp(8, 58, easeOutCubic(et));
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(to.x, to.y, r2, 0, Math.PI * 2);
    ctx.stroke();

    for (let z = 0; z < 4; z++) {
      const a = (z / 4) * Math.PI * 2 + et * 2;
      const pts = buildLightningPath(to.x, to.y, to.x + Math.cos(a) * 52, to.y + Math.sin(a) * 42, 4, 6, reroll + z);
      strokeLightning(ctx, pts, 'rgba(250, 204, 21, 0.35)', '#fde047', '#ffffff', 1.4);
    }
    ctx.restore();
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// WAVE 5: QUICK ATTACK · TACKLE · MAGICAL LEAF · LEAF BLADE · GIGA DRAIN
// ═══════════════════════════════════════════════════════════════════════════

/** Draws a crisp pixel-art glowing leaf (used by Magical Leaf & Leaf Blade) */
function drawPixelLeaf(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  rot: number,
  fill: string,
  vein = '#ffffff'
) {
  if (size < 3) return;
  ctx.save();
  ctx.translate(Math.round(cx), Math.round(cy));
  ctx.rotate(rot);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(-size * 0.6, 0);
  ctx.lineTo(0, -size * 0.42);
  ctx.lineTo(size * 0.65, 0);
  ctx.lineTo(0, size * 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = vein;
  ctx.fillRect(-Math.round(size * 0.35), -1, Math.round(size * 0.72), 2);
  ctx.restore();
}

/**
 * 49. QUICK ATTACK (Lucario, Charizard, Pikachu & Swift Starters)
 *     Blinding Mach-speed zig-zag silver-white afterimage dash streaks -> snappy star impact!
 */
function renderQuickAttackVfx({ ctx, from, to, p }: MoveVfxContext) {
  const mid1X = lerp(from.x, to.x, 0.36);
  const mid1Y = lerp(from.y, to.y, 0.36) - 24;
  const mid2X = lerp(from.x, to.x, 0.68);
  const mid2Y = lerp(from.y, to.y, 0.68) + 18;

  if (p < 0.72) {
    const reach = clamp01(p / 0.38);
    const fade = p > 0.46 ? Math.max(0, 1 - (p - 0.46) / 0.26) : 1;
    const pts = [from, { x: mid1X, y: mid1Y }, { x: mid2X, y: mid2Y }, to];
    const segF = reach * (pts.length - 1);
    const segIdx = Math.min(pts.length - 2, Math.floor(segF));
    const localF = segF - segIdx;

    ctx.save();
    ctx.globalAlpha = fade;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'miter';

    const drawStreak = (stroke: string, lw: number) => {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i <= segIdx; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.lineTo(lerp(pts[segIdx].x, pts[segIdx + 1].x, localF), lerp(pts[segIdx].y, pts[segIdx + 1].y, localF));
      ctx.stroke();
    };
    drawStreak('rgba(226, 232, 240, 0.65)', 12);
    drawStreak('#ffffff', 4.5);
    ctx.restore();
  }

  if (p >= 0.38) {
    const et = clamp01((p - 0.38) / 0.62);
    ctx.save();
    ctx.globalAlpha = 1 - et;
    drawPixelStar(ctx, to.x, to.y, lerp(14, 34, Math.sin(Math.min(1, et * 2) * Math.PI)), '#fde047', '#ffffff');
    for (let s = 0; s < 14; s++) {
      const a = (s / 14) * Math.PI * 2;
      const d = lerp(8, 60, easeOutCubic(et));
      ctx.fillStyle = s % 2 === 0 ? '#ffffff' : '#fde047';
      ctx.fillRect(Math.round(to.x + Math.cos(a) * d), Math.round(to.y + Math.sin(a) * d), 3, 2);
    }
    ctx.restore();
  }
}

/**
 * 50. TACKLE (Pikachu & Classic Full-Body Impact)
 *     Snappy kinetic rush lines -> bold Gen 4/5 white-gold punch starburst & pixel dust puffs!
 */
function renderTackleVfx({ ctx, from, to, p }: MoveVfxContext) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const ux = dx / Math.max(1, Math.hypot(dx, dy));
  const uy = dy / Math.max(1, Math.hypot(dx, dy));

  if (p < 0.56) {
    const t = clamp01(p / 0.44);
    const px = lerp(from.x, to.x, easeInQuad(t));
    const py = lerp(from.y, to.y, easeInQuad(t));
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.lineWidth = 3;
    for (let l = -1; l <= 1; l++) {
      const offX = -uy * l * 10;
      const offY = ux * l * 10;
      ctx.beginPath();
      ctx.moveTo(px - ux * 28 + offX, py - uy * 28 + offY);
      ctx.lineTo(px + offX, py + offY);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (p >= 0.4) {
    const et = clamp01((p - 0.4) / 0.6);
    ctx.save();
    ctx.globalAlpha = 1 - et;
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(to.x, to.y, lerp(8, 48, easeOutCubic(et)), 0, Math.PI * 2);
    ctx.stroke();

    drawPixelStar(ctx, to.x, to.y, lerp(14, 28, Math.sin(Math.min(1, et * 2) * Math.PI)), '#fde047', '#ffffff');
    for (let s = 0; s < 12; s++) {
      const a = (s / 12) * Math.PI * 2 + et;
      const d = lerp(6, 44, easeOutCubic(et));
      ctx.fillStyle = s % 2 === 0 ? '#ffffff' : '#e2e8f0';
      ctx.fillRect(Math.round(to.x + Math.cos(a) * d), Math.round(to.y + Math.sin(a) * d), 3, 3);
    }
    ctx.restore();
  }
}

/**
 * 51. MAGICAL LEAF (Grass / Fairy Starters & Evolutions)
 *     9 Iridescent Rainbow-Emerald Glowing Leaves sweep along curving homing ribbons
 *     from Attacker -> Defender and burst in a shimmering prismatic leaf shower!
 */
function renderMagicalLeafVfx({ ctx, from, to, p }: MoveVfxContext) {
  const leafPalette = ['#4ade80', '#22d3ee', '#f472b6', '#fde047', '#c084fc', '#34d399'];

  for (let i = 0; i < 9; i++) {
    const delay = i * 0.042;
    const lt = (p - delay) / 0.46;
    if (lt < 0 || lt > 1.3) continue;

    const arcSide = i % 2 === 0 ? 1 : -1;
    const amp = 26 + (i % 3) * 18;
    const col = leafPalette[i % leafPalette.length];

    if (lt <= 1) {
      const tr = easeInQuad(lt);
      const bx = lerp(from.x, to.x, tr);
      const by = lerp(from.y, to.y, tr) + Math.sin(tr * Math.PI * 2) * amp * arcSide;
      const prevT = Math.max(0, tr - 0.16);
      const px = lerp(from.x, to.x, prevT);
      const py = lerp(from.y, to.y, prevT) + Math.sin(prevT * Math.PI * 2) * amp * arcSide;

      ctx.save();
      ctx.strokeStyle = col;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(bx, by);
      ctx.stroke();

      ctx.globalAlpha = 1;
      drawPixelLeaf(ctx, bx, by, 12, Math.atan2(by - py, bx - px), col, '#ffffff');
      ctx.restore();
    } else {
      const bt = clamp01((lt - 1) / 0.3);
      ctx.save();
      ctx.globalAlpha = 1 - bt;
      drawPixelStar(ctx, to.x + (i - 4) * 5, to.y + ((i % 3) - 1) * 8, lerp(8, 18, bt), col, '#ffffff');
      ctx.restore();
    }
  }
}

/**
 * 52. LEAF BLADE (Grass Starters & Evolutions)
 *     Blazing emerald samurai energy-leaf crescent sweeps dramatically through the defender,
 *     scattering 14 fluttering jade pixel leaves & razor green shock sparks!
 */
function renderLeafBladeVfx({ ctx, to, p }: MoveVfxContext) {
  // Phase 1 (0.08 -> 0.62): Sweeping Emerald Katana Crescent Arc
  if (p >= 0.08 && p < 0.66) {
    const lt = clamp01((p - 0.08) / 0.34);
    const fade = p > 0.44 ? Math.max(0, 1 - (p - 0.44) / 0.22) : 1;
    const startA = -Math.PI * 0.85;
    const endA = lerp(startA, Math.PI * 0.45, easeOutCubic(lt));

    ctx.save();
    ctx.globalAlpha = fade;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.arc(to.x - 8, to.y + 4, 48, startA, endA);
    ctx.stroke();

    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 10;
    ctx.stroke();

    ctx.strokeStyle = '#dcfce7';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
  }

  // Phase 2 (0.38 -> 1.00): Scattering Cut Emerald Leaves & Razor Impact Spark
  if (p >= 0.38) {
    const et = clamp01((p - 0.38) / 0.62);
    ctx.save();
    ctx.globalAlpha = 1 - et * 0.9;
    if (et < 0.4) {
      drawPixelStar(ctx, to.x, to.y, lerp(16, 36, Math.sin((et / 0.4) * Math.PI)), '#4ade80', '#ffffff');
    }
    for (let l = 0; l < 14; l++) {
      const a = (l / 14) * Math.PI * 2 + et * 2.2;
      const d = lerp(10, 80, easeOutCubic(et)) * (0.64 + (l % 3) * 0.16);
      drawPixelLeaf(
        ctx,
        to.x + Math.cos(a) * d,
        to.y + Math.sin(a) * d * 0.68 - et * 14,
        11,
        a + et * 7,
        l % 2 === 0 ? '#4ade80' : '#22c55e',
        '#dcfce7'
      );
    }
    ctx.restore();
  }
}

/**
 * 53. GIGA DRAIN (Grass Starters & Evolutions — Vitality-Siphoning Drain Attack!)
 *     Phase 1 (0.00–0.44): Glowing emerald drain rings lock onto Defender (to).
 *     Phase 2 (0.28–0.84): 16 Luminous Emerald-Gold Vitality Orbs stream BACKWARD from
 *                          Defender (to) -> Attacker (from) along curving life-drain streams!
 *     Phase 3 (0.62–1.00): Lush emerald-gold healing aura blooms around Attacker (from)!
 */
function renderGigaDrainVfx({ ctx, from, to, p }: MoveVfxContext) {
  // Phase 1 (0.00 -> 0.56): Emerald siphon rings squeezing Defender (to)
  if (p < 0.58) {
    const t = clamp01(p / 0.42);
    const fade = p > 0.42 ? Math.max(0, 1 - (p - 0.42) / 0.16) : 1;
    ctx.save();
    ctx.globalAlpha = clamp01(t * 2) * fade;
    for (let r = 0; r < 2; r++) {
      const rad = lerp(42, 16, easeInQuad(t)) + r * 8;
      ctx.strokeStyle = r === 0 ? '#22c55e' : '#bbf7d0';
      ctx.lineWidth = r === 0 ? 3 : 1.8;
      ctx.beginPath();
      ctx.arc(to.x, to.y, rad, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Phase 2 (0.22 -> 0.88): 16 Luminous Emerald-Gold Life Orbs streaming BACKWARD (to -> from)!
  for (let i = 0; i < 16; i++) {
    const startP = 0.2 + i * 0.024;
    const lt = (p - startP) / 0.34;
    if (lt < 0 || lt > 1) continue;
    const tr = easeOutCubic(lt);
    const side = i % 2 === 0 ? 1 : -1;
    const arch = Math.sin(tr * Math.PI) * (20 + (i % 4) * 10) * side;
    const ox = lerp(to.x, from.x, tr);
    const oy = lerp(to.y, from.y, tr) + arch;
    drawPixelOrb(ctx, ox, oy, 5.5 + (i % 3), '#15803d', i % 3 === 0 ? '#fde047' : '#4ade80', '#ffffff');
  }

  // Phase 3 (0.56 -> 1.00): Lush Healing Emerald-Gold Aura blooming around Attacker (from)!
  if (p >= 0.56) {
    const ht = clamp01((p - 0.56) / 0.44);
    ctx.save();
    ctx.globalAlpha = Math.sin(ht * Math.PI);
    const rx = lerp(18, 48, easeOutCubic(ht));
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(from.x, from.y + 14 - ht * 32, rx, rx * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    for (let s = 0; s < 10; s++) {
      const ang = (s / 10) * Math.PI * 2 + ht * 4;
      const px = Math.round(from.x + Math.cos(ang) * 28);
      const py = Math.round(from.y + 12 - ht * 44 + Math.sin(ang) * 10);
      ctx.fillStyle = s % 2 === 0 ? '#4ade80' : '#fef08a';
      ctx.fillRect(px - 2, py, 5, 1);
      ctx.fillRect(px, py - 2, 1, 5);
    }
    ctx.restore();
  }
}

export const MOVE_VFX_REGISTRY: Record<string, MoveVfxDefinition> = {
  // ── ARCEUS FULL 4-MOVE KIT ──
  judgment: {
    durationMs: 1550,
    impactAt: 0.63,
    quake: 'heavy',
    sfxCue: 'judgment',
    render: renderJudgmentVfx,
  },
  hyper_beam: {
    durationMs: 1300,
    impactAt: 0.49,
    quake: 'heavy',
    sfxCue: 'hyper_beam',
    render: renderHyperBeamVfx,
  },
  psychic: {
    durationMs: 1120,
    impactAt: 0.54,
    quake: 'medium',
    sfxCue: 'psychic',
    render: renderPsychicVfx,
  },
  earthquake: {
    durationMs: 1220,
    impactAt: 0.47,
    quake: 'heavy',
    sfxCue: 'earthquake',
    render: renderEarthquakeVfx,
  },
  // ── DIALGA FULL 4-MOVE KIT (+ Earthquake above) ──
  roar_of_time: {
    durationMs: 1620,
    impactAt: 0.58,
    quake: 'heavy',
    sfxCue: 'roar_of_time',
    render: renderRoarOfTimeVfx,
  },
  dragon_pulse: {
    durationMs: 1180,
    impactAt: 0.54,
    quake: 'medium',
    sfxCue: 'dragon_pulse',
    render: renderDragonPulseVfx,
  },
  iron_head: {
    durationMs: 1040,
    impactAt: 0.52,
    quake: 'heavy',
    sfxCue: 'iron_head',
    render: renderIronHeadVfx,
  },
  // ── PALKIA FULL 4-MOVE KIT (+ Dragon Pulse above) ──
  spacial_rend: {
    durationMs: 1600,
    impactAt: 0.56,
    quake: 'heavy',
    sfxCue: 'spacial_rend',
    render: renderSpacialRendVfx,
  },
  surf: {
    durationMs: 1240,
    impactAt: 0.54,
    quake: 'heavy',
    sfxCue: 'surf',
    render: renderSurfVfx,
  },
  ice_beam: {
    durationMs: 1200,
    impactAt: 0.54,
    quake: 'medium',
    sfxCue: 'ice_beam',
    render: renderIceBeamVfx,
  },
  // ── GIRATINA FULL 4-MOVE KIT (+ Dragon Pulse above) ──
  shadow_force: {
    durationMs: 1680,
    impactAt: 0.62,
    quake: 'heavy',
    sfxCue: 'shadow_force',
    render: renderShadowForceVfx,
  },
  shadow_ball: {
    durationMs: 1160,
    impactAt: 0.56,
    quake: 'medium',
    sfxCue: 'shadow_ball',
    render: renderShadowBallVfx,
  },
  crunch: {
    durationMs: 980,
    impactAt: 0.48,
    quake: 'heavy',
    sfxCue: 'crunch',
    render: renderCrunchVfx,
  },
  // ── RESHIRAM FULL 4-MOVE KIT (+ Dragon Pulse & Psychic above) ──
  blue_flare: {
    durationMs: 1620,
    impactAt: 0.58,
    quake: 'heavy',
    sfxCue: 'blue_flare',
    render: renderBlueFlareVfx,
  },
  flamethrower: {
    durationMs: 1180,
    impactAt: 0.52,
    quake: 'medium',
    sfxCue: 'flamethrower',
    render: renderFlamethrowerVfx,
  },
  // ── ZEKROM FULL 4-MOVE KIT (+ Dragon Pulse & Crunch above) ──
  bolt_strike: {
    durationMs: 1640,
    impactAt: 0.57,
    quake: 'heavy',
    sfxCue: 'bolt_strike',
    render: renderBoltStrikeVfx,
  },
  thunderbolt: {
    durationMs: 1120,
    impactAt: 0.46,
    quake: 'medium',
    sfxCue: 'thunderbolt',
    render: renderThunderboltVfx,
  },
  // ── RAYQUAZA FULL 4-MOVE KIT (+ Dragon Pulse, Flamethrower & Hyper Beam above) ──
  dragon_ascent: {
    durationMs: 1680,
    impactAt: 0.62,
    quake: 'heavy',
    sfxCue: 'dragon_ascent',
    render: renderDragonAscentVfx,
  },
  // ── GROUDON FULL 4-MOVE KIT (+ Earthquake & Flamethrower above) ──
  precipice_blades: {
    durationMs: 1660,
    impactAt: 0.56,
    quake: 'heavy',
    sfxCue: 'precipice_blades',
    render: renderPrecipiceBladesVfx,
  },
  rock_slide: {
    durationMs: 1140,
    impactAt: 0.5,
    quake: 'heavy',
    sfxCue: 'rock_slide',
    render: renderRockSlideVfx,
  },
  // ── LUNALA FULL 4-MOVE KIT (+ Shadow Ball & Psychic above) ──
  moongeist_beam: {
    durationMs: 1660,
    impactAt: 0.57,
    quake: 'heavy',
    sfxCue: 'moongeist_beam',
    render: renderMoongeistBeamVfx,
  },
  moonblast: {
    durationMs: 1180,
    impactAt: 0.54,
    quake: 'medium',
    sfxCue: 'moonblast',
    render: renderMoonblastVfx,
  },
  // ── SOLGALEO & DUSK MANE NECROZMA FULL 4-MOVE KITS (+ Iron Head, Psychic, Flamethrower / Earthquake above) ──
  sunsteel_strike: {
    durationMs: 1660,
    impactAt: 0.58,
    quake: 'heavy',
    sfxCue: 'sunsteel_strike',
    render: renderSunsteelStrikeVfx,
  },
  // ── KYOGRE FULL 4-MOVE KIT (+ Surf, Ice Beam & Thunderbolt above) ──
  origin_pulse: {
    durationMs: 1660,
    impactAt: 0.58,
    quake: 'heavy',
    sfxCue: 'origin_pulse',
    render: renderOriginPulseVfx,
  },
  // ── DARKRAI FULL 4-MOVE KIT (+ Shadow Ball, Crunch & Psychic above) ──
  dark_void: {
    durationMs: 1680,
    impactAt: 0.6,
    quake: 'heavy',
    sfxCue: 'dark_void',
    render: renderDarkVoidVfx,
  },
  // ── MEWTWO FULL 4-MOVE KIT (+ Psychic & Shadow Ball above; Aura Sphere also powers Lucario!) ──
  psystrike: {
    durationMs: 1660,
    impactAt: 0.58,
    quake: 'heavy',
    sfxCue: 'psystrike',
    render: renderPsystrikeVfx,
  },
  aura_sphere: {
    durationMs: 1180,
    impactAt: 0.54,
    quake: 'medium',
    sfxCue: 'aura_sphere',
    render: renderAuraSphereVfx,
  },
  // ── LUGIA FULL 4-MOVE KIT (+ Psychic, Surf & Ice Beam above) ──
  aeroblast: {
    durationMs: 1640,
    impactAt: 0.56,
    quake: 'heavy',
    sfxCue: 'aeroblast',
    render: renderAeroblastVfx,
  },
  // ── WAVE 1 LEGENDARY SIGNATURES (KYUREM · ETERNATUS · KORAIDON · REGIGIGAS · LATIOS) ──
  glaciate: {
    durationMs: 1600,
    impactAt: 0.56,
    quake: 'heavy',
    sfxCue: 'glaciate',
    render: renderGlaciateVfx,
  },
  dynamax_cannon: {
    durationMs: 1660,
    impactAt: 0.57,
    quake: 'heavy',
    sfxCue: 'dynamax_cannon',
    render: renderDynamaxCannonVfx,
  },
  collision_course: {
    durationMs: 1620,
    impactAt: 0.6,
    quake: 'heavy',
    sfxCue: 'collision_course',
    render: renderCollisionCourseVfx,
  },
  crush_grip: {
    durationMs: 1580,
    impactAt: 0.58,
    quake: 'heavy',
    sfxCue: 'crush_grip',
    render: renderCrushGripVfx,
  },
  luster_purge: {
    durationMs: 1520,
    impactAt: 0.54,
    quake: 'heavy',
    sfxCue: 'luster_purge',
    render: renderLusterPurgeVfx,
  },
  // ── WAVE 2: LATIAS · ARCHALUDON · GOUGING FIRE · GREAT TUSK ──
  mist_ball: {
    durationMs: 1260,
    impactAt: 0.55,
    quake: 'medium',
    sfxCue: 'mist_ball',
    render: renderMistBallVfx,
  },
  calm_mind: {
    durationMs: 1120,
    impactAt: 0.54,
    quake: 'none',
    isSelfBuff: true,
    sfxCue: 'calm_mind',
    render: renderCalmMindVfx,
  },
  electro_shot: {
    durationMs: 1460,
    impactAt: 0.52,
    quake: 'heavy',
    sfxCue: 'electro_shot',
    render: renderElectroShotVfx,
  },
  burning_bulwark: {
    durationMs: 1460,
    impactAt: 0.54,
    quake: 'heavy',
    sfxCue: 'burning_bulwark',
    render: renderBurningBulwarkVfx,
  },
  headlong_rush: {
    durationMs: 1320,
    impactAt: 0.53,
    quake: 'heavy',
    sfxCue: 'headlong_rush',
    render: renderHeadlongRushVfx,
  },
  // ── WAVE 3: URSHIFU · SAMUROTT · EMPOLEON · GYARADOS ──
  surging_strikes: {
    durationMs: 1360,
    impactAt: 0.64,
    quake: 'heavy',
    sfxCue: 'surging_strikes',
    render: renderSurgingStrikesVfx,
  },
  razor_shell: {
    durationMs: 1020,
    impactAt: 0.48,
    quake: 'medium',
    sfxCue: 'razor_shell',
    render: renderRazorShellVfx,
  },
  x_scissor: {
    durationMs: 960,
    impactAt: 0.44,
    quake: 'medium',
    sfxCue: 'x_scissor',
    render: renderXScissorVfx,
  },
  hydro_cannon: {
    durationMs: 1460,
    impactAt: 0.54,
    quake: 'heavy',
    sfxCue: 'hydro_cannon',
    render: renderHydroCannonVfx,
  },
  hydro_pump: {
    durationMs: 1220,
    impactAt: 0.48,
    quake: 'heavy',
    sfxCue: 'hydro_pump',
    render: renderHydroPumpVfx,
  },
  // ── WAVE 4: GARCHOMP · SALAMENCE · SNORLAX · CHARIZARD · LUCARIO ──
  draco_meteor: {
    durationMs: 1620,
    impactAt: 0.58,
    quake: 'heavy',
    sfxCue: 'draco_meteor',
    render: renderDracoMeteorVfx,
  },
  body_slam: {
    durationMs: 1120,
    impactAt: 0.48,
    quake: 'heavy',
    sfxCue: 'body_slam',
    render: renderBodySlamVfx,
  },
  dragon_breath: {
    durationMs: 1080,
    impactAt: 0.48,
    quake: 'medium',
    sfxCue: 'dragon_breath',
    render: renderDragonBreathVfx,
  },
  metal_claw: {
    durationMs: 920,
    impactAt: 0.42,
    quake: 'medium',
    sfxCue: 'metal_claw',
    render: renderMetalClawVfx,
  },
  force_palm: {
    durationMs: 960,
    impactAt: 0.38,
    quake: 'medium',
    sfxCue: 'force_palm',
    render: renderForcePalmVfx,
  },
  // ── WAVE 5: QUICK ATTACK · TACKLE · MAGICAL LEAF · LEAF BLADE · GIGA DRAIN (53/53 COMPLETE!) ──
  quick_attack: {
    durationMs: 820,
    impactAt: 0.4,
    quake: 'medium',
    sfxCue: 'quick_attack',
    render: renderQuickAttackVfx,
  },
  tackle: {
    durationMs: 740,
    impactAt: 0.42,
    quake: 'medium',
    sfxCue: 'tackle',
    render: renderTackleVfx,
  },
  magical_leaf: {
    durationMs: 1120,
    impactAt: 0.54,
    quake: 'medium',
    sfxCue: 'magical_leaf',
    render: renderMagicalLeafVfx,
  },
  leaf_blade: {
    durationMs: 980,
    impactAt: 0.4,
    quake: 'medium',
    sfxCue: 'leaf_blade',
    render: renderLeafBladeVfx,
  },
  giga_drain: {
    durationMs: 1220,
    impactAt: 0.44,
    quake: 'medium',
    sfxCue: 'giga_drain',
    render: renderGigaDrainVfx,
  },
};

const DEFAULT_MOVE_VFX: MoveVfxDefinition = {
  durationMs: 760,
  impactAt: 0.56,
  quake: 'medium',
  sfxCue: 'generic',
  render: renderDefaultTypeAttackVfx,
};

export function getMoveVfxDefinition(moveId: string): MoveVfxDefinition {
  const clean = (moveId || '').toLowerCase().trim();
  return MOVE_VFX_REGISTRY[clean] || DEFAULT_MOVE_VFX;
}

export class BattleAttackVfxController {
  private canvas: HTMLCanvasElement;
  private root: HTMLElement;
  private stageEl: HTMLElement;
  private meEl: HTMLElement;
  private foeEl: HTMLElement;
  private rafId: number | null = null;
  private activeResolve: (() => void) | null = null;

  constructor(opts: {
    canvas: HTMLCanvasElement;
    root: HTMLElement;
    stageEl: HTMLElement;
    meEl: HTMLElement;
    foeEl: HTMLElement;
  }) {
    this.canvas = opts.canvas;
    this.root = opts.root;
    this.stageEl = opts.stageEl;
    this.meEl = opts.meEl;
    this.foeEl = opts.foeEl;

    this.canvas.width = LOGICAL_W;
    this.canvas.height = LOGICAL_H;
  }

  private getCombatantCenters(): { me: Vec2; foe: Vec2 } {
    const fallback = {
      me: { x: Math.round(LOGICAL_W * 0.28), y: Math.round(LOGICAL_H * 0.72) },
      foe: { x: Math.round(LOGICAL_W * 0.71), y: Math.round(LOGICAL_H * 0.42) },
    };
    const rootRect = this.root.getBoundingClientRect();
    if (rootRect.width < 10 || rootRect.height < 10) return fallback;

    const mapCenter = (el: HTMLElement, yBias: number, fb: Vec2): Vec2 => {
      const target = el.querySelector<HTMLElement>('.cb__sprite:not([hidden])') || el;
      const r = target.getBoundingClientRect();
      if (r.width < 4 || r.height < 4) return fb;
      const rx = ((r.left + r.width * 0.5 - rootRect.left) / rootRect.width) * LOGICAL_W;
      const ry = ((r.top + r.height * yBias - rootRect.top) / rootRect.height) * LOGICAL_H;
      return {
        x: Math.max(24, Math.min(LOGICAL_W - 24, Math.round(rx))),
        y: Math.max(24, Math.min(LOGICAL_H - 24, Math.round(ry))),
      };
    };

    return {
      me: mapCenter(this.meEl, 0.52, fallback.me),
      foe: mapCenter(this.foeEl, 0.52, fallback.foe),
    };
  }

  public stop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.clearAnimFlags();
    const ctx = this.canvas.getContext('2d');
    ctx?.clearRect(0, 0, this.canvas.width, this.canvas.height);
    if (this.activeResolve) {
      const done = this.activeResolve;
      this.activeResolve = null;
      done();
    }
  }

  private clearAnimFlags() {
    this.meEl.removeAttribute('data-attack-anim');
    this.meEl.removeAttribute('data-hit-anim');
    this.foeEl.removeAttribute('data-attack-anim');
    this.foeEl.removeAttribute('data-hit-anim');
    this.stageEl.removeAttribute('data-quake');
  }

  public play(req: BattleAttackVfxRequest): Promise<void> {
    this.stop();

    const def = getMoveVfxDefinition(req.moveId);
    const centers = this.getCombatantCenters();
    const from = req.attackerSide === 'player' ? centers.me : centers.foe;
    const to = req.attackerSide === 'player' ? centers.foe : centers.me;
    const attackerEl = req.attackerSide === 'player' ? this.meEl : this.foeEl;
    const defenderEl = req.attackerSide === 'player' ? this.foeEl : this.meEl;

    // Trigger attacker cast/lunge pose & move sound cue
    attackerEl.dataset.attackAnim = req.attackerSide === 'player' ? 'cast-me' : 'cast-foe';
    sfx.playBattleMoveSfx(def.sfxCue);

    const startTime = performance.now();
    let impactFired = false;

    return new Promise<void>((resolve) => {
      this.activeResolve = resolve;

      const tick = (now: number) => {
        const elapsedMs = now - startTime;
        const p = clamp01(elapsedMs / def.durationMs);

        if (req.moveId === 'shadow_force') {
          if (p >= 0.24 && p < 0.58) {
            attackerEl.dataset.attackAnim = 'vanish';
          } else if (p >= 0.58 && attackerEl.dataset.attackAnim === 'vanish') {
            attackerEl.removeAttribute('data-attack-anim');
          }
        } else if (req.moveId === 'dragon_ascent' || req.moveId === 'collision_course') {
          if (p >= 0.16 && p < 0.6) {
            attackerEl.dataset.attackAnim = 'ascend';
          } else if (p >= 0.6 && attackerEl.dataset.attackAnim === 'ascend') {
            attackerEl.removeAttribute('data-attack-anim');
          }
        } else if (req.moveId === 'sunsteel_strike' || req.moveId === 'headlong_rush') {
          if (p >= 0.34 && p < 0.56) {
            attackerEl.dataset.attackAnim = 'solar-rush';
          } else if (p >= 0.56 && attackerEl.dataset.attackAnim === 'solar-rush') {
            attackerEl.removeAttribute('data-attack-anim');
          }
        }

        if (!impactFired && p >= def.impactAt) {
          impactFired = true;
          attackerEl.removeAttribute('data-attack-anim');
          if (!def.isSelfBuff) {
            defenderEl.dataset.hitAnim = 'hit';
            if (def.quake !== 'none') {
              this.stageEl.dataset.quake = def.quake;
            }
            sfx.playBattleMoveSfx(req.effectiveness === 'super' || req.isCrit ? 'impact_super' : 'impact_normal');
          }
          req.onImpact?.();
        }

        const ctx = this.canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = false;
          ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
          def.render({
            ctx,
            w: LOGICAL_W,
            h: LOGICAL_H,
            from,
            to,
            p,
            elapsedMs,
            moveType: req.moveType,
            attackerSide: req.attackerSide,
            attackerSpeciesId: req.attackerSpeciesId,
            isCrit: Boolean(req.isCrit),
          });
        }

        if (p < 1) {
          this.rafId = requestAnimationFrame(tick);
        } else {
          this.rafId = null;
          this.clearAnimFlags();
          ctx?.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
          this.activeResolve = null;
          resolve();
        }
      };

      this.rafId = requestAnimationFrame(tick);
    });
  }
}
