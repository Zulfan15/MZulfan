import type { DigimonCatalogEntry } from './digimonCatalog';
import {
  type DigimonDrawMetrics,
  hasCustomDigimonScaleOverride,
  resolveDigimonOverworldHeight,
} from './digimonBodyScale';
import { GENERATED_PILLION_IDS, GENERATED_SADDLE_IDS } from './generatedDigimonBridge';
import { LIVE3D_PILLION_IDS, LIVE3D_SADDLE_IDS } from './live3dDigimonBridge';
import {
  getResolvedDirAdjustment,
  rideDirToCardinal,
  type RideDirKey,
  type RidePositionConfig,
} from './playerAppearanceConfig';

export const DIGIMON_OVERWORLD_SCALE = 1.0;
export const DIGIMON_MOUNT_SCALE = 1.2;
export const DIGIMON_INTERIOR_SCALE = 0.92;

/**
 * Computes a balanced mounted height multiplier: compact/tall mounts scale up prominently
 * to carry the rider, custom-sized Digimon keep their full custom size with a gentle boost
 * without shrinking back to default caps, and default heavy/giant Digimon taper cleanly.
 * Accepts optional per-mount scale override (`1.0`..`1.6`) calibrated in Ride Studio.
 */
export function getDigimonMountScale(
  entry: DigimonCatalogEntry,
  customMountScale?: number
): number {
  if (typeof customMountScale === 'number' && Number.isFinite(customMountScale)) {
    return Math.round(Math.max(1.0, Math.min(1.6, customMountScale)) * 100) / 100;
  }
  const h = resolveDigimonOverworldHeight(entry.id, entry.overworldTargetHeight || 32);
  if (hasCustomDigimonScaleOverride(entry.id)) {
    const mult = h >= 58 ? 1.04 : h >= 48 ? 1.07 : h >= 38 ? 1.12 : 1.18;
    const target = Math.max(h, Math.min(78, Math.round(h * mult)));
    return target / h;
  }
  const mult = h >= 42 ? 1.12 : h >= 38 ? 1.16 : 1.22;
  const target = Math.min(52, Math.round(h * mult));
  return target / h;
}

export type MountPosture = 'saddle' | 'shoulder' | 'pillion' | 'aura-platform';

export interface DirectionalOffset {
  dx: number;
  dy: number;
}

export interface MountRigSpec {
  posture: MountPosture;
  down: DirectionalOffset;
  up: DirectionalOffset;
  right: DirectionalOffset;
  left?: DirectionalOffset;
  seatShadowRx?: number;
  seatShadowRy?: number;
  auraColor?: string;
}

/**
 * Calibrated per-species saddle, shoulder, pillion & aura-platform offsets
 * relative to `(coreX, coreY)` (`drawX + 8`, `drawY + 16`), derived from
 * real PMD sprite frame bounds so riders sit cleanly on anatomy instead of overlapping faces.
 */
export const POKEMON_MOUNT_RIGS: Record<string, MountRigSpec> = {
  // ── 1. Flying / Jet / Winged Dragon Saddles ─────────────────────────
  latios:     { posture: 'saddle', down: { dx: 0, dy: -22 }, right: { dx: -3, dy: -24 }, up: { dx: 0, dy: -23 }, seatShadowRx: 5 },
  latias:     { posture: 'saddle', down: { dx: 0, dy: -20 }, right: { dx: -3, dy: -22 }, up: { dx: 0, dy: -22 }, seatShadowRx: 5 },
  rayquaza:   { posture: 'saddle', down: { dx: 0, dy: -24 }, right: { dx: -4, dy: -24 }, up: { dx: 0, dy: -22 }, seatShadowRx: 5 },
  charizard:  { posture: 'saddle', down: { dx: 0, dy: -24 }, right: { dx: -5, dy: -23 }, up: { dx: 0, dy: -24 }, seatShadowRx: 5 },
  lugia:      { posture: 'saddle', down: { dx: 0, dy: -23 }, right: { dx: -5, dy: -21 }, up: { dx: 0, dy: -23 }, seatShadowRx: 5.5 },
  lunala:     { posture: 'saddle', down: { dx: 0, dy: -22 }, right: { dx: -3, dy: -22 }, up: { dx: 0, dy: -22 }, seatShadowRx: 5 },
  reshiram:   { posture: 'saddle', down: { dx: 0, dy: -22 }, right: { dx: -5, dy: -19 }, up: { dx: 0, dy: -21 }, seatShadowRx: 5 },
  zekrom:     { posture: 'saddle', down: { dx: 0, dy: -23 }, right: { dx: -5, dy: -21 }, up: { dx: 0, dy: -22 }, seatShadowRx: 5 },
  giratina:   { posture: 'saddle', down: { dx: 0, dy: -22 }, right: { dx: -6, dy: -22 }, up: { dx: 0, dy: -23 }, seatShadowRx: 5.5 },
  kyurem:     { posture: 'saddle', down: { dx: 0, dy: -22 }, right: { dx: -4, dy: -22 }, up: { dx: 0, dy: -22 }, seatShadowRx: 5 },
  salamence:  { posture: 'saddle', down: { dx: 0, dy: -18 }, right: { dx: -3, dy: -19 }, up: { dx: 0, dy: -18 }, seatShadowRx: 5 },
  eternatus:  { posture: 'saddle', down: { dx: 0, dy: -25 }, right: { dx: -5, dy: -24 }, up: { dx: 0, dy: -25 }, seatShadowRx: 5 },
  necrozma:   { posture: 'saddle', down: { dx: 0, dy: -25 }, right: { dx: -3, dy: -24 }, up: { dx: 0, dy: -25 }, seatShadowRx: 5 },
  garchomp:   { posture: 'saddle', down: { dx: 0, dy: -24 }, right: { dx: -4, dy: -23 }, up: { dx: 0, dy: -24 }, seatShadowRx: 5 },

  // ── 2. Quadruped / Land / Surf Saddles ──────────────────────────────
  arceus:      { posture: 'saddle', down: { dx: 0, dy: -24 }, right: { dx: -5, dy: -22 }, up: { dx: 0, dy: -24 }, seatShadowRx: 5 },
  dialga:      { posture: 'saddle', down: { dx: 0, dy: -24 }, right: { dx: -4, dy: -24 }, up: { dx: 0, dy: -25 }, seatShadowRx: 5.5 },
  palkia:      { posture: 'saddle', down: { dx: 0, dy: -23 }, right: { dx: -4, dy: -21 }, up: { dx: 0, dy: -24 }, seatShadowRx: 5 },
  solgaleo:    { posture: 'saddle', down: { dx: 0, dy: -22 }, right: { dx: -4, dy: -20 }, up: { dx: 0, dy: -21 }, seatShadowRx: 5.5 },
  koraidon:    { posture: 'saddle', down: { dx: 0, dy: -24 }, right: { dx: -6, dy: -22 }, up: { dx: 0, dy: -23 }, seatShadowRx: 5 },
  gougingfire: { posture: 'saddle', down: { dx: 0, dy: -21 }, right: { dx: -6, dy: -20 }, up: { dx: 0, dy: -22 }, seatShadowRx: 5.5 },
  greattusk:   { posture: 'saddle', down: { dx: 0, dy: -19 }, right: { dx: -4, dy: -19 }, up: { dx: 0, dy: -19 }, seatShadowRx: 5.5 },
  samurott:    { posture: 'saddle', down: { dx: 0, dy: -18 }, right: { dx: -3, dy: -17 }, up: { dx: 0, dy: -18 }, seatShadowRx: 5 },
  archaludon:  { posture: 'saddle', down: { dx: 0, dy: -21 }, right: { dx: -4, dy: -20 }, up: { dx: 0, dy: -21 }, seatShadowRx: 5 },
  groudon:     { posture: 'saddle', down: { dx: 0, dy: -20 }, right: { dx: -4, dy: -20 }, up: { dx: 0, dy: -21 }, seatShadowRx: 5.5 },
  kyogre:      { posture: 'saddle', down: { dx: 0, dy: -17 }, right: { dx: -4, dy: -17 }, up: { dx: 0, dy: -17 }, seatShadowRx: 5.5 },
  gyarados:    { posture: 'saddle', down: { dx: 0, dy: -24 }, right: { dx: -5, dy: -23 }, up: { dx: 0, dy: -25 }, seatShadowRx: 5 },

  // ── 3. Giant Bipedal Shoulder Perches ───────────────────────────────
  regigigas: { posture: 'shoulder', down: { dx: 8, dy: -29 }, up: { dx: -8, dy: -29 }, right: { dx: -3, dy: -29 }, seatShadowRx: 4.5 },
  tyranitar: { posture: 'shoulder', down: { dx: 7, dy: -28 }, up: { dx: -7, dy: -28 }, right: { dx: -4, dy: -28 }, seatShadowRx: 4.5 },
  urshifu:   { posture: 'shoulder', down: { dx: 6, dy: -28 }, up: { dx: -6, dy: -28 }, right: { dx: -3, dy: -29 }, seatShadowRx: 4.5 },
  snorlax:   { posture: 'shoulder', down: { dx: 0, dy: -24 }, up: { dx: 0, dy: -24 }, right: { dx: -2, dy: -25 }, seatShadowRx: 5 },

  // ── 4. Psychic / Agile Partner Aura Platforms ───────────────────────
  mewtwo:    { posture: 'aura-platform', auraColor: '#c084fc', down: { dx: 11, dy: -16 }, up: { dx: -11, dy: -16 }, right: { dx: -13, dy: -15 } },
  gardevoir: { posture: 'aura-platform', auraColor: '#34d399', down: { dx: 10, dy: -14 }, up: { dx: -10, dy: -14 }, right: { dx: -12, dy: -14 } },
  celebi:    { posture: 'aura-platform', auraColor: '#4ade80', down: { dx: 9, dy: -14 },  up: { dx: -9, dy: -14 },  right: { dx: -11, dy: -14 } },
  darkrai:   { posture: 'aura-platform', auraColor: '#a855f7', down: { dx: 11, dy: -16 }, up: { dx: -11, dy: -16 }, right: { dx: -13, dy: -16 } },
  lucario:   { posture: 'aura-platform', auraColor: '#38bdf8', down: { dx: 10, dy: -14 }, up: { dx: -10, dy: -14 }, right: { dx: -12, dy: -14 } },
  empoleon:  { posture: 'aura-platform', auraColor: '#38bdf8', down: { dx: 10, dy: -14 }, up: { dx: -10, dy: -14 }, right: { dx: -12, dy: -14 } },
  deoxys:    { posture: 'aura-platform', auraColor: '#f97316', down: { dx: 11, dy: -16 }, up: { dx: -11, dy: -16 }, right: { dx: -13, dy: -15 } },
  xurkitree: { posture: 'aura-platform', auraColor: '#facc15', down: { dx: 11, dy: -16 }, up: { dx: -11, dy: -16 }, right: { dx: -13, dy: -15 } },
  pheromosa: { posture: 'aura-platform', auraColor: '#f472b6', down: { dx: 11, dy: -16 }, up: { dx: -11, dy: -16 }, right: { dx: -13, dy: -15 } },
};

const PILLION_DIGIMON_IDS = new Set([
  'shogun_alphamon',
  'beelzemon',
  'titamon_skull',
  'titamon_skull_3d',
  'craniamon_enbarrmon',
  'sakuyamon_x',
  'fiery_biker_warrior',
]);

const SADDLE_DIGIMON_IDS = new Set([
  'fivedramon',
  'gammamon',
  'azulongmon',
  'baihumon',
  'zhuqiaomon',
  'metalseadramon',
  'imp_dragon',
  'examon_x',
  'fanglongmon_rm',
  'fenriloogamon_tm',
  'heavymetaldramon',
  'malgadramon',
  'megidramon_x',
  'machinedramon',
  'granlocomon',
  'plesiomon',
  'phoenixmon',
  'varodurumon',
  'crossmon',
  'chronomon_dm',
  'vortexdramon',
  'vortexdramon_x',
  'bryweludramon',
  'vamdramon',
  'kentaurosmon',
  'kentaurosmon_x',
  'black_imp',
  'dorugoramon',
  'cannondramon',
  'hazardgrowlmon',
  'herculeskabuterimon',
  'ignisdramon',
  'regulusmon',
  'plusiamon',
  'vexatiamon_berserker',
]);

const AURA_DIGIMON_IDS = new Set<string>([]);

const DEFAULT_FALLBACK_RIG: MountRigSpec = {
  posture: 'saddle',
  down: { dx: 0, dy: -21 },
  right: { dx: -4, dy: -20 },
  up: { dx: 0, dy: -20 },
  seatShadowRx: 5,
};

/**
 * Resolves the tailored rider posture and directional seat offsets for any Pokémon or Digimon mount.
 */
export function resolveMountRig(
  mountId: string,
  digiMount?: DigimonCatalogEntry,
  mountedMetrics?: DigimonDrawMetrics | null
): MountRigSpec {
  const fid = mountId.toLowerCase();

  if (digiMount) {
    // Mirrors TownEngine.drawDigimonOverworldSprite height calculation at mounted scale (footY = coreY + 3)
    const baseH = resolveDigimonOverworldHeight(digiMount.id, digiMount.overworldTargetHeight || 32);
    const targetH = Math.max(18, Math.round(baseH * getDigimonMountScale(digiMount)));
    const refH = Math.max(18, Math.round(mountedMetrics?.coreTopOffset ?? targetH));
    const refW = Math.max(14, Math.round(mountedMetrics?.coreDrawW ?? refH * 0.72));

    if (fid === 'gammamon') {
      return {
        posture: 'saddle',
        down: { dx: 0, dy: Math.round(3 - refH * 0.55) },
        up: { dx: 0, dy: Math.round(3 - refH * 0.55) },
        right: { dx: -Math.round(Math.max(6, Math.min(13, refW * 0.18))), dy: Math.round(3 - refH * 0.52) },
        seatShadowRx: 5.5,
      };
    }

    if (PILLION_DIGIMON_IDS.has(fid) || GENERATED_PILLION_IDS.has(fid) || LIVE3D_PILLION_IDS.has(fid)) {
      return {
        posture: 'pillion',
        down: { dx: 0, dy: Math.round(3 - refH * 0.66) },
        up: { dx: 0, dy: Math.round(3 - refH * 0.54) },
        right: { dx: -Math.round(Math.max(7, Math.min(15, refW * 0.22))), dy: Math.round(3 - refH * 0.58) },
        seatShadowRx: 4.5,
      };
    }

    if (SADDLE_DIGIMON_IDS.has(fid) || GENERATED_SADDLE_IDS.has(fid) || LIVE3D_SADDLE_IDS.has(fid)) {
      const saddleY = Math.round(3 - refH * 0.58);
      return {
        posture: 'saddle',
        down: { dx: 0, dy: saddleY },
        up: { dx: 0, dy: saddleY - 1 },
        right: { dx: -Math.round(Math.max(4, Math.min(10, refW * 0.14))), dy: saddleY },
        seatShadowRx: 5,
      };
    }

    if (AURA_DIGIMON_IDS.has(fid)) {
      const auraDx = Math.round(Math.max(10, Math.min(20, refW * 0.36)));
      const auraY = -Math.round(Math.max(14, Math.min(26, refH * 0.36)));
      return {
        posture: 'aura-platform',
        auraColor: '#38bdf8',
        down: { dx: auraDx, dy: auraY },
        up: { dx: -auraDx, dy: auraY },
        right: { dx: -(auraDx + 2), dy: auraY },
      };
    }

    // Default for all humanoid/knight Digimon (Holloknightmon, Jesmon X, Lancelomon, WarGreymon, etc.):
    // perch neatly on the upper shoulder just beside the helm.
    const shoulderY = Math.round(3 - refH * 0.68);
    const shoulderDx = Math.round(Math.max(7, Math.min(18, refW * 0.30)));
    const sideDx = -Math.round(Math.max(3, Math.min(9, refW * 0.13)));
    return {
      posture: 'shoulder',
      down: { dx: shoulderDx, dy: shoulderY },
      up: { dx: -shoulderDx, dy: shoulderY },
      right: { dx: sideDx, dy: shoulderY - 1 },
      seatShadowRx: 4.5,
    };
  }

  return POKEMON_MOUNT_RIGS[fid] ?? DEFAULT_FALLBACK_RIG;
}

export interface ResolvedRidePlacement {
  dx: number;
  dy: number;
  posture: MountPosture;
  drawRiderBehindMount: boolean;
  riderScale?: number;
  flipRider: boolean;
  seatShadowRx?: number;
  seatShadowRy?: number;
  seatShadowVisible: boolean;
}

/**
 * Applies user-customized ride seat preset, posture override, walk keyframes,
 * X/Y fine pixel shift, and front/back layering on top of the species-calibrated mount rig.
 */
export function applyRidePositionOverride(
  rig: MountRigSpec,
  dir: RideDirKey,
  override: RidePositionConfig,
  digiMount?: DigimonCatalogEntry,
  mountedMetrics?: DigimonDrawMetrics | null,
  walkStepIndex?: number
): ResolvedRidePlacement {
  const cardinal = rideDirToCardinal(dir);
  let refH: number;
  let refW: number;
  if (digiMount) {
    const baseH = resolveDigimonOverworldHeight(digiMount.id, digiMount.overworldTargetHeight || 32);
    const targetH = Math.max(18, Math.round(baseH * getDigimonMountScale(digiMount, override.mountScale)));
    refH = Math.max(18, Math.round(mountedMetrics?.coreTopOffset ?? targetH));
    refW = Math.max(14, Math.round(mountedMetrics?.coreDrawW ?? refH * 0.72));
  } else {
    refH = Math.max(24, Math.round((3 - rig.down.dy) / 0.62));
    refW = Math.max(22, Math.round(refH * 0.75));
  }

  const shoulderY = Math.round(3 - refH * 0.68);
  const shoulderDx = Math.round(Math.max(7, Math.min(18, refW * 0.30)));
  const sideDx = Math.round(Math.max(3, Math.min(9, refW * 0.13)));
  const saddleY = Math.round(3 - refH * 0.58);
  const saddleSideDx = Math.round(Math.max(4, Math.min(10, refW * 0.14)));
  const effectivePosture: MountPosture = override.postureOverride ?? rig.posture;
  const backSideDx =
    effectivePosture === 'pillion'
      ? Math.round(Math.max(9, Math.min(20, refW * 0.28)))
      : saddleSideDx;
  const pillionY = Math.round(3 - refH * 0.58);
  const topY = Math.round(3 - refH * 0.80);

  let base: DirectionalOffset;
  let posture: MountPosture = effectivePosture;
  let defaultBehind = cardinal === 'down' && posture !== 'shoulder' && posture !== 'aura-platform';

  if (override.preset === 'left') {
    base =
      cardinal === 'down'
        ? { dx: -shoulderDx, dy: shoulderY }
        : cardinal === 'up'
          ? { dx: shoulderDx, dy: shoulderY }
          : cardinal === 'right'
            ? { dx: -sideDx, dy: shoulderY - 1 }
            : { dx: sideDx, dy: shoulderY - 1 };
    posture = override.postureOverride ?? 'shoulder';
    defaultBehind = false;
  } else if (override.preset === 'right') {
    base =
      cardinal === 'down'
        ? { dx: shoulderDx, dy: shoulderY }
        : cardinal === 'up'
          ? { dx: -shoulderDx, dy: shoulderY }
          : cardinal === 'right'
            ? { dx: -sideDx, dy: shoulderY - 1 }
            : { dx: sideDx, dy: shoulderY - 1 };
    posture = override.postureOverride ?? 'shoulder';
    defaultBehind = false;
  } else if (override.preset === 'center') {
    base = { dx: 0, dy: topY };
    posture = override.postureOverride ?? 'saddle';
    defaultBehind = false;
  } else if (override.preset === 'back') {
    base =
      cardinal === 'down'
        ? { dx: 0, dy: saddleY }
        : cardinal === 'up'
          ? { dx: 0, dy: saddleY - 1 }
          : cardinal === 'right'
            ? { dx: -backSideDx, dy: saddleY }
            : { dx: backSideDx, dy: saddleY };
    posture = override.postureOverride ?? 'saddle';
    defaultBehind = cardinal === 'down';
  } else if (override.postureOverride && override.postureOverride !== rig.posture) {
    if (override.postureOverride === 'shoulder') {
      base =
        cardinal === 'down'
          ? { dx: shoulderDx, dy: shoulderY }
          : cardinal === 'up'
            ? { dx: -shoulderDx, dy: shoulderY }
            : cardinal === 'right'
              ? { dx: -sideDx, dy: shoulderY - 1 }
              : { dx: sideDx, dy: shoulderY - 1 };
      defaultBehind = false;
    } else if (override.postureOverride === 'pillion') {
      base =
        cardinal === 'down'
          ? { dx: 0, dy: Math.round(3 - refH * 0.66) }
          : cardinal === 'up'
            ? { dx: 0, dy: pillionY }
            : cardinal === 'right'
              ? { dx: -backSideDx, dy: pillionY }
              : { dx: backSideDx, dy: pillionY };
      defaultBehind = cardinal === 'down';
    } else if (override.postureOverride === 'aura-platform') {
      const auraDx = Math.round(Math.max(10, Math.min(20, refW * 0.36)));
      const auraY = -Math.round(Math.max(14, Math.min(26, refH * 0.36)));
      base =
        cardinal === 'down'
          ? { dx: auraDx, dy: auraY }
          : cardinal === 'up'
            ? { dx: -auraDx, dy: auraY }
            : cardinal === 'right'
              ? { dx: -(auraDx + 2), dy: auraY }
              : { dx: auraDx + 2, dy: auraY };
      defaultBehind = false;
    } else {
      base =
        cardinal === 'down'
          ? { dx: 0, dy: saddleY }
          : cardinal === 'up'
            ? { dx: 0, dy: saddleY - 1 }
            : cardinal === 'right'
              ? { dx: -saddleSideDx, dy: saddleY }
              : { dx: saddleSideDx, dy: saddleY };
      defaultBehind = cardinal === 'down';
    }
  } else {
    base =
      cardinal === 'down'
        ? rig.down
        : cardinal === 'up'
          ? rig.up
          : cardinal === 'right'
            ? rig.right
            : rig.left ?? { dx: -rig.right.dx, dy: rig.right.dy };
  }

  const adj = getResolvedDirAdjustment(override, dir);
  const drawRiderBehindMount =
    adj.layer === 'front' ? false : adj.layer === 'back' ? true : defaultBehind;

  const wk =
    typeof walkStepIndex === 'number' && adj.walkKeys?.[walkStepIndex]
      ? adj.walkKeys[walkStepIndex]
      : null;

  return {
    dx: base.dx + adj.offsetX + (wk?.dx ?? 0),
    dy: base.dy + adj.offsetY + (wk?.dy ?? 0),
    posture,
    drawRiderBehindMount,
    riderScale: adj.riderScale ?? override.riderScale,
    flipRider: adj.flipRider,
    seatShadowRx: override.seatShadow?.rx ?? rig.seatShadowRx,
    seatShadowRy: override.seatShadow?.ry ?? rig.seatShadowRy,
    seatShadowVisible: override.seatShadow?.visible ?? true,
  };
}
