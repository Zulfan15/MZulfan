import canonicalScaleOverrides from '../data/digimonScaleOverrides.json';
import live3dManifest from '../characters/manifest/live3dDigimonManifest.json';

export type DigimonBodySizeClass =
  | 'humanoid'
  | 'winged_knight'
  | 'heavy_beast'
  | 'giant_colossus';

export const DIGIMON_CUSTOM_HEIGHT_MIN = 22;
export const DIGIMON_CUSTOM_HEIGHT_MAX = 72;
export const DIGIMON_HERO_REF_HEIGHT = 24;

const DIGI_SCALE_STORAGE_KEY = 'digi:custom-scale-overrides-v1';

export interface DigimonBodyScaleSpec {
  sizeClass: DigimonBodySizeClass;
  targetHeight: number;
}

export interface DigimonTierLimit {
  minH: number;
  maxH: number;
  maxRenderW: number;
  maxRenderH: number;
  label: string;
}

/**
 * Calibrated directly against the measured Pokémon overworld scale on `/`
 * (26–42 px opaque height, up to 59 px wide; Hero Male ~24 px tall):
 * - `giant_colossus` (42–46 base, max 64×54 px): kaiju dragons, fortress mechs & titans
 * - `heavy_beast`    (38–40 base, max 56×50 px): winged dragons, quadruped beasts, steeds & ogres
 * - `winged_knight`  (34–37 base, max 48×46 px): multi-winged knights, seraphs & haloed paladins
 * - `humanoid`       (30–33 base, max 42×40 px): bipedal knights, warriors & mages
 */
export const DIGIMON_TIER_LIMITS: Readonly<Record<DigimonBodySizeClass, DigimonTierLimit>> = {
  humanoid: { minH: 30, maxH: 33, maxRenderW: 42, maxRenderH: 40, label: 'Humanoid' },
  winged_knight: { minH: 34, maxH: 37, maxRenderW: 48, maxRenderH: 46, label: 'Winged Knight' },
  heavy_beast: { minH: 38, maxH: 40, maxRenderW: 56, maxRenderH: 50, label: 'Heavy Beast' },
  giant_colossus: { minH: 42, maxH: 46, maxRenderW: 64, maxRenderH: 54, label: 'Giant Colossus' },
};

const tier = (
  sizeClass: DigimonBodySizeClass,
  entries: Readonly<Record<string, number>>
): Readonly<Record<string, DigimonBodyScaleSpec>> => {
  const out: Record<string, DigimonBodyScaleSpec> = {};
  for (const [id, targetHeight] of Object.entries(entries)) {
    out[id] = { sizeClass, targetHeight };
  }
  return out;
};

export const DIGIMON_BODY_SCALE_MAP: Readonly<Record<string, DigimonBodyScaleSpec>> = {
  // ── 1. Giant Colossus (42–46 base px, capped at 64×54 px) ──────────────────
  ...tier('giant_colossus', {
    examon_x: 46,
    fanglongmon_rm: 46,
    fivedramon: 46,
    machinedramon: 45,
    megagargomon: 45,
    blackmegagargomon: 45,
    azulongmon: 45,
    megidramon_x: 45,
    titamon_skull: 45,
    titamon_skull_3d: 45,
    atlasmon: 45,
    imp_dragon: 44,
    black_imp: 44,
    venommyotismon: 44,
    belphemon: 44,
    belphemon_x: 44,
    chronomon_dm: 44,
    cannondramon: 44,
    granlocomon: 44,
    heavymetaldramon: 44,
    vortexdramon_x: 44,
    gammamon: 44,
    powernamon: 44,
    zhuqiaomon: 42,
  }),

  // ── 2. Heavy Beast & Winged Dragon (38–40 base px, capped at 56×50 px) ────
  ...tier('heavy_beast', {
    dragoonmon: 40,
    khonsumon: 40,
    phoenixmon: 40,
    kentaurosmon_x: 40,
    kentaurosmon: 40,
    baihumon: 40,
    plesiomon: 40,
    metalseadramon: 40,
    bryweludramon: 40,
    ignisdramon: 40,
    vortexdramon: 40,
    vamdramon: 40,
    hazardgrowlmon: 40,
    malgadramon: 40,
    vexatiamon_berserker: 40,
    aresmon: 40,
    aurelianmon: 40,
    equinoxmon: 40,
    varodurumon: 39,
    kukulkanmon: 39,
    dorugoramon: 39,
    craniamon_enbarrmon: 39,
    fenriloogamon_tm: 39,
    regulusmon: 39,
    andromedamon: 39,
    aphelionmon: 39,
    astrolabemon: 39,
    athenamon: 39,
    falchionmon: 39,
    heliosmon: 39,
    hypernovamon: 39,
    vikemon: 38,
    herculeskabuterimon: 38,
    crossmon: 38,
    malomyotismon: 38,
    sakuyamon_x: 38,
    titamon_berserker: 38,
    neotitamon: 38,
    hollowmon: 38,
    fiery_biker_warrior: 38,
  }),

  // ── 3. Winged Knight & Archangel (34–37 base px, capped at 48×46 px) ──────
  ...tier('winged_knight', {
    gracenovamon: 37,
    jesmon_x: 36,
    jesmon_x_3d: 36,
    ragnaloardmon: 36,
    holloknightmon: 36,
    hyperionmon: 36,
    incubusmon: 36,
    kairosmon: 36,
    keplermon: 36,
    lichmon: 36,
    amaterasumon: 35,
    mazagamon: 35,
    plusiamon: 35,
    mastenamon: 35,
    shoutmon_ex6: 35,
    aegismon: 35,
    asmodeusmon: 35,
    asteroidmon: 35,
    baldurmon: 35,
    baphometmon: 35,
    bastionmon: 35,
    cavaliermon: 35,
    celestiamon: 35,
    claymoremon: 35,
    cometmon: 35,
    conquistamon: 35,
    frejamon: 35,
    grimoiremon: 35,
    hecatemon: 35,
    javelinmon: 35,
    kenseimon: 35,
    kratosmon: 35,
    lancelomon: 35,
    seraphimon: 34,
    gallantmon_cm: 34,
    abyssmon: 34,
    auroramon: 34,
    cabalmon: 34,
    legionmon: 34,
  }),

  // ── 4. Humanoid Knight & Fighter (30–33 base px, capped at 42×40 px) ──────
  ...tier('humanoid', {
    jupitermon_wm: 33,
    kazuchimon: 33,
    omnimon: 32,
    imp_fighter: 32,
    imp_paladin: 32,
    darkdramon: 32,
    rizegreymon: 32,
    omnimon_zwart_d: 32,
    omnimon_alter_b: 32,
    craniamon_x: 32,
    gaiomon_itto: 32,
    victorygrowlmon: 32,
    gaspiritamon: 32,
    karatiamon: 32,
    shogun_alphamon: 32,
    dullahanmon: 32,
    hoplitemon: 32,
    ganeshamon: 32,
    gallantmon: 31,
    chaosgallantmon: 31,
    valkyrimon: 31,
    guardiangemon: 31,
    neptunemon: 31,
    brahmon: 31,
    cosmosmon: 31,
    gauntletmon: 31,
    hadesmon: 31,
    halberdmon: 31,
    heimdallmon: 31,
    inquisitmon: 31,
    janusmon: 31,
    lokimon: 31,
    wargreymon: 30,
    blackwargreymon: 30,
    sakuyamon: 30,
    barbamon: 30,
    beelzemon: 30,
  }),

  // ── 5. Manifest-Driven Live 3D Dual-Sheet Showcase Editions ──────────────
  ...Object.fromEntries(
    (
      live3dManifest as ReadonlyArray<{
        meta: { id: string; overworldTargetHeight: number };
        bodySizeClass: DigimonBodySizeClass;
      }>
    ).map((spec) => [
      spec.meta.id,
      {
        sizeClass: spec.bodySizeClass,
        targetHeight: spec.meta.overworldTargetHeight,
      } satisfies DigimonBodyScaleSpec,
    ])
  ),
};

const customScaleOverrides = new Map<string, DigimonBodyScaleSpec>();
const removedCanonicalIds = new Set<string>();
const VALID_SIZE_CLASSES = new Set<DigimonBodySizeClass>([
  'humanoid',
  'winged_knight',
  'heavy_beast',
  'giant_colossus',
]);

export function inferSizeClassForHeight(h: number): DigimonBodySizeClass {
  if (h <= 33) return 'humanoid';
  if (h <= 37) return 'winged_knight';
  if (h <= 41) return 'heavy_beast';
  return 'giant_colossus';
}

function clampCustomHeight(h: number): number {
  if (!Number.isFinite(h)) return 32;
  return Math.max(DIGIMON_CUSTOM_HEIGHT_MIN, Math.min(DIGIMON_CUSTOM_HEIGHT_MAX, Math.round(h)));
}

function normalizeSpec(rawH: number, rawClass?: string): DigimonBodyScaleSpec {
  const targetHeight = clampCustomHeight(rawH);
  const sizeClass = VALID_SIZE_CLASSES.has(rawClass as DigimonBodySizeClass)
    ? (rawClass as DigimonBodySizeClass)
    : inferSizeClassForHeight(targetHeight);
  return { sizeClass, targetHeight };
}

function hydrateScaleOverrides(): void {
  const baked =
    canonicalScaleOverrides &&
    typeof canonicalScaleOverrides === 'object' &&
    canonicalScaleOverrides.overrides &&
    typeof canonicalScaleOverrides.overrides === 'object'
      ? (canonicalScaleOverrides.overrides as Record<string, Partial<DigimonBodyScaleSpec>>)
      : {};

  for (const [id, raw] of Object.entries(baked)) {
    if (!raw || typeof raw.targetHeight !== 'number') continue;
    customScaleOverrides.set(id, normalizeSpec(raw.targetHeight, raw.sizeClass));
  }

  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  try {
    const rawStr = localStorage.getItem(DIGI_SCALE_STORAGE_KEY);
    if (!rawStr) return;
    const parsed = JSON.parse(rawStr) as {
      overrides?: Record<string, Partial<DigimonBodyScaleSpec>>;
      removedIds?: string[];
    };
    if (Array.isArray(parsed.removedIds)) {
      for (const remId of parsed.removedIds) {
        const cleanId = String(remId || '');
        if (!cleanId) continue;
        customScaleOverrides.delete(cleanId);
        removedCanonicalIds.add(cleanId);
      }
    }
    if (parsed.overrides && typeof parsed.overrides === 'object') {
      for (const [id, raw] of Object.entries(parsed.overrides)) {
        if (!raw || typeof raw.targetHeight !== 'number') continue;
        customScaleOverrides.set(id, normalizeSpec(raw.targetHeight, raw.sizeClass));
        removedCanonicalIds.delete(id);
      }
    }
  } catch {
    // Ignore malformed local storage
  }
}

hydrateScaleOverrides();

function persistScaleOverrides(): void {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  try {
    const payload = {
      version: 1,
      updatedAt: new Date().toISOString(),
      overrides: getAllCustomDigimonScaleOverrides(),
      removedIds: Array.from(removedCanonicalIds),
    };
    localStorage.setItem(DIGI_SCALE_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota errors
  }
}

/** Returns the default calibrated spec from DIGIMON_BODY_SCALE_MAP (ignoring custom overrides). */
export function getDefaultDigimonScaleSpec(id: string): DigimonBodyScaleSpec {
  return DIGIMON_BODY_SCALE_MAP[id] ?? { sizeClass: 'humanoid', targetHeight: 32 };
}

/** Returns the active effective spec (custom override if present, otherwise calibrated default). */
export function getEffectiveDigimonScaleSpec(id: string): DigimonBodyScaleSpec {
  return customScaleOverrides.get(id) ?? getDefaultDigimonScaleSpec(id);
}

/** Returns true if this Digimon currently has a customized size/class override. */
export function hasCustomDigimonScaleOverride(id: string): boolean {
  return customScaleOverrides.has(id);
}

/** Returns a plain copy of all active custom Digimon scale overrides. */
export function getAllCustomDigimonScaleOverrides(): Record<string, DigimonBodyScaleSpec> {
  const out: Record<string, DigimonBodyScaleSpec> = {};
  for (const [id, spec] of customScaleOverrides.entries()) {
    out[id] = { sizeClass: spec.sizeClass, targetHeight: spec.targetHeight };
  }
  return out;
}

/** Updates a Digimon's live overworld height/class, persists it, and notifies canvas renderers. */
export function setCustomDigimonScale(
  id: string,
  targetHeight: number,
  sizeClass?: DigimonBodySizeClass
): DigimonBodyScaleSpec {
  const spec = normalizeSpec(targetHeight, sizeClass);
  const base = getDefaultDigimonScaleSpec(id);
  const baked =
    canonicalScaleOverrides &&
    typeof canonicalScaleOverrides === 'object' &&
    canonicalScaleOverrides.overrides
      ? (canonicalScaleOverrides.overrides as Record<string, unknown>)
      : {};

  if (spec.targetHeight === base.targetHeight && spec.sizeClass === base.sizeClass) {
    customScaleOverrides.delete(id);
    if (Object.prototype.hasOwnProperty.call(baked, id)) {
      removedCanonicalIds.add(id);
    }
  } else {
    customScaleOverrides.set(id, spec);
    removedCanonicalIds.delete(id);
  }

  persistScaleOverrides();

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('digimon:scale-changed', {
        detail: {
          id,
          targetHeight: spec.targetHeight,
          sizeClass: spec.sizeClass,
          isCustom: customScaleOverrides.has(id),
        },
      })
    );
  }

  return getEffectiveDigimonScaleSpec(id);
}

/** Restores a Digimon to its default calibrated scale & class. */
export function resetCustomDigimonScale(id: string): DigimonBodyScaleSpec {
  const base = getDefaultDigimonScaleSpec(id);
  return setCustomDigimonScale(id, base.targetHeight, base.sizeClass);
}

/** Marks localStorage state as synced with src/data/digimonScaleOverrides.json after disk save. */
export function markCustomDigimonScalesSaved(): void {
  removedCanonicalIds.clear();
  persistScaleOverrides();
}

/** Returns the calibrated canonical overworld height (in world px) for a Digimon ID. */
export function resolveDigimonOverworldHeight(id: string, fallback = 32): number {
  return customScaleOverrides.get(id)?.targetHeight ?? DIGIMON_BODY_SCALE_MAP[id]?.targetHeight ?? fallback;
}

/** Returns the canonical body-size tier (`humanoid`..`giant_colossus`) for a Digimon ID. */
export function getDigimonBodySizeClass(id: string): DigimonBodySizeClass {
  return customScaleOverrides.get(id)?.sizeClass ?? DIGIMON_BODY_SCALE_MAP[id]?.sizeClass ?? 'humanoid';
}

/** Returns the human-readable label for a Digimon's body-size class. */
export function getDigimonSizeClassLabel(id: string): string {
  return DIGIMON_TIER_LIMITS[getDigimonBodySizeClass(id)].label;
}

export interface DigimonDrawMetrics {
  drawW: number;
  drawH: number;
  coreDrawW: number;
  coreDrawH: number;
  coreTopOffset: number;
  scale: number;
  shadowRx: number;
  shadowRy: number;
  sizeClass: DigimonBodySizeClass;
}

export interface ComputeDigimonDrawMetricsParams {
  id: string;
  frameW: number;
  frameH: number;
  coreHRatio?: number;
  coreWRatio?: number;
  coreTopRatio?: number;
  sourceKind: 'ds' | 'hd';
  scaleMultiplier?: number;
  allowDsUpscale?: boolean;
}

/**
 * Pure scale solver aligning Digimon core silhouette height to the `/` Pokémon benchmark
 * while capping outer frame width/height per tier and preventing blurry fractional DS upscaling.
 */
export function computeDigimonDrawMetrics(params: ComputeDigimonDrawMetricsParams): DigimonDrawMetrics {
  const {
    id,
    frameW,
    frameH,
    coreHRatio,
    coreWRatio,
    coreTopRatio,
    sourceKind,
    scaleMultiplier = 1,
    allowDsUpscale = false,
  } = params;

  const sizeClass = getDigimonBodySizeClass(id);
  const isCustom = customScaleOverrides.has(id);
  const limits = DIGIMON_TIER_LIMITS[sizeClass];
  const mult = Math.max(0.25, scaleMultiplier);
  const safeW = Math.max(1, frameW);
  const safeH = Math.max(1, frameH);

  const targetCoreH = resolveDigimonOverworldHeight(id, 32) * mult;
  const cHRatio = Math.max(0.6, Math.min(1.0, coreHRatio ?? 1.0));
  const cWRatio = Math.max(0.45, Math.min(1.0, coreWRatio ?? 1.0));
  const effCoreH = Math.max(1, safeH * cHRatio);
  const maxW = isCustom
    ? Math.max(limits.maxRenderW * mult, Math.round(targetCoreH * 1.6))
    : limits.maxRenderW * mult;
  const maxH = isCustom
    ? Math.max(limits.maxRenderH * mult, Math.round(targetCoreH * 1.32))
    : limits.maxRenderH * mult;

  let scale = Math.min(targetCoreH / effCoreH, maxW / safeW, maxH / safeH);

  if (sourceKind === 'ds') {
    const allowDs = allowDsUpscale || isCustom;
    if (!allowDs && scale > 1.0) {
      scale = 1.0;
    } else if (allowDsUpscale && !isCustom && scale > 1.0) {
      scale = Math.min(scale, mult);
    }
    if (!isCustom && scale >= 0.88 && scale <= 1.0 && safeW <= maxW && safeH <= maxH) {
      scale = 1.0;
    }
  }

  const drawW = Math.max(12, Math.round(safeW * scale));
  const drawH = Math.max(12, Math.round(safeH * scale));
  const coreDrawW = Math.max(10, Math.round(safeW * cWRatio * scale));
  const coreDrawH = Math.max(12, Math.round(effCoreH * scale));
  const clampedTopRatio = Math.max(0, Math.min(0.45, coreTopRatio ?? 0));
  const coreTopOffset = Math.max(
    12,
    Math.min(drawH, Math.round(drawH - safeH * clampedTopRatio * scale))
  );
  const maxShadowRx = isCustom ? 44 : 30;
  const shadowRx = Math.max(10, Math.min(maxShadowRx, Math.round(Math.max(coreDrawW * 0.48, drawW * 0.36))));
  const shadowRy = Math.max(3.8, Math.min(12.5, Number((shadowRx * 0.31).toFixed(1))));

  return {
    drawW,
    drawH,
    coreDrawW,
    coreDrawH,
    coreTopOffset,
    scale,
    shadowRx,
    shadowRy,
    sizeClass,
  };
}
