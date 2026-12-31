import {
  DIGI_CELESTIA_CITADEL,
  DIGI_FROST_PALACE,
  DIGI_INFERNO_CITADEL,
  DIGI_PLAZA_CONSOLE,
  DIGI_YGGDRASIL,
  DIGI_ZEPHYR_CITADEL,
} from './digiMap';
import { GENERATED_SKY_RIDE_IDS, GENERATED_SURF_RIDE_IDS } from './generatedDigimonBridge';
import { LIVE3D_SKY_RIDE_IDS, LIVE3D_SURF_RIDE_IDS } from './live3dDigimonBridge';

export type RideClass = 'sky' | 'surf' | 'charge';

/**
 * Pokémon, Classic DS Digimon, Digimon_HD, and manual-roster Digimon capable of Sky Soar
 * (soaring freely over trees, water, waterfalls, cliffs, fences, and decorative props — matching Latios).
 *
 * Visually audited across all 138 Digimon (front, back, and side views) so every winged Digimon
 * shares Latios's flight traversal. Generated manifest Digimon are read dynamically from
 * `GENERATED_SKY_RIDE_IDS` (`digimonManifest.json`).
 */
export const STATIC_SKY_RIDE_IDS: ReadonlySet<string> = new Set([
  // ── Flying / Soaring Pokémon ──
  'rayquaza',
  'lunala',
  'giratina',
  'reshiram',
  'zekrom',
  'charizard',
  'celebi',
  'lugia',
  'kyurem',
  'salamence',
  'latios',
  'latias',
  'mewtwo',
  'darkrai',
  'necrozma',
  'eternatus',

  // ── Classic DS & Digimon_HD Sky / Winged Digimon ──
  'wargreymon',
  'omnimon',
  'gallantmon',
  'gallantmon_cm',
  'imp_fighter',
  'imp_dragon',
  'imp_paladin',
  'black_imp',
  'imperialdramon',
  'imperialdramonpm',
  'beelzemon',
  'seraphimon',
  'phoenixmon',
  'herculeskabuterimon',
  'malomyotismon',
  'venommyotismon',
  'azulongmon',
  'zhuqiaomon',
  'belphemon',
  'guardiangemon',
  'valkyrimon',
  'varodurumon',
  'crossmon',
  'eaglemon',
  'chronomon_dm',
  'chronomon',
  'darkdramon',
  'dorugoramon',
  'rizegreymon',
  'ophanimon',
  'ravemon',
  'ulforceveedramon',
  'alphamon',
  'dynasmon',
  'crusadermon',
  'shoutmon_ex6',
  'ignisdramon',

  // ── Manual 3-Sheet Roster Winged Digimon ──
  'vortexdramon',
  'vortexdramon_x',
  'fivedramon',
  'plusiamon',
  'holloknightmon',
  'mastenamon',
  'jupitermon_wm',
  'bryweludramon',
  'gracenovamon',
  'examon_x',
  'amaterasumon',
  'titamon_skull',
  'titamon_skull_3d',
  'jesmon_x',
  'jesmon_x_3d',
  'mazagamon',
  'vamdramon',
  'megidramon_x',
  'karatiamon',
  'vexatiamon_berserker',
]);

export const STATIC_SURF_RIDE_IDS: ReadonlySet<string> = new Set([
  'kyogre',
  'palkia',
  'samurott',
  'empoleon',
  'urshifu',
  'gyarados',
  'neptunemon',
  'leviamon',
  'vikemon',
]);

/** Resolves the Poké/Digi Ride traversal class for any Pokémon or Digimon ID. */
export function resolveRideClass(companionId?: string | null): RideClass {
  const fid = (companionId ?? '').trim().toLowerCase();
  if (!fid) return 'charge';
  if (
    GENERATED_SKY_RIDE_IDS.has(fid) ||
    LIVE3D_SKY_RIDE_IDS.has(fid) ||
    STATIC_SKY_RIDE_IDS.has(fid)
  ) {
    return 'sky';
  }
  if (
    GENERATED_SURF_RIDE_IDS.has(fid) ||
    LIVE3D_SURF_RIDE_IDS.has(fid) ||
    STATIC_SURF_RIDE_IDS.has(fid)
  ) {
    return 'surf';
  }
  return 'charge';
}

const DIGI_SOLID_SKY_LANDMARKS = [
  DIGI_YGGDRASIL,
  DIGI_PLAZA_CONSOLE,
  DIGI_CELESTIA_CITADEL,
  DIGI_FROST_PALACE,
  DIGI_INFERNO_CITADEL,
  DIGI_ZEPHYR_CITADEL,
] as const;

/**
 * Returns true if `(x, y)` on File Island (`/digimon`) is occupied by one of the 6 major
 * interactive monumental structures (Yggdrasil trunk, DigiDex Console, or the 4 Citadels)
 * that remain solid even during Sky Soar so approach interactions stay clean.
 * All trees, rocks, water, waterfalls, lava, cliffs, moats, and scenic props remain soarable.
 */
export function isDigiMajorStructureTile(x: number, y: number): boolean {
  for (const s of DIGI_SOLID_SKY_LANDMARKS) {
    if (x >= s.x && x < s.x + s.w && y >= s.y && y < s.y + s.h) {
      return true;
    }
  }
  return false;
}
