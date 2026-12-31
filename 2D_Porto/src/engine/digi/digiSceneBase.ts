import { TILE_SIZE } from '../sprites';
import { drawPixelText } from '../devScene';
import { getDigimonById } from '../digimonCatalog';
import {
  drawNormalizedDigimonSprite,
  requestDigimonSprites,
  resolveDigimonFrameMetrics,
  selectDigimonOverworldFrame,
} from '../digiSpriteLoader';

export interface DigiGuardianPlacement {
  id: string;
  tx: number;
  ty: number;
  facing?: 'down' | 'left' | 'right' | 'up';
  scaleFactor?: number;
  fallbackColor: string;
  auraColor: string;
  hoverBob?: boolean;
  actionCycleOffset?: number;
}

export interface DigiWave {
  sceneId: string;
  text: string;
  color: string;
  radius: number;
  maxRadius: number;
  alpha: number;
}

const activeDigiWaves: DigiWave[] = [];

export function triggerDigiWave(sceneId: string, text = 'CELESTIA RESONANCE!', color = '#fbbf24'): void {
  activeDigiWaves.push({
    sceneId,
    text,
    color,
    radius: 6,
    maxRadius: 76,
    alpha: 1,
  });
}

export function drawDigiInteriorGuardians(
  ctx: CanvasRenderingContext2D,
  guardians: readonly DigiGuardianPlacement[],
  tick: number
): void {
  for (const g of guardians) {
    const cx = g.tx * TILE_SIZE + 8;
    const fy = g.ty * TILE_SIZE + 14;
    const bobY = g.hoverBob
      ? Math.sin(tick * 0.065 + g.tx) * 2.2
      : Math.sin(tick * 0.055 + g.tx) * 0.8;
    const shadowScale = Math.max(0.78, 1 - Math.abs(bobY) * 0.05);

    let drawn = false;
    const entry = getDigimonById(g.id);
    const sprites = entry ? requestDigimonSprites(g.id, undefined, 'full') : null;
    const cycle = (tick + (g.actionCycleOffset ?? g.tx * 29)) % 300;
    const inAction = Boolean(sprites && cycle >= 245 && sprites.overworld.length > 40);
    const pulse = inAction
      ? 0.52 + 0.25 * Math.sin(tick * 0.22)
      : 0.24 + 0.14 * Math.sin(tick * 0.08 + g.tx);

    const sel =
      entry && sprites
        ? selectDigimonOverworldFrame(
            entry,
            sprites,
            g.facing === 'right' ? 'E' : g.facing === 'left' ? 'W' : g.facing === 'up' ? 'N' : 'S',
            Math.floor(tick * 0.55),
            inAction,
            !inAction
          )
        : null;
    const frame =
      sel && sprites
        ? sel.frame && sel.frame.width > 1 && sel.frame.height > 1
          ? sel.frame
          : sprites.largeIdle[0] || sel.frame
        : null;
    const interiorScale = g.scaleFactor ?? 0.92;
    const metrics =
      entry && sprites && frame && frame.width > 1 && frame.height > 1
        ? resolveDigimonFrameMetrics(entry, sprites, frame, interiorScale, interiorScale > 1.0)
        : null;

    const ringRx = metrics ? (metrics.shadowRx + (inAction ? 2.5 : 1.2)) * shadowScale : (inAction ? 11.5 : 10) * shadowScale;
    const ringRy = metrics ? (metrics.shadowRy + 0.8) * shadowScale : 4 * shadowScale;
    const baseShadowRx = metrics ? metrics.shadowRx * shadowScale : 8 * shadowScale;
    const baseShadowRy = metrics ? metrics.shadowRy * shadowScale : 3 * shadowScale;

    // Subtle glowing sanctuary ring + ground shadow beneath each Digimon Guardian
    ctx.strokeStyle = g.auraColor;
    ctx.globalAlpha = pulse;
    ctx.lineWidth = inAction ? 1.8 : 1.2;
    ctx.beginPath();
    ctx.ellipse(cx, fy, ringRx, ringRy, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.36)';
    ctx.beginPath();
    ctx.ellipse(cx, fy, baseShadowRx, baseShadowRy, 0, 0, Math.PI * 2);
    ctx.fill();

    if (entry && sprites && sel && frame && frame.width > 1 && frame.height > 1) {
      drawNormalizedDigimonSprite(ctx, entry, sprites, frame, {
        centerX: cx,
        footY: fy + bobY,
        flipX: sel.flipX,
        scaleMultiplier: interiorScale,
        allowDsUpscale: interiorScale > 1.0,
      });
      drawn = true;
    }

    if (!drawn) {
      const bob = Math.round(Math.sin(tick * 0.09 + g.tx));
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(cx - 5, fy - 12 + bob, 10, 10);
      ctx.fillStyle = g.fallbackColor;
      ctx.fillRect(cx - 4, fy - 11 + bob, 8, 8);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(cx - 2, fy - 9 + bob, 4, 3);
    }
  }
}

export function renderDigiWaves(
  ctx: CanvasRenderingContext2D,
  sceneId: string,
  originX = 7.5 * TILE_SIZE,
  originY = 5.5 * TILE_SIZE
): void {
  const cx = originX;
  const cy = originY;
  ctx.save();
  for (let i = activeDigiWaves.length - 1; i >= 0; i--) {
    const wave = activeDigiWaves[i];
    if (wave.sceneId !== sceneId) continue;

    wave.radius += 2.3;
    wave.alpha = Math.max(0, 1 - wave.radius / wave.maxRadius);

    ctx.strokeStyle = wave.color;
    ctx.globalAlpha = wave.alpha;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, wave.radius, 0, Math.PI * 2);
    ctx.stroke();

    if (wave.alpha > 0.2) {
      drawPixelText(
        ctx,
        wave.text,
        Math.floor(cx),
        Math.floor(cy - 18 - (1 - wave.alpha) * 14),
        wave.color,
        1,
        'center'
      );
    }

    if (wave.radius >= wave.maxRadius) {
      activeDigiWaves.splice(i, 1);
    }
  }
  ctx.restore();
}
