import type { DigimonCatalogEntry } from '../../engine/digimonCatalog';
import { resolveDigimonOverworldHeight } from '../../engine/digimonBodyScale';
import {
  getDigimonSpritesSync,
  resolveDigimonFrameMetrics,
  selectDigimonOverworldFrame,
  type DigimonCompassDir,
  type SlicedDigimonSprites,
} from '../../engine/digiSpriteLoader';
import {
  applyRidePositionOverride,
  getDigimonMountScale,
  resolveMountRig,
  type MountPosture,
} from '../../engine/mountRigConfig';
import {
  ALL_RIDE_DIRS,
  CARDINAL_RIDE_DIRS,
  type RideDirAdjustment,
  type RideDirKey,
  type RidePositionConfig,
  type WalkKeyOffset,
} from '../../engine/playerAppearanceConfig';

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

function getTargetMetricsForDir(
  mountId: string,
  dir: RideDirKey,
  posture: MountPosture,
  mountScale?: number,
  digiMount?: DigimonCatalogEntry,
  sprites?: SlicedDigimonSprites | null
): { refH: number; refW: number } {
  if (digiMount) {
    const mScale = getDigimonMountScale(digiMount, mountScale);
    if (sprites) {
      const sel = selectDigimonOverworldFrame(digiMount, sprites, COMPASS_MAP[dir], 0, false, false, 0);
      if (sel.frame) {
        const metrics = resolveDigimonFrameMetrics(digiMount, sprites, sel.frame, mScale, mScale > 1.01);
        return {
          refH: Math.max(18, metrics.coreTopOffset),
          refW: Math.max(14, metrics.coreDrawW),
        };
      }
    }
    const baseH = resolveDigimonOverworldHeight(digiMount.id, digiMount.overworldTargetHeight || 32);
    const refH = Math.max(18, Math.round(baseH * mScale));
    return {
      refH,
      refW: Math.max(14, Math.round(refH * (posture === 'shoulder' ? 0.7 : 0.76))),
    };
  }

  const rig = resolveMountRig(mountId);
  const estH = Math.max(24, Math.round((3 - rig.down.dy) / 0.62));
  return { refH: estH, refW: Math.max(20, Math.round(estH * 0.75)) };
}

/**
 * Computes clean starting directional offsets from real sprite silhouette proportions
 * (`coreTopOffset`, `coreDrawW`) and desired mount posture, then maps them as fine
 * `dirOverrides` deltas on top of `resolveMountRig` + `applyRidePositionOverride`.
 */
export function computeAutoFitConfig(
  mountId: string,
  posture: MountPosture,
  baseConfig: RidePositionConfig,
  digiMount?: DigimonCatalogEntry,
  spritesOverride?: SlicedDigimonSprites | null,
  includeDiagonals = false
): RidePositionConfig {
  const sprites = spritesOverride ?? (digiMount ? getDigimonSpritesSync(digiMount.id) : null);
  const rig = resolveMountRig(mountId, digiMount);
  const dirs = includeDiagonals ? ALL_RIDE_DIRS : CARDINAL_RIDE_DIRS;

  const workingConfig: RidePositionConfig = {
    ...baseConfig,
    version: 2,
    preset: posture === 'saddle' || posture === 'pillion' ? 'back' : 'auto',
    offsetX: 0,
    offsetY: 0,
    postureOverride: posture,
    dirOverrides: undefined,
  };

  const dirOverrides: Partial<Record<RideDirKey, RideDirAdjustment>> = {};

  for (const dir of dirs) {
    const { refH, refW } = getTargetMetricsForDir(
      mountId,
      dir,
      posture,
      baseConfig.mountScale,
      digiMount,
      sprites
    );
    const current = applyRidePositionOverride(rig, dir, workingConfig, digiMount, {
      drawW: refW,
      drawH: refH,
      coreDrawW: refW,
      coreDrawH: refH,
      coreTopOffset: refH,
      shadowRx: 14,
      shadowRy: 5,
      scale: 1,
      sizeClass: 'humanoid',
    });

    // Desired world placement relative to sprite foot `(0, 0)` (seatY = -3 + dy)
    let wantDx = 0;
    let wantDy = current.dy;
    let wantLayer: 'auto' | 'front' | 'back' = 'auto';

    if (posture === 'shoulder') {
      const sideReach = Math.round(Math.max(8, Math.min(18, refW * 0.34)));
      const shoulderAnchorY = Math.round(3 - refH * 0.72);
      wantDy = shoulderAnchorY;
      if (dir === 'down') {
        wantDx = sideReach;
        wantLayer = 'front';
      } else if (dir === 'up') {
        wantDx = -sideReach;
        wantLayer = 'back';
      } else if (dir === 'left' || dir === 'nw' || dir === 'sw') {
        wantDx = Math.round(sideReach * 0.35);
        wantLayer = 'front';
      } else {
        wantDx = -Math.round(sideReach * 0.35);
        wantLayer = 'front';
      }
    } else if (posture === 'saddle') {
      const saddleY = Math.round(3 - refH * 0.6);
      const backPull = Math.round(Math.max(4, Math.min(11, refW * 0.16)));
      wantDy = saddleY;
      if (dir === 'down') {
        wantDx = 0;
        wantLayer = 'back';
      } else if (dir === 'up') {
        wantDx = 0;
        wantLayer = 'front';
      } else if (dir === 'left' || dir === 'nw' || dir === 'sw') {
        wantDx = backPull;
        wantLayer = 'front';
      } else {
        wantDx = -backPull;
        wantLayer = 'front';
      }
    } else if (posture === 'pillion') {
      const pillionY = Math.round(3 - refH * 0.57);
      const backPull = Math.round(Math.max(7, Math.min(15, refW * 0.24)));
      wantDy = pillionY;
      if (dir === 'down') {
        wantDx = 0;
        wantLayer = 'back';
      } else if (dir === 'up') {
        wantDx = 0;
        wantLayer = 'front';
      } else if (dir === 'left' || dir === 'nw' || dir === 'sw') {
        wantDx = backPull;
        wantLayer = 'front';
      } else {
        wantDx = -backPull;
        wantLayer = 'front';
      }
    } else {
      // aura-platform hovers crisply beside flank
      const auraDx = Math.round(Math.max(12, Math.min(20, refW * 0.38)));
      const auraDy = -Math.round(Math.max(14, Math.min(24, refH * 0.38)));
      wantDy = auraDy;
      wantLayer = 'front';
      if (dir === 'down') wantDx = auraDx;
      else if (dir === 'up') wantDx = -auraDx;
      else if (dir === 'left' || dir === 'nw' || dir === 'sw') wantDx = auraDx;
      else wantDx = -auraDx;
    }

    dirOverrides[dir] = {
      offsetX: Math.max(-48, Math.min(48, Math.round(wantDx - current.dx))),
      offsetY: Math.max(-48, Math.min(48, Math.round(wantDy - current.dy))),
      layer: wantLayer,
    };
  }

  return {
    ...workingConfig,
    status: 'draft',
    dirOverrides,
  };
}

/**
 * Samples the 4 walk cycle frames for `dir` and computes per-step vertical compensation `dy`
 * so the rider stays locked onto the mount's torso height throughout its gait cycle.
 */
export function computeAutoBobWalkKeys(
  digiMount: DigimonCatalogEntry,
  sprites: SlicedDigimonSprites,
  dir: RideDirKey,
  customMountScale?: number
): WalkKeyOffset[] {
  const mScale = getDigimonMountScale(digiMount, customMountScale);
  const tops: number[] = [];
  for (let step = 0; step < 4; step++) {
    const sel = selectDigimonOverworldFrame(
      digiMount,
      sprites,
      COMPASS_MAP[dir],
      0,
      false,
      true,
      step
    );
    if (sel.frame) {
      const m = resolveDigimonFrameMetrics(digiMount, sprites, sel.frame, mScale, mScale > 1.01);
      tops.push(m.coreTopOffset);
    } else {
      tops.push(tops[0] ?? 32);
    }
  }
  const baseTop = tops[0] ?? 32;
  return tops.map((h) => ({
    dx: 0,
    dy: Math.max(-12, Math.min(12, Math.round(baseTop - h))),
  }));
}
