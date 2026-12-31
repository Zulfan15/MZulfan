import { getDigimonById, DIGIMON_ZONE_COLORS } from '../../engine/digimonCatalog';
import {
  drawNormalizedDigimonSprite,
  getDigimonSpritesSync,
  requestDigimonSprites,
  resolveDigimonFrameMetrics,
  selectDigimonOverworldFrame,
  type DigimonCompassDir,
} from '../../engine/digiSpriteLoader';
import { ensureHeroSpriteLoaded } from '../../engine/heroSprite';
import {
  applyRidePositionOverride,
  getDigimonMountScale,
  resolveMountRig,
} from '../../engine/mountRigConfig';
import {
  getEffectiveRidePosition,
  getEffectiveRiderScale,
  rideDirToCardinal,
  type RideDirKey,
} from '../../engine/playerAppearanceConfig';
import { PokemonPMDAnimator } from '../../engine/pokemonPMDAnimator';
import { drawRiderCharacter } from '../../engine/sprites';
import type { CharacterPalette, Dir } from '../../engine/types';
import type { RideStudioStore } from './state';

const TILE = 16;
const MAP_W = 15;
const MAP_H = 10;
const ZOOM = 2; // 15*16*2 = 480, 10*16*2 = 320 cleanly filling 480x330 Stage!

// 0 = grass, 1 = stone path, 2 = water, 3 = wooden bridge, 4 = rock boulder (solid)
const SANDBOX_MAP: readonly number[][] = [
  [0, 0, 0, 1, 1, 0, 0, 0, 0, 2, 2, 2, 0, 0, 0],
  [0, 0, 0, 1, 1, 0, 0, 0, 2, 2, 2, 2, 2, 0, 0],
  [0, 0, 1, 1, 1, 1, 0, 0, 2, 2, 2, 2, 2, 0, 4],
  [0, 0, 1, 1, 1, 1, 1, 1, 3, 3, 3, 3, 3, 1, 0],
  [0, 4, 1, 1, 1, 1, 1, 1, 3, 3, 3, 3, 3, 1, 0],
  [0, 0, 0, 1, 1, 0, 0, 0, 2, 2, 2, 2, 2, 1, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 2, 0, 1, 0],
  [0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 1, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
];

interface SandboxTree {
  tx: number;
  ty: number;
  sakura?: boolean;
}

const TREES: readonly SandboxTree[] = [
  { tx: 1, ty: 1 },
  { tx: 6, ty: 6, sakura: true },
  { tx: 11, ty: 7 },
];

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

export class RideSandboxController {
  private px = 4.5 * TILE;
  private py = 4.2 * TILE;
  private dir: RideDirKey = 'down';
  private moving = false;
  private keysDown = new Set<string>();
  private pmdAnimator: PokemonPMDAnimator | null = null;

  resetPosition(): void {
    this.px = 4.5 * TILE;
    this.py = 4.2 * TILE;
    this.dir = 'down';
    this.moving = false;
    this.keysDown.clear();
  }

  handleKeyDown(key: string): boolean {
    const norm = key.toLowerCase();
    if (
      norm === 'arrowup' ||
      norm === 'arrowdown' ||
      norm === 'arrowleft' ||
      norm === 'arrowright' ||
      norm === 'w' ||
      norm === 'a' ||
      norm === 's' ||
      norm === 'd'
    ) {
      this.keysDown.add(norm);
      return true;
    }
    return false;
  }

  handleKeyUp(key: string): void {
    this.keysDown.delete(key.toLowerCase());
  }

  clearKeys(): void {
    this.keysDown.clear();
    this.moving = false;
  }

  private isSolidAtWorld(wx: number, wy: number): boolean {
    const tx = Math.floor(wx / TILE);
    const ty = Math.floor(wy / TILE);
    if (tx < 0 || tx >= MAP_W || ty < 0 || ty >= MAP_H) return true;
    const tile = SANDBOX_MAP[ty][tx];
    if (tile === 2 || tile === 4) return true;
    for (const tr of TREES) {
      if (tx === tr.tx && ty === tr.ty) return true;
    }
    return false;
  }

  update(allow8Dir: boolean): void {
    let vx = 0;
    let vy = 0;
    if (this.keysDown.has('arrowleft') || this.keysDown.has('a')) vx -= 1;
    if (this.keysDown.has('arrowright') || this.keysDown.has('d')) vx += 1;
    if (this.keysDown.has('arrowup') || this.keysDown.has('w')) vy -= 1;
    if (this.keysDown.has('arrowdown') || this.keysDown.has('s')) vy += 1;

    if (vx === 0 && vy === 0) {
      this.moving = false;
      return;
    }

    if (!allow8Dir && vx !== 0 && vy !== 0) {
      vy = 0;
    }

    this.moving = true;
    if (allow8Dir && vx !== 0 && vy !== 0) {
      if (vx > 0 && vy < 0) this.dir = 'ne';
      else if (vx > 0 && vy > 0) this.dir = 'se';
      else if (vx < 0 && vy > 0) this.dir = 'sw';
      else this.dir = 'nw';
    } else if (vx < 0) this.dir = 'left';
    else if (vx > 0) this.dir = 'right';
    else if (vy < 0) this.dir = 'up';
    else this.dir = 'down';

    const len = Math.hypot(vx, vy) || 1;
    const speed = 1.15;
    const nextX = Math.max(10, Math.min(MAP_W * TILE - 10, this.px + (vx / len) * speed));
    const nextY = Math.max(16, Math.min(MAP_H * TILE - 6, this.py + (vy / len) * speed));

    if (!this.isSolidAtWorld(nextX - 5, this.py) && !this.isSolidAtWorld(nextX + 5, this.py)) {
      this.px = nextX;
    }
    if (!this.isSolidAtWorld(this.px - 5, nextY) && !this.isSolidAtWorld(this.px + 5, nextY)) {
      this.py = nextY;
    }
  }

  render(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    tick: number,
    store: RideStudioStore,
    palette: CharacterPalette
  ): void {
    this.update(store.dirMode === '8d');
    ensureHeroSpriteLoaded();

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#091524';
    ctx.fillRect(0, 0, w, h);

    const ox = Math.floor((w - MAP_W * TILE * ZOOM) / 2);
    const oy = Math.floor((h - MAP_H * TILE * ZOOM) / 2);
    ctx.translate(ox, oy);
    ctx.scale(ZOOM, ZOOM);

    // 1. Tiles
    for (let ty = 0; ty < MAP_H; ty++) {
      for (let tx = 0; tx < MAP_W; tx++) {
        const t = SANDBOX_MAP[ty][tx];
        const x = tx * TILE;
        const y = ty * TILE;
        if (t === 0 || t === 4) {
          ctx.fillStyle = (tx + ty) % 2 === 0 ? '#4ca64c' : '#439644';
          ctx.fillRect(x, y, TILE, TILE);
          if ((tx * 7 + ty * 13) % 5 === 0) {
            ctx.fillStyle = '#62bd58';
            ctx.fillRect(x + 4, y + 6, 2, 2);
            ctx.fillRect(x + 10, y + 11, 2, 1);
          }
          if (t === 4) {
            ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
            ctx.fillRect(x + 2, y + 11, 12, 3);
            ctx.fillStyle = '#64748b';
            ctx.fillRect(x + 3, y + 4, 10, 9);
            ctx.fillStyle = '#94a3b8';
            ctx.fillRect(x + 4, y + 5, 6, 4);
          }
        } else if (t === 1) {
          ctx.fillStyle = '#d6c39c';
          ctx.fillRect(x, y, TILE, TILE);
          ctx.fillStyle = '#bfa87f';
          ctx.fillRect(x + 2, y + 3, 5, 4);
          ctx.fillRect(x + 9, y + 9, 5, 4);
        } else if (t === 2) {
          ctx.fillStyle = '#1d7cd8';
          ctx.fillRect(x, y, TILE, TILE);
          const wave = Math.floor((tick / 14 + tx + ty) % 4);
          ctx.fillStyle = '#60a5fa';
          ctx.fillRect(x + 2 + wave * 2, y + 5, 5, 1);
          ctx.fillRect(x + 7 - wave, y + 11, 4, 1);
        } else if (t === 3) {
          ctx.fillStyle = '#1d7cd8';
          ctx.fillRect(x, y, TILE, TILE);
          ctx.fillStyle = '#78350f';
          ctx.fillRect(x, y + 1, TILE, TILE - 2);
          ctx.fillStyle = '#b45309';
          for (let px = 0; px < TILE; px += 4) {
            ctx.fillRect(x + px + 1, y + 2, 2, TILE - 4);
          }
          ctx.fillStyle = '#fcd34d';
          ctx.fillRect(x, y + 1, TILE, 1);
          ctx.fillRect(x, y + TILE - 2, TILE, 1);
        }
      }
    }

    // 2. Tree trunks on ground layer
    for (const tr of TREES) {
      const tx = tr.tx * TILE;
      const ty = tr.ty * TILE;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
      ctx.beginPath();
      ctx.ellipse(tx + 8, ty + 13, 9, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#6b3e26';
      ctx.fillRect(tx + 5, ty + 2, 6, 12);
      ctx.fillStyle = '#8d5524';
      ctx.fillRect(tx + 6, ty + 2, 2, 11);
    }

    // 3. Render active mounted unit at (px, py)
    const fid = store.selectedMountId.toLowerCase();
    const digiMount = getDigimonById(fid);
    const ridePos = getEffectiveRidePosition(fid);
    const riderScale = getEffectiveRiderScale(fid);
    const cardinal = rideDirToCardinal(this.dir);
    const walkStepIdx = this.moving ? Math.floor(tick / 10) % 4 : undefined;

    if (digiMount) {
      const sprites =
        getDigimonSpritesSync(digiMount.id) ??
        requestDigimonSprites(digiMount.id, undefined, store.dirMode === '8d' ? 'full' : 'overworld', 'high');
      const sel = sprites
        ? selectDigimonOverworldFrame(
            digiMount,
            sprites,
            COMPASS_MAP[this.dir],
            tick,
            false,
            this.moving
          )
        : null;
      const mScale = getDigimonMountScale(digiMount, ridePos.mountScale);
      const metrics =
        sprites && sel?.frame
          ? resolveDigimonFrameMetrics(digiMount, sprites, sel.frame, mScale, mScale > 1.01)
          : null;
      const rig = resolveMountRig(fid, digiMount, metrics);
      const placement = applyRidePositionOverride(
        rig,
        this.dir,
        ridePos,
        digiMount,
        metrics,
        walkStepIdx
      );
      const bob = this.moving ? Math.sin(tick * 0.25) * 1.1 : Math.sin(tick * 0.08) * 0.5;
      const aura = DIGIMON_ZONE_COLORS[digiMount.elementZone] || DIGIMON_ZONE_COLORS.plaza;

      ctx.fillStyle = aura.inner;
      ctx.beginPath();
      ctx.ellipse(this.px, this.py, (metrics?.shadowRx ?? 13) + 2, (metrics?.shadowRy ?? 4.5) + 1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(2, 6, 23, 0.45)';
      ctx.beginPath();
      ctx.ellipse(this.px, this.py, metrics?.shadowRx ?? 12, metrics?.shadowRy ?? 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      const drawRider = () => {
        drawRiderCharacter(
          ctx,
          palette,
          cardinal as Dir,
          0,
          this.px + placement.dx,
          this.py - 3 + placement.dy + bob,
          placement.riderScale ?? riderScale,
          1,
          {
            posture: placement.posture,
            flipX: placement.flipRider,
            drawSeatShadow: !placement.drawRiderBehindMount,
            seatShadowVisible: placement.seatShadowVisible,
            seatShadowRx: placement.seatShadowRx,
            seatShadowRy: placement.seatShadowRy,
            auraColor: rig.auraColor,
            tick,
          }
        );
      };

      if (placement.drawRiderBehindMount) drawRider();
      if (sprites && sel?.frame) {
        drawNormalizedDigimonSprite(ctx, digiMount, sprites, sel.frame, {
          centerX: this.px,
          footY: this.py + bob,
          flipX: sel.flipX,
          scaleMultiplier: mScale,
          allowDsUpscale: mScale > 1.01,
        });
      }
      if (!placement.drawRiderBehindMount) drawRider();
    } else {
      if (!this.pmdAnimator) this.pmdAnimator = new PokemonPMDAnimator();
      this.pmdAnimator.preloadPokemon(fid);
      const rig = resolveMountRig(fid);
      const placement = applyRidePositionOverride(
        rig,
        this.dir,
        ridePos,
        undefined,
        undefined,
        walkStepIdx
      );
      ctx.fillStyle = 'rgba(2, 6, 23, 0.45)';
      ctx.beginPath();
      ctx.ellipse(this.px, this.py, 12, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      const drawRider = () => {
        drawRiderCharacter(
          ctx,
          palette,
          cardinal as Dir,
          0,
          this.px + placement.dx,
          this.py - 3 + placement.dy,
          placement.riderScale ?? riderScale,
          1,
          {
            posture: placement.posture,
            flipX: placement.flipRider,
            drawSeatShadow: !placement.drawRiderBehindMount,
            seatShadowVisible: placement.seatShadowVisible,
            seatShadowRx: placement.seatShadowRx,
            seatShadowRy: placement.seatShadowRy,
            auraColor: rig.auraColor,
            tick,
          }
        );
      };
      if (placement.drawRiderBehindMount) drawRider();
      this.pmdAnimator.draw(
        ctx,
        fid,
        this.moving ? 'walk' : 'idle',
        cardinal as Dir,
        this.px,
        this.py - 3,
        tick,
        1.18
      );
      if (!placement.drawRiderBehindMount) drawRider();
    }

    // 4. Overhead tree canopies with auto-fade occlusion when riding behind!
    for (const tr of TREES) {
      const cx = tr.tx * TILE + 8;
      const cy = tr.ty * TILE - 6;
      const behind =
        Math.abs(this.px - cx) < 16 &&
        this.py >= cy - 12 &&
        this.py <= tr.ty * TILE + 4;
      ctx.save();
      ctx.globalAlpha = behind ? 0.4 : 1;
      ctx.fillStyle = tr.sakura ? '#f472b6' : '#166534';
      ctx.beginPath();
      ctx.arc(cx, cy, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = tr.sakura ? '#f9a8d4' : '#22c55e';
      ctx.beginPath();
      ctx.arc(cx - 2, cy - 3, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();

    // Crisp HUD overlay inside Sandbox
    ctx.save();
    ctx.fillStyle = 'rgba(11, 25, 41, 0.88)';
    ctx.fillRect(8, 8, 224, 18);
    ctx.strokeStyle = '#ff6a00';
    ctx.lineWidth = 1;
    ctx.strokeRect(8, 8, 224, 18);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 9px monospace';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      `SANDBOX TEST RIDE · WASD/ARROWS · ${this.dir.toUpperCase()} · ESC EXIT`,
      14,
      17
    );
    ctx.restore();
  }
}
