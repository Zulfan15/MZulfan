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
import {
  createDigiMap,
  DIGI_CLIFF_STAIRS,
  DIGI_CLIFF_TILES,
  DIGI_COLS,
  DIGI_DARK_CASTLE_GATE,
  DIGI_HYDROLOGY,
  DIGI_KINGDOM_GATE,
  DIGI_MONUMENTS,
  DIGI_PLAZA_CONSOLE,
  DIGI_RETURN_GATE,
  DIGI_ROWS,
  DIGI_SKY_CASTLE_GATE,
  DIGI_SPAWN,
  DIGI_YGGDRASIL,
} from '../src/engine/digiMap';
import { Tile } from '../src/engine/types';
import {
  CELESTIA_COLLISION,
  CELESTIA_COLS,
  CELESTIA_PROPS,
  CELESTIA_ROWS,
  CELESTIA_SPAWN,
} from '../src/engine/digi/celestiaScene';
import {
  FROSTSPIRE_COLLISION,
  FROSTSPIRE_COLS,
  FROSTSPIRE_PROPS,
  FROSTSPIRE_ROWS,
  FROSTSPIRE_SPAWN,
} from '../src/engine/digi/frostspireScene';
import { getDigiInteriorConfig, isDigiInteriorScene } from '../src/engine/digi/digiInteriorsRegistry';
import {
  CELESTIA_PILGRIMAGE_CITADELS,
  CELESTIA_RELIC_CHARMS,
  CELESTIA_SHOP_ITEMS,
  getCelestiaOracleRank,
  loadCelestiaState,
} from '../src/engine/digi/digiInteriorShared';
import {
  FROSTSPIRE_PILGRIMAGE_CITADELS,
  FROSTSPIRE_RELIC_CHARMS,
  FROSTSPIRE_SHOP_ITEMS,
  getFrostspireSentinelRank,
  loadFrostspireState,
} from '../src/engine/digi/frostspireState';
import { COMPANIONS } from '../src/engine/pokemonCompanions';
import { DIGIMON_CATALOG } from '../src/engine/digimonCatalog';
import { GENERATED_DIGIMON_SPECS } from '../src/engine/generatedDigimonBridge';
import {
  GASPIRITAMON_ASSET_FILES,
  GASPIRITAMON_DEFAULT_ASSET_BASE,
} from '../src/characters/roster/gaspiritamon/gaspiritamon.assets';
import {
  GASPIRITAMON_BATTLE_RECTS,
  GASPIRITAMON_ICON_RECT,
  GASPIRITAMON_IDLE_RECTS_BY_DIR,
  walkCell as gaspiritaWalkCell,
} from '../src/characters/roster/gaspiritamon/gaspiritamon.frames';
import {
  SAKUYAMON_X_ASSET_FILES,
  SAKUYAMON_X_DEFAULT_ASSET_BASE,
} from '../src/characters/roster/sakuyamon_x/sakuyamon_x.assets';
import {
  SAKUYAMON_X_BATTLE_RECTS,
  SAKUYAMON_X_ICON_RECT,
  SAKUYAMON_X_IDLE_RECTS_BY_DIR,
  walkCell as sakuyamonXWalkCell,
} from '../src/characters/roster/sakuyamon_x/sakuyamon_x.frames';
import {
  HOLLOKNIGHTMON_ASSET_FILES,
  HOLLOKNIGHTMON_DEFAULT_ASSET_BASE,
} from '../src/characters/roster/holloknightmon/holloknightmon.assets';
import {
  HOLLOKNIGHTMON_BATTLE_RECTS,
  HOLLOKNIGHTMON_ICON_RECT,
  HOLLOKNIGHTMON_IDLE_RECTS_BY_DIR,
  walkCell as holloknightmonWalkCell,
} from '../src/characters/roster/holloknightmon/holloknightmon.frames';
import {
  JESMON_X_ASSET_FILES,
  JESMON_X_DEFAULT_ASSET_BASE,
} from '../src/characters/roster/jesmon_x/jesmon_x.assets';
import {
  JESMON_X_BATTLE_RECTS,
  JESMON_X_ICON_RECT,
  JESMON_X_IDLE_RECTS_BY_DIR,
  walkCell as jesmonXWalkCell,
} from '../src/characters/roster/jesmon_x/jesmon_x.frames';
import {
  MASTENAMON_ASSET_FILES,
  MASTENAMON_DEFAULT_ASSET_BASE,
} from '../src/characters/roster/mastenamon/mastenamon.assets';
import {
  MASTENAMON_BATTLE_RECTS,
  MASTENAMON_ICON_RECT,
  MASTENAMON_IDLE_RECTS_BY_DIR,
  walkCell as mastenamonWalkCell,
} from '../src/characters/roster/mastenamon/mastenamon.frames';
import {
  MAZAGAMON_ASSET_FILES,
  MAZAGAMON_DEFAULT_ASSET_BASE,
} from '../src/characters/roster/mazagamon/mazagamon.assets';
import {
  MAZAGAMON_BATTLE_RECTS,
  MAZAGAMON_ICON_RECT,
  MAZAGAMON_IDLE_RECTS_BY_DIR,
  walkCell as mazagamonWalkCell,
} from '../src/characters/roster/mazagamon/mazagamon.frames';
import {
  RAGNALOARDMON_ASSET_FILES,
  RAGNALOARDMON_DEFAULT_ASSET_BASE,
} from '../src/characters/roster/ragnaloardmon/ragnaloardmon.assets';
import {
  RAGNALOARDMON_BATTLE_RECTS,
  RAGNALOARDMON_ICON_RECT,
  RAGNALOARDMON_IDLE_RECTS_BY_DIR,
  walkCell as ragnaloardmonWalkCell,
} from '../src/characters/roster/ragnaloardmon/ragnaloardmon.frames';
import {
  FIVEDRAMON_ASSET_FILES,
  FIVEDRAMON_DEFAULT_ASSET_BASE,
} from '../src/characters/roster/fivedramon/fivedramon.assets';
import {
  FIVEDRAMON_BATTLE_RECTS,
  FIVEDRAMON_ICON_RECT,
  FIVEDRAMON_IDLE_RECTS_BY_DIR,
  walkCell as fivedramonWalkCell,
} from '../src/characters/roster/fivedramon/fivedramon.frames';
import {
  VAMDRAMON_ASSET_FILES,
  VAMDRAMON_DEFAULT_ASSET_BASE,
} from '../src/characters/roster/vamdramon/vamdramon.assets';
import {
  VAMDRAMON_BATTLE_RECTS,
  VAMDRAMON_ICON_RECT,
  VAMDRAMON_IDLE_RECTS_BY_DIR,
  walkCell as vamdramonWalkCell,
} from '../src/characters/roster/vamdramon/vamdramon.frames';
import {
  POWERNAMON_ASSET_FILES,
  POWERNAMON_DEFAULT_ASSET_BASE,
} from '../src/characters/roster/powernamon/powernamon.assets';
import {
  POWERNAMON_BATTLE_RECTS,
  POWERNAMON_ICON_RECT,
  POWERNAMON_IDLE_RECTS_BY_DIR,
  walkCell as powernamonWalkCell,
} from '../src/characters/roster/powernamon/powernamon.frames';
import {
  AMATERASUMON_ASSET_FILES,
  AMATERASUMON_DEFAULT_ASSET_BASE,
} from '../src/characters/roster/amaterasumon/amaterasumon.assets';
import {
  AMATERASUMON_BATTLE_RECTS,
  AMATERASUMON_ICON_RECT,
  AMATERASUMON_IDLE_RECTS_BY_DIR,
  walkCell as amaterasumonWalkCell,
} from '../src/characters/roster/amaterasumon/amaterasumon.frames';
import {
  BRYWELUDRAMON_ASSET_FILES,
  BRYWELUDRAMON_DEFAULT_ASSET_BASE,
} from '../src/characters/roster/bryweludramon/bryweludramon.assets';
import {
  BRYWELUDRAMON_BATTLE_RECTS,
  BRYWELUDRAMON_ICON_RECT,
  BRYWELUDRAMON_IDLE_RECTS_BY_DIR,
  walkCell as bryweludramonWalkCell,
} from '../src/characters/roster/bryweludramon/bryweludramon.frames';
import {
  CRANIAMON_X_ASSET_FILES,
  CRANIAMON_X_DEFAULT_ASSET_BASE,
} from '../src/characters/roster/craniamon_x/craniamon_x.assets';
import {
  CRANIAMON_X_BATTLE_RECTS,
  CRANIAMON_X_ICON_RECT,
  CRANIAMON_X_IDLE_RECTS_BY_DIR,
  walkCell as craniamonXWalkCell,
} from '../src/characters/roster/craniamon_x/craniamon_x.frames';
import {
  EXAMON_X_ASSET_FILES,
  EXAMON_X_DEFAULT_ASSET_BASE,
} from '../src/characters/roster/examon_x/examon_x.assets';
import {
  EXAMON_X_BATTLE_RECTS,
  EXAMON_X_ICON_RECT,
  EXAMON_X_IDLE_RECTS_BY_DIR,
  walkCell as examonXWalkCell,
} from '../src/characters/roster/examon_x/examon_x.frames';
import {
  FANGLONGMON_RM_ASSET_FILES,
  FANGLONGMON_RM_DEFAULT_ASSET_BASE,
} from '../src/characters/roster/fanglongmon_rm/fanglongmon_rm.assets';
import {
  FANGLONGMON_RM_BATTLE_RECTS,
  FANGLONGMON_RM_ICON_RECT,
  FANGLONGMON_RM_IDLE_RECTS_BY_DIR,
  walkCell as fanglongmonRmWalkCell,
} from '../src/characters/roster/fanglongmon_rm/fanglongmon_rm.frames';
import {
  GRACENOVAMON_ASSET_FILES,
  GRACENOVAMON_DEFAULT_ASSET_BASE,
} from '../src/characters/roster/gracenovamon/gracenovamon.assets';
import {
  GRACENOVAMON_BATTLE_RECTS,
  GRACENOVAMON_ICON_RECT,
  GRACENOVAMON_IDLE_RECTS_BY_DIR,
  walkCell as graceNovamonWalkCell,
} from '../src/characters/roster/gracenovamon/gracenovamon.frames';
import {
  KENTAUROSMON_X_ASSET_FILES,
  KENTAUROSMON_X_DEFAULT_ASSET_BASE,
} from '../src/characters/roster/kentaurosmon_x/kentaurosmon_x.assets';
import {
  KENTAUROSMON_X_BATTLE_RECTS,
  KENTAUROSMON_X_ICON_RECT,
  KENTAUROSMON_X_IDLE_RECTS_BY_DIR,
  walkCell as kentaurosmonXWalkCell,
} from '../src/characters/roster/kentaurosmon_x/kentaurosmon_x.frames';
import {
  VORTEXDRAMON_ASSET_FILES,
  VORTEXDRAMON_DEFAULT_ASSET_BASE,
} from '../src/characters/roster/vortexdramon/vortexdramon.assets';
import {
  VORTEXDRAMON_BATTLE_RECTS,
  VORTEXDRAMON_ICON_RECT,
  VORTEXDRAMON_IDLE_RECTS_BY_DIR,
  walkCell as vortexdramonWalkCell,
} from '../src/characters/roster/vortexdramon/vortexdramon.frames';
import {
  TITAMON_SKULL_ASSET_FILES,
  TITAMON_SKULL_DEFAULT_ASSET_BASE,
} from '../src/characters/roster/titamon_skull/titamon_skull.assets';
import {
  TITAMON_SKULL_BATTLE_RECTS,
  TITAMON_SKULL_ICON_RECT,
  TITAMON_SKULL_IDLE_RECTS_BY_DIR,
  walkCell as titamonSkullWalkCell,
} from '../src/characters/roster/titamon_skull/titamon_skull.frames';
import {
  GAMMAMON_ASSET_FILES,
  GAMMAMON_DEFAULT_ASSET_BASE,
} from '../src/characters/roster/gammamon/gammamon.assets';
import {
  GAMMAMON_BATTLE_RECTS,
  GAMMAMON_ICON_RECT,
  GAMMAMON_IDLE_RECTS_BY_DIR,
  walkCell as gammamonWalkCell,
} from '../src/characters/roster/gammamon/gammamon.frames';
import {
  SHOGUN_ALPHAMON_ASSET_FILES,
  SHOGUN_ALPHAMON_DEFAULT_ASSET_BASE,
} from '../src/characters/roster/shogun_alphamon/shogun_alphamon.assets';
import {
  SHOGUN_ALPHAMON_BATTLE_RECTS,
  SHOGUN_ALPHAMON_ICON_RECT,
  SHOGUN_ALPHAMON_IDLE_RECTS_BY_DIR,
  walkCell as shogunAlphamonWalkCell,
} from '../src/characters/roster/shogun_alphamon/shogun_alphamon.frames';
import {
  PLUSIAMON_ASSET_FILES,
  PLUSIAMON_DEFAULT_ASSET_BASE,
} from '../src/characters/roster/plusiamon/plusiamon.assets';
import {
  PLUSIAMON_BATTLE_RECTS,
  PLUSIAMON_ICON_RECT,
  PLUSIAMON_IDLE_RECTS_BY_DIR,
  walkCell as plusiamonWalkCell,
} from '../src/characters/roster/plusiamon/plusiamon.frames';
import {
  JUPITERMON_WM_ASSET_FILES,
  JUPITERMON_WM_DEFAULT_ASSET_BASE,
} from '../src/characters/roster/jupitermon_wm/jupitermon_wm.assets';
import {
  JUPITERMON_WM_BATTLE_RECTS,
  JUPITERMON_WM_ICON_RECT,
  JUPITERMON_WM_IDLE_RECTS_BY_DIR,
  walkCell as jupitermonWmWalkCell,
} from '../src/characters/roster/jupitermon_wm/jupitermon_wm.frames';
import {
  KARATIAMON_ASSET_FILES,
  KARATIAMON_DEFAULT_ASSET_BASE,
} from '../src/characters/roster/karatiamon/karatiamon.assets';
import {
  KARATIAMON_BATTLE_RECTS,
  KARATIAMON_ICON_RECT,
  KARATIAMON_IDLE_RECTS_BY_DIR,
  walkCell as karatiamonWalkCell,
} from '../src/characters/roster/karatiamon/karatiamon.frames';
import {
  VORTEXDRAMON_X_ASSET_FILES,
  VORTEXDRAMON_X_DEFAULT_ASSET_BASE,
} from '../src/characters/roster/vortexdramon_x/vortexdramon_x.assets';
import {
  VORTEXDRAMON_X_BATTLE_RECTS,
  VORTEXDRAMON_X_ICON_RECT,
  VORTEXDRAMON_X_IDLE_RECTS_BY_DIR,
  walkCell as vortexdramonXWalkCell,
} from '../src/characters/roster/vortexdramon_x/vortexdramon_x.frames';
import {
  FENRILOOGAMON_TM_ASSET_FILES,
  FENRILOOGAMON_TM_DEFAULT_ASSET_BASE,
} from '../src/characters/roster/fenriloogamon_tm/fenriloogamon_tm.assets';
import {
  FENRILOOGAMON_TM_BATTLE_RECTS,
  FENRILOOGAMON_TM_ICON_RECT,
  FENRILOOGAMON_TM_IDLE_RECTS_BY_DIR,
  walkCell as fenriloogamonTmWalkCell,
} from '../src/characters/roster/fenriloogamon_tm/fenriloogamon_tm.frames';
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
import {
  CORAL_COAST_TRAINER_IDS,
  MOVES_DB,
  ROAMING_LEGENDARY_SPOTS,
  ROUTE_TRAINERS,
  TOWN_CITIZENS,
  getTownZoneAt,
  resolveSpeciesTyping,
} from '../src/game/pokemonRpgData';
import { DIRS } from '../src/engine/types';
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
import {
  OFFSHORE_FLOATING_BOATS,
  WEST_SEA_DIVE_SPOTS,
} from '../src/engine/world/townGeography';
import {
  buildEmberForgeGuardianTrainer,
  buildIlexShrineGuardianTrainer,
  buildLighthouseGuardianTrainer,
  buildWhirlSanctumTrainer,
  canChannelLighthouseDirectly,
  rollAbyssalDiveSalvage,
} from '../src/game/worldSideQuests';
import {
  LIGHTHOUSE_COLLISION,
  LIGHTHOUSE_COLS,
  LIGHTHOUSE_PROPS,
  LIGHTHOUSE_ROWS,
  LIGHTHOUSE_SPAWN,
} from '../src/engine/lighthouseScene';
import {
  LIGHTHOUSE_BEAM_MODES,
  LIGHTHOUSE_HORIZON_SECTORS,
  LIGHTHOUSE_SUPPLY_SHOP,
  SIGNAL_LAMP_COLORS,
  SIGNAL_LAMP_TIERS,
  WEST_SEA_ENCOUNTER_FORECAST,
  buildLighthouseRematchTrainer,
  computeLighthouseDiscountPct,
  generateSignalSequence,
  getLighthouseKeeperRank,
} from '../src/game/lighthouseSystems';
import {
  BOATHOUSE_COLLISION,
  BOATHOUSE_COLS,
  BOATHOUSE_PROPS,
  BOATHOUSE_ROWS,
  BOATHOUSE_SPAWN,
} from '../src/engine/boathouseScene';
import {
  BOATHOUSE_BAIT_SPECS,
  BOATHOUSE_DIVE_SHOP,
  BOATHOUSE_FISH_SPECIES,
  BOATHOUSE_RELIC_BARTER,
  BOATHOUSE_SELL_PREMIUM,
  buildBrineyDeckhandTrainer,
  buildCaptainBrineyTrainer,
  computeChainShinyMult,
  evaluateFishingCast,
  getBoathouseMarinerRank,
  getCurrentWestSeaTide,
  getFeaturedSalvageKey,
  getTotalSalvageAppraisalSummary,
} from '../src/game/boathouseSystems';
import {
  EMBER_FORGE_COLLISION,
  EMBER_FORGE_COLS,
  EMBER_FORGE_PROPS,
  EMBER_FORGE_ROWS,
  EMBER_FORGE_SPAWN,
} from '../src/engine/emberForgeScene';
import {
  EMBER_FORGE_CALDERA_SPECIES,
  EMBER_FORGE_CRAFTS,
  EMBER_FORGE_SHOP,
  buildCalderaEncounterDetail,
  buildEmberForgeMasterTrainer,
  evaluateAnvilStrike,
  getEmberForgeRank,
} from '../src/game/emberForgeSystems';
import {
  SHRINE_COLLISION,
  SHRINE_COLS,
  SHRINE_PROPS,
  SHRINE_ROWS,
  SHRINE_SPAWN,
} from '../src/engine/shrineScene';
import {
  SHRINE_AMULET_SHOP,
  SHRINE_CHIME_BELLS,
  SHRINE_FOREST_SPIRITS,
  SHRINE_OFFERINGS,
  buildShrineMasterTrainer,
  buildShrineSpiritEncounterDetail,
  evaluateChimeMelody,
  generateChimeMelody,
  getShrineKeeperRank,
} from '../src/game/shrineSystems';
import {
  SPEAR_PILLAR_COLLISION,
  SPEAR_PILLAR_COLS,
  SPEAR_PILLAR_PROPS,
  SPEAR_PILLAR_ROWS,
  SPEAR_PILLAR_SPAWN,
} from '../src/engine/spearPillarScene';
import {
  SPEAR_ALIGN_TIERS,
  SPEAR_COSMIC_BUFFS,
  SPEAR_EXPEDITION_DESTS,
  SPEAR_MYTH_CHAPTERS,
  SPEAR_ORIGIN_TRAINER_ID,
  SPEAR_PILLAR_SHOP,
  SPEAR_SUMMIT_ENCOUNTERS,
  SPEAR_TRANSMUTES,
  applyOrbDialStep,
  buildSpearCreationTrainer,
  buildSpearCynthiaTrainer,
  buildSpearOriginTrainer,
  buildSummitRiftEncounterDetail,
  getSpearPillarRank,
  isOrbAligned,
} from '../src/game/spearPillarSystems';
import {
  sanitizeSavedPlayerPosition,
  shouldRestoreInteriorPosition,
} from '../src/engine/core/playerPositionStorage';
import {
  WHIRL_ISLES_COLLISION,
  WHIRL_ISLES_COLS,
  WHIRL_ISLES_PROPS,
  WHIRL_ISLES_ROWS,
  WHIRL_ISLES_SPAWN,
} from '../src/engine/whirlIslesScene';
import {
  WHIRL_ABYSS_TRAINER_ID,
  WHIRL_CAVERN_ENCOUNTERS,
  WHIRL_CURRENT_BUFFS,
  WHIRL_EXPEDITION_DESTS,
  WHIRL_ISLES_SHOP,
  WHIRL_KIMONO_TRAINER_ID,
  WHIRL_LORE_CHAPTERS,
  WHIRL_PEARL_EXCHANGES,
  buildWhirlAbyssTrainer,
  buildWhirlCavernEncounterDetail,
  buildWhirlKimonoTrainer,
  evaluateTidalStrike,
  getWhirlVoyagerRank,
} from '../src/game/whirlIslesSystems';
import { townConfig } from '../src/engine/townConfig';
import {
  SURF_SHACK_COLLISION,
  SURF_SHACK_COLS,
  SURF_SHACK_PROPS,
  SURF_SHACK_ROWS,
  SURF_SHACK_SPAWN,
} from '../src/engine/surfShackScene';
import {
  SURF_KAHUNA_TRAINER_ID,
  SURF_SHACK_SHOP,
  SHELL_BELL_RECIPES,
  buildSurfKahunaTrainer,
  getSurfRank,
} from '../src/game/coralCoast/surfShackSystems';
import {
  BEACHCOMBING_CANDIDATES,
  TIDE_POOL_STAND_TILE,
  getDailyBeachcombingSpots,
} from '../src/game/coralCoast/coralCoastBeachcombing';
import { CORAL_SURF_SPECIES, getDailyBubblingFishingSpots } from '../src/game/coralCoast/coralCoastOcean';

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
  { file: 'digimonLayout.json', checkBounds: true, maxW: 100, maxH: 100 },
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

// Verify all 3 Gaspiritamon 2720x1530 source sheets and frame bounds
const gaspiritaRelBase = GASPIRITAMON_DEFAULT_ASSET_BASE.replace(/^\//, '');
for (const [kind, file] of Object.entries(GASPIRITAMON_ASSET_FILES)) {
  const full = resolve(root, 'public', gaspiritaRelBase, file);
  if (!existsSync(full)) {
    fail(`Missing Gaspiritamon ${kind} sheet: ${full}`);
  }
}
const assertGaspRect = (label: string, r: { x: number; y: number; w: number; h: number }) => {
  if (r.x < 0 || r.y < 0 || r.w <= 0 || r.h <= 0 || r.x + r.w > 2720 || r.y + r.h > 1530) {
    fail(`Gaspiritamon rect ${label} out of 2720x1530 bounds: ${JSON.stringify(r)}`);
  }
};
for (const [dir, rect] of Object.entries(GASPIRITAMON_IDLE_RECTS_BY_DIR)) {
  assertGaspRect(`idle.${dir}`, rect);
}
assertGaspRect('icon', GASPIRITAMON_ICON_RECT);
for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 4; c++) {
    assertGaspRect(`walk[${r},${c}]`, gaspiritaWalkCell(r, c));
  }
}
GASPIRITAMON_BATTLE_RECTS.forEach((rect, idx) => assertGaspRect(`battle[${idx}]`, rect));
console.log(
  `✅ Gaspiritamon 3-sheet assets verified (${Object.values(GASPIRITAMON_ASSET_FILES).join(', ')})`
);

// Verify all 3 Sakuyamon (X Antibody) 2720x1530 source sheets and frame bounds
const sakuyaRelBase = SAKUYAMON_X_DEFAULT_ASSET_BASE.replace(/^\//, '');
for (const [kind, file] of Object.entries(SAKUYAMON_X_ASSET_FILES)) {
  const full = resolve(root, 'public', sakuyaRelBase, file);
  if (!existsSync(full)) {
    fail(`Missing Sakuyamon (X Antibody) ${kind} sheet: ${full}`);
  }
}
const assertSakuyaRect = (label: string, r: { x: number; y: number; w: number; h: number }) => {
  if (r.x < 0 || r.y < 0 || r.w <= 0 || r.h <= 0 || r.x + r.w > 2720 || r.y + r.h > 1530) {
    fail(`Sakuyamon (X Antibody) rect ${label} out of 2720x1530 bounds: ${JSON.stringify(r)}`);
  }
};
for (const [dir, rect] of Object.entries(SAKUYAMON_X_IDLE_RECTS_BY_DIR)) {
  assertSakuyaRect(`idle.${dir}`, rect);
}
assertSakuyaRect('icon', SAKUYAMON_X_ICON_RECT);
for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 4; c++) {
    assertSakuyaRect(`walk[${r},${c}]`, sakuyamonXWalkCell(r, c));
  }
}
SAKUYAMON_X_BATTLE_RECTS.forEach((rect, idx) => assertSakuyaRect(`battle[${idx}]`, rect));
console.log(
  `✅ Sakuyamon (X Antibody) 3-sheet assets verified (${Object.values(SAKUYAMON_X_ASSET_FILES).join(', ')})`
);

// Verify all 3 Holloknightmon 2720x1530 source sheets and frame bounds
const holloRelBase = HOLLOKNIGHTMON_DEFAULT_ASSET_BASE.replace(/^\//, '');
for (const [kind, file] of Object.entries(HOLLOKNIGHTMON_ASSET_FILES)) {
  const full = resolve(root, 'public', holloRelBase, file);
  if (!existsSync(full)) {
    fail(`Missing Holloknightmon ${kind} sheet: ${full}`);
  }
}
const assertHolloRect = (label: string, r: { x: number; y: number; w: number; h: number }) => {
  if (r.x < 0 || r.y < 0 || r.w <= 0 || r.h <= 0 || r.x + r.w > 2720 || r.y + r.h > 1530) {
    fail(`Holloknightmon rect ${label} out of 2720x1530 bounds: ${JSON.stringify(r)}`);
  }
};
for (const [dir, rect] of Object.entries(HOLLOKNIGHTMON_IDLE_RECTS_BY_DIR)) {
  assertHolloRect(`idle.${dir}`, rect);
}
assertHolloRect('icon', HOLLOKNIGHTMON_ICON_RECT);
for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 4; c++) {
    assertHolloRect(`walk[${r},${c}]`, holloknightmonWalkCell(r, c));
  }
}
HOLLOKNIGHTMON_BATTLE_RECTS.forEach((rect, idx) => assertHolloRect(`battle[${idx}]`, rect));
console.log(
  `✅ Holloknightmon 3-sheet assets verified (${Object.values(HOLLOKNIGHTMON_ASSET_FILES).join(', ')})`
);

// Verify all 3 Jesmon (X Antibody) 2720x1530 source sheets and frame bounds
const jesmonRelBase = JESMON_X_DEFAULT_ASSET_BASE.replace(/^\//, '');
for (const [kind, file] of Object.entries(JESMON_X_ASSET_FILES)) {
  const full = resolve(root, 'public', jesmonRelBase, file);
  if (!existsSync(full)) {
    fail(`Missing Jesmon (X Antibody) ${kind} sheet: ${full}`);
  }
}
const assertJesmonRect = (label: string, r: { x: number; y: number; w: number; h: number }) => {
  if (r.x < 0 || r.y < 0 || r.w <= 0 || r.h <= 0 || r.x + r.w > 2720 || r.y + r.h > 1530) {
    fail(`Jesmon (X Antibody) rect ${label} out of 2720x1530 bounds: ${JSON.stringify(r)}`);
  }
};
for (const [dir, rect] of Object.entries(JESMON_X_IDLE_RECTS_BY_DIR)) {
  assertJesmonRect(`idle.${dir}`, rect);
}
assertJesmonRect('icon', JESMON_X_ICON_RECT);
for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 4; c++) {
    assertJesmonRect(`walk[${r},${c}]`, jesmonXWalkCell(r, c));
  }
}
JESMON_X_BATTLE_RECTS.forEach((rect, idx) => assertJesmonRect(`battle[${idx}]`, rect));
console.log(
  `✅ Jesmon (X Antibody) 3-sheet assets verified (${Object.values(JESMON_X_ASSET_FILES).join(', ')})`
);

// Verify all 3 Mastenamon 2720x1530 source sheets and frame bounds
const mastenamonRelBase = MASTENAMON_DEFAULT_ASSET_BASE.replace(/^\//, '');
for (const [kind, file] of Object.entries(MASTENAMON_ASSET_FILES)) {
  const full = resolve(root, 'public', mastenamonRelBase, file);
  if (!existsSync(full)) {
    fail(`Missing Mastenamon ${kind} sheet: ${full}`);
  }
}
const assertMastenamonRect = (label: string, r: { x: number; y: number; w: number; h: number }) => {
  if (r.x < 0 || r.y < 0 || r.w <= 0 || r.h <= 0 || r.x + r.w > 2720 || r.y + r.h > 1530) {
    fail(`Mastenamon rect ${label} out of 2720x1530 bounds: ${JSON.stringify(r)}`);
  }
};
for (const [dir, rect] of Object.entries(MASTENAMON_IDLE_RECTS_BY_DIR)) {
  assertMastenamonRect(`idle.${dir}`, rect);
}
assertMastenamonRect('icon', MASTENAMON_ICON_RECT);
for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 4; c++) {
    assertMastenamonRect(`walk[${r},${c}]`, mastenamonWalkCell(r, c));
  }
}
MASTENAMON_BATTLE_RECTS.forEach((rect, idx) => assertMastenamonRect(`battle[${idx}]`, rect));
console.log(
  `✅ Mastenamon 3-sheet assets verified (${Object.values(MASTENAMON_ASSET_FILES).join(', ')})`
);

// Verify all 3 Mazagamon 2720x1530 source sheets and frame bounds
const mazagamonRelBase = MAZAGAMON_DEFAULT_ASSET_BASE.replace(/^\//, '');
for (const [kind, file] of Object.entries(MAZAGAMON_ASSET_FILES)) {
  const full = resolve(root, 'public', mazagamonRelBase, file);
  if (!existsSync(full)) {
    fail(`Missing Mazagamon ${kind} sheet: ${full}`);
  }
}
const assertMazagamonRect = (label: string, r: { x: number; y: number; w: number; h: number }) => {
  if (r.x < 0 || r.y < 0 || r.w <= 0 || r.h <= 0 || r.x + r.w > 2720 || r.y + r.h > 1530) {
    fail(`Mazagamon rect ${label} out of 2720x1530 bounds: ${JSON.stringify(r)}`);
  }
};
for (const [dir, rect] of Object.entries(MAZAGAMON_IDLE_RECTS_BY_DIR)) {
  assertMazagamonRect(`idle.${dir}`, rect);
}
assertMazagamonRect('icon', MAZAGAMON_ICON_RECT);
for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 4; c++) {
    assertMazagamonRect(`walk[${r},${c}]`, mazagamonWalkCell(r, c));
  }
}
MAZAGAMON_BATTLE_RECTS.forEach((rect, idx) => assertMazagamonRect(`battle[${idx}]`, rect));
console.log(
  `✅ Mazagamon 3-sheet assets verified (${Object.values(MAZAGAMON_ASSET_FILES).join(', ')})`
);

// Verify all 3 Ragnaloardmon 2720x1530 source sheets and frame bounds
const ragnaRelBase = RAGNALOARDMON_DEFAULT_ASSET_BASE.replace(/^\//, '');
for (const [kind, file] of Object.entries(RAGNALOARDMON_ASSET_FILES)) {
  const full = resolve(root, 'public', ragnaRelBase, file);
  if (!existsSync(full)) {
    fail(`Missing Ragnaloardmon ${kind} sheet: ${full}`);
  }
}
const assertRagnaRect = (label: string, r: { x: number; y: number; w: number; h: number }) => {
  if (r.x < 0 || r.y < 0 || r.w <= 0 || r.h <= 0 || r.x + r.w > 2720 || r.y + r.h > 1530) {
    fail(`Ragnaloardmon rect ${label} out of 2720x1530 bounds: ${JSON.stringify(r)}`);
  }
};
for (const [dir, rect] of Object.entries(RAGNALOARDMON_IDLE_RECTS_BY_DIR)) {
  assertRagnaRect(`idle.${dir}`, rect);
}
assertRagnaRect('icon', RAGNALOARDMON_ICON_RECT);
for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 4; c++) {
    assertRagnaRect(`walk[${r},${c}]`, ragnaloardmonWalkCell(r, c));
  }
}
RAGNALOARDMON_BATTLE_RECTS.forEach((rect, idx) => assertRagnaRect(`battle[${idx}]`, rect));
console.log(
  `✅ Ragnaloardmon 3-sheet assets verified (${Object.values(RAGNALOARDMON_ASSET_FILES).join(', ')})`
);

// Verify all 3 Fivedramon 2720x1530 source sheets and frame bounds
const fiveRelBase = FIVEDRAMON_DEFAULT_ASSET_BASE.replace(/^\//, '');
for (const [kind, file] of Object.entries(FIVEDRAMON_ASSET_FILES)) {
  const full = resolve(root, 'public', fiveRelBase, file);
  if (!existsSync(full)) {
    fail(`Missing Fivedramon ${kind} sheet: ${full}`);
  }
}
const assertFiveRect = (label: string, r: { x: number; y: number; w: number; h: number }) => {
  if (r.x < 0 || r.y < 0 || r.w <= 0 || r.h <= 0 || r.x + r.w > 2720 || r.y + r.h > 1530) {
    fail(`Fivedramon rect ${label} out of 2720x1530 bounds: ${JSON.stringify(r)}`);
  }
};
for (const [dir, rect] of Object.entries(FIVEDRAMON_IDLE_RECTS_BY_DIR)) {
  assertFiveRect(`idle.${dir}`, rect);
}
assertFiveRect('icon', FIVEDRAMON_ICON_RECT);
for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 4; c++) {
    assertFiveRect(`walk[${r},${c}]`, fivedramonWalkCell(r, c));
  }
}
FIVEDRAMON_BATTLE_RECTS.forEach((rect, idx) => assertFiveRect(`battle[${idx}]`, rect));
console.log(
  `✅ Fivedramon 3-sheet assets verified (${Object.values(FIVEDRAMON_ASSET_FILES).join(', ')})`
);

// Verify all 3 Vamdramon 2720x1530 source sheets and frame bounds
const vamdraRelBase = VAMDRAMON_DEFAULT_ASSET_BASE.replace(/^\//, '');
for (const [kind, file] of Object.entries(VAMDRAMON_ASSET_FILES)) {
  const full = resolve(root, 'public', vamdraRelBase, file);
  if (!existsSync(full)) {
    fail(`Missing Vamdramon ${kind} sheet: ${full}`);
  }
}
const assertVamdraRect = (label: string, r: { x: number; y: number; w: number; h: number }) => {
  if (r.x < 0 || r.y < 0 || r.w <= 0 || r.h <= 0 || r.x + r.w > 2720 || r.y + r.h > 1530) {
    fail(`Vamdramon rect ${label} out of 2720x1530 bounds: ${JSON.stringify(r)}`);
  }
};
for (const [dir, rect] of Object.entries(VAMDRAMON_IDLE_RECTS_BY_DIR)) {
  assertVamdraRect(`idle.${dir}`, rect);
}
assertVamdraRect('icon', VAMDRAMON_ICON_RECT);
for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 4; c++) {
    assertVamdraRect(`walk[${r},${c}]`, vamdramonWalkCell(r, c));
  }
}
VAMDRAMON_BATTLE_RECTS.forEach((rect, idx) => assertVamdraRect(`battle[${idx}]`, rect));
console.log(
  `✅ Vamdramon 3-sheet assets verified (${Object.values(VAMDRAMON_ASSET_FILES).join(', ')})`
);

// Verify all 3 Powernamon 2720x1530 source sheets and frame bounds
const powernaRelBase = POWERNAMON_DEFAULT_ASSET_BASE.replace(/^\//, '');
for (const [kind, file] of Object.entries(POWERNAMON_ASSET_FILES)) {
  const full = resolve(root, 'public', powernaRelBase, file);
  if (!existsSync(full)) {
    fail(`Missing Powernamon ${kind} sheet: ${full}`);
  }
}
const assertPowernaRect = (label: string, r: { x: number; y: number; w: number; h: number }) => {
  if (r.x < 0 || r.y < 0 || r.w <= 0 || r.h <= 0 || r.x + r.w > 2720 || r.y + r.h > 1530) {
    fail(`Powernamon rect ${label} out of 2720x1530 bounds: ${JSON.stringify(r)}`);
  }
};
for (const [dir, rect] of Object.entries(POWERNAMON_IDLE_RECTS_BY_DIR)) {
  assertPowernaRect(`idle.${dir}`, rect);
}
assertPowernaRect('icon', POWERNAMON_ICON_RECT);
for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 4; c++) {
    assertPowernaRect(`walk[${r},${c}]`, powernamonWalkCell(r, c));
  }
}
POWERNAMON_BATTLE_RECTS.forEach((rect, idx) => assertPowernaRect(`battle[${idx}]`, rect));
console.log(
  `✅ Powernamon 3-sheet assets verified (${Object.values(POWERNAMON_ASSET_FILES).join(', ')})`
);

// Verify all 3 Amaterasumon 2720x1530 source sheets and frame bounds
const amaterasuRelBase = AMATERASUMON_DEFAULT_ASSET_BASE.replace(/^\//, '');
for (const [kind, file] of Object.entries(AMATERASUMON_ASSET_FILES)) {
  const full = resolve(root, 'public', amaterasuRelBase, file);
  if (!existsSync(full)) {
    fail(`Missing Amaterasumon ${kind} sheet: ${full}`);
  }
}
const assertAmaterasuRect = (label: string, r: { x: number; y: number; w: number; h: number }) => {
  if (r.x < 0 || r.y < 0 || r.w <= 0 || r.h <= 0 || r.x + r.w > 2720 || r.y + r.h > 1530) {
    fail(`Amaterasumon rect ${label} out of 2720x1530 bounds: ${JSON.stringify(r)}`);
  }
};
for (const [dir, rect] of Object.entries(AMATERASUMON_IDLE_RECTS_BY_DIR)) {
  assertAmaterasuRect(`idle.${dir}`, rect);
}
assertAmaterasuRect('icon', AMATERASUMON_ICON_RECT);
for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 4; c++) {
    assertAmaterasuRect(`walk[${r},${c}]`, amaterasumonWalkCell(r, c));
  }
}
AMATERASUMON_BATTLE_RECTS.forEach((rect, idx) => assertAmaterasuRect(`battle[${idx}]`, rect));
console.log(
  `✅ Amaterasumon 3-sheet assets verified (${Object.values(AMATERASUMON_ASSET_FILES).join(', ')})`
);

// Verify all 3 Bryweludramon 2720x1530 source sheets and frame bounds
const bryweRelBase = BRYWELUDRAMON_DEFAULT_ASSET_BASE.replace(/^\//, '');
for (const [kind, file] of Object.entries(BRYWELUDRAMON_ASSET_FILES)) {
  const full = resolve(root, 'public', bryweRelBase, file);
  if (!existsSync(full)) {
    fail(`Missing Bryweludramon ${kind} sheet: ${full}`);
  }
}
const assertBryweRect = (label: string, r: { x: number; y: number; w: number; h: number }) => {
  if (r.x < 0 || r.y < 0 || r.w <= 0 || r.h <= 0 || r.x + r.w > 2720 || r.y + r.h > 1530) {
    fail(`Bryweludramon rect ${label} out of 2720x1530 bounds: ${JSON.stringify(r)}`);
  }
};
for (const [dir, rect] of Object.entries(BRYWELUDRAMON_IDLE_RECTS_BY_DIR)) {
  assertBryweRect(`idle.${dir}`, rect);
}
assertBryweRect('icon', BRYWELUDRAMON_ICON_RECT);
for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 4; c++) {
    assertBryweRect(`walk[${r},${c}]`, bryweludramonWalkCell(r, c));
  }
}
BRYWELUDRAMON_BATTLE_RECTS.forEach((rect, idx) => assertBryweRect(`battle[${idx}]`, rect));
console.log(
  `✅ Bryweludramon 3-sheet assets verified (${Object.values(BRYWELUDRAMON_ASSET_FILES).join(', ')})`
);

// Verify all 3 Craniamon (X-Antibody) 2720x1530 source sheets and frame bounds
const craniaRelBase = CRANIAMON_X_DEFAULT_ASSET_BASE.replace(/^\//, '');
for (const [kind, file] of Object.entries(CRANIAMON_X_ASSET_FILES)) {
  const full = resolve(root, 'public', craniaRelBase, file);
  if (!existsSync(full)) {
    fail(`Missing Craniamon (X-Antibody) ${kind} sheet: ${full}`);
  }
}
const assertCraniaRect = (label: string, r: { x: number; y: number; w: number; h: number }) => {
  if (r.x < 0 || r.y < 0 || r.w <= 0 || r.h <= 0 || r.x + r.w > 2720 || r.y + r.h > 1530) {
    fail(`Craniamon (X-Antibody) rect ${label} out of 2720x1530 bounds: ${JSON.stringify(r)}`);
  }
};
for (const [dir, rect] of Object.entries(CRANIAMON_X_IDLE_RECTS_BY_DIR)) {
  assertCraniaRect(`idle.${dir}`, rect);
}
assertCraniaRect('icon', CRANIAMON_X_ICON_RECT);
for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 4; c++) {
    assertCraniaRect(`walk[${r},${c}]`, craniamonXWalkCell(r, c));
  }
}
CRANIAMON_X_BATTLE_RECTS.forEach((rect, idx) => assertCraniaRect(`battle[${idx}]`, rect));
console.log(
  `✅ Craniamon (X-Antibody) 3-sheet assets verified (${Object.values(CRANIAMON_X_ASSET_FILES).join(', ')})`
);

// Verify all 3 Examon (X-Antibody) 2720x1530 source sheets and frame bounds
const examonRelBase = EXAMON_X_DEFAULT_ASSET_BASE.replace(/^\//, '');
for (const [kind, file] of Object.entries(EXAMON_X_ASSET_FILES)) {
  const full = resolve(root, 'public', examonRelBase, file);
  if (!existsSync(full)) {
    fail(`Missing Examon (X-Antibody) ${kind} sheet: ${full}`);
  }
}
const assertExamonRect = (label: string, r: { x: number; y: number; w: number; h: number }) => {
  if (r.x < 0 || r.y < 0 || r.w <= 0 || r.h <= 0 || r.x + r.w > 2720 || r.y + r.h > 1530) {
    fail(`Examon (X-Antibody) rect ${label} out of 2720x1530 bounds: ${JSON.stringify(r)}`);
  }
};
for (const [dir, rect] of Object.entries(EXAMON_X_IDLE_RECTS_BY_DIR)) {
  assertExamonRect(`idle.${dir}`, rect);
}
assertExamonRect('icon', EXAMON_X_ICON_RECT);
for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 4; c++) {
    assertExamonRect(`walk[${r},${c}]`, examonXWalkCell(r, c));
  }
}
EXAMON_X_BATTLE_RECTS.forEach((rect, idx) => assertExamonRect(`battle[${idx}]`, rect));
console.log(
  `✅ Examon (X-Antibody) 3-sheet assets verified (${Object.values(EXAMON_X_ASSET_FILES).join(', ')})`
);

// Verify all 3 Fanglongmon (Ruin Mode) 2720x1530 source sheets and frame bounds
const fanglongRelBase = FANGLONGMON_RM_DEFAULT_ASSET_BASE.replace(/^\//, '');
for (const [kind, file] of Object.entries(FANGLONGMON_RM_ASSET_FILES)) {
  const full = resolve(root, 'public', fanglongRelBase, file);
  if (!existsSync(full)) {
    fail(`Missing Fanglongmon (Ruin Mode) ${kind} sheet: ${full}`);
  }
}
const assertFanglongRect = (label: string, r: { x: number; y: number; w: number; h: number }) => {
  if (r.x < 0 || r.y < 0 || r.w <= 0 || r.h <= 0 || r.x + r.w > 2720 || r.y + r.h > 1530) {
    fail(`Fanglongmon (Ruin Mode) rect ${label} out of 2720x1530 bounds: ${JSON.stringify(r)}`);
  }
};
for (const [dir, rect] of Object.entries(FANGLONGMON_RM_IDLE_RECTS_BY_DIR)) {
  assertFanglongRect(`idle.${dir}`, rect);
}
assertFanglongRect('icon', FANGLONGMON_RM_ICON_RECT);
for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 4; c++) {
    assertFanglongRect(`walk[${r},${c}]`, fanglongmonRmWalkCell(r, c));
  }
}
FANGLONGMON_RM_BATTLE_RECTS.forEach((rect, idx) => assertFanglongRect(`battle[${idx}]`, rect));
console.log(
  `✅ Fanglongmon (Ruin Mode) 3-sheet assets verified (${Object.values(FANGLONGMON_RM_ASSET_FILES).join(', ')})`
);

// Verify all 3 GraceNovamon 2720x1530 source sheets and frame bounds
const graceNovaRelBase = GRACENOVAMON_DEFAULT_ASSET_BASE.replace(/^\//, '');
for (const [kind, file] of Object.entries(GRACENOVAMON_ASSET_FILES)) {
  const full = resolve(root, 'public', graceNovaRelBase, file);
  if (!existsSync(full)) {
    fail(`Missing GraceNovamon ${kind} sheet: ${full}`);
  }
}
const assertGraceNovaRect = (label: string, r: { x: number; y: number; w: number; h: number }) => {
  if (r.x < 0 || r.y < 0 || r.w <= 0 || r.h <= 0 || r.x + r.w > 2720 || r.y + r.h > 1530) {
    fail(`GraceNovamon rect ${label} out of 2720x1530 bounds: ${JSON.stringify(r)}`);
  }
};
for (const [dir, rect] of Object.entries(GRACENOVAMON_IDLE_RECTS_BY_DIR)) {
  assertGraceNovaRect(`idle.${dir}`, rect);
}
assertGraceNovaRect('icon', GRACENOVAMON_ICON_RECT);
for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 4; c++) {
    assertGraceNovaRect(`walk[${r},${c}]`, graceNovamonWalkCell(r, c));
  }
}
GRACENOVAMON_BATTLE_RECTS.forEach((rect, idx) => assertGraceNovaRect(`battle[${idx}]`, rect));
console.log(
  `✅ GraceNovamon 3-sheet assets verified (${Object.values(GRACENOVAMON_ASSET_FILES).join(', ')})`
);

// Verify all 3 Kentaurosmon (X-Antibody) 2720x1530 source sheets and frame bounds
const kentaurosRelBase = KENTAUROSMON_X_DEFAULT_ASSET_BASE.replace(/^\//, '');
for (const [kind, file] of Object.entries(KENTAUROSMON_X_ASSET_FILES)) {
  const full = resolve(root, 'public', kentaurosRelBase, file);
  if (!existsSync(full)) {
    fail(`Missing Kentaurosmon (X-Antibody) ${kind} sheet: ${full}`);
  }
}
const assertKentaurosRect = (label: string, r: { x: number; y: number; w: number; h: number }) => {
  if (r.x < 0 || r.y < 0 || r.w <= 0 || r.h <= 0 || r.x + r.w > 2720 || r.y + r.h > 1530) {
    fail(`Kentaurosmon (X-Antibody) rect ${label} out of 2720x1530 bounds: ${JSON.stringify(r)}`);
  }
};
for (const [dir, rect] of Object.entries(KENTAUROSMON_X_IDLE_RECTS_BY_DIR)) {
  assertKentaurosRect(`idle.${dir}`, rect);
}
assertKentaurosRect('icon', KENTAUROSMON_X_ICON_RECT);
for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 4; c++) {
    assertKentaurosRect(`walk[${r},${c}]`, kentaurosmonXWalkCell(r, c));
  }
}
KENTAUROSMON_X_BATTLE_RECTS.forEach((rect, idx) => assertKentaurosRect(`battle[${idx}]`, rect));
console.log(
  `✅ Kentaurosmon (X-Antibody) 3-sheet assets verified (${Object.values(KENTAUROSMON_X_ASSET_FILES).join(', ')})`
);

// Verify all 3 Vortexdramon 2720x1530 source sheets and frame bounds
const vortexRelBase = VORTEXDRAMON_DEFAULT_ASSET_BASE.replace(/^\//, '');
for (const [kind, file] of Object.entries(VORTEXDRAMON_ASSET_FILES)) {
  const full = resolve(root, 'public', vortexRelBase, file);
  if (!existsSync(full)) {
    fail(`Missing Vortexdramon ${kind} sheet: ${full}`);
  }
}
const assertVortexRect = (label: string, r: { x: number; y: number; w: number; h: number }) => {
  if (r.x < 0 || r.y < 0 || r.w <= 0 || r.h <= 0 || r.x + r.w > 2720 || r.y + r.h > 1530) {
    fail(`Vortexdramon rect ${label} out of 2720x1530 bounds: ${JSON.stringify(r)}`);
  }
};
for (const [dir, rect] of Object.entries(VORTEXDRAMON_IDLE_RECTS_BY_DIR)) {
  assertVortexRect(`idle.${dir}`, rect);
}
assertVortexRect('icon', VORTEXDRAMON_ICON_RECT);
for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 4; c++) {
    assertVortexRect(`walk[${r},${c}]`, vortexdramonWalkCell(r, c));
  }
}
VORTEXDRAMON_BATTLE_RECTS.forEach((rect, idx) => assertVortexRect(`battle[${idx}]`, rect));
console.log(
  `✅ Vortexdramon 3-sheet assets verified (${Object.values(VORTEXDRAMON_ASSET_FILES).join(', ')})`
);

// Verify all 3 Titamon + SkullBaluchimon 2720x1530 source sheets and frame bounds
const titamonSkullRelBase = TITAMON_SKULL_DEFAULT_ASSET_BASE.replace(/^\//, '');
for (const [kind, file] of Object.entries(TITAMON_SKULL_ASSET_FILES)) {
  const full = resolve(root, 'public', titamonSkullRelBase, file);
  if (!existsSync(full)) {
    fail(`Missing Titamon + SkullBaluchimon ${kind} sheet: ${full}`);
  }
}
const assertTitamonSkullRect = (label: string, r: { x: number; y: number; w: number; h: number }) => {
  if (r.x < 0 || r.y < 0 || r.w <= 0 || r.h <= 0 || r.x + r.w > 2720 || r.y + r.h > 1530) {
    fail(`Titamon + SkullBaluchimon rect ${label} out of 2720x1530 bounds: ${JSON.stringify(r)}`);
  }
};
for (const [dir, rect] of Object.entries(TITAMON_SKULL_IDLE_RECTS_BY_DIR)) {
  assertTitamonSkullRect(`idle.${dir}`, rect);
}
assertTitamonSkullRect('icon', TITAMON_SKULL_ICON_RECT);
for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 4; c++) {
    assertTitamonSkullRect(`walk[${r},${c}]`, titamonSkullWalkCell(r, c));
  }
}
TITAMON_SKULL_BATTLE_RECTS.forEach((rect, idx) => assertTitamonSkullRect(`battle[${idx}]`, rect));
console.log(
  `✅ Titamon + SkullBaluchimon 3-sheet assets verified (${Object.values(TITAMON_SKULL_ASSET_FILES).join(', ')})`
);

// Verify all 3 Gammamon 2720x1530 source sheets and frame bounds
const gammamonRelBase = GAMMAMON_DEFAULT_ASSET_BASE.replace(/^\//, '');
for (const [kind, file] of Object.entries(GAMMAMON_ASSET_FILES)) {
  const full = resolve(root, 'public', gammamonRelBase, file);
  if (!existsSync(full)) {
    fail(`Missing Gammamon ${kind} sheet: ${full}`);
  }
}
const assertGammamonRect = (label: string, r: { x: number; y: number; w: number; h: number }) => {
  if (r.x < 0 || r.y < 0 || r.w <= 0 || r.h <= 0 || r.x + r.w > 2720 || r.y + r.h > 1530) {
    fail(`Gammamon rect ${label} out of 2720x1530 bounds: ${JSON.stringify(r)}`);
  }
};
for (const [dir, rect] of Object.entries(GAMMAMON_IDLE_RECTS_BY_DIR)) {
  assertGammamonRect(`idle.${dir}`, rect);
}
assertGammamonRect('icon', GAMMAMON_ICON_RECT);
for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 4; c++) {
    assertGammamonRect(`walk[${r},${c}]`, gammamonWalkCell(r, c));
  }
}
GAMMAMON_BATTLE_RECTS.forEach((rect, idx) => assertGammamonRect(`battle[${idx}]`, rect));
console.log(
  `✅ Gammamon 3-sheet assets verified (${Object.values(GAMMAMON_ASSET_FILES).join(', ')})`
);

// Verify all 3 Shogun Alphamon 2720x1530 source sheets and frame bounds
const shogunAlphamonRelBase = SHOGUN_ALPHAMON_DEFAULT_ASSET_BASE.replace(/^\//, '');
for (const [kind, file] of Object.entries(SHOGUN_ALPHAMON_ASSET_FILES)) {
  const full = resolve(root, 'public', shogunAlphamonRelBase, file);
  if (!existsSync(full)) {
    fail(`Missing Shogun Alphamon ${kind} sheet: ${full}`);
  }
}
const assertShogunAlphamonRect = (label: string, r: { x: number; y: number; w: number; h: number }) => {
  if (r.x < 0 || r.y < 0 || r.w <= 0 || r.h <= 0 || r.x + r.w > 2720 || r.y + r.h > 1530) {
    fail(`Shogun Alphamon rect ${label} out of 2720x1530 bounds: ${JSON.stringify(r)}`);
  }
};
for (const [dir, rect] of Object.entries(SHOGUN_ALPHAMON_IDLE_RECTS_BY_DIR)) {
  assertShogunAlphamonRect(`idle.${dir}`, rect);
}
assertShogunAlphamonRect('icon', SHOGUN_ALPHAMON_ICON_RECT);
for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 4; c++) {
    assertShogunAlphamonRect(`walk[${r},${c}]`, shogunAlphamonWalkCell(r, c));
  }
}
SHOGUN_ALPHAMON_BATTLE_RECTS.forEach((rect, idx) =>
  assertShogunAlphamonRect(`battle[${idx}]`, rect)
);
console.log(
  `✅ Shogun Alphamon 3-sheet assets verified (${Object.values(SHOGUN_ALPHAMON_ASSET_FILES).join(', ')})`
);

// Verify all 3 Plusiamon 2720x1530 source sheets and frame bounds
const plusiamonRelBase = PLUSIAMON_DEFAULT_ASSET_BASE.replace(/^\//, '');
for (const [kind, file] of Object.entries(PLUSIAMON_ASSET_FILES)) {
  const full = resolve(root, 'public', plusiamonRelBase, file);
  if (!existsSync(full)) {
    fail(`Missing Plusiamon ${kind} sheet: ${full}`);
  }
}
const assertPlusiamonRect = (label: string, r: { x: number; y: number; w: number; h: number }) => {
  if (r.x < 0 || r.y < 0 || r.w <= 0 || r.h <= 0 || r.x + r.w > 2720 || r.y + r.h > 1530) {
    fail(`Plusiamon rect ${label} out of 2720x1530 bounds: ${JSON.stringify(r)}`);
  }
};
for (const [dir, rect] of Object.entries(PLUSIAMON_IDLE_RECTS_BY_DIR)) {
  assertPlusiamonRect(`idle.${dir}`, rect);
}
assertPlusiamonRect('icon', PLUSIAMON_ICON_RECT);
for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 4; c++) {
    assertPlusiamonRect(`walk[${r},${c}]`, plusiamonWalkCell(r, c));
  }
}
PLUSIAMON_BATTLE_RECTS.forEach((rect, idx) => assertPlusiamonRect(`battle[${idx}]`, rect));
console.log(
  `✅ Plusiamon 3-sheet assets verified (${Object.values(PLUSIAMON_ASSET_FILES).join(', ')})`
);

// Verify all 3 Jupitermon (Wrath Mode) 2720x1530 source sheets and frame bounds
const jupitermonWmRelBase = JUPITERMON_WM_DEFAULT_ASSET_BASE.replace(/^\//, '');
for (const [kind, file] of Object.entries(JUPITERMON_WM_ASSET_FILES)) {
  const full = resolve(root, 'public', jupitermonWmRelBase, file);
  if (!existsSync(full)) {
    fail(`Missing Jupitermon (Wrath Mode) ${kind} sheet: ${full}`);
  }
}
const assertJupitermonWmRect = (
  label: string,
  r: { x: number; y: number; w: number; h: number }
) => {
  if (r.x < 0 || r.y < 0 || r.w <= 0 || r.h <= 0 || r.x + r.w > 2720 || r.y + r.h > 1530) {
    fail(`Jupitermon (Wrath Mode) rect ${label} out of 2720x1530 bounds: ${JSON.stringify(r)}`);
  }
};
for (const [dir, rect] of Object.entries(JUPITERMON_WM_IDLE_RECTS_BY_DIR)) {
  assertJupitermonWmRect(`idle.${dir}`, rect);
}
assertJupitermonWmRect('icon', JUPITERMON_WM_ICON_RECT);
for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 4; c++) {
    assertJupitermonWmRect(`walk[${r},${c}]`, jupitermonWmWalkCell(r, c));
  }
}
JUPITERMON_WM_BATTLE_RECTS.forEach((rect, idx) => assertJupitermonWmRect(`battle[${idx}]`, rect));
console.log(
  `✅ Jupitermon (Wrath Mode) 3-sheet assets verified (${Object.values(JUPITERMON_WM_ASSET_FILES).join(', ')})`
);

// Verify all 3 Karatiamon 2720x1530 source sheets and frame bounds
const karatiamonRelBase = KARATIAMON_DEFAULT_ASSET_BASE.replace(/^\//, '');
for (const [kind, file] of Object.entries(KARATIAMON_ASSET_FILES)) {
  const full = resolve(root, 'public', karatiamonRelBase, file);
  if (!existsSync(full)) {
    fail(`Missing Karatiamon ${kind} sheet: ${full}`);
  }
}
const assertKaratiamonRect = (label: string, r: { x: number; y: number; w: number; h: number }) => {
  if (r.x < 0 || r.y < 0 || r.w <= 0 || r.h <= 0 || r.x + r.w > 2720 || r.y + r.h > 1530) {
    fail(`Karatiamon rect ${label} out of 2720x1530 bounds: ${JSON.stringify(r)}`);
  }
};
for (const [dir, rect] of Object.entries(KARATIAMON_IDLE_RECTS_BY_DIR)) {
  assertKaratiamonRect(`idle.${dir}`, rect);
}
assertKaratiamonRect('icon', KARATIAMON_ICON_RECT);
for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 4; c++) {
    assertKaratiamonRect(`walk[${r},${c}]`, karatiamonWalkCell(r, c));
  }
}
KARATIAMON_BATTLE_RECTS.forEach((rect, idx) => assertKaratiamonRect(`battle[${idx}]`, rect));
console.log(
  `✅ Karatiamon 3-sheet assets verified (${Object.values(KARATIAMON_ASSET_FILES).join(', ')})`
);

// Verify all 3 Vortexdramon (X-Antibody) 2720x1530 source sheets and frame bounds
const vortexdramonXRelBase = VORTEXDRAMON_X_DEFAULT_ASSET_BASE.replace(/^\//, '');
for (const [kind, file] of Object.entries(VORTEXDRAMON_X_ASSET_FILES)) {
  const full = resolve(root, 'public', vortexdramonXRelBase, file);
  if (!existsSync(full)) {
    fail(`Missing Vortexdramon (X-Antibody) ${kind} sheet: ${full}`);
  }
}
const assertVortexdramonXRect = (
  label: string,
  r: { x: number; y: number; w: number; h: number }
) => {
  if (r.x < 0 || r.y < 0 || r.w <= 0 || r.h <= 0 || r.x + r.w > 2720 || r.y + r.h > 1530) {
    fail(
      `Vortexdramon (X-Antibody) rect ${label} out of 2720x1530 bounds: ${JSON.stringify(r)}`
    );
  }
};
for (const [dir, rect] of Object.entries(VORTEXDRAMON_X_IDLE_RECTS_BY_DIR)) {
  assertVortexdramonXRect(`idle.${dir}`, rect);
}
assertVortexdramonXRect('icon', VORTEXDRAMON_X_ICON_RECT);
for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 4; c++) {
    assertVortexdramonXRect(`walk[${r},${c}]`, vortexdramonXWalkCell(r, c));
  }
}
VORTEXDRAMON_X_BATTLE_RECTS.forEach((rect, idx) =>
  assertVortexdramonXRect(`battle[${idx}]`, rect)
);
console.log(
  `✅ Vortexdramon (X-Antibody) 3-sheet assets verified (${Object.values(VORTEXDRAMON_X_ASSET_FILES).join(', ')})`
);

// Verify all 3 Fenriloogamon: Takemikazuchi 2720x1530 source sheets and frame bounds
const fenriloogamonTmRelBase = FENRILOOGAMON_TM_DEFAULT_ASSET_BASE.replace(/^\//, '');
for (const [kind, file] of Object.entries(FENRILOOGAMON_TM_ASSET_FILES)) {
  const full = resolve(root, 'public', fenriloogamonTmRelBase, file);
  if (!existsSync(full)) {
    fail(`Missing Fenriloogamon: Takemikazuchi ${kind} sheet: ${full}`);
  }
}
const assertFenriloogamonTmRect = (
  label: string,
  r: { x: number; y: number; w: number; h: number }
) => {
  if (r.x < 0 || r.y < 0 || r.w <= 0 || r.h <= 0 || r.x + r.w > 2720 || r.y + r.h > 1530) {
    fail(
      `Fenriloogamon: Takemikazuchi rect ${label} out of 2720x1530 bounds: ${JSON.stringify(r)}`
    );
  }
};
for (const [dir, rect] of Object.entries(FENRILOOGAMON_TM_IDLE_RECTS_BY_DIR)) {
  assertFenriloogamonTmRect(`idle.${dir}`, rect);
}
assertFenriloogamonTmRect('icon', FENRILOOGAMON_TM_ICON_RECT);
for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 4; c++) {
    assertFenriloogamonTmRect(`walk[${r},${c}]`, fenriloogamonTmWalkCell(r, c));
  }
}
FENRILOOGAMON_TM_BATTLE_RECTS.forEach((rect, idx) =>
  assertFenriloogamonTmRect(`battle[${idx}]`, rect)
);
console.log(
  `✅ Fenriloogamon: Takemikazuchi 3-sheet assets verified (${Object.values(FENRILOOGAMON_TM_ASSET_FILES).join(', ')})`
);

// Verify all manifest-generated 3-sheet Digimon specs and sheet bounds
for (const spec of GENERATED_DIGIMON_SPECS) {
  const relBase = spec.assetBase.replace(/^\//, '');
  for (const [kind, file] of Object.entries(spec.files)) {
    const full = resolve(root, 'public', relBase, file);
    if (!existsSync(full)) {
      fail(`Missing generated Digimon ${spec.meta.id} ${kind} sheet: ${full}`);
    }
  }
  const assertSpecRect = (
    label: string,
    r: { x: number; y: number; w: number; h: number },
    bounds: { w: number; h: number }
  ) => {
    if (r.x < 0 || r.y < 0 || r.w <= 0 || r.h <= 0 || r.x + r.w > bounds.w || r.y + r.h > bounds.h) {
      fail(
        `Generated Digimon ${spec.meta.id} rect ${label} out of ${bounds.w}x${bounds.h} bounds: ${JSON.stringify(r)}`
      );
    }
  };
  for (const [dir, rect] of Object.entries(spec.idleRects)) {
    assertSpecRect(`idle.${dir}`, rect, spec.dimensions.idle);
  }
  assertSpecRect('icon', spec.iconRect, spec.dimensions.idle);
  spec.walkCells.forEach((row, r) =>
    row.forEach((rect, c) => assertSpecRect(`walk[${r},${c}]`, rect, spec.dimensions.walk))
  );
  spec.battleRects.forEach((rect, idx) =>
    assertSpecRect(`battle[${idx}]`, rect, spec.dimensions.battle)
  );
}
if (GENERATED_DIGIMON_SPECS.length > 0) {
  console.log(
    `✅ Generated manifest 3-sheet assets verified (${GENERATED_DIGIMON_SPECS.length} characters)`
  );
}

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

// 13. West Sea Expansion, 4 Landmark Quests & Monolith Refactor Health
if (WEST_SEA_DIVE_SPOTS.length !== 3) {
  fail(`Expected 3 WEST_SEA_DIVE_SPOTS, got ${WEST_SEA_DIVE_SPOTS.length}`);
}
for (const spot of WEST_SEA_DIVE_SPOTS) {
  const g = townMapCheck.ground[spot.y * townMapCheck.w + spot.x];
  if (spot.x > 10 || (g !== 3 && g !== 13)) {
    fail(`West Sea Dive spot "${spot.id}" (${spot.x}, ${spot.y}) expected West Sea water tile (3 or 13), got ${g}`);
  }
}

const surfNavColl = new Uint8Array(townMapCheck.collision);
for (let y = 0; y < townMapCheck.h; y++) {
  for (let x = 0; x < townMapCheck.w; x++) {
    const g = townMapCheck.ground[y * townMapCheck.w + x];
    if (g === 3 || g === 13) surfNavColl[y * townMapCheck.w + x] = 0;
  }
}
for (const boat of OFFSHORE_FLOATING_BOATS) {
  for (let dy = 0; dy < boat.hullH; dy++) {
    for (let dx = 0; dx < boat.hullW; dx++) {
      surfNavColl[(boat.hullY + dy) * townMapCheck.w + (boat.hullX + dx)] = 1;
    }
  }
}

for (const [label, tx, ty] of [
  ['Whirl Sanctum', 5, 21],
  ['Coral Islet Dock', 4, 48],
  ...WEST_SEA_DIVE_SPOTS.map((s) => [s.name, s.x, s.y] as const),
] as const) {
  const path = findPath({ x: 11, y: 41 }, { x: tx, y: ty }, surfNavColl, townMapCheck.w, townMapCheck.h);
  if (!path || path.length === 0) {
    fail(`West Sea Surf target "${label}" (${tx}, ${ty}) is unreachable from Boathouse launch (11, 41)`);
  }
}

for (const [label, lx, ly] of [
  ['Whirl Sanctum landing', 5, 21],
  ['Coral Islet dock', 4, 48],
] as const) {
  const idx = ly * townMapCheck.w + lx;
  if (townMapCheck.collision[idx] !== 0) {
    fail(`Expected "${label}" (${lx}, ${ly}) to be dry walkable collision === 0`);
  }
}

for (const [label, lx, ly] of [
  ['Glitter Lighthouse', 27, 32],
  ["Captain Briney's Beach House", 17, 44],
  ['SW Obsidian Ember Forge', 10, 95],
  ['SE Sacred Ilex Torii Shrine', 68, 94],
  ['East Coronet Torii', 87, 17],
] as const) {
  const idx = ly * townMapCheck.w + lx;
  if (townMapCheck.collision[idx] !== 0) {
    fail(`Expected landmark entrance "${label}" (${lx}, ${ly}) to be walkable collision === 0`);
  }
  const footPath = findPath({ x: 48, y: 28 }, { x: lx, y: ly }, swarmNavColl, townMapCheck.w, townMapCheck.h);
  if (!footPath || footPath.length === 0) {
    fail(`Landmark "${label}" (${lx}, ${ly}) is unreachable on foot from Town Square (48, 28)`);
  }
}

for (const tr of [
  buildLighthouseGuardianTrainer(20),
  buildEmberForgeGuardianTrainer(22),
  buildIlexShrineGuardianTrainer(22),
  buildWhirlSanctumTrainer(24),
]) {
  if (tr.team.length < 2) {
    fail(`Quest trainer "${tr.name}" expected at least 2 Pokémon`);
  }
  for (const mon of tr.team) {
    const cid = mon.critterId || '';
    if (!hasCritterBattleSprite(cid)) {
      fail(`Quest trainer "${tr.name}" Pokemon "${mon.name}" missing battle sprite for "${cid}"`);
    }
    for (const mv of mon.moves || []) {
      if (!MOVES_DB[mv]) {
        fail(`Quest trainer "${tr.name}" Pokemon "${mon.name}" references unknown move "${mv}"`);
      }
    }
  }
  if (!CHARACTER_NPC_CATALOG.some((n) => n.id === tr.npcSpriteId) && resolvePmdSpeciesId(tr.npcSpriteId) === null) {
    fail(`Quest trainer "${tr.name}" npcSpriteId "${tr.npcSpriteId}" does not resolve to NPC sheet or PMD sprite`);
  }
}

if (
  !canChannelLighthouseDirectly([{ type: 'Electric' }]) ||
  canChannelLighthouseDirectly([{ type: 'Normal' }])
) {
  fail('canChannelLighthouseDirectly helper returned unexpected result');
}

const diveRollTreasure1 = rollAbyssalDiveSalvage('dive_north_kelp', false, false, 0.1);
const diveRollTreasure2 = rollAbyssalDiveSalvage('dive_whirl_basin', false, false, 0.5);
const diveRollEncounter = rollAbyssalDiveSalvage('dive_galleon_rift', true, true, 0.85);
if (
  diveRollTreasure1.kind !== 'treasure' ||
  diveRollTreasure2.kind !== 'treasure' ||
  diveRollEncounter.kind !== 'encounter' ||
  !diveRollEncounter.wildSpecies
) {
  fail('rollAbyssalDiveSalvage returned invalid results across deterministic rolls');
}

const domLabelsSrc = readFileSync(resolve(root, 'src/engine/core/domLabels.ts'), 'utf8');
const townCanvasSrc = readFileSync(resolve(root, 'src/components/TownCanvas.astro'), 'utf8');
const staticLabelsMatch = domLabelsSrc.match(/const STATIC_LABELS = new Set\(\[([\s\S]*?)\]\);/);
if (!staticLabelsMatch) {
  fail('Could not locate STATIC_LABELS = new Set([...]) in src/engine/core/domLabels.ts');
}
const staticLabelsBlock = staticLabelsMatch?.[1] ?? '';
for (const labelId of [
  'glitter-lighthouse',
  'boathouse-cottage',
  'ember-forge',
  'ilex-torii',
  'coronet-torii',
  'whirl-sanctum',
]) {
  if (!staticLabelsBlock.includes(`'${labelId}'`)) {
    fail(`domLabels.ts STATIC_LABELS is missing '${labelId}'`);
  }
  if (!domLabelsSrc.includes(`'${labelId}':`)) {
    fail(`domLabels.ts labelDefs/LABEL_PRIORITY is missing '${labelId}':`);
  }
  if (!townCanvasSrc.includes(`data-id="${labelId}"`)) {
    fail(`TownCanvas.astro is missing floating label button data-id="${labelId}"`);
  }
}

const sceneInteractionsLines = readFileSync(resolve(root, 'src/engine/core/sceneInteractions.ts'), 'utf8').split(/\r?\n/).length;
const arcadeAstroLines = readFileSync(resolve(root, 'src/pages/arcade.astro'), 'utf8').split(/\r?\n/).length;
if (sceneInteractionsLines >= 120) {
  fail(`Expected refactored sceneInteractions.ts < 120 lines, got ${sceneInteractionsLines}`);
}
if (arcadeAstroLines >= 850) {
  fail(`Expected refactored arcade.astro < 850 lines, got ${arcadeAstroLines}`);
}
console.log(
  `✅ West Sea expansion, 4 Landmark side quests & monolith refactor verified (sceneInteractions: ${sceneInteractionsLines}L, arcade.astro: ${arcadeAstroLines}L)`
);

// 14. Glitter Lighthouse Interior (/lighthouse) Integrity Checks
if (LIGHTHOUSE_COLLISION.length !== LIGHTHOUSE_COLS * LIGHTHOUSE_ROWS) {
  fail(`LIGHTHOUSE_COLLISION length ${LIGHTHOUSE_COLLISION.length} != ${LIGHTHOUSE_COLS * LIGHTHOUSE_ROWS}`);
}
const lhSpawnIdx = LIGHTHOUSE_SPAWN.y * LIGHTHOUSE_COLS + LIGHTHOUSE_SPAWN.x;
const lhExitIdx = (LIGHTHOUSE_ROWS - 1) * LIGHTHOUSE_COLS + 7;
if (LIGHTHOUSE_COLLISION[lhSpawnIdx] !== 0 || LIGHTHOUSE_COLLISION[lhExitIdx] !== 0) {
  fail('Glitter Lighthouse spawn or exit tile is blocked');
}

const lhCollArr = Uint8Array.from(LIGHTHOUSE_COLLISION);
for (const [label, tx, ty] of [
  ['Fresnel Beacon Core', 7, 4],
  ['Keeper Jasmine', 5, 4],
  ['Beacon Amphy', 9, 4],
  ['Horizon Telescope', 2, 4],
  ['Aqua Sonar Radar', 12, 4],
  ['Dynamo Volt Coils', 3, 7],
  ['Coast Guard Samurott', 8, 7],
  ['Maritime Logbook', 11, 7],
  ['Exit Door', 7, 11],
] as const) {
  const path = findPath(
    { x: LIGHTHOUSE_SPAWN.x, y: LIGHTHOUSE_SPAWN.y },
    { x: tx, y: ty },
    lhCollArr,
    LIGHTHOUSE_COLS,
    LIGHTHOUSE_ROWS
  );
  if (!path || path.length === 0) {
    fail(`Glitter Lighthouse station "${label}" (${tx}, ${ty}) unreachable from spawn`);
  }
}

const jasmineRematch = buildLighthouseRematchTrainer(24);
if (jasmineRematch.team.length < 3) {
  fail('buildLighthouseRematchTrainer expected at least 3 Pokémon');
}
for (const mon of jasmineRematch.team) {
  const cid = mon.critterId || '';
  if (!hasCritterBattleSprite(cid)) {
    fail(`Lighthouse rematch Pokemon "${mon.name}" missing battle sprite for "${cid}"`);
  }
  for (const mv of mon.moves || []) {
    if (!MOVES_DB[mv]) {
      fail(`Lighthouse rematch Pokemon "${mon.name}" references unknown move "${mv}"`);
    }
  }
}
if (!CHARACTER_NPC_CATALOG.some((n) => n.id === jasmineRematch.npcSpriteId)) {
  fail(`Lighthouse rematch npcSpriteId "${jasmineRematch.npcSpriteId}" not in CHARACTER_NPC_CATALOG`);
}

for (const sec of LIGHTHOUSE_HORIZON_SECTORS) {
  if (!hasPokemonItemIcon(sec.iconKey)) {
    fail(`LIGHTHOUSE_HORIZON_SECTORS['${sec.id}'] missing pixel icon '${sec.iconKey}'`);
  }
  if (!hasPokemonMiniSprite(sec.spotSpeciesId) || !hasCritterBattleSprite(sec.spotSpeciesId)) {
    fail(`LIGHTHOUSE_HORIZON_SECTORS['${sec.id}'] missing mini or battle sprite for '${sec.spotSpeciesId}'`);
  }
}
for (const beam of LIGHTHOUSE_BEAM_MODES) {
  if (!beam.buffTag || beam.moneyMult <= 0) {
    fail(`LIGHTHOUSE_BEAM_MODES['${beam.id}'] missing valid buffTag/moneyMult`);
  }
}
for (const sp of WEST_SEA_ENCOUNTER_FORECAST) {
  if (!hasPokemonMiniSprite(sp.speciesId)) {
    fail(`WEST_SEA_ENCOUNTER_FORECAST '${sp.speciesId}' missing mini sprite`);
  }
}

const rankDeckhand = getLighthouseKeeperRank({
  lighthouseLit: false,
  jasmineWins: 0,
  chartCount: 0,
  whirlCleared: false,
  totalScans: 0,
});
const rankMaster = getLighthouseKeeperRank({
  lighthouseLit: true,
  jasmineWins: 2,
  chartCount: 3,
  whirlCleared: true,
  totalScans: 6,
});
if (rankDeckhand.tier !== 'deckhand' || rankMaster.tier !== 'master') {
  fail(`getLighthouseKeeperRank mismatch: deckhand=${rankDeckhand.tier}, master=${rankMaster.tier}`);
}

const lhFly = getRouteFlyCoords('/lighthouse');
if (lhFly.x !== 27 || lhFly.y !== 32) {
  fail(`getRouteFlyCoords('/lighthouse') mismatch: ${JSON.stringify(lhFly)}`);
}
if (!existsSync(resolve(root, 'src/pages/lighthouse.astro'))) {
  fail('Missing src/pages/lighthouse.astro');
} else {
  const lhAstro = readFileSync(resolve(root, 'src/pages/lighthouse.astro'), 'utf8');
  if (!lhAstro.includes('<style is:global>')) {
    fail('src/pages/lighthouse.astro must use <style is:global> so dynamic DS chips render styled');
  }
  for (const tabId of ['beacon', 'signal', 'sonar', 'telescope', 'supply']) {
    if (!lhAstro.includes(`data-lh-tab="${tabId}"`)) {
      fail(`src/pages/lighthouse.astro missing data-lh-tab="${tabId}"`);
    }
  }
  if (!lhAstro.includes('id="lh-signal-canvas"') || !lhAstro.includes('id="lh-speaker-portrait"')) {
    fail('src/pages/lighthouse.astro missing lh-signal-canvas or lh-speaker-portrait');
  }
  const lhCtrlSrc = readFileSync(resolve(root, 'src/game/lighthouse/lighthouseController.ts'), 'utf8');
  if (!lhCtrlSrc.includes('pkm-shop-row') || lhCtrlSrc.includes('pkm-mart-row')) {
    fail('lighthouseController.ts must use pkm-shop-row and no leftover undefined pkm-mart-row');
  }
}

for (const shopItem of LIGHTHOUSE_SUPPLY_SHOP) {
  if (!hasPokemonItemIcon(shopItem.iconKey)) {
    fail(`LIGHTHOUSE_SUPPLY_SHOP['${shopItem.id}'] missing icon '${shopItem.iconKey}'`);
  }
}
if (
  computeLighthouseDiscountPct('deckhand') !== 0 ||
  computeLighthouseDiscountPct('master') !== 15
) {
  fail('computeLighthouseDiscountPct returned unexpected tier discount');
}

const deterministicSeq = generateSignalSequence(5, () => 0.25);
if (
  SIGNAL_LAMP_TIERS.length !== 3 ||
  deterministicSeq.length !== 5 ||
  deterministicSeq[0] !== SIGNAL_LAMP_COLORS[1].id
) {
  fail(`Signal Lamp mini-game sequence helper failed: ${JSON.stringify(deterministicSeq)}`);
}
console.log(
  `✅ Glitter Lighthouse interior (/lighthouse, ${LIGHTHOUSE_PROPS.length} props, Signal Lamp, Supply & Jasmine 3v3) verified`
);

// 15. Captain Briney's Beach House (/boathouse) Integrity Checks
if (BOATHOUSE_COLLISION.length !== BOATHOUSE_COLS * BOATHOUSE_ROWS) {
  fail(`BOATHOUSE_COLLISION length ${BOATHOUSE_COLLISION.length} != ${BOATHOUSE_COLS * BOATHOUSE_ROWS}`);
}
const bhSpawnIdx = BOATHOUSE_SPAWN.y * BOATHOUSE_COLS + BOATHOUSE_SPAWN.x;
const bhExitIdx = (BOATHOUSE_ROWS - 1) * BOATHOUSE_COLS + 7;
if (BOATHOUSE_COLLISION[bhSpawnIdx] !== 0 || BOATHOUSE_COLLISION[bhExitIdx] !== 0) {
  fail('Boathouse spawn or exit tile is blocked');
}

const bhCollArr = Uint8Array.from(BOATHOUSE_COLLISION);
for (const [label, tx, ty] of [
  ['Charter Helm', 7, 4],
  ['Captain Briney', 5, 4],
  ['Peeko Wingull', 9, 4],
  ['Sea Chart Table', 2, 4],
  ['Fishing Tackle Rack', 12, 4],
  ['Salvage Appraisal Bench', 3, 7],
  ['Harbor Empoleon', 8, 7],
  ['Coastal Tea Nook', 11, 7],
  ['Exit Door', 7, 11],
] as const) {
  const path = findPath(
    { x: BOATHOUSE_SPAWN.x, y: BOATHOUSE_SPAWN.y },
    { x: tx, y: ty },
    bhCollArr,
    BOATHOUSE_COLS,
    BOATHOUSE_ROWS
  );
  if (!path || path.length === 0) {
    fail(`Boathouse station "${label}" (${tx}, ${ty}) unreachable from spawn`);
  }
}

const brineyBoss = buildCaptainBrineyTrainer(24);
if (brineyBoss.team.length < 3) {
  fail('buildCaptainBrineyTrainer expected at least 3 Pokémon');
}
for (const mon of brineyBoss.team) {
  const cid = mon.critterId || '';
  if (!hasCritterBattleSprite(cid)) {
    fail(`Boathouse Briney Pokemon "${mon.name}" missing battle sprite for "${cid}"`);
  }
  for (const mv of mon.moves || []) {
    if (!MOVES_DB[mv]) {
      fail(`Boathouse Briney Pokemon "${mon.name}" references unknown move "${mv}"`);
    }
  }
}
if (!CHARACTER_NPC_CATALOG.some((n) => n.id === brineyBoss.npcSpriteId)) {
  fail(`Boathouse Briney npcSpriteId "${brineyBoss.npcSpriteId}" not in CHARACTER_NPC_CATALOG`);
}

for (const sp of BOATHOUSE_FISH_SPECIES) {
  if (!hasPokemonMiniSprite(sp.speciesId)) {
    fail(`BOATHOUSE_FISH_SPECIES '${sp.speciesId}' missing mini sprite`);
  }
  if (!hasCritterBattleSprite(sp.speciesId)) {
    fail(`BOATHOUSE_FISH_SPECIES '${sp.speciesId}' missing battle sprite`);
  }
}
for (const bait of BOATHOUSE_BAIT_SPECS) {
  if (!hasPokemonItemIcon(bait.iconKey)) {
    fail(`BOATHOUSE_BAIT_SPECS['${bait.id}'] missing icon '${bait.iconKey}'`);
  }
}
for (const barter of BOATHOUSE_RELIC_BARTER) {
  if (!hasPokemonItemIcon(barter.costIconKey) || !hasPokemonItemIcon(barter.rewardIconKey)) {
    fail(`BOATHOUSE_RELIC_BARTER['${barter.id}'] missing item icon`);
  }
}
const brineyDeckhand = buildBrineyDeckhandTrainer(22);
if (brineyDeckhand.team.length !== 2) {
  fail(`buildBrineyDeckhandTrainer expected 2 Pokémon, got ${brineyDeckhand.team.length}`);
}
for (const mon of brineyDeckhand.team) {
  const cid = mon.critterId || '';
  if (!hasCritterBattleSprite(cid)) {
    fail(`Boathouse Deckhand Pokemon "${mon.name}" missing battle sprite for "${cid}"`);
  }
  for (const mv of mon.moves || []) {
    if (!MOVES_DB[mv]) {
      fail(`Boathouse Deckhand Pokemon "${mon.name}" references unknown move "${mv}"`);
    }
  }
}
if (computeChainShinyMult(0) !== 1 || computeChainShinyMult(6) !== 4) {
  fail('computeChainShinyMult threshold check failed');
}
const featuredSalvage = getFeaturedSalvageKey('2026-12-10');
if (!BOATHOUSE_SELL_PREMIUM.some((s) => s.bagKey === featuredSalvage)) {
  fail(`getFeaturedSalvageKey returned invalid key '${featuredSalvage}'`);
}
const tideSample = getCurrentWestSeaTide(new Date('2026-12-10T10:00:00Z'));
if (!tideSample.label) {
  fail('getCurrentWestSeaTide returned empty label');
}
const salvageSummarySample = getTotalSalvageAppraisalSummary(
  { pearl: 1, heart_scale: 2 },
  '2026-12-10',
  new Date('2026-12-10T10:00:00Z')
);
if (salvageSummarySample.totalItems !== 3 || salvageSummarySample.totalValue <= 0) {
  fail(`getTotalSalvageAppraisalSummary mismatch: ${JSON.stringify(salvageSummarySample)}`);
}
const bhCtrlSrc = readFileSync(resolve(root, 'src/game/boathouse/boathouseController.ts'), 'utf8');
if (!bhCtrlSrc.includes('pkm-shop-row') || bhCtrlSrc.includes('pkm-mart-row')) {
  fail('boathouseController.ts must use pkm-shop-row (and no leftover undefined pkm-mart-row)');
}
for (const shopItem of BOATHOUSE_DIVE_SHOP) {
  if (!hasPokemonItemIcon(shopItem.iconKey)) {
    fail(`BOATHOUSE_DIVE_SHOP['${shopItem.id}'] missing icon '${shopItem.iconKey}'`);
  }
}
for (const sellItem of BOATHOUSE_SELL_PREMIUM) {
  if (!hasPokemonItemIcon(sellItem.iconKey)) {
    fail(`BOATHOUSE_SELL_PREMIUM['${sellItem.bagKey}'] missing icon '${sellItem.iconKey}'`);
  }
}

const fishHit = evaluateFishingCast('super', 0.5, () => 0.1);
const fishMiss = evaluateFishingCast('bamboo', 0.05, () => 0.1);
if (!fishHit.hit || fishHit.grade !== 'perfect' || fishMiss.hit) {
  fail(`evaluateFishingCast returned unexpected outcome: hit=${JSON.stringify(fishHit)}, miss=${JSON.stringify(fishMiss)}`);
}

const swabRank = getBoathouseMarinerRank({
  boathouseCompleted: false,
  chartCount: 0,
  brineyWins: 0,
  fishCaughtTotal: 0,
  fishDexCount: 0,
});
const captainRank = getBoathouseMarinerRank({
  boathouseCompleted: true,
  chartCount: 3,
  brineyWins: 2,
  fishCaughtTotal: 6,
  fishDexCount: 6,
});
if (swabRank.tier !== 'swab' || captainRank.tier !== 'captain') {
  fail(`getBoathouseMarinerRank mismatch: swab=${swabRank.tier}, captain=${captainRank.tier}`);
}

const bhFly = getRouteFlyCoords('/boathouse');
if (bhFly.x !== 17 || bhFly.y !== 44) {
  fail(`getRouteFlyCoords('/boathouse') mismatch: ${JSON.stringify(bhFly)}`);
}
if (!existsSync(resolve(root, 'src/pages/boathouse.astro'))) {
  fail('Missing src/pages/boathouse.astro');
} else {
  const bhAstro = readFileSync(resolve(root, 'src/pages/boathouse.astro'), 'utf8');
  if (!bhAstro.includes('<style is:global>')) {
    fail('src/pages/boathouse.astro must use <style is:global>');
  }
  for (const tabId of ['charter', 'fishing', 'voyage', 'salvage', 'logbook']) {
    if (!bhAstro.includes(`data-bh-tab="${tabId}"`)) {
      fail(`src/pages/boathouse.astro missing data-bh-tab="${tabId}"`);
    }
  }
  if (!bhAstro.includes('id="bh-pier-canvas"') || !bhAstro.includes('id="bh-speaker-portrait"')) {
    fail('src/pages/boathouse.astro missing bh-pier-canvas or bh-speaker-portrait');
  }
}
console.log(
  `✅ Captain Briney's Beach House (/boathouse, ${BOATHOUSE_PROPS.length} props, Angling, Salvage & Briney 3v3) verified`
);

// 16. Obsidian Ember Forge (/forge) Integrity Checks
if (EMBER_FORGE_COLLISION.length !== EMBER_FORGE_COLS * EMBER_FORGE_ROWS) {
  fail(`EMBER_FORGE_COLLISION length ${EMBER_FORGE_COLLISION.length} != ${EMBER_FORGE_COLS * EMBER_FORGE_ROWS}`);
}
const fgSpawnIdx = EMBER_FORGE_SPAWN.y * EMBER_FORGE_COLS + EMBER_FORGE_SPAWN.x;
const fgExitIdx = (EMBER_FORGE_ROWS - 1) * EMBER_FORGE_COLS + 7;
if (EMBER_FORGE_COLLISION[fgSpawnIdx] !== 0 || EMBER_FORGE_COLLISION[fgExitIdx] !== 0) {
  fail('Ember Forge spawn or exit tile is blocked');
}

const fgCollArr = Uint8Array.from(EMBER_FORGE_COLLISION);
for (const [label, tx, ty] of [
  ['Smith Flannery', 5, 4],
  ['Torkoal', 9, 4],
  ['Obsidian Anvil', 7, 4],
  ['Magma Smelter', 2, 4],
  ['Relic Supply Counter', 12, 4],
  ['Hinoki Onsen', 3, 7],
  ['Smithing Spirit Groudon', 8, 7],
  ['Forgemaster Ledger', 11, 7],
  ['Exit Door', 7, 11],
] as const) {
  const path = findPath(
    { x: EMBER_FORGE_SPAWN.x, y: EMBER_FORGE_SPAWN.y },
    { x: tx, y: ty },
    fgCollArr,
    EMBER_FORGE_COLS,
    EMBER_FORGE_ROWS
  );
  if (!path || path.length === 0) {
    fail(`Ember Forge station "${label}" (${tx}, ${ty}) unreachable from spawn`);
  }
}

const forgeMasterBoss = buildEmberForgeMasterTrainer(24);
if (forgeMasterBoss.team.length !== 3 || forgeMasterBoss.arenaTheme !== 'volcanic') {
  fail(`buildEmberForgeMasterTrainer expected 3 Pokémon & volcanic arena`);
}
for (const mon of forgeMasterBoss.team) {
  const cid = mon.critterId || '';
  if (!hasCritterBattleSprite(cid)) {
    fail(`Ember Forge Master Pokemon "${mon.name}" missing battle sprite for "${cid}"`);
  }
  for (const mv of mon.moves || []) {
    if (!MOVES_DB[mv]) {
      fail(`Ember Forge Master Pokemon "${mon.name}" references unknown move "${mv}"`);
    }
  }
}
if (!forgeMasterBoss.npcSpriteId || !PMD_POKEMON_CONFIGS[forgeMasterBoss.npcSpriteId]) {
  fail(`Ember Forge Master npcSpriteId "${forgeMasterBoss.npcSpriteId}" missing in PMD_POKEMON_CONFIGS`);
}

for (const shopItem of EMBER_FORGE_SHOP) {
  if (!hasPokemonItemIcon(shopItem.iconKey)) {
    fail(`EMBER_FORGE_SHOP['${shopItem.id}'] missing icon '${shopItem.iconKey}'`);
  }
}

const strikePerfect = evaluateAnvilStrike('obsidian_mold', 0.5);
const strikeGreat = evaluateAnvilStrike('obsidian_mold', 0.4);
const strikeMiss = evaluateAnvilStrike('obsidian_mold', 0.05);
if (strikePerfect.grade !== 'perfect' || strikeGreat.grade !== 'great' || strikeMiss.grade !== 'miss') {
  fail(`evaluateAnvilStrike returned unexpected grades: perfect=${strikePerfect.grade}, great=${strikeGreat.grade}, miss=${strikeMiss.grade}`);
}

const fgApprentice = getEmberForgeRank({
  emberForgeCompleted: false,
  torkoalBond: 0,
  forgeWins: 0,
  itemsTemperedTotal: 0,
  perfectTempersTotal: 0,
});
const fgStoker = getEmberForgeRank({
  emberForgeCompleted: true,
  torkoalBond: 1,
  forgeWins: 0,
  itemsTemperedTotal: 1,
  perfectTempersTotal: 0,
});
const fgObsidian = getEmberForgeRank({
  emberForgeCompleted: true,
  torkoalBond: 2,
  forgeWins: 1,
  itemsTemperedTotal: 2,
  perfectTempersTotal: 1,
});
const fgGrandmaster = getEmberForgeRank({
  emberForgeCompleted: true,
  torkoalBond: 5,
  forgeWins: 3,
  itemsTemperedTotal: 6,
  perfectTempersTotal: 4,
});
if (
  fgApprentice.discountPct !== 0 ||
  fgStoker.discountPct !== 5 ||
  fgObsidian.discountPct !== 10 ||
  fgGrandmaster.discountPct !== 15
) {
  fail(
    `getEmberForgeRank discount tiers failed: ${fgApprentice.discountPct}/${fgStoker.discountPct}/${fgObsidian.discountPct}/${fgGrandmaster.discountPct}`
  );
}

const fgFly = getRouteFlyCoords('/forge');
if (fgFly.x !== 10 || fgFly.y !== 95) {
  fail(`getRouteFlyCoords('/forge') mismatch: ${JSON.stringify(fgFly)}`);
}

// Regression guard: Town /forge exits to (10,95,down) while Dark Castle /dark-castle/forge stays at (33,25,down)
const forgeRespawn = townConfig.getExitRespawnForPlace('forge');
const darkForgeRespawn = townConfig.getExitRespawnForPlace('dark-forge');
const darkCastleForgeRespawn = townConfig.getExitRespawnForPlace('dark-castle/forge');
if (
  forgeRespawn !== '10,95,down' ||
  darkForgeRespawn !== '33,25,down' ||
  darkCastleForgeRespawn !== '33,25,down'
) {
  fail(
    `getExitRespawnForPlace regression: forge="${forgeRespawn}", dark-forge="${darkForgeRespawn}", dark-castle/forge="${darkCastleForgeRespawn}"`
  );
}

for (const craft of EMBER_FORGE_CRAFTS) {
  for (const inp of craft.inputs) {
    if (!hasPokemonItemIcon(inp.iconKey)) {
      fail(`EMBER_FORGE_CRAFTS['${craft.id}'] missing input icon '${inp.iconKey}'`);
    }
  }
  for (const out of craft.outputs) {
    if (!hasPokemonItemIcon(out.iconKey)) {
      fail(`EMBER_FORGE_CRAFTS['${craft.id}'] missing output icon '${out.iconKey}'`);
    }
  }
}

for (const wildSp of EMBER_FORGE_CALDERA_SPECIES) {
  if (!hasCritterBattleSprite(wildSp.id)) {
    fail(`EMBER_FORGE_CALDERA_SPECIES missing battle sprite for "${wildSp.id}"`);
  }
  const enc = buildCalderaEncounterDetail(wildSp.id, 24, true);
  if (enc.habitat !== 'static' || enc.forcedSpecies.id !== wildSp.id) {
    fail(`buildCalderaEncounterDetail invalid payload for "${wildSp.id}"`);
  }
}

if (!existsSync(resolve(root, 'src/pages/forge.astro'))) {
  fail('Missing src/pages/forge.astro');
} else {
  const fgAstro = readFileSync(resolve(root, 'src/pages/forge.astro'), 'utf8');
  if (!fgAstro.includes('<style is:global>')) {
    fail('src/pages/forge.astro must use <style is:global>');
  }
  for (const tabId of ['forge', 'anvil', 'onsen', 'supply', 'logbook']) {
    if (!fgAstro.includes(`data-fg-tab="${tabId}"`)) {
      fail(`src/pages/forge.astro missing data-fg-tab="${tabId}"`);
    }
  }
  if (!fgAstro.includes('id="fg-anvil-canvas"') || !fgAstro.includes('id="fg-speaker-portrait"')) {
    fail('src/pages/forge.astro missing fg-anvil-canvas or fg-speaker-portrait');
  }
  if (!fgAstro.includes('href="/neighbour"') || fgAstro.includes('href="/daycare"')) {
    fail('src/pages/forge.astro must point Day Care links to /neighbour, never /daycare');
  }
}
const fgCtrl = readFileSync(resolve(root, 'src/game/forge/emberForgeController.ts'), 'utf8');
if (!fgCtrl.includes('pkm-shop-row') || fgCtrl.includes('pkm-mart-row')) {
  fail('emberForgeController.ts must use pkm-shop-row and never pkm-mart-row');
}
console.log(
  `✅ Obsidian Ember Forge (/forge, ${EMBER_FORGE_PROPS.length} props, Live Anvil, Caldera Encounters, Relic Crafting & Groudon 3v3) verified`
);

// 17. Sacred Ilex Shrine (/shrine) Integrity Checks
if (SHRINE_COLLISION.length !== SHRINE_COLS * SHRINE_ROWS) {
  fail(`SHRINE_COLLISION length ${SHRINE_COLLISION.length} != ${SHRINE_COLS * SHRINE_ROWS}`);
}
const shSpawnIdx = SHRINE_SPAWN.y * SHRINE_COLS + SHRINE_SPAWN.x;
const shExitIdx = (SHRINE_ROWS - 1) * SHRINE_COLS + 7;
if (SHRINE_COLLISION[shSpawnIdx] !== 0 || SHRINE_COLLISION[shExitIdx] !== 0) {
  fail('Shrine spawn or exit tile is blocked');
}

const shCollArr = Uint8Array.from(SHRINE_COLLISION);
for (const [label, tx, ty] of [
  ['Maiden Sayo', 5, 4],
  ['Celebi', 9, 4],
  ['GS Ball Altar', 7, 4],
  ['Omikuji Stand', 2, 4],
  ['Sacred Amulet Counter', 12, 4],
  ['Temizuya Basin', 3, 7],
  ['Guardian Gardevoir', 8, 7],
  ['Johto Chronicle Desk', 11, 7],
  ['Exit Door', 7, 11],
] as const) {
  const path = findPath(
    { x: SHRINE_SPAWN.x, y: SHRINE_SPAWN.y },
    { x: tx, y: ty },
    shCollArr,
    SHRINE_COLS,
    SHRINE_ROWS
  );
  if (!path || path.length === 0) {
    fail(`Shrine station "${label}" (${tx}, ${ty}) unreachable from spawn`);
  }
}

const shrineMasterBoss = buildShrineMasterTrainer(24);
if (shrineMasterBoss.team.length !== 3 || shrineMasterBoss.arenaTheme !== 'meadow') {
  fail('buildShrineMasterTrainer expected 3 Pokémon & meadow arena');
}
for (const mon of shrineMasterBoss.team) {
  const cid = mon.critterId || '';
  if (!hasCritterBattleSprite(cid)) {
    fail(`Shrine Master Pokemon "${mon.name}" missing battle sprite for "${cid}"`);
  }
  for (const mv of mon.moves || []) {
    if (!MOVES_DB[mv]) {
      fail(`Shrine Master Pokemon "${mon.name}" references unknown move "${mv}"`);
    }
  }
}
if (!shrineMasterBoss.npcSpriteId || !PMD_POKEMON_CONFIGS[shrineMasterBoss.npcSpriteId]) {
  fail(`Shrine Master npcSpriteId "${shrineMasterBoss.npcSpriteId}" missing in PMD_POKEMON_CONFIGS`);
}

for (const shopItem of SHRINE_AMULET_SHOP) {
  if (!hasPokemonItemIcon(shopItem.iconKey)) {
    fail(`SHRINE_AMULET_SHOP['${shopItem.id}'] missing icon '${shopItem.iconKey}'`);
  }
}

const melody = generateChimeMelody(4, () => 0.3);
const validBells = new Set(SHRINE_CHIME_BELLS.map((b) => b.id));
const chimeMatch = evaluateChimeMelody(melody, melody);
const chimeMismatch = evaluateChimeMelody(['gold', 'gold', 'gold', 'gold'], ['leaf', 'breeze', 'moon', 'gold']);
if (
  melody.length !== 4 ||
  melody.some((id) => !validBells.has(id)) ||
  !chimeMatch.matched ||
  chimeMismatch.matched
) {
  fail(`Shrine Chime melody evaluation failed: melody=${JSON.stringify(melody)}`);
}

const shPilgrim = getShrineKeeperRank({
  ilexToriiCompleted: false,
  celebiBond: 0,
  shrineWins: 0,
  chimesClearedTotal: 0,
});
const shAcolyte = getShrineKeeperRank({
  ilexToriiCompleted: true,
  celebiBond: 0,
  shrineWins: 0,
  chimesClearedTotal: 0,
});
const shWarden = getShrineKeeperRank({
  ilexToriiCompleted: true,
  celebiBond: 2,
  shrineWins: 1,
  chimesClearedTotal: 2,
});
const shOracle = getShrineKeeperRank({
  ilexToriiCompleted: true,
  celebiBond: 5,
  shrineWins: 2,
  chimesClearedTotal: 4,
});
if (
  shPilgrim.discountPct !== 0 ||
  shAcolyte.discountPct !== 5 ||
  shWarden.discountPct !== 10 ||
  shOracle.discountPct !== 15
) {
  fail(
    `getShrineKeeperRank discount tiers failed: ${shPilgrim.discountPct}/${shAcolyte.discountPct}/${shWarden.discountPct}/${shOracle.discountPct}`
  );
}

const shFly = getRouteFlyCoords('/shrine');
const shExit = townConfig.getExitRespawnForPlace('shrine');
if (shFly.x !== 68 || shFly.y !== 94 || shExit !== '68,94,down') {
  fail(`Shrine coordinates check failed: fly=${JSON.stringify(shFly)}, exit="${shExit}"`);
}

for (const offer of SHRINE_OFFERINGS) {
  for (const inp of offer.inputs) {
    if (!hasPokemonItemIcon(inp.iconKey)) {
      fail(`SHRINE_OFFERINGS['${offer.id}'] missing input icon '${inp.iconKey}'`);
    }
  }
  for (const out of offer.outputs) {
    if (!hasPokemonItemIcon(out.iconKey)) {
      fail(`SHRINE_OFFERINGS['${offer.id}'] missing output icon '${out.iconKey}'`);
    }
  }
}

for (const sp of SHRINE_FOREST_SPIRITS) {
  if (!hasCritterBattleSprite(sp.id)) {
    fail(`SHRINE_FOREST_SPIRITS missing battle sprite for "${sp.id}"`);
  }
  const enc = buildShrineSpiritEncounterDetail(sp.id, 24, true);
  if (enc.habitat !== 'static' || enc.forcedSpecies.id !== sp.id) {
    fail(`buildShrineSpiritEncounterDetail invalid payload for "${sp.id}"`);
  }
}

if (!existsSync(resolve(root, 'src/pages/shrine.astro'))) {
  fail('Missing src/pages/shrine.astro');
} else {
  const shAstro = readFileSync(resolve(root, 'src/pages/shrine.astro'), 'utf8');
  if (!shAstro.includes('<style is:global>')) {
    fail('src/pages/shrine.astro must use <style is:global>');
  }
  for (const tabId of ['shrine', 'chimes', 'omikuji', 'amulets', 'chronicle']) {
    if (!shAstro.includes(`data-sh-tab="${tabId}"`)) {
      fail(`src/pages/shrine.astro missing data-sh-tab="${tabId}"`);
    }
  }
  if (!shAstro.includes('id="sh-chime-canvas"') || !shAstro.includes('id="sh-speaker-portrait"')) {
    fail('src/pages/shrine.astro missing sh-chime-canvas or sh-speaker-portrait');
  }
}
const shCtrl = readFileSync(resolve(root, 'src/game/shrine/shrineController.ts'), 'utf8');
if (!shCtrl.includes('pkm-shop-row') || shCtrl.includes('pkm-mart-row')) {
  fail('shrineController.ts must use pkm-shop-row and never pkm-mart-row');
}
const encModal = readFileSync(resolve(root, 'src/components/EncounterModal.astro'), 'utf8');
if (!encModal.includes("document.addEventListener('town:charizard'")) {
  fail('EncounterModal.astro missing town:charizard listener');
}
const refillIdx = encModal.indexOf("document.addEventListener('town:refill-balls'");
if (refillIdx === -1 || encModal.slice(refillIdx, refillIdx + 220).includes('startCharizardEncounter')) {
  fail('EncounterModal.astro town:refill-balls listener must NOT trigger startCharizardEncounter');
}
const ilexSpot = ROAMING_LEGENDARY_SPOTS.find((s) => s.id === 'ilex');
if (!ilexSpot || (ilexSpot.x === 68 && ilexSpot.y === 94)) {
  fail('Roaming Celebi ilex spot must not stand on the Sacred Ilex Shrine doorway (68, 94)');
}
const emberSpot = ROAMING_LEGENDARY_SPOTS.find((s) => s.id === 'ember-glade');
if (!emberSpot || (emberSpot.x === 10 && emberSpot.y === 95)) {
  fail('Roaming Celebi ember-glade spot must not stand on the Obsidian Forge doorway (10, 95)');
}
for (const spot of [ilexSpot, emberSpot]) {
  if (!spot) continue;
  if (townMapCheck.collision[spot.y * townMapCheck.w + spot.x] !== 0) {
    fail(`Roaming Celebi spot "${spot.id}" (${spot.x}, ${spot.y}) must be walkable collision === 0`);
  }
  const footPath = findPath({ x: 48, y: 28 }, { x: spot.x, y: spot.y }, swarmNavColl, townMapCheck.w, townMapCheck.h);
  if (!footPath || footPath.length === 0) {
    fail(`Roaming Celebi spot "${spot.id}" (${spot.x}, ${spot.y}) must be reachable on foot from Town Square (48, 28)`);
  }
}
const rpgSysSrc = readFileSync(resolve(root, 'src/engine/core/rpgOverworldSystems.ts'), 'utf8');
if (!rpgSysSrc.includes('return spot.x === tx && spot.y === ty;')) {
  fail('rpgOverworldSystems.ts isRoamingCelebiAt must use exact tile match (spot.x === tx && spot.y === ty)');
}
const townOverworldSrc = readFileSync(resolve(root, 'src/engine/core/interactions/townOverworldInteractions.ts'), 'utf8');
if (!townOverworldSrc.includes('!activeTarget && engine.rpgOverworld.isRoamingCelebiAt(fx, fy)')) {
  fail('townOverworldInteractions.ts must not let Roaming Celebi hijack an explicit activeTarget landmark');
}
console.log(
  `✅ Sacred Ilex Shrine (/shrine, ${SHRINE_PROPS.length} props, Live Chimes, Forest Spirits, Offerings & Celebi 3v3) verified`
);

// 18. Mt. Coronet Spear Pillar Sanctum (/spear-pillar) Integrity Checks
if (SPEAR_PILLAR_COLLISION.length !== SPEAR_PILLAR_COLS * SPEAR_PILLAR_ROWS) {
  fail(`SPEAR_PILLAR_COLLISION length ${SPEAR_PILLAR_COLLISION.length} != ${SPEAR_PILLAR_COLS * SPEAR_PILLAR_ROWS}`);
}
const spSpawnIdx = SPEAR_PILLAR_SPAWN.y * SPEAR_PILLAR_COLS + SPEAR_PILLAR_SPAWN.x;
const spExitIdx = (SPEAR_PILLAR_ROWS - 1) * SPEAR_PILLAR_COLS + 7;
if (SPEAR_PILLAR_COLLISION[spSpawnIdx] !== 0 || SPEAR_PILLAR_COLLISION[spExitIdx] !== 0) {
  fail('Spear Pillar spawn or exit tile is blocked');
}

const spCollArr = Uint8Array.from(SPEAR_PILLAR_COLLISION);
for (const [label, tx, ty] of [
  ['Champion Cynthia', 5, 4],
  ['Dialga', 9, 4],
  ['Tri-Orb Altar', 7, 4],
  ['Celestic Star Tablet', 2, 4],
  ['Relic Treasury Counter', 12, 4],
  ['Astral Starlight Basin', 3, 7],
  ['Palkia', 8, 7],
  ['Sinnoh Chronicle Desk', 11, 7],
  ['Exit Door', 7, 11],
] as const) {
  const path = findPath(
    { x: SPEAR_PILLAR_SPAWN.x, y: SPEAR_PILLAR_SPAWN.y },
    { x: tx, y: ty },
    spCollArr,
    SPEAR_PILLAR_COLS,
    SPEAR_PILLAR_ROWS
  );
  if (!path || path.length === 0) {
    fail(`Spear Pillar station "${label}" (${tx}, ${ty}) unreachable from spawn`);
  }
}

const creationBoss = buildSpearCreationTrainer(24);
const cynthiaBoss = buildSpearCynthiaTrainer(26);
const originBoss = buildSpearOriginTrainer(28);
if (creationBoss.team.length !== 2 || cynthiaBoss.team.length !== 3 || originBoss.team.length !== 3) {
  fail(
    `Spear Pillar trainers team lengths mismatch: creation=${creationBoss.team.length}, cynthia=${cynthiaBoss.team.length}, origin=${originBoss.team.length}`
  );
}
if (originBoss.id !== SPEAR_ORIGIN_TRAINER_ID) {
  fail(`buildSpearOriginTrainer ID mismatch: "${originBoss.id}"`);
}
for (const tr of [creationBoss, cynthiaBoss, originBoss]) {
  if (tr.arenaTheme !== 'cosmic') {
    fail(`Spear Pillar trainer "${tr.name}" expected cosmic arenaTheme`);
  }
  if (!tr.npcSpriteId || !PMD_POKEMON_CONFIGS[tr.npcSpriteId]) {
    fail(`Spear Pillar trainer "${tr.name}" npcSpriteId missing in PMD_POKEMON_CONFIGS`);
  }
  for (const mon of tr.team) {
    const cid = mon.critterId || '';
    if (!hasCritterBattleSprite(cid)) {
      fail(`Spear Pillar Pokemon "${mon.name}" missing battle sprite for "${cid}"`);
    }
    for (const mv of mon.moves || []) {
      if (!MOVES_DB[mv]) {
        fail(`Spear Pillar Pokemon "${mon.name}" references unknown move "${mv}"`);
      }
    }
  }
}

for (const shopItem of SPEAR_PILLAR_SHOP) {
  if (!hasPokemonItemIcon(shopItem.iconKey)) {
    fail(`SPEAR_PILLAR_SHOP['${shopItem.id}'] missing icon '${shopItem.iconKey}'`);
  }
}

if (SPEAR_SUMMIT_ENCOUNTERS.length < 6) {
  fail(`Expected at least 6 SPEAR_SUMMIT_ENCOUNTERS species, got ${SPEAR_SUMMIT_ENCOUNTERS.length}`);
}
for (const enc of SPEAR_SUMMIT_ENCOUNTERS) {
  if (!hasCritterBattleSprite(enc.id)) {
    fail(`SPEAR_SUMMIT_ENCOUNTERS['${enc.id}'] missing battle sprite`);
  }
  const riftDetail = buildSummitRiftEncounterDetail(enc.id, 26, true);
  if (riftDetail.forcedSpecies.id !== enc.id || riftDetail.forcedLevel < 18) {
    fail(`buildSummitRiftEncounterDetail failed for '${enc.id}'`);
  }
}

for (const tx of SPEAR_TRANSMUTES) {
  for (const inp of tx.inputs) {
    if (!hasPokemonItemIcon(inp.iconKey)) {
      fail(`SPEAR_TRANSMUTES['${tx.id}'] input missing icon '${inp.iconKey}'`);
    }
  }
  for (const out of tx.outputs) {
    if (!hasPokemonItemIcon(out.iconKey)) {
      fail(`SPEAR_TRANSMUTES['${tx.id}'] output missing icon '${out.iconKey}'`);
    }
  }
}

if (SPEAR_COSMIC_BUFFS.length !== 3 || SPEAR_MYTH_CHAPTERS.length !== 4 || SPEAR_EXPEDITION_DESTS.length !== 4) {
  fail('Spear Pillar Cosmic Buffs (3), Myth Chapters (4), or Expedition Dests (4) count mismatch');
}
for (const buff of SPEAR_COSMIC_BUFFS) {
  if (!hasPokemonItemIcon(buff.iconKey)) {
    fail(`SPEAR_COSMIC_BUFFS['${buff.id}'] missing icon '${buff.iconKey}'`);
  }
}
for (const ch of SPEAR_MYTH_CHAPTERS) {
  if (!hasPokemonItemIcon(ch.iconKey)) {
    fail(`SPEAR_MYTH_CHAPTERS['${ch.id}'] missing icon '${ch.iconKey}'`);
  }
}

// Verify deterministic Tri-Orb puzzle solvability across all 3 tiers
const solPaths: Record<string, (0 | 1 | 2)[]> = {
  time_ring: [0, 2],
  space_rift: [0, 1, 2],
  origin_seal: [0, 0, 1, 2],
};
for (const tier of SPEAR_ALIGN_TIERS) {
  let rings: [number, number, number] = [tier.initialRings[0], tier.initialRings[1], tier.initialRings[2]];
  if (isOrbAligned(rings)) {
    fail(`Spear Pillar Tri-Orb preset '${tier.id}' started already aligned`);
  }
  for (const step of solPaths[tier.id] || []) {
    rings = applyOrbDialStep(rings, step);
  }
  if (!isOrbAligned(rings)) {
    fail(`Spear Pillar Tri-Orb preset '${tier.id}' did not solve to [0,0,0]: got ${JSON.stringify(rings)}`);
  }
}

const spPilgrim = getSpearPillarRank({
  creationCleared: false,
  celestialBond: 0,
  sanctumWins: 0,
  alignmentsTotal: 0,
});
const spScholar = getSpearPillarRank({
  creationCleared: true,
  celestialBond: 0,
  sanctumWins: 0,
  alignmentsTotal: 0,
});
const spWarden = getSpearPillarRank({
  creationCleared: true,
  celestialBond: 2,
  sanctumWins: 1,
  alignmentsTotal: 2,
});
const spChampion = getSpearPillarRank({
  creationCleared: true,
  celestialBond: 5,
  sanctumWins: 2,
  alignmentsTotal: 4,
});
if (
  spPilgrim.discountPct !== 0 ||
  spScholar.discountPct !== 5 ||
  spWarden.discountPct !== 10 ||
  spChampion.discountPct !== 15
) {
  fail(
    `getSpearPillarRank discount tiers failed: ${spPilgrim.discountPct}/${spScholar.discountPct}/${spWarden.discountPct}/${spChampion.discountPct}`
  );
}

// Separation guard: /spear-pillar exits to Coronet Torii (87,17,down), while /shrine stays at Ilex Torii (68,94,down)
const spFly = getRouteFlyCoords('/spear-pillar');
const spExit = townConfig.getExitRespawnForPlace('spear-pillar');
const shrineSepExit = townConfig.getExitRespawnForPlace('shrine');
if (
  spFly.x !== 87 ||
  spFly.y !== 17 ||
  spExit !== '87,17,down' ||
  shrineSepExit !== '68,94,down'
) {
  fail(`Spear Pillar / Shrine separation guard failed: fly=${JSON.stringify(spFly)}, spExit="${spExit}", shrineExit="${shrineSepExit}"`);
}

if (!existsSync(resolve(root, 'src/pages/spear-pillar.astro'))) {
  fail('Missing src/pages/spear-pillar.astro');
} else {
  const spAstro = readFileSync(resolve(root, 'src/pages/spear-pillar.astro'), 'utf8');
  if (!spAstro.includes('<style is:global>')) {
    fail('src/pages/spear-pillar.astro must use <style is:global>');
  }
  for (const tabId of ['sanctum', 'orbs', 'myths', 'treasury', 'chronicle']) {
    if (!spAstro.includes(`data-sp-tab="${tabId}"`)) {
      fail(`src/pages/spear-pillar.astro missing data-sp-tab="${tabId}"`);
    }
  }
  for (const uiToken of ['sp-orb-canvas', 'pkm-party-grid', 'pkm-footer-nav', 'sp-vs-banner']) {
    if (!spAstro.includes(uiToken)) {
      fail(`src/pages/spear-pillar.astro missing "${uiToken}"`);
    }
  }
}
const spSceneSrc = readFileSync(resolve(root, 'src/engine/spearPillarScene.ts'), 'utf8');
if (spSceneSrc.includes('ctx.arc(') || spSceneSrc.includes('ctx.ellipse(')) {
  fail('src/engine/spearPillarScene.ts must use pure pixel rendering (zero ctx.arc / ctx.ellipse)');
}
const spOrbSrc = readFileSync(resolve(root, 'src/game/spearPillar/spearOrbCanvas.ts'), 'utf8');
if (spOrbSrc.includes('ctx.arc(') || spOrbSrc.includes('ctx.ellipse(')) {
  fail('src/game/spearPillar/spearOrbCanvas.ts must use pure pixel rendering (zero ctx.arc / ctx.ellipse)');
}
const spCtrlSrc = readFileSync(resolve(root, 'src/game/spearPillar/spearPillarController.ts'), 'utf8');
if (!spCtrlSrc.includes('pkm-shop-row') || spCtrlSrc.includes('pkm-mart-row')) {
  fail('spearPillarController.ts must use pkm-shop-row and never pkm-mart-row');
}
console.log(
  `✅ Mt. Coronet Spear Pillar Sanctum (/spear-pillar, ${SPEAR_PILLAR_PROPS.length} props, Live 2D Orrery, Distortion Rifts, Origin 3v3 & Cynthia) verified`
);

// 19. Persistent Player Position Across Browser Refresh Checks
const validPos = sanitizeSavedPlayerPosition(
  { x: 10, y: 95, dir: 'up', riding: true, followerId: 'samurott', updatedAt: 12345 },
  100,
  100
);
const validRounded = sanitizeSavedPlayerPosition({ x: 7.4, y: 10.2, dir: 'down' }, 15, 12);
const badNeg = sanitizeSavedPlayerPosition({ x: -1, y: 5, dir: 'down' }, 100, 100);
const badOob = sanitizeSavedPlayerPosition({ x: 100, y: 10, dir: 'left' }, 100, 100);
const badRowOob = sanitizeSavedPlayerPosition({ x: 5, y: 12, dir: 'right' }, 15, 12);
const badDir = sanitizeSavedPlayerPosition({ x: 5, y: 5, dir: 'diagonal' }, 100, 100);
const badNull = sanitizeSavedPlayerPosition(null, 100, 100);

if (
  !validPos ||
  validPos.x !== 10 ||
  validPos.y !== 95 ||
  validPos.dir !== 'up' ||
  validPos.riding !== true ||
  validPos.followerId !== 'samurott' ||
  !validRounded ||
  validRounded.x !== 7 ||
  validRounded.y !== 10 ||
  badNeg !== null ||
  badOob !== null ||
  badRowOob !== null ||
  badDir !== null ||
  badNull !== null
) {
  fail('sanitizeSavedPlayerPosition validation checks failed');
}

if (
  !shouldRestoreInteriorPosition('forge', 'forge') ||
  !shouldRestoreInteriorPosition('', 'spear-pillar') ||
  !shouldRestoreInteriorPosition(null, 'shrine') ||
  !shouldRestoreInteriorPosition('about', 'home') ||
  shouldRestoreInteriorPosition('town', 'forge') ||
  shouldRestoreInteriorPosition('town', 'shrine') ||
  shouldRestoreInteriorPosition('digimon', 'dark-castle')
) {
  fail('shouldRestoreInteriorPosition refresh vs entrance transition checks failed');
}

console.log('✅ Persistent Player Position & Interior Refresh Restoration checks passed');

// 20. Johto Whirl Islands Sea-Cavern (/whirl-isles) Integrity Checks
if (WHIRL_ISLES_COLLISION.length !== WHIRL_ISLES_COLS * WHIRL_ISLES_ROWS) {
  fail(`WHIRL_ISLES_COLLISION length ${WHIRL_ISLES_COLLISION.length} != ${WHIRL_ISLES_COLS * WHIRL_ISLES_ROWS}`);
}
const wiSpawnIdx = WHIRL_ISLES_SPAWN.y * WHIRL_ISLES_COLS + WHIRL_ISLES_SPAWN.x;
const wiExitIdx = (WHIRL_ISLES_ROWS - 1) * WHIRL_ISLES_COLS + 7;
if (WHIRL_ISLES_COLLISION[wiSpawnIdx] !== 0 || WHIRL_ISLES_COLLISION[wiExitIdx] !== 0) {
  fail('Whirl Isles spawn or exit tile is blocked');
}

const wiCollArr = Uint8Array.from(WHIRL_ISLES_COLLISION);
for (const [label, tx, ty] of [
  ['Kimono Elder Kura', 5, 4],
  ['Guardian Lugia', 9, 4],
  ['Tidal Bell Altar', 7, 4],
  ['Deep-Sea Abyss Chart', 2, 4],
  ['Sea-Cave Relic Counter', 12, 4],
  ['Silver Tide-Spring Pool', 3, 7],
  ['Abyssal Kyogre', 8, 7],
  ['Sea-Voyager Chronicle Desk', 11, 7],
  ['Exit Door', 7, 11],
] as const) {
  const path = findPath(
    { x: WHIRL_ISLES_SPAWN.x, y: WHIRL_ISLES_SPAWN.y },
    { x: tx, y: ty },
    wiCollArr,
    WHIRL_ISLES_COLS,
    WHIRL_ISLES_ROWS
  );
  if (!path || path.length === 0) {
    fail(`Whirl Isles station "${label}" (${tx}, ${ty}) unreachable from spawn`);
  }
}

const wiBaseBoss = buildWhirlSanctumTrainer(24);
const wiKimonoBoss = buildWhirlKimonoTrainer(26);
const wiAbyssBoss = buildWhirlAbyssTrainer(28);
if (wiBaseBoss.team.length !== 2 || wiKimonoBoss.team.length !== 3 || wiAbyssBoss.team.length !== 3) {
  fail(
    `Whirl Isles trainers team lengths mismatch: whirl=${wiBaseBoss.team.length}, kimono=${wiKimonoBoss.team.length}, abyss=${wiAbyssBoss.team.length}`
  );
}
if (wiKimonoBoss.id !== WHIRL_KIMONO_TRAINER_ID || wiAbyssBoss.id !== WHIRL_ABYSS_TRAINER_ID) {
  fail(`Whirl Isles trainer ID mismatch: kimono="${wiKimonoBoss.id}", abyss="${wiAbyssBoss.id}"`);
}
for (const tr of [wiBaseBoss, wiKimonoBoss, wiAbyssBoss]) {
  if (tr.arenaTheme !== 'water') {
    fail(`Whirl Isles trainer "${tr.name}" expected water arenaTheme`);
  }
  if (!tr.npcSpriteId || !PMD_POKEMON_CONFIGS[tr.npcSpriteId]) {
    fail(`Whirl Isles trainer "${tr.name}" npcSpriteId missing in PMD_POKEMON_CONFIGS`);
  }
  for (const mon of tr.team) {
    const cid = mon.critterId || '';
    if (!hasCritterBattleSprite(cid)) {
      fail(`Whirl Isles Pokemon "${mon.name}" missing battle sprite for "${cid}"`);
    }
    for (const mv of mon.moves || []) {
      if (!MOVES_DB[mv]) {
        fail(`Whirl Isles Pokemon "${mon.name}" references unknown move "${mv}"`);
      }
    }
  }
}

if (WHIRL_CAVERN_ENCOUNTERS.length < 6) {
  fail(`Expected at least 6 WHIRL_CAVERN_ENCOUNTERS species, got ${WHIRL_CAVERN_ENCOUNTERS.length}`);
}
for (const enc of WHIRL_CAVERN_ENCOUNTERS) {
  if (!hasCritterBattleSprite(enc.id)) {
    fail(`WHIRL_CAVERN_ENCOUNTERS['${enc.id}'] missing battle sprite`);
  }
  const detail = buildWhirlCavernEncounterDetail(enc.id, 26, true);
  if (detail.forcedSpecies.id !== enc.id || detail.forcedLevel < 18) {
    fail(`buildWhirlCavernEncounterDetail failed for '${enc.id}'`);
  }
}

for (const shopItem of WHIRL_ISLES_SHOP) {
  if (!hasPokemonItemIcon(shopItem.iconKey)) {
    fail(`WHIRL_ISLES_SHOP['${shopItem.id}'] missing icon '${shopItem.iconKey}'`);
  }
}
for (const ex of WHIRL_PEARL_EXCHANGES) {
  for (const inp of ex.inputs) {
    if (!hasPokemonItemIcon(inp.iconKey)) {
      fail(`WHIRL_PEARL_EXCHANGES['${ex.id}'] input missing icon '${inp.iconKey}'`);
    }
  }
  for (const out of ex.outputs) {
    if (!hasPokemonItemIcon(out.iconKey)) {
      fail(`WHIRL_PEARL_EXCHANGES['${ex.id}'] output missing icon '${out.iconKey}'`);
    }
  }
}
if (WHIRL_CURRENT_BUFFS.length !== 3 || WHIRL_LORE_CHAPTERS.length !== 4 || WHIRL_EXPEDITION_DESTS.length !== 4) {
  fail('Whirl Isles Current Buffs (3), Lore Chapters (4), or Expedition Dests (4) count mismatch');
}
for (const buff of WHIRL_CURRENT_BUFFS) {
  if (!hasPokemonItemIcon(buff.iconKey)) {
    fail(`WHIRL_CURRENT_BUFFS['${buff.id}'] missing icon '${buff.iconKey}'`);
  }
}
for (const ch of WHIRL_LORE_CHAPTERS) {
  if (!hasPokemonItemIcon(ch.iconKey)) {
    fail(`WHIRL_LORE_CHAPTERS['${ch.id}'] missing icon '${ch.iconKey}'`);
  }
}

const perfStrike = evaluateTidalStrike(0.5, 'abyss_maelstrom');
const missStrike = evaluateTidalStrike(0.05, 'calm_tide');
if (!perfStrike.hit || !perfStrike.perfect || missStrike.hit) {
  fail(`evaluateTidalStrike checks failed: perf=${JSON.stringify(perfStrike)}, miss=${JSON.stringify(missStrike)}`);
}

const wiPilgrim = getWhirlVoyagerRank({ whirlCleared: false, lugiaBond: 0, sanctumWins: 0, tidesCalmedTotal: 0 });
const wiMariner = getWhirlVoyagerRank({ whirlCleared: true, lugiaBond: 0, sanctumWins: 0, tidesCalmedTotal: 0 });
const wiWarden = getWhirlVoyagerRank({ whirlCleared: true, lugiaBond: 2, sanctumWins: 1, tidesCalmedTotal: 2 });
const wiSovereign = getWhirlVoyagerRank({ whirlCleared: true, lugiaBond: 5, sanctumWins: 2, tidesCalmedTotal: 4 });
if (
  wiPilgrim.discountPct !== 0 ||
  wiMariner.discountPct !== 5 ||
  wiWarden.discountPct !== 10 ||
  wiSovereign.discountPct !== 15
) {
  fail(
    `getWhirlVoyagerRank discount tiers failed: ${wiPilgrim.discountPct}/${wiMariner.discountPct}/${wiWarden.discountPct}/${wiSovereign.discountPct}`
  );
}

const wiFly = getRouteFlyCoords('/whirl-isles');
const wiExit = townConfig.getExitRespawnForPlace('whirl-isles');
if (wiFly.x !== 5 || wiFly.y !== 21 || wiExit !== '5,21,down') {
  fail(`Whirl Isles fly/exit coords mismatch: fly=${JSON.stringify(wiFly)}, wiExit="${wiExit}"`);
}

if (!existsSync(resolve(root, 'src/pages/whirl-isles.astro'))) {
  fail('Missing src/pages/whirl-isles.astro');
} else {
  const wiAstro = readFileSync(resolve(root, 'src/pages/whirl-isles.astro'), 'utf8');
  if (!wiAstro.includes('<style is:global>')) {
    fail('src/pages/whirl-isles.astro must use <style is:global>');
  }
  for (const tabId of ['sanctum', 'tides', 'currents', 'relics', 'chronicle']) {
    if (!wiAstro.includes(`data-wi-tab="${tabId}"`)) {
      fail(`src/pages/whirl-isles.astro missing data-wi-tab="${tabId}"`);
    }
  }
  for (const uiToken of ['wi-tide-canvas', 'pkm-party-grid', 'pkm-footer-nav', 'wi-vs-banner']) {
    if (!wiAstro.includes(uiToken)) {
      fail(`src/pages/whirl-isles.astro missing "${uiToken}"`);
    }
  }
}
const wiSceneSrc = readFileSync(resolve(root, 'src/engine/whirlIslesScene.ts'), 'utf8');
if (wiSceneSrc.includes('ctx.arc(') || wiSceneSrc.includes('ctx.ellipse(')) {
  fail('src/engine/whirlIslesScene.ts must use pure pixel rendering (zero ctx.arc / ctx.ellipse)');
}
const wiTideSrc = readFileSync(resolve(root, 'src/game/whirlIsles/whirlTideCanvas.ts'), 'utf8');
if (wiTideSrc.includes('ctx.arc(') || wiTideSrc.includes('ctx.ellipse(')) {
  fail('src/game/whirlIsles/whirlTideCanvas.ts must use pure pixel rendering (zero ctx.arc / ctx.ellipse)');
}
const wiCtrlSrc = readFileSync(resolve(root, 'src/game/whirlIsles/whirlIslesController.ts'), 'utf8');
if (!wiCtrlSrc.includes('pkm-shop-row') || wiCtrlSrc.includes('pkm-mart-row')) {
  fail('whirlIslesController.ts must use pkm-shop-row and never pkm-mart-row');
}
const questSrc = readFileSync(resolve(root, 'src/engine/core/interactions/townLandmarkQuests.ts'), 'utf8');
if (!questSrc.includes("href: '/whirl-isles'")) {
  fail('townLandmarkQuests.ts must include href: \'/whirl-isles\' entry action at Whirl Islands Sanctum');
}
console.log(
  `✅ Johto Whirl Islands Sea-Cavern (/whirl-isles, ${WHIRL_ISLES_PROPS.length} props, Live 2D Tidal Bell, Cavern Echoes, Lugia & Kyogre 3v3) verified`
);

// 21. Coral Coast Upgrade & Alola Surf Shack (/surf-shack) Integrity Checks
if (SURF_SHACK_COLS !== 15 || SURF_SHACK_ROWS !== 12 || SURF_SHACK_COLLISION.length !== 180) {
  fail(`Surf Shack scene dims invalid: ${SURF_SHACK_COLS}x${SURF_SHACK_ROWS}`);
}
if (SURF_SHACK_COLLISION[SURF_SHACK_SPAWN.y * SURF_SHACK_COLS + SURF_SHACK_SPAWN.x] !== 0) {
  fail(`Surf Shack spawn (${SURF_SHACK_SPAWN.x},${SURF_SHACK_SPAWN.y}) is blocked`);
}
if (SURF_SHACK_PROPS.length < 9) {
  fail(`Expected at least 9 SURF_SHACK_PROPS, got ${SURF_SHACK_PROPS.length}`);
}

const ssFly = getRouteFlyCoords('/surf-shack');
const ssExit = townConfig.getExitRespawnForPlace('surf-shack');
if (ssFly.x !== 18 || ssFly.y !== 27 || ssExit !== '18,27,down') {
  fail(`Surf Shack fly/exit coords mismatch: fly=${JSON.stringify(ssFly)}, ssExit="${ssExit}"`);
}

if (!existsSync(resolve(root, 'src/pages/surf-shack.astro'))) {
  fail('Missing src/pages/surf-shack.astro');
} else {
  const ssAstro = readFileSync(resolve(root, 'src/pages/surf-shack.astro'), 'utf8');
  if (!ssAstro.includes('<style is:global>')) {
    fail('src/pages/surf-shack.astro must use <style is:global>');
  }
  for (const tabId of ['surf', 'volley', 'gear', 'battle', 'log']) {
    if (!ssAstro.includes(`data-ss-tab="${tabId}"`)) {
      fail(`src/pages/surf-shack.astro missing data-ss-tab="${tabId}"`);
    }
  }
  for (const uiToken of ['ss-mantine-canvas', 'ss-volley-canvas', 'pkm-party-grid', 'pkm-footer-nav', 'ss-vs-banner']) {
    if (!ssAstro.includes(uiToken)) {
      fail(`src/pages/surf-shack.astro missing "${uiToken}"`);
    }
  }
}

for (const pxFile of [
  'src/engine/surfShackScene.ts',
  'src/game/coralCoast/mantineSurfCanvas.ts',
  'src/game/coralCoast/beachVolleyCanvas.ts',
]) {
  const pxSrc = readFileSync(resolve(root, pxFile), 'utf8');
  if (pxSrc.includes('ctx.arc(') || pxSrc.includes('ctx.ellipse(')) {
    fail(`${pxFile} must use pure pixel rendering (zero ctx.arc / ctx.ellipse)`);
  }
}

const ssCtrlSrc = readFileSync(resolve(root, 'src/game/coralCoast/surfShackController.ts'), 'utf8');
if (!ssCtrlSrc.includes('pkm-shop-row') || ssCtrlSrc.includes('pkm-mart-row')) {
  fail('surfShackController.ts must use pkm-shop-row and never pkm-mart-row');
}

const kaiTrainer = buildSurfKahunaTrainer(24);
if (kaiTrainer.id !== SURF_KAHUNA_TRAINER_ID || kaiTrainer.team.length !== 3) {
  fail(`buildSurfKahunaTrainer invalid: id=${kaiTrainer.id}, team=${kaiTrainer.team.length}`);
}
for (const mon of kaiTrainer.team) {
  const cid = mon.critterId || mon.name.toLowerCase();
  if (!hasCritterBattleSprite(cid)) {
    fail(`Kai trainer Pokemon "${mon.name}" (${cid}) missing battle sprite`);
  }
  for (const mv of mon.moves || []) {
    if (!MOVES_DB[mv]) fail(`Kai trainer Pokemon "${mon.name}" references unknown move "${mv}"`);
  }
}

const r0 = getSurfRank({
  mantineBestScore: 0,
  mantineRunsTotal: 0,
  volleyBestRally: 0,
  volleyWinsTotal: 0,
  surfTrialWins: 0,
  samurottBond: 0,
  samurottTreatDate: '',
  shellBellsCrafted: 0,
  dailyRinseDate: '',
});
const r15 = getSurfRank({
  mantineBestScore: 500,
  mantineRunsTotal: 5,
  volleyBestRally: 10,
  volleyWinsTotal: 3,
  surfTrialWins: 2,
  samurottBond: 3,
  samurottTreatDate: '',
  shellBellsCrafted: 1,
  dailyRinseDate: '',
});
if (r0.discountPct !== 0 || r15.discountPct !== 15) {
  fail(`getSurfRank discount tiers failed: ${r0.discountPct}/${r15.discountPct}`);
}

for (const shopItem of SURF_SHACK_SHOP) {
  if (!hasPokemonItemIcon(shopItem.iconKey)) {
    fail(`SURF_SHACK_SHOP['${shopItem.id}'] missing icon '${shopItem.iconKey}'`);
  }
}
for (const rec of SHELL_BELL_RECIPES) {
  for (const inp of rec.inputs) {
    if (!hasPokemonItemIcon(inp.iconKey)) fail(`SHELL_BELL_RECIPES input missing icon '${inp.iconKey}'`);
  }
  for (const out of rec.outputs) {
    if (!hasPokemonItemIcon(out.iconKey)) fail(`SHELL_BELL_RECIPES output missing icon '${out.iconKey}'`);
  }
}

// Validate 4 Coral Coast Beach Trainers (walkability, unobstructed sightlines, teams/moves)
for (const tid of CORAL_COAST_TRAINER_IDS) {
  const tr = ROUTE_TRAINERS.find((t) => t.id === tid);
  if (!tr) {
    fail(`Missing Coral Coast RouteTrainer "${tid}" in ROUTE_TRAINERS`);
    continue;
  }
  if (townMapCheck.collision[tr.y * townMapCheck.w + tr.x] !== 0) {
    fail(`Coral Coast trainer "${tid}" (${tr.x},${tr.y}) stands on solid tile`);
  }
  const dVec = DIRS[tr.facing];
  for (let step = 1; step <= tr.sightRange; step++) {
    const sx = tr.x + dVec.x * step;
    const sy = tr.y + dVec.y * step;
    if (sx < 0 || sx >= townMapCheck.w || sy < 0 || sy >= townMapCheck.h) {
      fail(`Coral Coast trainer "${tid}" sightline step ${step} (${sx},${sy}) out of bounds`);
    } else if (townMapCheck.collision[sy * townMapCheck.w + sx] !== 0) {
      fail(`Coral Coast trainer "${tid}" sightline step ${step} (${sx},${sy}) blocked by collision`);
    }
  }
  for (const mon of tr.team) {
    const cid = mon.critterId || mon.name.toLowerCase();
    if (!hasCritterBattleSprite(cid)) fail(`Trainer ${tid} mon "${mon.name}" (${cid}) missing battle sprite`);
    for (const mv of mon.moves || []) {
      if (!MOVES_DB[mv]) fail(`Trainer ${tid} mon "${mon.name}" references unknown move "${mv}"`);
    }
  }
}

const coralRanger = TOWN_CITIZENS.find((c) => c.id === 'citizen_coral_ranger');
if (!coralRanger || townMapCheck.collision[coralRanger.y * townMapCheck.w + coralRanger.x] !== 0) {
  fail('Missing or blocked citizen_coral_ranger in TOWN_CITIZENS');
}

for (const bc of BEACHCOMBING_CANDIDATES) {
  if (townMapCheck.collision[bc.y * townMapCheck.w + bc.x] !== 0) {
    fail(`Beachcombing candidate ${bc.id} (${bc.x},${bc.y}) is blocked`);
  }
}
if (townMapCheck.collision[TIDE_POOL_STAND_TILE.y * townMapCheck.w + TIDE_POOL_STAND_TILE.x] !== 0) {
  fail(`TIDE_POOL_STAND_TILE (${TIDE_POOL_STAND_TILE.x},${TIDE_POOL_STAND_TILE.y}) is blocked`);
}
if (new Set(getDailyBeachcombingSpots('2026-12-10').map((s) => s.id)).size !== 5) {
  fail('getDailyBeachcombingSpots must return 5 unique spots');
}
if (new Set(getDailyBubblingFishingSpots('2026-12-10').map((s) => s.id)).size !== 3) {
  fail('getDailyBubblingFishingSpots must return 3 unique spots');
}

for (const spId of [
  'chimecho',
  'tentacool',
  'wingull',
  'mantine',
  'chinchou',
  'staryu',
  'lapras',
  'corsola',
  'shellder',
  'krabby',
  'wailmer',
]) {
  if (!hasCritterBattleSprite(spId)) {
    fail(`Coral Coast species "${spId}" missing battle sprite in critterArt`);
  }
  const typing = resolveSpeciesTyping(spId);
  if (!typing || !typing.type) {
    fail(`Coral Coast species "${spId}" missing typing in pokemonTypeChart`);
  }
}
if (!CORAL_SURF_SPECIES.some((s) => s.id === 'wailmer')) {
  fail('CORAL_SURF_SPECIES should include wailmer');
}
const encounterModalSrc = readFileSync(resolve(root, 'src/components/EncounterModal.astro'), 'utf8');
if (!encounterModalSrc.includes("case 'epic':")) {
  fail("EncounterModal.astro rarityMeta() must handle case 'epic': so epic wild encounters render cleanly");
}
if (!encounterModalSrc.includes('if (!root.isConnected || modal.isOpen || isWildStarting) return;')) {
  fail('EncounterModal.astro handleWildEncounter must guard !root.isConnected after ViewTransitions');
}
console.log(
  `✅ Coral Coast Upgrade & Alola Surf Shack (/surf-shack, ${CORAL_COAST_TRAINER_IDS.length} beach trainers, ${BEACHCOMBING_CANDIDATES.length} beachcombing spots, 11 coastal species) verified`
);

// ── Digi-Sanctuary 100x100 Map & Layout Verification ──────────────────────────
{
  const digiMap = createDigiMap({
    name: 'Zulfan',
    shortName: 'Zulfan',
    tagline: '',
    now: '',
    openTo: '',
    email: '',
    featured: [],
    toolbelt: [],
    places: [],
  });
  if (digiMap.w !== 100 || digiMap.h !== 100 || DIGI_COLS !== 100 || DIGI_ROWS !== 100) {
    fail(`Digi-Sanctuary map must be 100x100 (got ${digiMap.w}x${digiMap.h})`);
  }
  const digiSpawns = [
    { label: 'DIGI_SPAWN', pt: DIGI_SPAWN },
    { label: 'kingdomReturn', pt: DIGI_KINGDOM_GATE.returnSpawn },
    { label: 'darkCastleReturn', pt: DIGI_DARK_CASTLE_GATE.returnSpawn },
    { label: 'skyCastleReturn', pt: DIGI_SKY_CASTLE_GATE.returnSpawn },
  ];
  for (const s of digiSpawns) {
    const idx = s.pt.y * digiMap.w + s.pt.x;
    if (digiMap.collision[idx] !== 0 || digiMap.doors.has(idx)) {
      fail(`Digi-Sanctuary spawn ${s.label} (${s.pt.x},${s.pt.y}) blocked or on door tile`);
    }
  }
  const expectedDoors: Array<[number, number, string]> = [
    [DIGI_RETURN_GATE.centerX, DIGI_RETURN_GATE.centerY, '/?from=digimon'],
    [DIGI_KINGDOM_GATE.centerX, DIGI_KINGDOM_GATE.centerY, '/kingdom'],
    [DIGI_DARK_CASTLE_GATE.centerX, DIGI_DARK_CASTLE_GATE.centerY, '/dark-castle'],
    [DIGI_SKY_CASTLE_GATE.centerX, DIGI_SKY_CASTLE_GATE.centerY, '/sky-castle'],
  ];
  for (const [dx, dy, expectedRoute] of expectedDoors) {
    const actualRoute = digiMap.doors.get(dy * digiMap.w + dx);
    if (actualRoute !== expectedRoute) {
      fail(`Digi-Sanctuary door (${dx},${dy}) expected '${expectedRoute}', got '${actualRoute}'`);
    }
  }
  const digiLayoutJson = JSON.parse(readFileSync(resolve(root, 'src/data/digimonLayout.json'), 'utf8'));
  const digiBuildings = Array.isArray(digiLayoutJson.buildings) ? digiLayoutJson.buildings : [];
  for (const b of digiBuildings) {
    if (b.hidden) continue;
    const bw = b.w || 2;
    const bh = b.h || 2;
    for (let oy = 0; oy < bh; oy++) {
      for (let ox = 0; ox < bw; ox++) {
        const tx = b.x + ox;
        const ty = b.y + oy;
        const idx = ty * digiMap.w + tx;
        if (digiMap.ground[idx] === Tile.WATER || digiMap.collision[idx] !== 0) {
          fail(`digimonLayout "${b.id}" footprint (${tx},${ty}) sits on water or blocked tile`);
        }
      }
    }
  }
  for (const cliffKey of DIGI_CLIFF_TILES.keys()) {
    const [xs, ys] = cliffKey.split(',');
    const idx = Number(ys) * digiMap.w + Number(xs);
    if (digiMap.ground[idx] !== Tile.CLIFF || digiMap.collision[idx] !== 1) {
      fail(`Digi cliff tile (${cliffKey}) must be solid Tile.CLIFF`);
    }
  }
  for (const st of DIGI_CLIFF_STAIRS) {
    for (let y = st.y0; y <= st.y1; y++) {
      for (let x = st.x0; x <= st.x1; x++) {
        const idx = y * digiMap.w + x;
        if (digiMap.ground[idx] !== Tile.CLIFF_STAIRS || digiMap.collision[idx] !== 0) {
          fail(`Digi cliff stair (${x},${y}) must be walkable Tile.CLIFF_STAIRS`);
        }
      }
    }
  }

  // BFS reachability from DIGI_SPAWN to console, all 4 portals, stairs & all 6 regional hubs
  const bfsVisited = new Uint8Array(digiMap.w * digiMap.h);
  const bfsQueue: number[] = [];
  const startIdx = DIGI_SPAWN.y * digiMap.w + DIGI_SPAWN.x;
  bfsVisited[startIdx] = 1;
  bfsQueue.push(startIdx);
  for (let head = 0; head < bfsQueue.length; head++) {
    const cur = bfsQueue[head];
    const cx = cur % digiMap.w;
    const cy = (cur - cx) / digiMap.w;
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= digiMap.w || ny >= digiMap.h) continue;
      const nIdx = ny * digiMap.w + nx;
      if (bfsVisited[nIdx] || digiMap.collision[nIdx] !== 0) continue;
      bfsVisited[nIdx] = 1;
      bfsQueue.push(nIdx);
    }
  }
  const reachTargets: Array<[string, number, number]> = [
    ['World Tree Yggdrasil South', DIGI_YGGDRASIL.interactX, DIGI_YGGDRASIL.interactY],
    ['Yggdrasil North Walk', 50, 46],
    ['Yggdrasil West Walk', 47, 50],
    ['Yggdrasil East Walk', 53, 50],
    ['DigiDex Console', DIGI_PLAZA_CONSOLE.interactX, DIGI_PLAZA_CONSOLE.interactY],
    ['Return Gate', DIGI_RETURN_GATE.centerX, DIGI_RETURN_GATE.centerY],
    ['Kingdom Gate', DIGI_KINGDOM_GATE.centerX, DIGI_KINGDOM_GATE.centerY],
    ['Dark Castle Gate', DIGI_DARK_CASTLE_GATE.centerX, DIGI_DARK_CASTLE_GATE.centerY],
    ['Sky Castle Gate', DIGI_SKY_CASTLE_GATE.centerX, DIGI_SKY_CASTLE_GATE.centerY],
    ['North Data Pier Arch', 50, 22],
    ['Mirror Lake Island South', 50, 54],
    ['File City Training Ring', 55, 43],
    ['File City Digi-Farm Approach', 42, 46],
    ['South Royal Drawbridge', 50, 74],
    ['Mount Infinity East Terrace', 34, 23],
    ['Mount Infinity West Ridge', 12, 21],
    ['Mount Infinity Caldera Plateau', 22, 23],
    ['Obsidian Gorge Bridge', 14, 30],
    ['Factorial Town Inner Deck', 75, 26],
    ['Factorial Brass Gearworks', 75, 33],
    ['Freezeland NE Harbor', 24, 71],
    ['Freezeland Frost Ridge Top', 17, 65],
    ['Freezeland Frozen Lake Jetty', 20, 74],
    ['Freezeland SW Coast', 14, 83],
    ['Freezeland SE Grotto', 29, 84],
    ['Native Forest Sylvan Terrace', 78, 73],
    ['Native Forest North Grove', 74, 65],
    ['Native Forest Palm Cove', 83, 86],
  ];
  for (const [label, tx, ty] of reachTargets) {
    if (!bfsVisited[ty * digiMap.w + tx]) {
      fail(`Digi-Sanctuary BFS failed to reach ${label} at (${tx},${ty}) from DIGI_SPAWN`);
    }
  }
  if (!digiMap.signs.some((s) => s.id === 'yggdrasil-world-tree')) {
    fail('Digi-Sanctuary must include central yggdrasil-world-tree sign');
  }

  const interactionsSrc = readFileSync(
    resolve(root, 'src/engine/core/interactions/townOverworldInteractions.ts'),
    'utf8'
  );
  if (interactionsSrc.includes('(40×45)')) {
    fail('townOverworldInteractions.ts must not contain stale (40×45) DigiDex Console copy');
  }

  console.log(
    `✅ File Island · Digi-Sanctuary 100x100 (${DIGI_MONUMENTS.length} monuments, ${DIGI_HYDROLOGY.mirrorLakeTiles.size} mirror / ${DIGI_HYDROLOGY.lavaTiles.size} lava / ${DIGI_HYDROLOGY.frozenLakeTiles.size} ice / ${DIGI_HYDROLOGY.lotusRiverTiles.size} river tiles, ${reachTargets.length} BFS landmarks) & ${digiBuildings.length} curated Digimon verified`
  );

  // Validate Celestia Imperial Citadel Interior (/digimon/celestia)
  const celCfg = getDigiInteriorConfig('digi-celestia');
  if (
    !isDigiInteriorScene('digi-celestia') ||
    !celCfg ||
    CELESTIA_COLS !== 31 ||
    CELESTIA_ROWS !== 28 ||
    CELESTIA_PROPS.length !== 10 ||
    celCfg.exitRoute !== '/digimon?from=celestia'
  ) {
    fail('Celestia Imperial Citadel interior config (31x28, 10 props, /digimon?from=celestia) invalid');
  } else {
    const celVisited = new Uint8Array(CELESTIA_COLS * CELESTIA_ROWS);
    const celQueue: number[] = [];
    const cStart = CELESTIA_SPAWN.y * CELESTIA_COLS + CELESTIA_SPAWN.x;
    if (CELESTIA_COLLISION[cStart] !== 0) {
      fail('Celestia interior spawn tile (15,25) must be walkable');
    } else {
      celVisited[cStart] = 1;
      celQueue.push(cStart);
      for (let h = 0; h < celQueue.length; h++) {
        const cur = celQueue[h];
        const cx = cur % CELESTIA_COLS;
        const cy = (cur - cx) / CELESTIA_COLS;
        for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx < 0 || ny < 0 || nx >= CELESTIA_COLS || ny >= CELESTIA_ROWS) continue;
          const nIdx = ny * CELESTIA_COLS + nx;
          if (celVisited[nIdx] || CELESTIA_COLLISION[nIdx] !== 0) continue;
          celVisited[nIdx] = 1;
          celQueue.push(nIdx);
        }
      }
      for (const prop of CELESTIA_PROPS) {
        if (prop.kind === 'exit') {
          if (!celVisited[prop.y * CELESTIA_COLS + prop.x]) {
            fail(`Celestia interior EXIT (${prop.x},${prop.y}) unreachable from spawn`);
          }
          continue;
        }
        let adjWalkable = false;
        for (let dx = 0; dx < prop.w && !adjWalkable; dx++) {
          if (prop.y + prop.h < CELESTIA_ROWS && celVisited[(prop.y + prop.h) * CELESTIA_COLS + (prop.x + dx)]) adjWalkable = true;
          if (prop.y - 1 >= 0 && celVisited[(prop.y - 1) * CELESTIA_COLS + (prop.x + dx)]) adjWalkable = true;
        }
        for (let dy = 0; dy < prop.h && !adjWalkable; dy++) {
          if (prop.x - 1 >= 0 && celVisited[(prop.y + dy) * CELESTIA_COLS + (prop.x - 1)]) adjWalkable = true;
          if (prop.x + prop.w < CELESTIA_COLS && celVisited[(prop.y + dy) * CELESTIA_COLS + (prop.x + prop.w)]) adjWalkable = true;
        }
        if (!adjWalkable) {
          fail(`Celestia interior station "${prop.id}" has no BFS-reachable adjacent tile`);
        }
      }
      for (const gid of ['amaterasumon', 'sakuyamon_x', 'shogun_alphamon']) {
        if (!DIGIMON_CATALOG.some((d) => d.id === gid)) {
          fail(`Celestia interior guardian "${gid}" missing from DIGIMON_CATALOG`);
        }
      }
      if (CELESTIA_SHOP_ITEMS.length !== 6) {
        fail(`CELESTIA_SHOP_ITEMS expected 6 items, got ${CELESTIA_SHOP_ITEMS.length}`);
      }
      for (const item of CELESTIA_SHOP_ITEMS) {
        if (!hasPokemonItemIcon(item.iconKey)) {
          fail(`Celestia shop item "${item.id}" references unknown Pokemon item icon "${item.iconKey}"`);
        }
      }
      if (CELESTIA_RELIC_CHARMS.length !== 3) {
        fail(`CELESTIA_RELIC_CHARMS expected 3 charms, got ${CELESTIA_RELIC_CHARMS.length}`);
      }
      for (const ch of CELESTIA_RELIC_CHARMS) {
        if (!hasPokemonItemIcon(ch.iconKey)) {
          fail(`Celestia charm "${ch.id}" references unknown Pokemon item icon "${ch.iconKey}"`);
        }
      }
      if (CELESTIA_PILGRIMAGE_CITADELS.length !== 4) {
        fail(`CELESTIA_PILGRIMAGE_CITADELS expected 4 citadels, got ${CELESTIA_PILGRIMAGE_CITADELS.length}`);
      }
      const initialRank = getCelestiaOracleRank(loadCelestiaState());
      if (initialRank.tier !== 1 || initialRank.discountPct !== 0) {
        fail(`Expected initial Celestia Oracle rank tier 1 (0% discount), got tier ${initialRank.tier} (${initialRank.discountPct}%)`);
      }
      console.log('✅ Celestia Imperial Citadel Interior (/digimon/celestia, 31x28 scrolling Grand Hall, 9 stations + exit, 3 Guardians) verified');
    }
  }

  // Validate Frostspire Aurora Citadel Interior (/digimon/frostspire)
  const frzCfg = getDigiInteriorConfig('digi-frostspire');
  if (
    !isDigiInteriorScene('digi-frostspire') ||
    !frzCfg ||
    FROSTSPIRE_COLS !== 31 ||
    FROSTSPIRE_ROWS !== 28 ||
    FROSTSPIRE_PROPS.length !== 10 ||
    frzCfg.exitRoute !== '/digimon?from=frostspire'
  ) {
    fail('Frostspire Aurora Citadel interior config (31x28, 10 props, /digimon?from=frostspire) invalid');
  } else {
    const frzVisited = new Uint8Array(FROSTSPIRE_COLS * FROSTSPIRE_ROWS);
    const frzQueue: number[] = [];
    const fStart = FROSTSPIRE_SPAWN.y * FROSTSPIRE_COLS + FROSTSPIRE_SPAWN.x;
    if (FROSTSPIRE_COLLISION[fStart] !== 0) {
      fail('Frostspire interior spawn tile (15,25) must be walkable');
    } else {
      frzVisited[fStart] = 1;
      frzQueue.push(fStart);
      for (let h = 0; h < frzQueue.length; h++) {
        const cur = frzQueue[h];
        const cx = cur % FROSTSPIRE_COLS;
        const cy = (cur - cx) / FROSTSPIRE_COLS;
        for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx < 0 || ny < 0 || nx >= FROSTSPIRE_COLS || ny >= FROSTSPIRE_ROWS) continue;
          const nIdx = ny * FROSTSPIRE_COLS + nx;
          if (frzVisited[nIdx] || FROSTSPIRE_COLLISION[nIdx] !== 0) continue;
          frzVisited[nIdx] = 1;
          frzQueue.push(nIdx);
        }
      }
      for (const prop of FROSTSPIRE_PROPS) {
        if (prop.kind === 'exit') {
          if (!frzVisited[prop.y * FROSTSPIRE_COLS + prop.x]) {
            fail(`Frostspire interior EXIT (${prop.x},${prop.y}) unreachable from spawn`);
          }
          continue;
        }
        let adjWalkable = false;
        for (let dx = 0; dx < prop.w && !adjWalkable; dx++) {
          if (prop.y + prop.h < FROSTSPIRE_ROWS && frzVisited[(prop.y + prop.h) * FROSTSPIRE_COLS + (prop.x + dx)]) adjWalkable = true;
          if (prop.y - 1 >= 0 && frzVisited[(prop.y - 1) * FROSTSPIRE_COLS + (prop.x + dx)]) adjWalkable = true;
        }
        for (let dy = 0; dy < prop.h && !adjWalkable; dy++) {
          if (prop.x - 1 >= 0 && frzVisited[(prop.y + dy) * FROSTSPIRE_COLS + (prop.x - 1)]) adjWalkable = true;
          if (prop.x + prop.w < FROSTSPIRE_COLS && frzVisited[(prop.y + dy) * FROSTSPIRE_COLS + (prop.x + prop.w)]) adjWalkable = true;
        }
        if (!adjWalkable) {
          fail(`Frostspire interior station "${prop.id}" has no BFS-reachable adjacent tile`);
        }
      }
      for (const gid of ['gracenovamon', 'fenriloogamon_tm', 'gaspiritamon']) {
        if (!DIGIMON_CATALOG.some((d) => d.id === gid)) {
          fail(`Frostspire interior guardian "${gid}" missing from DIGIMON_CATALOG`);
        }
      }
      if (FROSTSPIRE_SHOP_ITEMS.length !== 6) {
        fail(`FROSTSPIRE_SHOP_ITEMS expected 6 items, got ${FROSTSPIRE_SHOP_ITEMS.length}`);
      }
      for (const item of FROSTSPIRE_SHOP_ITEMS) {
        if (!hasPokemonItemIcon(item.iconKey)) {
          fail(`Frostspire shop item "${item.id}" references unknown Pokemon item icon "${item.iconKey}"`);
        }
      }
      if (FROSTSPIRE_RELIC_CHARMS.length !== 3) {
        fail(`FROSTSPIRE_RELIC_CHARMS expected 3 charms, got ${FROSTSPIRE_RELIC_CHARMS.length}`);
      }
      for (const ch of FROSTSPIRE_RELIC_CHARMS) {
        if (!hasPokemonItemIcon(ch.iconKey)) {
          fail(`Frostspire charm "${ch.id}" references unknown Pokemon item icon "${ch.iconKey}"`);
        }
      }
      if (FROSTSPIRE_PILGRIMAGE_CITADELS.length !== 4) {
        fail(`FROSTSPIRE_PILGRIMAGE_CITADELS expected 4 citadels, got ${FROSTSPIRE_PILGRIMAGE_CITADELS.length}`);
      }
      const initialRank = getFrostspireSentinelRank(loadFrostspireState());
      if (initialRank.tier !== 1 || initialRank.discountPct !== 0) {
        fail(`Expected initial Frostspire Sentinel rank tier 1 (0% discount), got tier ${initialRank.tier} (${initialRank.discountPct}%)`);
      }
      console.log('✅ Frostspire Aurora Citadel Interior (/digimon/frostspire, 31x28 scrolling Cathedral, 9 stations + exit, 3 Guardians) verified');
    }
  }
}

if (errors > 0) {
  console.error(`\n✖ Verification failed with ${errors} error(s).`);
  process.exit(1);
}
console.log('\n🎉 All Zulfan Town integrity checks passed!');
