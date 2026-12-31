import type { DigimonCatalogEntry } from '../../engine/digimonCatalog';
import { resolveDigimonOverworldHeight } from '../../engine/digimonBodyScale';
import {
  applyRidePositionOverride,
  getDigimonMountScale,
  resolveMountRig,
} from '../../engine/mountRigConfig';
import {
  CARDINAL_RIDE_DIRS,
  RIDE_OFFSET_MAX,
  RIDE_OFFSET_MIN,
  getEffectiveRiderScale,
  getResolvedDirAdjustment,
  type RideDirKey,
  type RidePositionConfig,
} from '../../engine/playerAppearanceConfig';
import type { RuntimeMountMetrics, ValidationIssue } from './types';

function estimateMetrics(
  mountId: string,
  config: RidePositionConfig,
  digiMount?: DigimonCatalogEntry
): RuntimeMountMetrics {
  if (digiMount) {
    const baseH = resolveDigimonOverworldHeight(digiMount.id, digiMount.overworldTargetHeight || 32);
    const targetH = Math.max(
      18,
      Math.round(baseH * getDigimonMountScale(digiMount, config.mountScale))
    );
    return {
      coreTopOffset: targetH,
      coreDrawW: Math.max(14, Math.round(targetH * 0.72)),
      coreDrawH: targetH,
    };
  }
  const rig = resolveMountRig(mountId);
  const estH = Math.max(24, Math.round((3 - rig.down.dy) / 0.62));
  return {
    coreTopOffset: estH,
    coreDrawW: Math.max(20, Math.round(estH * 0.75)),
    coreDrawH: estH,
  };
}

/**
 * Audits a mount's ride configuration across target directions for head overlap,
 * floating height, extreme offset bounds, and uncalibrated directions.
 */
export function validateMountConfig(
  mountId: string,
  config: RidePositionConfig,
  digiMount?: DigimonCatalogEntry,
  metricsByDir?: Partial<Record<RideDirKey, RuntimeMountMetrics>>,
  dirsToCheck: readonly RideDirKey[] = CARDINAL_RIDE_DIRS,
  isSavedPreset = true
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const rig = resolveMountRig(mountId, digiMount);

  for (const dir of dirsToCheck) {
    const adj = getResolvedDirAdjustment(config, dir);
    const m = metricsByDir?.[dir] ?? estimateMetrics(mountId, config, digiMount);
    const placement = applyRidePositionOverride(
      rig,
      dir,
      config,
      digiMount,
      {
        drawW: m.coreDrawW,
        drawH: m.coreDrawH,
        coreDrawW: m.coreDrawW,
        coreDrawH: m.coreDrawH,
        coreTopOffset: m.coreTopOffset,
        shadowRx: 14,
        shadowRy: 5,
        scale: 1,
        sizeClass: 'humanoid',
      }
    );

    const riderScale = placement.riderScale ?? getEffectiveRiderScale(mountId);
    const seatY = -3 + placement.dy;
    const riderTop = seatY - Math.round(22 * riderScale);
    const riderHalfW = Math.max(4, Math.round(6.5 * riderScale));

    // 1. Out of bounds / clamping edge
    const boundEdge = Math.min(Math.abs(RIDE_OFFSET_MIN), Math.abs(RIDE_OFFSET_MAX)) - 4;
    if (Math.abs(adj.offsetX) >= boundEdge || Math.abs(adj.offsetY) >= boundEdge) {
      issues.push({
        id: `${dir}:oob`,
        dir,
        code: 'out-of-bounds',
        severity: 'warn',
        message: `${dir.toUpperCase()} offset (${adj.offsetX},${adj.offsetY}) is near ±48px limit`,
      });
    }

    // 2. Floating rider well above sprite top surface (ignore aura hover)
    if (placement.posture !== 'aura-platform' && seatY < -m.coreTopOffset - 4) {
      const gap = Math.round(-m.coreTopOffset - seatY);
      issues.push({
        id: `${dir}:float`,
        dir,
        code: 'floating',
        severity: 'warn',
        message: `${dir.toUpperCase()} seat floats ${gap}px above sprite crown`,
      });
    }

    // 3. Head overlap check on South/Front view when rider renders in front of mount face
    if (
      (dir === 'down' || dir === 'sw' || dir === 'se') &&
      !placement.drawRiderBehindMount &&
      placement.posture !== 'aura-platform'
    ) {
      const headTop = -m.coreTopOffset;
      const headBottom = headTop + Math.max(8, Math.round(m.coreDrawH * 0.28));
      const faceHalfW = Math.max(5, Math.round(m.coreDrawW * 0.22));
      const horizOverlap =
        placement.dx + riderHalfW > -faceHalfW && placement.dx - riderHalfW < faceHalfW;
      const vertOverlap = seatY >= headTop && riderTop < headBottom;
      if (horizOverlap && vertOverlap && placement.posture !== 'shoulder') {
        issues.push({
          id: `${dir}:head`,
          dir,
          code: 'head-overlap',
          severity: 'error',
          message: `${dir.toUpperCase()} rider blocks mount head — raise Y or set LAYER: BACK`,
        });
      }
    }

    // 4. Unset direction on a saved mount preset
    if (isSavedPreset && !adj.isCustom) {
      issues.push({
        id: `${dir}:unset`,
        dir,
        code: 'unset-direction',
        severity: 'info',
        message: `${dir.toUpperCase()} uses fallback anchor (not yet tuned)`,
      });
    }
  }

  return issues;
}

/** Counts error + warning severity issues (ignoring informational unset hints). */
export function countBlockingIssues(issues: readonly ValidationIssue[]): number {
  let n = 0;
  for (const iss of issues) {
    if (iss.severity === 'error' || iss.severity === 'warn') n++;
  }
  return n;
}
