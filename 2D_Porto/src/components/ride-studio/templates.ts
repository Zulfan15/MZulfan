import rawRideTemplates from '../../data/rideTemplates.json';
import { getDigimonById, type DigimonCatalogEntry } from '../../engine/digimonCatalog';
import { resolveDigimonOverworldHeight } from '../../engine/digimonBodyScale';
import { getDigimonMountScale, resolveMountRig, type MountPosture } from '../../engine/mountRigConfig';
import {
  ALL_RIDE_DIRS,
  CARDINAL_RIDE_DIRS,
  getEffectiveRiderScale,
  getResolvedDirAdjustment,
  type RideDirAdjustment,
  type RideDirKey,
  type RidePositionConfig,
} from '../../engine/playerAppearanceConfig';
import type { RideTemplate, TemplateDirRel } from './types';

const TEMPLATES_STORAGE_KEY = 'zulfan_ride_templates_v1';

function estimateMountRefHeight(mountId: string, mountScale?: number, digi?: DigimonCatalogEntry): number {
  if (digi) {
    const baseH = resolveDigimonOverworldHeight(digi.id, digi.overworldTargetHeight || 32);
    return Math.max(20, Math.round(baseH * getDigimonMountScale(digi, mountScale)));
  }
  const rig = resolveMountRig(mountId);
  return Math.max(24, Math.round((3 - rig.down.dy) / 0.62));
}

function getDefaultBuiltinTemplates(): RideTemplate[] {
  const raw = rawRideTemplates as { templates?: RideTemplate[] } | null;
  if (!Array.isArray(raw?.templates)) return [];
  return raw.templates.map((t) => ({
    ...t,
    builtin: t.builtin !== false,
    dirRel: { ...(t.dirRel ?? {}) },
  }));
}

let cachedTemplates: RideTemplate[] | null = null;

/** Loads starter + user-saved templates from localStorage (falling back to `src/data/rideTemplates.json`). */
export function loadRideTemplates(): RideTemplate[] {
  if (cachedTemplates) return cachedTemplates;
  const builtins = getDefaultBuiltinTemplates();
  const byId = new Map<string, RideTemplate>(builtins.map((t) => [t.id, t]));

  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(TEMPLATES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as RideTemplate[];
        if (Array.isArray(parsed)) {
          for (const t of parsed) {
            if (!t?.id || !t?.name) continue;
            byId.set(t.id, { ...t, dirRel: { ...(t.dirRel ?? {}) } });
          }
        }
      }
    } catch {
      // Ignore malformed templates storage
    }
  }

  cachedTemplates = Array.from(byId.values());
  return cachedTemplates;
}

function persistTemplatesLocal(list: RideTemplate[]): void {
  cachedTemplates = list;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(list));
    } catch {
      // Ignore quota errors
    }
  }
}

/** Captures a mount's current calibration as a scale-normalized reusable RideTemplate. */
export function createTemplateFromMount(
  name: string,
  description: string,
  mountId: string,
  config: RidePositionConfig,
  posture: MountPosture,
  digi?: DigimonCatalogEntry
): RideTemplate {
  const refH = estimateMountRefHeight(mountId, config.mountScale, digi);
  const dirRel: Partial<Record<RideDirKey, TemplateDirRel>> = {};

  for (const dir of ALL_RIDE_DIRS) {
    const raw = config.dirOverrides?.[dir];
    if (!raw && !CARDINAL_RIDE_DIRS.includes(dir as 'up' | 'down' | 'left' | 'right')) continue;
    const adj = getResolvedDirAdjustment(config, dir);
    dirRel[dir] = {
      relX: Math.round((adj.offsetX / refH) * 1000) / 1000,
      relY: Math.round((adj.offsetY / refH) * 1000) / 1000,
      layer: adj.layer,
      ...(adj.riderScale !== undefined ? { riderScale: adj.riderScale } : {}),
      ...(adj.flipRider ? { flipRider: true } : {}),
    };
  }

  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 32);

  return {
    id: `${slug || 'custom'}-${Date.now().toString(36).slice(-4)}`,
    name: name.trim().slice(0, 40) || 'Custom Seat',
    description: description.trim().slice(0, 100) || `Derived from ${mountId}`,
    builtin: false,
    posture: config.postureOverride ?? posture,
    preset: config.preset,
    mirrorSides: config.mirrorSides !== false,
    riderScale: config.riderScale ?? getEffectiveRiderScale(mountId),
    ...(config.mountScale !== undefined ? { mountScale: config.mountScale } : {}),
    dirRel,
  };
}

/** Saves a new or updated template into the in-memory + localStorage catalog. */
export function saveRideTemplate(tpl: RideTemplate): RideTemplate[] {
  const list = [...loadRideTemplates()];
  const idx = list.findIndex((t) => t.id === tpl.id);
  if (idx >= 0) list[idx] = tpl;
  else list.push(tpl);
  persistTemplatesLocal(list);
  return list;
}

/** Deletes a non-builtin template by ID. */
export function deleteRideTemplate(templateId: string): RideTemplate[] {
  const list = loadRideTemplates().filter((t) => t.id !== templateId || t.builtin);
  persistTemplatesLocal(list);
  return list;
}

/** Denormalizes a `RideTemplate` onto any target mount ID relative to its overworld height. */
export function applyTemplateToMountConfig(
  template: RideTemplate,
  targetMountId: string,
  targetDigi?: DigimonCatalogEntry
): RidePositionConfig {
  const entry = targetDigi ?? getDigimonById(targetMountId);
  const refH = estimateMountRefHeight(targetMountId, template.mountScale, entry);
  const dirOverrides: Partial<Record<RideDirKey, RideDirAdjustment>> = {};

  for (const dir of ALL_RIDE_DIRS) {
    const rel = template.dirRel[dir];
    if (!rel) continue;
    dirOverrides[dir] = {
      offsetX: Math.max(-48, Math.min(48, Math.round(rel.relX * refH))),
      offsetY: Math.max(-48, Math.min(48, Math.round(rel.relY * refH))),
      layer: rel.layer,
      ...(rel.riderScale !== undefined ? { riderScale: rel.riderScale } : {}),
      ...(rel.flipRider ? { flipRider: true } : {}),
    };
  }

  return {
    version: 2,
    preset: template.preset,
    offsetX: 0,
    offsetY: 0,
    layer: 'auto',
    mirrorSides: template.mirrorSides,
    ...(template.riderScale !== undefined ? { riderScale: template.riderScale } : {}),
    postureOverride: template.posture,
    ...(template.mountScale !== undefined ? { mountScale: template.mountScale } : {}),
    status: 'draft',
    updatedAt: Date.now(),
    dirOverrides,
  };
}

/** Attempts to persist all custom/starter templates to `src/data/rideTemplates.json` via local dev API. */
export async function persistTemplatesToProject(): Promise<boolean> {
  if (typeof fetch === 'undefined') return false;
  try {
    const res = await fetch('/api/dev/save-ride-templates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ templates: loadRideTemplates() }),
    });
    const data = await res.json().catch(() => ({}));
    return Boolean(res.ok && data?.success);
  } catch {
    return false;
  }
}
