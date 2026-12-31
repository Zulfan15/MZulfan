import type { DigimonCatalogEntry } from '../../engine/digimonCatalog';
import type { DigimonDexProfile } from '../../engine/digimonDexData';

export type DexStageMode = 'battle' | 'walk' | 'compare';
export type DexTab = 'data' | 'stats' | 'compare' | 'tune';
export type DexDirMode = '4d' | '8d';
export type DexSort = 'dex' | 'name' | 'pwr' | 'atk' | 'spd' | 'scan' | 'size';
export type DexZoneFilter = 'all' | 'flame' | 'cyber' | 'aqua' | 'holy' | 'plaza';
export type DexSpecialFilter =
  | 'all'
  | 'onmap'
  | 'fav'
  | 'squad'
  | 'custom'
  | 'seat'
  | 'mastered'
  | 'unscanned';
export type DexViewStyle = 'card' | 'compact';

export interface DigiInspectDetail {
  id?: string;
  subType?: string;
  x?: number;
  y?: number;
  name?: string;
  customDialogue?: string;
  mode?: 'inspect' | 'roster';
}

export interface DexItem {
  entry: DigimonCatalogEntry;
  dexNo: string;
  index: number;
  profile: DigimonDexProfile;
  defaultHeight: number;
  haystack: string;
}
