import {
  DIGIMON_ZONE_COLORS,
  type DigimonCatalogEntry,
} from '../../engine/digimonCatalog';
import {
  DIGIMON_HERO_REF_HEIGHT,
  resolveDigimonOverworldHeight,
} from '../../engine/digimonBodyScale';
import {
  boostDigiScanPercent,
  computeDigiMatchup,
} from '../../engine/digimonDexData';
import { resolveAttackPlaybackSpec } from '../../characters/shared/portfolioBattleFrames';
import {
  drawNormalizedDigimonSprite,
  getDigimonSpritesSync,
  requestDigimonSprites,
  selectDigimonOverworldFrame,
  supportsTrue8Dir,
  type DigimonCompassDir,
  type ProcessedSpriteFrame,
} from '../../engine/digiSpriteLoader';
import { drawHeroOverworld, ensureHeroSpriteLoaded } from '../../engine/heroSprite';
import { getPlayerScale, rideDirToCardinal, type RideDirKey } from '../../engine/playerAppearanceConfig';
import { sfx } from '../../game/sfx';
import { formatDexDirLabel, getDexCycleDirOrder, type DigiDexStore } from './state';
import type { DexStageMode } from './types';

interface AttackParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
}

const ZONE_THEMES: Record<
  DigimonCatalogEntry['elementZone'],
  { label: string; floor: string; grid: string; primary: string; secondary: string }
> = {
  flame: {
    label: 'OBSIDIAN CALDERA',
    floor: '#230b09',
    grid: 'rgba(249, 115, 22, 0.25)',
    primary: '#fb923c',
    secondary: '#facc15',
  },
  cyber: {
    label: 'CYBER CITADEL',
    floor: '#120b28',
    grid: 'rgba(167, 139, 250, 0.25)',
    primary: '#a78bfa',
    secondary: '#38bdf8',
  },
  aqua: {
    label: 'FROSTSPIRE BAY',
    floor: '#081b26',
    grid: 'rgba(34, 211, 238, 0.24)',
    primary: '#22d3ee',
    secondary: '#bae6fd',
  },
  holy: {
    label: 'CELESTIA SANCTUM',
    floor: '#1a1523',
    grid: 'rgba(250, 204, 21, 0.24)',
    primary: '#fde047',
    secondary: '#f9a8d4',
  },
  plaza: {
    label: 'CENTRAL PLAZA',
    floor: '#081726',
    grid: 'rgba(56, 189, 248, 0.24)',
    primary: '#38bdf8',
    secondary: '#86efac',
  },
};

const COMPASS_MAP: Record<RideDirKey, DigimonCompassDir> = {
  up: 'N',
  ne: 'NE',
  right: 'E',
  se: 'SE',
  down: 'S',
  sw: 'SW',
  left: 'W',
  nw: 'NW',
};

export interface DexStageController {
  start(): void;
  stop(): void;
  triggerAttack(): void;
  triggerClash(): void;
  isAttackActive(): boolean;
  resetEffects(): void;
}

export function mountDexStageCanvas(
  dialog: HTMLDialogElement,
  store: DigiDexStore
): DexStageController {
  const canvas = dialog.querySelector<HTMLCanvasElement>('#digidex-stage-canvas');
  const ctx = canvas?.getContext('2d') || null;
  const animPill = dialog.querySelector<HTMLElement>('#digidex-anim-pill');

  let rafId: number | null = null;
  let lastTurnMs = performance.now();
  let attackStartMs = 0;
  let attackDurationMs = 1400;
  let attackImpactMs = 360;
  let attackPhaseActive = false;
  let attackIsClash = false;
  let attackLeftDamage = 0;
  let attackRightDamage = 0;
  let particles: AttackParticle[] = [];

  const drawLargeOrOverworldFrame = (
    c: CanvasRenderingContext2D,
    entry: DigimonCatalogEntry,
    centerX: number,
    floorY: number,
    scalePx: number,
    now: number,
    atkElapsed: number,
    useAttack: boolean,
    bobSign = 1
  ) => {
    const sprites = getDigimonSpritesSync(entry.id);
    if (!sprites) {
      requestDigimonSprites(entry.id, undefined, 'full', 'high');
      c.fillStyle = '#7dd3fc';
      c.font = 'bold 9px monospace';
      c.textAlign = 'center';
      c.fillText('LOADING...', centerX, floorY - 40);
      return;
    }
    if (sprites.tier !== 'full') {
      requestDigimonSprites(entry.id, undefined, 'full', 'high');
    }

    let frame: ProcessedSpriteFrame | null = null;
    let fallbackFlipX = false;
    if (useAttack && sprites.largeAttack.length > 0) {
      const spec = resolveAttackPlaybackSpec(sprites.largeAttack.length);
      frame = sprites.largeAttack[spec.frameIndexAt(atkElapsed)];
    } else if (sprites.largeIdle.length > 0) {
      const idleMs =
        sprites.largeIdle.length >= 8 ? 110 : sprites.largeIdle.length === 2 ? 260 : 165;
      const idx = Math.floor((now - store.openedAt) / idleMs) % sprites.largeIdle.length;
      frame = sprites.largeIdle[idx];
    } else if (sprites.overworld.length > 0) {
      const sel = selectDigimonOverworldFrame(
        entry,
        sprites,
        'S',
        Math.floor((now - store.openedAt) / 28),
        false,
        false
      );
      frame = sel.frame ?? sprites.overworld[0];
      fallbackFlipX = sel.flipX;
    }
    if (!frame) return;

    const targetH = resolveDigimonOverworldHeight(entry.id, 32);
    const maxStageH = Math.max(54, Math.min(220, Math.round(targetH * scalePx)));
    const maxStageW = Math.min(store.stageMode === 'compare' ? 190 : 340, Math.round(maxStageH * 1.45));
    const scale = Math.min(maxStageW / frame.width, maxStageH / frame.height);
    const drawW = Math.round(frame.width * scale);
    const drawH = Math.round(frame.height * scale);
    const bobY = useAttack
      ? atkElapsed >= attackImpactMs && atkElapsed < attackImpactMs + 460
        ? -6 * bobSign
        : 0
      : Math.sin(now * 0.004) * 2;

    c.fillStyle = 'rgba(2, 6, 23, 0.65)';
    c.beginPath();
    c.ellipse(centerX, floorY, Math.min(72, Math.max(20, drawW * 0.42)), 9, 0, 0, Math.PI * 2);
    c.fill();

    c.save();
    if (entry.renderStyle === 'smooth') {
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = 'high';
    } else {
      c.imageSmoothingEnabled = false;
    }
    if (fallbackFlipX) {
      c.translate(Math.round(centerX), Math.round(floorY - drawH + bobY));
      c.scale(-1, 1);
      c.drawImage(frame.canvas, -Math.round(drawW / 2), 0, drawW, drawH);
    } else {
      c.drawImage(
        frame.canvas,
        Math.round(centerX - drawW / 2),
        Math.round(floorY - drawH + bobY),
        drawW,
        drawH
      );
    }
    c.restore();
  };

  const triggerAttack = () => {
    if (store.stageMode === 'compare') {
      triggerClash();
      return;
    }
    const item = store.getActiveItem();
    const theme = ZONE_THEMES[item.entry.elementZone] || ZONE_THEMES.plaza;
    const atkLen = getDigimonSpritesSync(item.entry.id)?.largeAttack.length ?? 2;
    const atkSpec = resolveAttackPlaybackSpec(atkLen);

    store.stageMode = 'battle';
    attackIsClash = false;
    attackDurationMs = atkSpec.durationMs;
    attackImpactMs = atkSpec.impactMs;
    attackStartMs = performance.now();
    attackPhaseActive = true;
    attackLeftDamage = Math.round(item.profile.stats.atk * 3.4 + item.profile.movePower * 3.2);
    boostDigiScanPercent(item.entry.id, 150);
    store.emit({ rebuildRoster: false });

    sfx.discSpin();
    setTimeout(() => {
      if (attackPhaseActive) sfx.fly();
    }, Math.max(180, attackImpactMs - 100));

    const cx = store.showHeroCompare ? 295 : 240;
    particles = Array.from({ length: 28 }, (_, i) => {
      const ang = (Math.PI * 2 * i) / 28 + Math.random() * 0.25;
      const spd = 2.0 + Math.random() * 3.6;
      return {
        x: cx,
        y: 158,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.5,
        size: 2 + Math.floor(Math.random() * 3),
        color: i % 2 === 0 ? theme.primary : theme.secondary,
        alpha: 1,
      };
    });

    if (animPill) {
      animPill.textContent = 'STRIKE!!';
      animPill.className = 'dterm-lcd-tag dterm-lcd-tag--atk';
    }
  };

  const triggerClash = () => {
    const leftItem = store.getActiveItem();
    const rightItem = store.getCompareItem();
    const matchup = computeDigiMatchup(
      leftItem.entry,
      leftItem.index,
      rightItem.entry,
      rightItem.index
    );

    const leftLen = getDigimonSpritesSync(leftItem.entry.id)?.largeAttack.length ?? 2;
    const rightLen = getDigimonSpritesSync(rightItem.entry.id)?.largeAttack.length ?? 2;
    const atkSpec = resolveAttackPlaybackSpec(Math.max(leftLen, rightLen));

    store.stageMode = 'compare';
    attackIsClash = true;
    attackDurationMs = atkSpec.durationMs;
    attackImpactMs = atkSpec.impactMs;
    attackStartMs = performance.now();
    attackPhaseActive = true;
    attackLeftDamage = matchup.attackerDamage;
    attackRightDamage = matchup.defenderDamage;
    boostDigiScanPercent(leftItem.entry.id, 150);
    store.emit({ rebuildRoster: false });

    sfx.discSpin();
    setTimeout(() => {
      if (attackPhaseActive) sfx.fly();
    }, Math.max(180, attackImpactMs - 100));

    const themeL = ZONE_THEMES[leftItem.entry.elementZone] || ZONE_THEMES.plaza;
    const themeR = ZONE_THEMES[rightItem.entry.elementZone] || ZONE_THEMES.flame;
    particles = Array.from({ length: 34 }, (_, i) => {
      const ang = (Math.PI * 2 * i) / 34 + Math.random() * 0.25;
      const spd = 1.8 + Math.random() * 4.0;
      return {
        x: 240,
        y: 152,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.4,
        size: 2 + Math.floor(Math.random() * 3),
        color: i % 2 === 0 ? themeL.primary : themeR.primary,
        alpha: 1,
      };
    });

    if (animPill) {
      animPill.textContent = 'CLASH!!';
      animPill.className = 'dterm-lcd-tag dterm-lcd-tag--atk';
    }
  };

  const renderStage = (now: number) => {
    if (!dialog.open) {
      rafId = null;
      return;
    }
    if (!ctx || !canvas) {
      rafId = requestAnimationFrame(renderStage);
      return;
    }

    if (store.autoTurn && store.stageMode === 'walk' && now - lastTurnMs >= 950) {
      lastTurnMs = now;
      const order = getDexCycleDirOrder(store.dirMode);
      const curIdx = order.indexOf(store.walkDir);
      store.walkDir = order[(curIdx + 1) % order.length];
      store.emit({});
    }

    const activeItem = store.getActiveItem();
    const activeEntry = activeItem.entry;
    const wantSmoothStage =
      activeEntry.renderStyle === 'smooth' ||
      (store.stageMode === 'compare' && store.getCompareItem().entry.renderStyle === 'smooth');
    const desiredRendering = wantSmoothStage ? 'auto' : 'pixelated';
    if (canvas.style.imageRendering !== desiredRendering) {
      canvas.style.imageRendering = desiredRendering;
    }
    const w = canvas.width;
    const h = canvas.height;
    const theme = ZONE_THEMES[activeEntry.elementZone] || ZONE_THEMES.plaza;
    ctx.imageSmoothingEnabled = false;
    ensureHeroSpriteLoaded();

    const atkElapsed = attackPhaseActive ? now - attackStartMs : 0;
    if (attackPhaseActive && atkElapsed >= attackDurationMs) {
      attackPhaseActive = false;
      attackIsClash = false;
      particles = [];
      store.emit({});
    }

    let shakeX = 0;
    let shakeY = 0;
    if (attackPhaseActive && atkElapsed >= attackImpactMs && atkElapsed <= attackImpactMs + 560) {
      const decay = 1 - (atkElapsed - attackImpactMs) / 560;
      shakeX = (Math.random() - 0.5) * 9 * decay;
      shakeY = (Math.random() - 0.5) * 5 * decay;
    }

    ctx.save();
    ctx.translate(shakeX, shakeY);

    // 1. DS Scan-Chamber Backdrop
    ctx.fillStyle = theme.floor;
    ctx.fillRect(-10, -10, w + 20, h + 20);

    const floorY = 278;
    ctx.strokeStyle = theme.grid;
    ctx.lineWidth = 1;
    for (let gx = -120; gx <= w + 120; gx += 36) {
      ctx.beginPath();
      ctx.moveTo(w / 2 + (gx - w / 2) * 0.35, floorY - 46);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }
    for (let gy = floorY - 42; gy <= h; gy += 16) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }

    // Telemetry top bar
    const loadedSprites = getDigimonSpritesSync(activeEntry.id);
    let telemetryExtra = `${Math.round(store.stageZoom * 100)}%`;
    if (store.stageMode === 'battle' && loadedSprites) {
      if (attackPhaseActive && loadedSprites.largeAttack.length > 0) {
        const atkSpec = resolveAttackPlaybackSpec(loadedSprites.largeAttack.length);
        telemetryExtra = `ATK ${atkSpec.frameIndexAt(atkElapsed) + 1}/${loadedSprites.largeAttack.length}`;
      } else {
        telemetryExtra = `${loadedSprites.largeIdle.length}F IDLE · ${loadedSprites.largeAttack.length}F ATK`;
      }
    }
    ctx.fillStyle = 'rgba(125, 211, 252, 0.2)';
    ctx.font = 'bold 8.5px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(
      `01001010 ${activeEntry.id.toUpperCase()} // ${store.stageMode.toUpperCase()} · ${telemetryExtra}`,
      12,
      16
    );

    // Corner viewfinder brackets
    ctx.strokeStyle = theme.primary;
    ctx.lineWidth = 2;
    const bSize = 11;
    const corners: Array<[number, number, number, number]> = [
      [8, 22, 1, 1],
      [w - 8, 22, -1, 1],
      [8, h - 8, 1, -1],
      [w - 8, h - 8, -1, -1],
    ];
    for (const [cx, cy, sx, sy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + sy * bSize);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + sx * bSize, cy);
      ctx.stroke();
    }

    const basePxPerWorldPx = 4.2 * store.stageZoom;

    if (store.stageMode === 'compare') {
      const rivalItem = store.getCompareItem();
      const leftX = 132;
      const rightX = 348;

      const leftColor = DIGIMON_ZONE_COLORS[activeEntry.elementZone] || DIGIMON_ZONE_COLORS.plaza;
      const rightColor =
        DIGIMON_ZONE_COLORS[rivalItem.entry.elementZone] || DIGIMON_ZONE_COLORS.flame;

      for (const [cx, col] of [
        [leftX, leftColor],
        [rightX, rightColor],
      ] as const) {
        ctx.fillStyle = col.inner;
        ctx.beginPath();
        ctx.ellipse(cx, floorY, 64, 15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = attackPhaseActive ? '#fde047' : col.rim;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(cx, floorY, 60, 13, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      drawLargeOrOverworldFrame(
        ctx,
        activeEntry,
        leftX,
        floorY,
        basePxPerWorldPx * 0.92,
        now,
        atkElapsed,
        attackPhaseActive
      );
      drawLargeOrOverworldFrame(
        ctx,
        rivalItem.entry,
        rightX,
        floorY,
        basePxPerWorldPx * 0.92,
        now,
        atkElapsed,
        attackPhaseActive
      );

      // Height comparison ruler pills
      const leftH = resolveDigimonOverworldHeight(activeEntry.id, activeItem.defaultHeight);
      const rightH = resolveDigimonOverworldHeight(rivalItem.entry.id, rivalItem.defaultHeight);
      ctx.fillStyle = 'rgba(11, 25, 41, 0.88)';
      ctx.fillRect(leftX - 48, floorY + 14, 96, 15);
      ctx.fillRect(rightX - 48, floorY + 14, 96, 15);
      ctx.font = 'bold 8.5px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fde047';
      ctx.fillText(`${activeEntry.name.slice(0, 11)} · ${leftH}px`, leftX, floorY + 24);
      ctx.fillStyle = '#7dd3fc';
      ctx.fillText(`${rivalItem.entry.name.slice(0, 11)} · ${rightH}px`, rightX, floorY + 24);

      // VS divider badge
      const matchup = computeDigiMatchup(
        activeEntry,
        activeItem.index,
        rivalItem.entry,
        rivalItem.index
      );
      ctx.fillStyle = '#ff6a00';
      ctx.fillRect(w / 2 - 22, 128, 44, 18);
      ctx.strokeStyle = '#0a1220';
      ctx.lineWidth = 2;
      ctx.strokeRect(w / 2 - 22, 128, 44, 18);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('VS', w / 2, 140);

      ctx.fillStyle =
        matchup.verdict === 'ADVANTAGE'
          ? '#86efac'
          : matchup.verdict === 'DISADVANTAGE'
            ? '#fda4af'
            : '#cbd5e1';
      ctx.font = 'bold 8.5px monospace';
      ctx.fillText(`${matchup.attackerMult}× ${matchup.verdict}`, w / 2, 158);
    } else {
      const digiCenterX = store.showHeroCompare ? 295 : Math.round(w / 2);
      const heroFootX = 112;
      const zoneColor = DIGIMON_ZONE_COLORS[activeEntry.elementZone] || DIGIMON_ZONE_COLORS.plaza;

      ctx.fillStyle = zoneColor.inner;
      ctx.beginPath();
      ctx.ellipse(digiCenterX, floorY, 76, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = attackPhaseActive ? theme.secondary : zoneColor.rim;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(digiCenterX, floorY, 71, 16, 0, 0, Math.PI * 2);
      ctx.stroke();

      if (store.showHeroCompare) {
        const hScale = getPlayerScale();
        ctx.fillStyle = 'rgba(2, 6, 23, 0.55)';
        ctx.beginPath();
        ctx.ellipse(heroFootX, floorY, Math.round(24 * hScale), 6, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(heroFootX, floorY);
        ctx.scale(basePxPerWorldPx, basePxPerWorldPx);
        ctx.imageSmoothingEnabled = false;
        drawHeroOverworld(ctx, 'down', 0, -8, -15, hScale);
        ctx.restore();

        const heroTopY = Math.round(
          floorY - DIGIMON_HERO_REF_HEIGHT * hScale * basePxPerWorldPx
        );
        ctx.save();
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)';
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(42, heroTopY);
        ctx.lineTo(175, heroTopY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#7dd3fc';
        ctx.font = 'bold 8.5px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`HERO ${Math.round(hScale * 100)}%`, 42, heroTopY - 5);
        ctx.restore();
      }

      const sprites = getDigimonSpritesSync(activeEntry.id);
      if (sprites) {
        if (sprites.tier !== 'full') {
          requestDigimonSprites(activeEntry.id, undefined, 'full', 'high');
        }
        if (store.stageMode === 'walk') {
          const animTick = Math.floor((now - store.openedAt) / 28);
          const sel = selectDigimonOverworldFrame(
            activeEntry,
            sprites,
            COMPASS_MAP[store.walkDir],
            animTick,
            false,
            true
          );
          if (sel.frame) {
            ctx.fillStyle = 'rgba(2, 6, 23, 0.6)';
            ctx.beginPath();
            ctx.ellipse(digiCenterX, floorY, 48, 11, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.save();
            ctx.translate(digiCenterX, floorY);
            ctx.scale(basePxPerWorldPx, basePxPerWorldPx);
            ctx.imageSmoothingEnabled = false;
            drawNormalizedDigimonSprite(ctx, activeEntry, sprites, sel.frame, {
              centerX: 0,
              footY: 0,
              flipX: sel.flipX,
              scaleMultiplier: 1,
            });
            ctx.restore();
          }

          if (supportsTrue8Dir(activeEntry)) {
            ctx.fillStyle = '#86efac';
            ctx.font = 'bold 8.5px monospace';
            ctx.textAlign = 'right';
            ctx.fillText(`8D NATIVE · ${formatDexDirLabel(store.walkDir)}`, w - 14, 16);
          }
        } else {
          drawLargeOrOverworldFrame(
            ctx,
            activeEntry,
            digiCenterX,
            floorY,
            basePxPerWorldPx,
            now,
            atkElapsed,
            attackPhaseActive
          );
        }
      } else {
        requestDigimonSprites(activeEntry.id, undefined, 'full', 'high');
        ctx.fillStyle = theme.primary;
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('LOADING DIGI-CORE...', digiCenterX, 160);
      }
    }

    // Digi-Scan green sweep beam on switch (first 550ms)
    const scanAge = now - store.scanStartMs;
    if (scanAge >= 0 && scanAge < 550) {
      const beamY = Math.round((scanAge / 550) * h);
      ctx.fillStyle = 'rgba(34, 197, 94, 0.32)';
      ctx.fillRect(0, beamY - 4, w, 8);
      ctx.fillStyle = '#86efac';
      ctx.fillRect(0, beamY, w, 2);
    }

    // Attack / Clash particles & floating damage popups
    if (attackPhaseActive && atkElapsed >= Math.max(0, attackImpactMs - 20)) {
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.05;
        p.alpha = Math.max(0, p.alpha - 0.022);
        if (p.alpha <= 0) continue;
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
      }
      ctx.globalAlpha = 1;

      if (atkElapsed >= attackImpactMs && atkElapsed <= attackImpactMs + 95) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
        ctx.fillRect(0, 0, w, h);
      }

      const riseSpan = Math.max(400, attackDurationMs - attackImpactMs);
      const rise = Math.min(32, Math.max(0, Math.round(((atkElapsed - attackImpactMs) / riseSpan) * 32)));
      ctx.font = 'bold 15px monospace';
      ctx.textAlign = 'center';

      if (attackIsClash) {
        ctx.fillStyle = '#0f172a';
        ctx.fillText(`${attackLeftDamage}!`, 134, 86 - rise);
        ctx.fillText(`${attackRightDamage}!`, 350, 86 - rise);
        ctx.fillStyle = '#fde047';
        ctx.fillText(`${attackLeftDamage}!`, 132, 84 - rise);
        ctx.fillStyle = '#7dd3fc';
        ctx.fillText(`${attackRightDamage}!`, 348, 84 - rise);
      } else {
        const cx = store.showHeroCompare ? 295 : 240;
        ctx.fillStyle = '#0f172a';
        ctx.fillText(`${attackLeftDamage}!`, cx + 2, 84 - rise);
        ctx.fillStyle = '#fde047';
        ctx.fillText(`${attackLeftDamage}!`, cx, 82 - rise);
      }
    }

    if (store.showCrt) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
      for (let sy = 0; sy < h; sy += 3) {
        ctx.fillRect(0, sy, w, 1);
      }
    }

    ctx.restore();
    rafId = requestAnimationFrame(renderStage);
  };

  // Drag-to-rotate + Click canvas interaction
  let dragState: { pointerId: number; lastX: number; moved: boolean } | null = null;
  let suppressNextClick = false;
  if (canvas) {
    canvas.style.touchAction = 'none';
    canvas.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || store.stageMode === 'compare') return;
      dragState = { pointerId: e.pointerId, lastX: e.clientX, moved: false };
      canvas.setPointerCapture?.(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!dragState || e.pointerId !== dragState.pointerId || store.stageMode === 'compare') return;
      const dx = e.clientX - dragState.lastX;
      if (Math.abs(dx) < 26) return;
      dragState.moved = true;
      suppressNextClick = true;
      store.stageMode = 'walk';
      store.autoTurn = false;
      const order = getDexCycleDirOrder(store.dirMode);
      const curIdx = order.indexOf(store.walkDir);
      const step = dx > 0 ? 1 : -1;
      store.walkDir = order[(curIdx + step + order.length) % order.length];
      dragState.lastX = e.clientX;
      window.dispatchEvent(
        new CustomEvent('player:set-facing', { detail: { dir: rideDirToCardinal(store.walkDir) } })
      );
      sfx.select();
      store.emit({});
    });
    const endCanvasDrag = (e: PointerEvent) => {
      if (!dragState || e.pointerId !== dragState.pointerId) return;
      if (dragState.moved) suppressNextClick = true;
      dragState = null;
    };
    canvas.addEventListener('pointerup', endCanvasDrag);
    canvas.addEventListener('pointercancel', endCanvasDrag);
  }

  canvas?.addEventListener('click', () => {
    if (suppressNextClick) {
      suppressNextClick = false;
      return;
    }
    if (store.stageMode === 'battle') {
      triggerAttack();
      return;
    }
    if (store.stageMode === 'compare') {
      triggerClash();
      return;
    }
    const order = getDexCycleDirOrder(store.dirMode);
    const idx = order.indexOf(store.walkDir);
    store.walkDir = order[(idx + 1) % order.length];
    window.dispatchEvent(
      new CustomEvent('player:set-facing', { detail: { dir: rideDirToCardinal(store.walkDir) } })
    );
    sfx.select();
    store.emit({});
  });

  // Mouse wheel zoom
  canvas?.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const step = e.deltaY < 0 ? 0.1 : -0.1;
      const next = Math.max(0.75, Math.min(1.45, Math.round((store.stageZoom + step) * 20) / 20));
      if (next !== store.stageZoom) {
        store.stageZoom = next;
        sfx.select();
        store.emit({});
      }
    },
    { passive: false }
  );

  // Bezel switch bindings
  dialog.querySelectorAll<HTMLButtonElement>('[data-stage-mode]').forEach((b) => {
    b.addEventListener('click', () => {
      const m = b.getAttribute('data-stage-mode') as DexStageMode | null;
      if (!m) return;
      sfx.select();
      store.stageMode = m;
      if (m === 'compare') store.rightTab = 'compare';
      store.emit({});
    });
  });

  dialog.querySelector('#btn-digidex-hero-cmp')?.addEventListener('click', () => {
    sfx.select();
    store.showHeroCompare = !store.showHeroCompare;
    if (store.stageMode === 'compare') store.stageMode = 'battle';
    store.emit({});
  });

  dialog.querySelector('#btn-digidex-turn')?.addEventListener('click', () => {
    sfx.select();
    store.autoTurn = !store.autoTurn;
    lastTurnMs = performance.now();
    if (store.autoTurn) store.stageMode = 'walk';
    store.emit({});
  });

  dialog.querySelector('#btn-digidex-crt')?.addEventListener('click', () => {
    sfx.select();
    store.showCrt = !store.showCrt;
    store.emit({});
  });

  return {
    triggerAttack,
    triggerClash,
    isAttackActive: () => attackPhaseActive,
    resetEffects: () => {
      attackPhaseActive = false;
      attackIsClash = false;
      particles = [];
    },
    start: () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      lastTurnMs = performance.now();
      rafId = requestAnimationFrame(renderStage);
    },
    stop: () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      attackPhaseActive = false;
      attackIsClash = false;
      particles = [];
    },
  };
}
