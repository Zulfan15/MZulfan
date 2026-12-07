/**
 * Build & Integrity Smoke Verification Script (`npm run verify`)
 * Checks:
 *  1. `src/data/profile.yaml` validates cleanly against ProfileSchema (Zod).
 *  2. All 6 world layout JSON files in `src/data/` parse cleanly and Town bounds hold.
 *  3. All PMD Pokémon entries & Hero Male sprite exist in `public/`.
 *  4. Every page route under `src/pages/` is registered in `placesRegistry.ts`.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { parse } from 'yaml';
import { ProfileSchema, type Critter } from '../src/lib/schema';
import { ROUTE_PLACE_NAMES } from '../src/lib/placesRegistry';
import { PMD_POKEMON_CONFIGS } from '../src/engine/pokemonPMDAnimator';
import { COMPANIONS } from '../src/engine/pokemonCompanions';
import { DIGIMON_CATALOG } from '../src/engine/digimonCatalog';
import { HERO_SPRITE_URL } from '../src/engine/heroSprite';
import { CHARACTER_NPC_CATALOG } from '../src/engine/npcCharacterSprites';
import {
  MOON_PHASE_ORDER,
  detectRealMoonPhase,
  getFollowerNightLight,
  getMoonPhaseProfile,
  getNextMoonPhase,
  isValidMoonPhase,
  normalizeNightLamp,
} from '../src/engine/core/nightLighting';
import { createTownMap } from '../src/engine/map';
import { hasPokemonItemIcon } from '../src/game/pokemonItemIcons';
import {
  buildXMenuSaveReport,
  computeXMenuGridNextIndex,
  formatXMenuTelemetry,
  getCleanPlaceLabel,
} from '../src/engine/ui/xMenuHelpers';
import {
  CRITTER_HABITAT_META,
  GYM_BADGE_ICON_KEYS,
  STAMP_ICON_KEYS,
  STAMP_RALLY_MILESTONES,
  computeTrainerCardRank,
  filterDexCritters,
  getBadgeShineRank,
  getRouteFlyCoords,
} from '../src/game/passportDexHelpers';
import {
  HUD_ICON_KEYS,
  POKENAV_TAB_ICON_KEYS,
  filterAndRankPokenavItems,
  formatHudAtmosphereTag,
  formatPokenavActionBadge,
  getPartySlotHealthState,
  parsePokenavQuery,
} from '../src/game/pokenavHelpers';
import { buildPaletteItems } from '../src/lib/paletteCatalog';
import {
  DAYCARE_EGG_CATALOG,
  DAYCARE_TREATS,
  MAYA_FRIENDLY_TRAINER_ID,
  MAYA_MASTER_TRAINER_ID,
  buildMayaSparTrainer,
  evaluateBreedingCompatibility,
  getDayCarePerks,
  getDayCareRank,
  getEggHatchStageMessage,
} from '../src/game/neighbourDaycare';
import { MOVES_DB, getTownZoneAt } from '../src/game/pokemonRpgData';
import { findPath } from '../src/engine/pathfinding';
import { hasCritterBattleSprite, resolvePmdSpeciesId } from '../src/game/critterArt';
import { hasPokemonMiniSprite } from '../src/game/pokemonSpriteHelper';
import {
  EON_LOUNGE_BP_REWARD,
  EON_LOUNGE_TRAINER_ID,
  LOUNGE_SKY_VIEWS,
  SPIRE_FLOORS,
  SPIRE_FLOOR_TRAINER_PREFIX,
  SPIRE_OVERCLOCK_TRAINER_PREFIX,
  SWARM_HUNT_DESTINATIONS,
  buildLatiosEonSparTrainer,
  buildSpireFloorTrainer,
  buildSpireOverclockTrainer,
  evaluateLeadRotomSynergy,
  getDailyVipGiftSpec,
  getLoungeVipRank,
  getSwarmHuntDestination,
  rollTelescopeSkyCapsule,
} from '../src/game/towerSystems';
import {
  ARCADE_PLUSH_CATALOG,
  DEOXYS_COSMIC_BP_REWARD,
  DEOXYS_COSMIC_COIN_REWARD,
  DEOXYS_COSMIC_TRAINER_ID,
  SECRET_POSTER_REWARD_COINS,
  SLOT_SYMBOLS,
  VIP_CLAW_COST_COINS,
  buildDeoxysCosmicBattleTrainer,
  computeDiscountedPrizeCost,
  evaluateSlotSpin,
  getArcadeRank,
} from '../src/game/arcadeRewards';
import { ARCADE_COLLISION, ARCADE_COLS, ARCADE_PROPS, ARCADE_ROWS, ARCADE_SPAWN } from '../src/engine/arcadeScene';
import { SPECIES_TYPING_MAP } from '../src/game/pokemonTypeChart';

const root = process.cwd();
let errors = 0;

function fail(msg: string) {
  console.error(`❌ ${msg}`);
  errors++;
}

// 1. Validate profile.yaml
let profileCritters: Critter[] = [];
try {
  const rawYaml = parse(readFileSync(resolve(root, 'src/data/profile.yaml'), 'utf8'));
  const parsed = ProfileSchema.safeParse(rawYaml);
  if (!parsed.success) {
    fail(`profile.yaml Zod error: ${parsed.error.issues.map((i) => i.message).join(', ')}`);
  } else {
    profileCritters = parsed.data.critters;
    console.log(`✅ profile.yaml valid (${parsed.data.missions.length} missions)`);
  }
} catch (err) {
  fail(`Cannot parse profile.yaml: ${String(err)}`);
}

// 2. Validate all 6 world layout JSON files
const layoutSpecs = [
  { file: 'townLayout.json', checkBounds: true, maxW: 100, maxH: 100 },
  { file: 'digimonLayout.json', checkBounds: false, maxW: 0, maxH: 0 },
  { file: 'kingdomLayout.json', checkBounds: false, maxW: 0, maxH: 0 },
  { file: 'harbourLayout.json', checkBounds: false, maxW: 0, maxH: 0 },
  { file: 'skyCastleLayout.json', checkBounds: false, maxW: 0, maxH: 0 },
  { file: 'darkCastleLayout.json', checkBounds: false, maxW: 0, maxH: 0 },
];

for (const spec of layoutSpecs) {
  try {
    const layout = JSON.parse(readFileSync(resolve(root, 'src/data', spec.file), 'utf8'));
    const buildings = Array.isArray(layout.buildings) ? layout.buildings : [];
    if (spec.checkBounds) {
      for (const b of buildings) {
        if (b.hidden) continue;
        if (b.x < 0 || b.y < 0 || b.x + (b.w || 1) > spec.maxW || b.y + (b.h || 1) > spec.maxH) {
          fail(`${spec.file}: "${b.id}" out of bounds (x=${b.x}, y=${b.y}, w=${b.w}, h=${b.h})`);
        }
      }
    }
    console.log(`✅ ${spec.file} valid (${buildings.length} entries)`);
  } catch (err) {
    fail(`Cannot validate ${spec.file}: ${String(err)}`);
  }
}

// 3. Validate PMD asset paths, Companion sync, and Hero Male sprite
let assetCount = 0;
for (const [id, cfg] of Object.entries(PMD_POKEMON_CONFIGS)) {
  const specs = [cfg.idle, cfg.walk, cfg.shoot, cfg.attack, cfg.rearUp].filter(Boolean);
  for (const spec of specs) {
    const rel = decodeURIComponent(spec!.src.replace(/^\//, ''));
    const full = resolve(root, 'public', rel);
    if (!existsSync(full)) {
      fail(`Missing PMD PNG for "${id}": ${full}`);
    } else {
      assetCount++;
    }
  }
}

const heroRel = decodeURIComponent(HERO_SPRITE_URL.replace(/^\//, ''));
const heroFull = resolve(root, 'public', heroRel);
if (!existsSync(heroFull)) {
  fail(`Missing Hero Male sprite sheet: ${heroFull}`);
} else {
  console.log(`✅ Hero Male sprite verified (${heroRel})`);
}

let npcCharCount = 0;
for (const npc of CHARACTER_NPC_CATALOG) {
  const rel = decodeURIComponent(npc.url.replace(/^\//, ''));
  const full = resolve(root, 'public', rel);
  if (!existsSync(full)) {
    fail(`Missing Character NPC sprite "${npc.id}": ${full}`);
  } else {
    npcCharCount++;
  }
}
console.log(`✅ Character NPC assets verified (${npcCharCount}/${CHARACTER_NPC_CATALOG.length} sprite sheets)`);

console.log(`✅ PMD Assets verified (${Object.keys(PMD_POKEMON_CONFIGS).length} Pokémon, ${assetCount} sprite sheets)`);
console.log(`✅ Companions catalog loaded (${COMPANIONS.length} companions)`);

let digiCount = 0;
for (const entry of DIGIMON_CATALOG) {
  if (!entry.spriteSheetUrl) {
    fail(`Digimon "${entry.id}" has empty spriteSheetUrl`);
    continue;
  }
  const rel = decodeURIComponent(entry.spriteSheetUrl.replace(/^\//, ''));
  const full = resolve(root, 'public', rel);
  if (!existsSync(full)) {
    fail(`Missing Digimon sprite sheet for "${entry.id}": ${full}`);
  } else {
    digiCount++;
  }
}
console.log(`✅ Digimon catalog verified (${digiCount} sprite sheets)`);

// 4. Validate public image/sprite asset sizes (guard against >1.5 MB unoptimized assets, warn >1 MB)
function checkPublicAssetSizes(dir: string): { checked: number; warnings: number } {
  let checked = 0;
  let warnings = 0;
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      const sub = checkPublicAssetSizes(full);
      checked += sub.checked;
      warnings += sub.warnings;
    } else if (/\.(png|jpe?g|webp|gif|svg)$/i.test(entry)) {
      checked++;
      const sizeKb = Math.round(st.size / 1024);
      const rel = relative(resolve(root, 'public'), full).replace(/\\/g, '/');
      if (st.size > 1536 * 1024) {
        fail(`Oversized image asset (>1.5 MB): public/${rel} (${sizeKb} KB)`);
      } else if (st.size > 1024 * 1024) {
        console.warn(`⚠️  Large image asset (>1 MB): public/${rel} (${sizeKb} KB)`);
        warnings++;
      }
    }
  }
  return { checked, warnings };
}

const sizeReport = checkPublicAssetSizes(resolve(root, 'public'));
console.log(`✅ Public image sizes verified (${sizeReport.checked} images checked, ${sizeReport.warnings} >1 MB warnings)`);

// 5. Validate all Astro page routes are registered in placesRegistry
function collectAstroPages(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      out.push(...collectAstroPages(full));
    } else if (entry.endsWith('.astro')) {
      out.push(full);
    }
  }
  return out;
}

const pagesDir = resolve(root, 'src/pages');
const pageFiles = collectAstroPages(pagesDir);
for (const pf of pageFiles) {
  const rel = relative(pagesDir, pf).replace(/\\/g, '/').replace(/\.astro$/, '');
  const route = rel === 'index' ? '/' : rel.endsWith('/index') ? `/${rel.slice(0, -6)}` : `/${rel}`;
  if (!ROUTE_PLACE_NAMES[route.toLowerCase()]) {
    fail(`Unregistered page route "${route}" (${rel}.astro) — add it to src/lib/placesRegistry.ts`);
  }
}
console.log(`✅ Places registry verified (${pageFiles.length} Astro routes registered)`);

// 6. Validate Night Mode & Lunar Lighting helpers
for (const phaseId of MOON_PHASE_ORDER) {
  const profile = getMoonPhaseProfile(phaseId);
  if (profile.darknessAlpha < 0.5 || profile.darknessAlpha > 0.72) {
    fail(`Moon phase "${phaseId}" darknessAlpha out of range (${profile.darknessAlpha})`);
  }
  if (profile.shinyBonusMult < 1.5) {
    fail(`Moon phase "${phaseId}" shinyBonusMult too low (${profile.shinyBonusMult})`);
  }
}

let cycled = MOON_PHASE_ORDER[0];
for (let i = 0; i < MOON_PHASE_ORDER.length; i++) {
  cycled = getNextMoonPhase(cycled);
}
if (cycled !== MOON_PHASE_ORDER[0]) {
  fail(`getNextMoonPhase did not complete full 5-phase loop (got "${cycled}")`);
}

if (!isValidMoonPhase(detectRealMoonPhase())) {
  fail('detectRealMoonPhase() returned invalid MoonPhaseId');
}

const normLamp = normalizeNightLamp({ x: 10, y: 10, radius: 64, color: 'magenta' });
if (normLamp.cutoutRadius > 42 || normLamp.glazeAlpha > 0.25) {
  fail(
    `normalizeNightLamp failed neon-blob guard (cutoutRadius=${normLamp.cutoutRadius}, glazeAlpha=${normLamp.glazeAlpha})`
  );
}

const reshiramLight = getFollowerNightLight('reshiram', 'Reshiram');
const pikachuLight = getFollowerNightLight('pikachu', 'Pikachu');
const lunalaLight = getFollowerNightLight('lunala', 'Lunala');
if (
  reshiramLight?.label !== 'Ember Glow' ||
  pikachuLight?.label !== 'Volt Spark' ||
  lunalaLight?.label !== 'Starlight Aura'
) {
  fail(
    `Follower night light mismatch: reshiram=${reshiramLight?.label}, pikachu=${pikachuLight?.label}, lunala=${lunalaLight?.label}`
  );
}

const townMapCheck = createTownMap({} as never);
const lugiaOceanLamps = townMapCheck.lamps.filter((l) => l.x <= 7 && l.y >= 30 && l.y <= 45);
if (lugiaOceanLamps.length > 0) {
  fail(`Found ${lugiaOceanLamps.length} lamp(s) floating in west ocean over Lugia`);
}

console.log(
  `✅ Night Mode & Lunar Lighting verified (${MOON_PHASE_ORDER.length} moon phases, ${townMapCheck.lamps.length} normalized town lamps)`
);

// 6b. Validate Dev Center Ceremonial Courtyard pillar clearance & symmetrical layout
const townDecs = townMapCheck.decorations || [];
const devDoorZoneCols = townDecs.filter(
  (d) => d.kind === 'spear_column' && d.x >= 40 && d.x <= 43 && d.y >= 11 && d.y <= 12
);
if (devDoorZoneCols.length > 0) {
  fail(`Found ${devDoorZoneCols.length} courtyard pillar(s) blocking Dev Center doorway (40..43, 11..12)`);
}
const expectedDevCols: Array<[number, number]> = [
  [39, 13],
  [44, 13],
  [39, 16],
  [44, 16],
];
for (const [cx, cy] of expectedDevCols) {
  const hasCol = townDecs.some((d) => d.kind === 'spear_column' && d.x === cx && d.y === cy);
  if (!hasCol) {
    fail(`Missing aligned Dev Center courtyard spear_column at (${cx}, ${cy})`);
  }
}
const clearWalkTiles: Array<[number, number]> = [
  [41, 11],
  [42, 11],
  [41, 12],
  [42, 12],
];
for (let y = 11; y <= 17; y++) {
  clearWalkTiles.push([40, y], [43, y]);
}
for (const [wx, wy] of clearWalkTiles) {
  if (townMapCheck.collision[wy * townMapCheck.w + wx] !== 0) {
    fail(`Dev Center courtyard walkway tile (${wx}, ${wy}) is blocked in collision map`);
  }
}
console.log('✅ Dev Center Ceremonial Courtyard pillar clearance & walkway symmetry verified');

// 7. Validate Pokémon DS X-Menu icons & pure helpers
const xMenuIconKeys = [
  'pokeball',
  'pokedex',
  'cmd_hub',
  'arena_crest',
  'town_map',
  'badge_case',
  'pokenav',
  'relic_scope_lens',
  'mach_bike',
  'cmd_ride',
  'cmd_skill',
  'dowsing_radar',
  'good_rod',
  'lab_diploma',
  'radio_card',
  'vinyl_disc',
  'name_tag',
  'trainer_pc',
  'poketch_watch',
  'menu_camera',
  'menu_save',
  'menu_lantern',
  'menu_tour',
  'menu_sfx',
  'menu_wrench',
];
for (const key of xMenuIconKeys) {
  if (!hasPokemonItemIcon(key)) {
    fail(`Missing X-Menu pixel icon key: "${key}"`);
  }
}

const placeChecks: Array<[string, string]> = [
  ['town', 'TOWN SQUARE'],
  ['dev', 'CASCADE DOJO'],
  ['reception', 'POKÉ CENTER'],
  ['digimon', 'DIGI-SANCTUARY'],
  ['sky-castle', 'SKY CASTLE'],
];
for (const [slug, expected] of placeChecks) {
  const actual = getCleanPlaceLabel(slug);
  if (actual !== expected) {
    fail(`getCleanPlaceLabel("${slug}") expected "${expected}", got "${actual}"`);
  }
}

if (
  computeXMenuGridNextIndex(0, 8, 2, 'right') !== 1 ||
  computeXMenuGridNextIndex(0, 8, 2, 'left') !== 7 ||
  computeXMenuGridNextIndex(0, 8, 2, 'down') !== 2 ||
  computeXMenuGridNextIndex(1, 8, 2, 'up') !== 7 ||
  computeXMenuGridNextIndex(0, 0, 2, 'down') !== -1
) {
  fail('computeXMenuGridNextIndex wrapping failed on 2-col 8-tile grid');
}

const sampleReport = buildXMenuSaveReport({
  trainerName: 'zulfan',
  place: 'dev',
  badgesCount: 5,
  dexCaught: 9,
  pokedollars: 1420,
  partnerName: 'Reshiram',
  now: new Date(2026, 0, 1, 9, 5, 3),
});
if (
  sampleReport.trainerName !== 'ZULFAN' ||
  sampleReport.locationLabel !== 'CASCADE DOJO' ||
  sampleReport.badges !== 5 ||
  sampleReport.dexCaught !== 9 ||
  sampleReport.pokedollars !== 1420 ||
  sampleReport.partnerName !== 'Reshiram' ||
  sampleReport.savedAt !== '09:05:03'
) {
  fail(`buildXMenuSaveReport mismatch: ${JSON.stringify(sampleReport)}`);
}

const sampleTele = formatXMenuTelemetry({
  trainerName: 'Zulfan',
  pokedollars: 880,
  badgesCount: 3,
  dexCaught: 7,
  atmosphere: 'night',
});
if (
  sampleTele.money !== '₽880' ||
  sampleTele.badges !== 'BDG 3/8' ||
  sampleTele.dex !== 'DEX 7/12' ||
  sampleTele.sky !== 'NIGHT'
) {
  fail(`formatXMenuTelemetry mismatch: ${JSON.stringify(sampleTele)}`);
}

console.log(`✅ Pokémon DS X-Menu verified (${xMenuIconKeys.length} pixel icons, 3-tab grid helpers & Save Report)`);

// 8. Check Trainer Case, Stamp Rally, Velvet Badge Case & Pokédex helpers
for (const [id, key] of Object.entries(STAMP_ICON_KEYS)) {
  if (!hasPokemonItemIcon(key)) {
    fail(`STAMP_ICON_KEYS['${id}'] missing pixel icon '${key}'`);
  }
}
for (const [id, key] of Object.entries(GYM_BADGE_ICON_KEYS)) {
  if (!hasPokemonItemIcon(key)) {
    fail(`GYM_BADGE_ICON_KEYS['${id}'] missing pixel icon '${key}'`);
  }
}
for (const ms of STAMP_RALLY_MILESTONES) {
  if (!hasPokemonItemIcon(ms.iconKey)) {
    fail(`STAMP_RALLY_MILESTONES['${ms.id}'] missing pixel icon '${ms.iconKey}'`);
  }
}

if (profileCritters.length !== 12) {
  fail(`Expected 12 critters in profile.yaml, got ${profileCritters.length}`);
}

for (const c of profileCritters) {
  const meta = CRITTER_HABITAT_META[c.id];
  if (!meta) {
    fail(`CRITTER_HABITAT_META missing entry for '${c.id}'`);
  } else if (
    meta.flyCoords.x < 0 ||
    meta.flyCoords.x >= 100 ||
    meta.flyCoords.y < 0 ||
    meta.flyCoords.y >= 100
  ) {
    fail(`CRITTER_HABITAT_META['${c.id}'] has out-of-bounds flyCoords (${meta.flyCoords.x}, ${meta.flyCoords.y})`);
  }
}

const zeroRank = computeTrainerCardRank({ stampsCount: 0, badgesCount: 0, caughtCount: 0, hallOfFameCount: 0 });
if (zeroRank.stars !== 0 || zeroRank.tier !== 'slate' || zeroRank.isVipRecruiter) {
  fail(`computeTrainerCardRank zero case mismatch: ${JSON.stringify(zeroRank)}`);
}
const vipRank = computeTrainerCardRank({ stampsCount: 3, badgesCount: 0, caughtCount: 0, hallOfFameCount: 0 });
if (vipRank.tier !== 'gold' || !vipRank.isVipRecruiter || vipRank.stars < 1) {
  fail(`computeTrainerCardRank 3-stamp VIP case mismatch: ${JSON.stringify(vipRank)}`);
}
const champRank = computeTrainerCardRank({ stampsCount: 5, badgesCount: 8, caughtCount: 12, hallOfFameCount: 1 });
if (champRank.stars !== 5 || champRank.tier !== 'champion') {
  fail(`computeTrainerCardRank champion case mismatch: ${JSON.stringify(champRank)}`);
}

const dexSampleSeen = ['sparkbit', 'pythorn', 'garudrake'];
const dexSampleCaught = {
  sparkbit: { shiny: true },
  pythorn: { shiny: false },
};
if (filterDexCritters(profileCritters, { status: 'shiny', seenIds: dexSampleSeen, caughtMap: dexSampleCaught }).length !== 1) {
  fail('filterDexCritters shiny filter failed');
}
if (filterDexCritters(profileCritters, { status: 'caught', seenIds: dexSampleSeen, caughtMap: dexSampleCaught }).length !== 2) {
  fail('filterDexCritters caught filter failed');
}
if (filterDexCritters(profileCritters, { status: 'unseen', seenIds: dexSampleSeen, caughtMap: dexSampleCaught }).length !== 9) {
  fail('filterDexCritters unseen filter failed');
}
if (filterDexCritters(profileCritters, { query: 'garudrake', type: 'Dragon', seenIds: dexSampleSeen, caughtMap: dexSampleCaught }).length !== 1) {
  fail('filterDexCritters query+type filter failed');
}

if (
  getBadgeShineRank(0).stars !== 0 ||
  getBadgeShineRank(40).stars !== 2 ||
  getBadgeShineRank(95).stars !== 4 ||
  getBadgeShineRank(95).label !== 'PRISTINE SHINE'
) {
  fail('getBadgeShineRank assertions failed');
}
const devFly = getRouteFlyCoords('/dev');
if (devFly.x < 0 || devFly.x >= 100 || devFly.y < 0 || devFly.y >= 100) {
  fail(`getRouteFlyCoords('/dev') out of bounds: ${JSON.stringify(devFly)}`);
}

console.log(`✅ Trainer Case & Pokédex helpers verified (5 Stamp icons, 8 Badge icons, 12 habitat specs, 5-Star rank & filters)`);

// 9. Check Top HUD Bar & PokéNav Plus Area-Navi helpers & catalog
for (const [k, iconKey] of Object.entries(HUD_ICON_KEYS)) {
  if (!hasPokemonItemIcon(iconKey)) {
    fail(`HUD_ICON_KEYS['${k}'] missing pixel icon '${iconKey}'`);
  }
}
for (const [k, iconKey] of Object.entries(POKENAV_TAB_ICON_KEYS)) {
  if (!hasPokemonItemIcon(iconKey)) {
    fail(`POKENAV_TAB_ICON_KEYS['${k}'] missing pixel icon '${iconKey}'`);
  }
}

const paletteCatalog = buildPaletteItems();
if (paletteCatalog.length < 40) {
  fail(`Expected rich palette catalog, got only ${paletteCatalog.length} entries`);
}
for (const entry of paletteCatalog) {
  if (!hasPokemonItemIcon(entry.iconKey)) {
    fail(`PaletteItem '${entry.id}' missing pixel icon '${entry.iconKey}'`);
  }
  if (entry.flyCoords) {
    if (
      entry.flyCoords.x < 0 ||
      entry.flyCoords.x >= 100 ||
      entry.flyCoords.y < 0 ||
      entry.flyCoords.y >= 100
    ) {
      fail(`PaletteItem '${entry.id}' has out-of-bounds flyCoords (${entry.flyCoords.x}, ${entry.flyCoords.y})`);
    }
  }
}

for (const c of profileCritters) {
  if (!paletteCatalog.some((p) => p.id === `critter-${c.id}`)) {
    fail(`Palette catalog missing critter-${c.id}`);
  }
}
for (const badgeId of Object.keys(GYM_BADGE_ICON_KEYS)) {
  if (!paletteCatalog.some((p) => p.id === `badge-${badgeId}`)) {
    fail(`Palette catalog missing badge-${badgeId}`);
  }
}
for (const reqId of ['act-battle-book', 'act-badge-case', 'act-trainer-card', 'act-heal-center']) {
  if (!paletteCatalog.some((p) => p.id === reqId)) {
    fail(`Palette catalog missing '${reqId}'`);
  }
}

const qPlace = parsePokenavQuery('@lab', 'all');
const qPkmn = parsePokenavQuery('#garudrake', 'all');
const qAct = parsePokenavQuery('/night', 'all');
if (
  qPlace.filter !== 'place' ||
  qPlace.tokens[0] !== 'lab' ||
  qPkmn.filter !== 'pokemon' ||
  qPkmn.tokens[0] !== 'garudrake' ||
  qAct.filter !== 'action' ||
  qAct.tokens[0] !== 'night'
) {
  fail('parsePokenavQuery prefix assertions failed');
}

const pinnedEmptyRank = filterAndRankPokenavItems(paletteCatalog, {
  query: '',
  filter: 'all',
  pinnedIds: ['act-trainer-card'],
  recentIds: ['act-battle-book'],
});
if (
  pinnedEmptyRank[0]?.id !== 'act-trainer-card' ||
  pinnedEmptyRank[1]?.id !== 'act-battle-book'
) {
  fail('filterAndRankPokenavItems failed pinned/recent empty query ranking');
}

const garudrakeMatches = filterAndRankPokenavItems(paletteCatalog, {
  query: '#garudrake',
  filter: 'all',
});
if (!garudrakeMatches.some((item) => item.id === 'critter-garudrake')) {
  fail('filterAndRankPokenavItems failed #garudrake prefix search');
}

if (
  formatPokenavActionBadge('fly') !== 'HM02 FLY' ||
  formatPokenavActionBadge('download') !== 'PDF'
) {
  fail('formatPokenavActionBadge mismatch');
}

if (
  getPartySlotHealthState(0, 50) !== 'fainted' ||
  getPartySlotHealthState(10, 100) !== 'crit' ||
  getPartySlotHealthState(45, 100) !== 'warn' ||
  getPartySlotHealthState(90, 100) !== 'healthy'
) {
  fail('getPartySlotHealthState assertions failed');
}

if (
  formatHudAtmosphereTag('day').next !== 'sunset' ||
  formatHudAtmosphereTag('sunset').label !== 'DUSK' ||
  formatHudAtmosphereTag('night').next !== 'day'
) {
  fail('formatHudAtmosphereTag assertions failed');
}

console.log(`✅ Top HUD & PokéNav Plus verified (${paletteCatalog.length} entries, prefixes, radar coords & health pips)`);

// 10. Check Pokémon Day Care & Breeding helpers and townLayout doorway
for (const egg of DAYCARE_EGG_CATALOG) {
  if (!hasPokemonItemIcon(egg.iconKey)) {
    fail(`DAYCARE_EGG_CATALOG['${egg.speciesId}'] missing pixel icon '${egg.iconKey}'`);
  }
}
for (const tr of DAYCARE_TREATS) {
  if (!hasPokemonItemIcon(tr.key)) {
    fail(`DAYCARE_TREATS['${tr.key}'] missing pixel icon`);
  }
}

if (
  getEggHatchStageMessage(1, 40).stage !== 'ready' ||
  getEggHatchStageMessage(6, 40).stage !== 'soon' ||
  getEggHatchStageMessage(18, 40).stage !== 'moving' ||
  getEggHatchStageMessage(38, 40).stage !== 'quiet'
) {
  fail('getEggHatchStageMessage assertions failed');
}

const sampleMonA = {
  uid: 'a',
  speciesId: 'riolu',
  name: 'Riolu',
  icon: '*',
  type: 'Fighting',
  level: 10,
  xp: 0,
  maxXp: 260,
  hp: 40,
  maxHp: 40,
  friendship: 90,
  moves: ['aura_sphere'],
  color: '#2563eb',
};
const sampleMonB = {
  uid: 'b',
  speciesId: 'lucario',
  name: 'Lucario',
  icon: '*',
  type: 'Fighting',
  secondaryType: 'Steel',
  level: 18,
  xp: 0,
  maxXp: 436,
  hp: 65,
  maxHp: 65,
  friendship: 145,
  moves: ['aura_sphere'],
  color: '#2563eb',
};
const compatHigh = evaluateBreedingCompatibility(sampleMonA, sampleMonB);
if (
  compatHigh.level !== 'high' ||
  !DAYCARE_EGG_CATALOG.some((c) => c.speciesId === compatHigh.eggSpeciesId)
) {
  fail(`evaluateBreedingCompatibility high synergy failed: ${JSON.stringify(compatHigh)}`);
}

const eggKeeperRank = getDayCareRank(
  { eggsAdopted: 3, eggsHatched: 0, sparWins: 0, sparLosses: 0, masterWins: 0, groomCount: 0, teasShared: 0 },
  false
);
const eggKeeperPerks = getDayCarePerks(eggKeeperRank);
const masterRank = getDayCareRank(
  { eggsAdopted: 5, eggsHatched: 3, sparWins: 3, sparLosses: 0, masterWins: 1, groomCount: 2, teasShared: 2 },
  true
);
const masterPerks = getDayCarePerks(masterRank);
if (
  eggKeeperRank.title !== 'EGG KEEPER' ||
  eggKeeperPerks.stepDiscountPct <= 0 ||
  masterRank.title !== 'DAY CARE MASTER' ||
  !masterPerks.freeWithdrawal
) {
  fail('getDayCarePerks / getDayCareRank assertions failed');
}

try {
  const townJson = JSON.parse(readFileSync(resolve(root, 'src/data/townLayout.json'), 'utf8'));
  const villaEntry = Array.isArray(townJson.buildings)
    ? townJson.buildings.find((b: any) => b.id === 'villa')
    : null;
  if (
    !villaEntry ||
    villaEntry.link !== '/neighbour' ||
    villaEntry.doorX < 0 ||
    villaEntry.doorX >= 100 ||
    villaEntry.doorY < 0 ||
    villaEntry.doorY >= 100
  ) {
    fail(`townLayout.json villa door invalid: ${JSON.stringify(villaEntry)}`);
  }
} catch (err) {
  fail(`Failed inspecting villa in townLayout.json: ${String(err)}`);
}

const friendlySparTrainer = buildMayaSparTrainer(25, false, false);
if (
  friendlySparTrainer.id !== MAYA_FRIENDLY_TRAINER_ID ||
  friendlySparTrainer.arenaTheme !== 'meadow' ||
  friendlySparTrainer.rewardMoney !== 600 ||
  friendlySparTrainer.rewardXp !== 120 ||
  friendlySparTrainer.rewardBond !== 8 ||
  !friendlySparTrainer.skipDefeatedMark ||
  friendlySparTrainer.team.length !== 2 ||
  friendlySparTrainer.team[0].critterId !== 'lucario' ||
  friendlySparTrainer.team[0].level !== 25 ||
  friendlySparTrainer.team[1].critterId !== 'gardevoir' ||
  friendlySparTrainer.team[1].level !== 26 ||
  friendlySparTrainer.team.some((m) => !m.critterId || !PMD_POKEMON_CONFIGS[m.critterId])
) {
  fail(`buildMayaSparTrainer friendly assertion failed: ${JSON.stringify(friendlySparTrainer)}`);
}

const masterSparTrainer = buildMayaSparTrainer(25, true, true);
if (
  masterSparTrainer.id !== MAYA_MASTER_TRAINER_ID ||
  masterSparTrainer.arenaTheme !== 'colosseum' ||
  masterSparTrainer.rewardMoney !== 1100 ||
  masterSparTrainer.rewardXp !== 220 ||
  masterSparTrainer.rewardBond !== 15 ||
  !masterSparTrainer.bonusHeartScale ||
  !masterSparTrainer.skipDefeatedMark ||
  masterSparTrainer.team.length !== 3 ||
  masterSparTrainer.team[0].critterId !== 'empoleon' ||
  masterSparTrainer.team[0].level !== 26 ||
  masterSparTrainer.team[1].critterId !== 'lucario' ||
  masterSparTrainer.team[1].level !== 26 ||
  masterSparTrainer.team[2].critterId !== 'gardevoir' ||
  masterSparTrainer.team[2].level !== 27 ||
  masterSparTrainer.team.some((m) => !m.critterId || !PMD_POKEMON_CONFIGS[m.critterId])
) {
  fail(`buildMayaSparTrainer master assertion failed: ${JSON.stringify(masterSparTrainer)}`);
}

console.log('✅ Pokémon Day Care & Breeding helpers verified (6 Eggs, Treats, Perks, Compatibility, Sparring & /neighbour door)');

// 11. Validate Silph Spire & 6F Executive Sky Lounge systems
if (LOUNGE_SKY_VIEWS.length !== 4) {
  fail(`Expected 4 LOUNGE_SKY_VIEWS, got ${LOUNGE_SKY_VIEWS.length}`);
}

const eonTrainer = buildLatiosEonSparTrainer(24, true);
if (
  eonTrainer.id !== EON_LOUNGE_TRAINER_ID ||
  eonTrainer.arenaTheme !== 'cosmic' ||
  eonTrainer.rewardMoney !== 900 ||
  eonTrainer.rewardXp !== 180 ||
  eonTrainer.rewardBond !== 15 ||
  !eonTrainer.bonusHeartScale ||
  !eonTrainer.skipDefeatedMark ||
  EON_LOUNGE_BP_REWARD !== 12 ||
  eonTrainer.team.length !== 2 ||
  eonTrainer.team[0].critterId !== 'latias' ||
  eonTrainer.team[0].level !== 24 ||
  eonTrainer.team[1].critterId !== 'latios' ||
  eonTrainer.team[1].level !== 25 ||
  eonTrainer.team.some((m) => !m.critterId || !PMD_POKEMON_CONFIGS[m.critterId])
) {
  fail(`buildLatiosEonSparTrainer assertion failed: ${JSON.stringify(eonTrainer)}`);
}

const guestVipRank = getLoungeVipRank(
  { brewsServed: 0, telescopeScans: 0, sofaRests: 0, eonWins: 0, eonLosses: 0, vipGiftsClaimed: 0 },
  0,
  false,
  0
);
const maxVipRank = getLoungeVipRank(
  { brewsServed: 3, telescopeScans: 2, sofaRests: 1, eonWins: 1, eonLosses: 0, vipGiftsClaimed: 1 },
  5,
  true,
  3
);
if (guestVipRank.title !== 'SKY GUEST' || maxVipRank.title !== 'EON PENTHOUSE VIP' || maxVipRank.nextThreshold !== null) {
  fail(`getLoungeVipRank progression assertion failed: guest=${guestVipRank.title}, max=${maxVipRank.title}`);
}

const heatSyn = evaluateLeadRotomSynergy('heat', ['flamethrower', 'tackle'], MOVES_DB);
if (heatSyn.matchedCount !== 1 || heatSyn.totalAttackMoves !== 2 || !heatSyn.matchedNames.includes('Flamethrower')) {
  fail(`evaluateLeadRotomSynergy assertion failed: ${JSON.stringify(heatSyn)}`);
}

for (let seed = 0; seed < 5; seed++) {
  const drop = rollTelescopeSkyCapsule(seed);
  if (drop.money <= 0 && drop.bagGrants.length === 0) {
    fail(`rollTelescopeSkyCapsule(${seed}) yielded empty reward`);
  }
}

const vipGiftBase = getDailyVipGiftSpec(false);
const vipGiftBadge = getDailyVipGiftSpec(true);
if (
  vipGiftBase.bagGrants.some((g) => g.key === 'heart_scale') ||
  !vipGiftBadge.bagGrants.some((g) => g.key === 'heart_scale')
) {
  fail('getDailyVipGiftSpec heart_scale Stratos Badge check failed');
}

const requiredSpireSprites = [
  ...SPIRE_FLOORS.map((f) => f.speciesId),
  'lucario',
  'charizard',
  'dialga',
  'zekrom',
];
for (const spId of requiredSpireSprites) {
  if (!hasCritterBattleSprite(spId)) {
    fail(`Missing battle sprite in critterArt/PMD for Silph Spire Guardian: ${spId}`);
  }
}

for (const fl of SPIRE_FLOORS) {
  const trFirst = buildSpireFloorTrainer(fl, {
    firstClear: true,
    alreadyHadExpShare: false,
    rotomForm: 'frost',
  });
  if (
    trFirst.id !== `${SPIRE_FLOOR_TRAINER_PREFIX}${fl.floor}` ||
    !trFirst.allowRetreat ||
    !trFirst.skipDefeatedMark ||
    trFirst.arenaTheme !== (fl.floor === 5 ? 'cosmic' : 'colosseum') ||
    !trFirst.rotomBonusTypes?.includes('Ice') ||
    !trFirst.rotomBonusTypes?.includes('Psychic') ||
    trFirst.team.length !== 1 ||
    trFirst.team[0].moves?.some((mId) => !MOVES_DB[mId] || MOVES_DB[mId].power <= 0)
  ) {
    fail(`buildSpireFloorTrainer invalid spec for floor ${fl.floor}`);
  }
}

const f1First = buildSpireFloorTrainer(SPIRE_FLOORS[0], {
  firstClear: true,
  alreadyHadExpShare: false,
  rotomForm: 'base',
});
const f3FirstFresh = buildSpireFloorTrainer(SPIRE_FLOORS[2], {
  firstClear: true,
  alreadyHadExpShare: false,
  rotomForm: 'base',
});
const f3FirstDup = buildSpireFloorTrainer(SPIRE_FLOORS[2], {
  firstClear: true,
  alreadyHadExpShare: true,
  rotomForm: 'base',
});
const f5First = buildSpireFloorTrainer(SPIRE_FLOORS[4], {
  firstClear: true,
  alreadyHadExpShare: false,
  rotomForm: 'base',
});
const f5Rematch = buildSpireFloorTrainer(SPIRE_FLOORS[4], {
  firstClear: false,
  alreadyHadExpShare: true,
  rotomForm: 'base',
});
if (
  f1First.rewardMoney !== 0 ||
  f3FirstFresh.rewardMoney !== 0 ||
  f3FirstDup.rewardMoney !== 500 ||
  f5First.rewardMoney !== 1200 ||
  f5Rematch.rewardMoney !== 550
) {
  fail('buildSpireFloorTrainer rewardMoney checks failed');
}

for (const w of [1, 2, 3, 4, 5, 6, 7, 8]) {
  const { trainer: ocTrainer } = buildSpireOverclockTrainer(w, 'heat');
  if (
    ocTrainer.id !== `${SPIRE_OVERCLOCK_TRAINER_PREFIX}${w}` ||
    ocTrainer.arenaTheme !== 'cosmic' ||
    !ocTrainer.allowRetreat ||
    !ocTrainer.rotomBonusTypes?.includes('Fire') ||
    ocTrainer.team.length !== 1 ||
    ocTrainer.team[0].moves?.some((mId) => !MOVES_DB[mId] || MOVES_DB[mId].power <= 0)
  ) {
    fail(`buildSpireOverclockTrainer(${w}) assertion failed`);
  }
}

const swarmStart = { x: 65, y: 8 };
const swarmNavColl = new Uint8Array(townMapCheck.collision);
const buildingDoorSet = new Set<string>();
for (const b of townMapCheck.buildings) {
  for (const d of b.doors || []) {
    buildingDoorSet.add(`${d.x},${d.y}`);
    if (!(d.x === swarmStart.x && d.y === swarmStart.y)) {
      swarmNavColl[d.y * townMapCheck.w + d.x] = 1;
    }
  }
}

const swarmZoneIds = Object.keys(SWARM_HUNT_DESTINATIONS);
if (swarmZoneIds.length !== 6) {
  fail(`Expected 6 SWARM_HUNT_DESTINATIONS, found ${swarmZoneIds.length}`);
}
for (const zid of swarmZoneIds) {
  const dest = getSwarmHuntDestination(zid);
  const actualZone = getTownZoneAt(dest.x, dest.y).id;
  if (actualZone !== dest.zoneId) {
    fail(`Swarm destination ${zid} (${dest.x},${dest.y}) is in zone "${actualZone}" instead of "${dest.zoneId}"`);
  }
  const tileIdx = dest.y * townMapCheck.w + dest.x;
  if (townMapCheck.ground[tileIdx] !== 2) {
    fail(`Swarm destination ${zid} (${dest.x},${dest.y}) is not Tile.TALL (got ${townMapCheck.ground[tileIdx]})`);
  }
  if (townMapCheck.collision[tileIdx] !== 0) {
    fail(`Swarm destination ${zid} (${dest.x},${dest.y}) is not walkable`);
  }
  const routePath = findPath(swarmStart, { x: dest.x, y: dest.y }, swarmNavColl, townMapCheck.w, townMapCheck.h);
  if (!routePath || routePath.length === 0) {
    fail(`No obstacle-free auto-walk path from Silph Spire (${swarmStart.x},${swarmStart.y}) to ${zid} (${dest.x},${dest.y})`);
  } else {
    const crossedDoors = routePath.filter((pt) => buildingDoorSet.has(`${pt.x},${pt.y}`));
    if (crossedDoors.length > 0) {
      fail(`Swarm auto-walk path to ${zid} crosses intermediate building doors: ${JSON.stringify(crossedDoors)}`);
    }
  }
}

for (const [tx, ty] of [
  [33, 66],
  [34, 67],
]) {
  const idx = ty * townMapCheck.w + tx;
  if (townMapCheck.ground[idx] !== 2 || townMapCheck.collision[idx] !== 0) {
    fail(`Expected Route 201 tall grass (${tx}, ${ty}) to be walkable Tile.TALL`);
  }
}
const strayRoute201Dirt = townDecs.some(
  (d) => d.kind === 'dirt_patch' && d.x >= 31 && d.x <= 35 && d.y >= 64 && d.y <= 67
);
if (strayRoute201Dirt) {
  fail('Found overlapping dirt_patch inside Route 201 tall-grass glade (31..35, 64..67)');
}
for (const [wx, wy] of [
  [32, 69],
  [34, 69],
  [32, 70],
  [33, 70],
]) {
  const g = townMapCheck.ground[wy * townMapCheck.w + wx];
  if (g !== 3 && g !== 13) {
    fail(`Route 201 river cove tile (${wx}, ${wy}) expected water (3 or 13), got ${g}`);
  }
}

console.log('✅ Silph Spire Full-Screen Battle Mode, 6F Sky Lounge & 6 Swarm Auto-Walk routes verified');

// 12. Game Corner Overhaul (Icons, Slots, VIP Claw, Discounts, Deoxys 2v2 & Interior Reachability)
for (const iconKey of ['voltorb_icon', 'slot_seven', 'tm_psychic', 'tm_earthquake', 'masterball']) {
  if (!hasPokemonItemIcon(iconKey)) {
    fail(`Missing Game Corner pixel item icon "${iconKey}"`);
  }
}
if (SPECIES_TYPING_MAP.deoxys?.type !== 'Psychic') {
  fail(`Expected Deoxys typing to be Psychic, got "${SPECIES_TYPING_MAP.deoxys?.type}"`);
}
if (ARCADE_PLUSH_CATALOG.length !== 6) {
  fail(`Expected 6 ARCADE_PLUSH_CATALOG items, got ${ARCADE_PLUSH_CATALOG.length}`);
}
for (const plush of ARCADE_PLUSH_CATALOG) {
  if (!hasPokemonMiniSprite(plush.speciesId)) {
    fail(`Missing mini sprite for plush species "${plush.speciesId}"`);
  }
}
if (!hasCritterBattleSprite('porygon2') || !hasCritterBattleSprite('deoxys')) {
  fail('Missing battle sprite for Deoxys 2v2 team (porygon2 / deoxys)');
}
if (SLOT_SYMBOLS.length !== 6) {
  fail(`Expected 6 SLOT_SYMBOLS, got ${SLOT_SYMBOLS.length}`);
}
const sevenFeverEval = evaluateSlotSpin(['seven', 'seven', 'seven'], 3, 2);
if (
  !sevenFeverEval.isSevenJackpot ||
  sevenFeverEval.payout !== 120 * 3 * 2 ||
  sevenFeverEval.nextFeverSpins !== 5 ||
  sevenFeverEval.feverMultiplier !== 2
) {
  fail(`Unexpected 777 Fever slot evaluation: ${JSON.stringify(sevenFeverEval)}`);
}
const zeroSlotEval = evaluateSlotSpin(['pikachu', 'cherry', 'moon'], 1, 0);
if (zeroSlotEval.payout !== 0 || zeroSlotEval.isTriple || zeroSlotEval.isPair) {
  fail(`Expected 0 payout on mismatch spin, got ${JSON.stringify(zeroSlotEval)}`);
}
if (
  computeDiscountedPrizeCost(400, 15) !== 340 ||
  computeDiscountedPrizeCost(250, 10) !== 225 ||
  computeDiscountedPrizeCost(950, 0) !== 950
) {
  fail('Prize Counter VIP discount math failed');
}
const aceRank = getArcadeRank(
  {
    mancalaWins: 6,
    mancalaLosses: 0,
    mancalaDraws: 0,
    voltorbClears: 0,
    voltorbBestPot: 0,
    clawPlays: 0,
    clawJackpots: 0,
    slotsSpins: 0,
    slotsJackpots: 0,
    deoxysBattlesWon: 0,
  },
  true
);
if (aceRank.title !== 'ARCADE ACE' || aceRank.discountPct !== 15) {
  fail(`Expected ARCADE ACE with 15% discount, got ${JSON.stringify(aceRank)}`);
}
const deoxysTrainer = buildDeoxysCosmicBattleTrainer(22);
if (
  deoxysTrainer.id !== DEOXYS_COSMIC_TRAINER_ID ||
  deoxysTrainer.arenaTheme !== 'cosmic' ||
  deoxysTrainer.team.length !== 2 ||
  VIP_CLAW_COST_COINS !== 50 ||
  SECRET_POSTER_REWARD_COINS !== 40 ||
  DEOXYS_COSMIC_COIN_REWARD !== 120 ||
  DEOXYS_COSMIC_BP_REWARD !== 10
) {
  fail('Deoxys Cosmic 2v2 trainer spec or arcade reward constants mismatch');
}
if (resolvePmdSpeciesId(deoxysTrainer.npcSpriteId) !== 'deoxys') {
  fail(`Expected Deoxys trainer npcSpriteId to resolve to "deoxys", got "${resolvePmdSpeciesId(deoxysTrainer.npcSpriteId)}"`);
}
for (const mon of deoxysTrainer.team) {
  for (const mv of mon.moves || []) {
    if (!MOVES_DB[mv]) {
      fail(`Deoxys 2v2 teammate "${mon.name}" references unknown move "${mv}"`);
    }
  }
}
for (const [label, tx, ty] of [
  ['slot-machine', 2, 11],
  ['secret-poster', 3, 2],
] as const) {
  const path = findPath(
    { x: ARCADE_SPAWN.x, y: ARCADE_SPAWN.y },
    { x: tx, y: ty },
    ARCADE_COLLISION,
    ARCADE_COLS,
    ARCADE_ROWS
  );
  if (!path || path.length === 0) {
    fail(`Game Corner station "${label}" at (${tx}, ${ty}) is unreachable from spawn`);
  }
}
if (!ARCADE_PROPS.some((p) => p.id === 'slot-machine') || !ARCADE_PROPS.some((p) => p.id === 'secret-poster')) {
  fail('ARCADE_PROPS missing slot-machine or secret-poster');
}
console.log('✅ Game Corner overhaul (icons, 777 slots, VIP claw, discounts, Deoxys 2v2 & reachability) verified');

if (errors > 0) {
  console.error(`\n✖ Verification failed with ${errors} error(s).`);
  process.exit(1);
}
console.log('\n🎉 All Zulfan Town integrity checks passed!');
