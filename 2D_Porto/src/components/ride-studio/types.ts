import type { DigimonCatalogEntry } from '../../engine/digimonCatalog';
import type { MountPosture } from '../../engine/mountRigConfig';
import type { RideDirKey, RideLayerMode, RidePositionConfig, RideSeatPreset } from '../../engine/playerAppearanceConfig';

export type ViewMode = 'single' | 'quad' | 'octa' | 'sandbox';
export type DirMode = '4d' | '8d';
export type EditMode = 'mount' | 'hero';
export type RosterTab = 'saved' | 'digimon' | 'pokemon';
export type RosterStatusFilter =
  | 'all'
  | 'onmap'
  | 'uncalibrated'
  | 'custom'
  | 'verified'
  | 'warnings'
  | 'recent'
  | 'favorites';
export type RosterPostureFilter = 'all' | 'shoulder' | 'saddle' | 'pillion' | 'aura-platform';
export type RosterSort = 'dex' | 'name' | 'stage' | 'edited' | 'status';
export type RosterViewStyle = 'card' | 'compact';
export type InspectorSectionId =
  | 'seat'
  | 'scale'
  | 'posture'
  | 'mount'
  | 'walk'
  | 'check'
  | 'templates'
  | 'io';

export interface MountItem {
  id: string;
  name: string;
  dexNo: number;
  stageOrder: number;
  entry?: DigimonCatalogEntry;
  subtitle: string;
  defaultPosture: MountPosture;
  haystack: string;
}

export interface ValidationIssue {
  id: string;
  dir: RideDirKey;
  code: 'head-overlap' | 'floating' | 'out-of-bounds' | 'unset-direction';
  severity: 'error' | 'warn' | 'info';
  message: string;
}

export interface HistoryEntry {
  id: number;
  label: string;
  mountId: string;
  dir?: RideDirKey;
  prev: RidePositionConfig | null;
  next: RidePositionConfig | null;
  timestamp: number;
}

export interface TemplateDirRel {
  relX: number;
  relY: number;
  layer: RideLayerMode;
  riderScale?: number;
  flipRider?: boolean;
}

export interface RideTemplate {
  id: string;
  name: string;
  description: string;
  builtin?: boolean;
  posture: MountPosture;
  preset: RideSeatPreset;
  mirrorSides: boolean;
  riderScale?: number;
  mountScale?: number;
  dirRel: Partial<Record<RideDirKey, TemplateDirRel>>;
}

export interface RuntimeMountMetrics {
  coreTopOffset: number;
  coreDrawW: number;
  coreDrawH: number;
}
