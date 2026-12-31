import { DIRS, Tile, type CharacterPalette, type Dir, type Lamp, type TownData, type TownMap, type Vec } from './types';
import { createTownMap, DIGI_GATE_PORTAL } from './map';
import { createDigiMap, DIGI_CELESTIA_CITADEL, DIGI_COLS, DIGI_DARK_CASTLE_GATE, DIGI_FROST_PALACE, DIGI_INFERNO_CITADEL, DIGI_KINGDOM_GATE, DIGI_PLAZA_CONSOLE, DIGI_RETURN_GATE, DIGI_ROWS, DIGI_SKY_CASTLE_GATE, DIGI_SPAWN, DIGI_YGGDRASIL, DIGI_ZEPHYR_CITADEL } from './digiMap';
import { getDigiInteriorConfig, isDigiInteriorScene, type DigiInteriorSceneId } from './digi/digiInteriorsRegistry';
import { createSkyCastleMap, SKY_CASTLE_BUILDING_DOORS, SKY_CASTLE_COLS, SKY_CASTLE_LANDMARKS, SKY_CASTLE_MICRO_SPOTS, SKY_CASTLE_RETURN_GATE, SKY_CASTLE_ROWS, SKY_CASTLE_SATELLITE_SPOTS, SKY_CASTLE_SPAWN } from './skyCastleMap';
import { skyAmbience } from './skyCastle/skyCastleAmbience';
import {
  SKY_PANORAMA_WAYPOINTS,
  SKY_PARTNER_REACTION_SPOTS,
  skyEvents,
  type SkyDynamicFxSnapshot,
} from './skyCastle/skyCastleEvents';
import {
  awardRallyStamp,
  markPartnerReactionSeen,
  type SkyRallyStampId,
} from './skyCastle/skyCastleWorldState';
import { getSkyInteriorConfig, isSkyInteriorScene, type SkyInteriorSceneId } from './sky/skyInteriorsRegistry';
import { triggerSkyWave } from './sky/skySceneBase';
import { getSkyPlumes, hasCrystalAwakened, type SkyPlumeMap } from './skyInteriorShared';
import { createKingdomMap, KINGDOM_BUILDING_DOORS, KINGDOM_COLS, KINGDOM_HARBOUR_GATE, KINGDOM_LANDMARKS, KINGDOM_MICRO_SPOTS, KINGDOM_RETURN_GATE, KINGDOM_ROWS, KINGDOM_SPAWN } from './kingdomMap';
import { getKingdomInteriorConfig, isKingdomInteriorScene, type KingdomInteriorSceneId } from './kingdom/kingdomInteriorsRegistry';
import { KINGDOM_PARTNER_REACTION_SPOTS, kingdomEvents, type KingdomDynamicFxSnapshot } from './kingdom/kingdomEvents';
import { markKingdomPartnerReactionSeen, recordKingdomGlade } from './kingdom/kingdomWorldState';
import { hasExcaliburAwakened } from './kingdomInteriorShared';
import { triggerKingdomWave } from './kingdom/kingdomSceneBase';
import { createHarbourMap, HARBOUR_BUILDING_DOORS, HARBOUR_COLS, HARBOUR_LANDMARKS, HARBOUR_RETURN_GATE, HARBOUR_ROWS, HARBOUR_SPAWN } from './harbourMap';
import { getHarbourInteriorConfig, isHarbourInteriorScene, type HarbourInteriorSceneId } from './harbour/harbourInteriorsRegistry';
import { triggerHarbourWave } from './harbour/harbourSceneBase';
import {
  createDarkCastleMap,
  DARK_CASTLE_BUILDING_DOORS,
  DARK_CASTLE_COLS,
  DARK_CASTLE_LANDMARKS,
  DARK_CASTLE_MICRO_SPOTS,
  DARK_CASTLE_RETURN_GATE,
  DARK_CASTLE_ROWS,
  DARK_CASTLE_SPAWN,
} from './darkCastleMap';
import { CATHEDRAL_COLS, CATHEDRAL_ROWS, CATHEDRAL_SPAWN, CATHEDRAL_EXIT_TILE, CATHEDRAL_COLLISION, CATHEDRAL_PROPS, triggerCathedralEchoWave, setCathedralOrganStage } from './cathedralScene';
import { FORGE_COLS, FORGE_ROWS, FORGE_SPAWN, FORGE_EXIT_TILE, FORGE_COLLISION, FORGE_PROPS, triggerForgePlasmaWave, setForgeReactorStability } from './forgeScene';
import { MANOR_COLS, MANOR_ROWS, MANOR_SPAWN, MANOR_EXIT_TILE, MANOR_COLLISION, MANOR_PROPS, triggerManorShadowWave, setManorTrialProgress } from './manorScene';
import { VAULT_COLS, VAULT_ROWS, VAULT_SPAWN, VAULT_EXIT_TILE, VAULT_COLLISION, VAULT_PROPS, triggerVaultChronoWave, setVaultGearState } from './vaultScene';
import { getAbyssalSeals, type AbyssalSealsState } from './darkInteriorShared';
import { DigimonPatrolController } from './digimonAnimator';
import { getDigimonById, type DigimonCatalogEntry } from './digimonCatalog';
import { isDigiMajorStructureTile, resolveRideClass } from './rideClassRegistry';
import { resolveDigimonOverworldHeight } from './digimonBodyScale';
import { DIGIMON_OVERWORLD_SCALE, getDigimonMountScale } from './mountRigConfig';
import { getEffectiveRidePosition, getEffectiveRiderScale, getPlayerScale } from './playerAppearanceConfig';
import {
  drawNormalizedDigimonSprite,
  getDigimonSpritesSync,
  getPendingDigimonLoadCount,
  requestDigimonSprites,
  resolveDigimonFrameMetrics,
  selectDigimonOverworldFrame,
} from './digiSpriteLoader';
import { TILE_SIZE, drawCharacter } from './sprites';
import { renderLighting } from './tiles';
import { findPath } from './pathfinding';
import { sfx } from '../game/sfx';
import { gameStore } from '../game/store';
import { getStoredActiveFollower, setStoredActiveFollower } from '../game/storage';
import { townConfig } from './townConfig';
import {
  loadSavedPlayerPosition,
  savePlayerPosition,
  shouldRestoreInteriorPosition,
} from './core/playerPositionStorage';
import type { TownEditor } from './townEditor';
import { HOME_COLS, HOME_ROWS, HOME_SPAWN, HOME_COLLISION, HOME_PROPS, HOME2F_COLS, HOME2F_ROWS, HOME2F_SPAWN, HOME2F_COLLISION, HOME2F_PROPS, isHomeWalkable, triggerHomeAnimation, setHighlightedHomeStation, syncHomeVisualState, type HomeEffectKind } from './homeScene';
import { DEV_COLS, DEV_ROWS, DEV_SPAWN, DEV_COLLISION, DEV_PROPS, triggerDevDojoAnimation, setHighlightedDevStation, syncDevVisualState, type DevEffectKind } from './devScene';
import { LAB_COLS, LAB_ROWS, LAB_SPAWN, LAB_COLLISION, LAB_PROPS, PHEROMOSA_TILE, setHighlightedLabStation, syncLabVisualState, triggerLabEffect, type LabEffectKind } from './labScene';
import { ARCADE_COLS, ARCADE_ROWS, ARCADE_SPAWN, ARCADE_COLLISION, ARCADE_PROPS, triggerArcadeAnimation, setHighlightedArcadeStation, syncArcadeVisualState, type ArcadeEffectKind } from './arcadeScene';
import { RECEPTION_COLS, RECEPTION_ROWS, RECEPTION_SPAWN, RECEPTION_COLLISION, RECEPTION_PROPS, triggerHealAnimation, triggerLatiasBlessing, setHighlightedReceptionStation, syncReceptionVisualState, triggerReceptionStationFx, type ReceptionSlotStatus, type ReceptionFxKind } from './receptionScene';
import { MART_COLS, MART_ROWS, MART_SPAWN, MART_COLLISION, MART_PROPS, triggerCashRegisterAnimation, setHighlightedMartShelf, syncMartVisualState, triggerMartShelfFx, type MartVisualState } from './martScene';
import { TOWER_COLS, TOWER_ROWS, TOWER_SPAWN, TOWER_COLLISION, TOWER_PROPS, isTowerXurkitreeHit, setHighlightedTowerStation, syncTowerVisualState, triggerTowerEffect, type TowerFloorCode, type TowerEffectKind, type TowerRotomFormVisual } from './towerScene';
import {
  TOWER_LOUNGE_COLS,
  TOWER_LOUNGE_ROWS,
  TOWER_LOUNGE_SPAWN,
  TOWER_LOUNGE_COLLISION,
  TOWER_LOUNGE_PROPS,
  isTowerLoungeLatiosHit,
  setTowerLoungeSkyView,
  triggerTowerLoungeFx,
  type LoungeFxKind,
  type LoungeSkyView,
} from './towerLoungeScene';
import { loadLoungeSkyView } from '../game/towerSystems';
import { CAFE_COLS, CAFE_ROWS, CAFE_SPAWN, CAFE_COLLISION, CAFE_PROPS, triggerCafeBrewAnimation, setHighlightedCafeStation, syncCafeVisualState, type CafeEffectStation } from './cafeScene';
import { ARENA_COLS, ARENA_ROWS, ARENA_SPAWN, ARENA_COLLISION, ARENA_PROPS, triggerArenaBattleAnimation, setHighlightedArenaStation, syncArenaVisualState, type ArenaEffectKind, type ArenaVisualState } from './arenaScene';
import { GARDEN_COLS, GARDEN_ROWS, GARDEN_SPAWN, GARDEN_COLLISION, GARDEN_PROPS, isGardenNpcHit, triggerGardenHarvestAnimation, setHighlightedGardenStation, triggerBlenderSpinAnimation, syncGardenPlotsVisual, syncGardenVisualState, triggerWateringSplash, type LiveGardenPlotVisual, type GardenVisualState } from './gardenScene';
import { CONTEST_COLS, CONTEST_ROWS, CONTEST_SPAWN, CONTEST_COLLISION, CONTEST_PROPS, isContestNpcHit, setHighlightedContestStation, syncContestVisualState, triggerContestAppealAnimation, type ContestSpotlightMode } from './contestScene';
import { NEIGHBOUR_COLS, NEIGHBOUR_ROWS, NEIGHBOUR_SPAWN, NEIGHBOUR_COLLISION, NEIGHBOUR_PROPS, triggerNeighbourAnimation, setHighlightedNeighbourStation, syncNeighbourVisualState, type NeighbourEffectKind } from './neighbourScene';
import { LIGHTHOUSE_COLS, LIGHTHOUSE_ROWS, LIGHTHOUSE_SPAWN, LIGHTHOUSE_COLLISION, LIGHTHOUSE_PROPS } from './lighthouseScene';
import { BOATHOUSE_COLS, BOATHOUSE_ROWS, BOATHOUSE_SPAWN, BOATHOUSE_COLLISION, BOATHOUSE_PROPS } from './boathouseScene';
import { EMBER_FORGE_COLS, EMBER_FORGE_ROWS, EMBER_FORGE_SPAWN, EMBER_FORGE_COLLISION, EMBER_FORGE_PROPS } from './emberForgeScene';
import { SHRINE_COLS, SHRINE_ROWS, SHRINE_SPAWN, SHRINE_COLLISION, SHRINE_PROPS } from './shrineScene';
import { SPEAR_PILLAR_COLS, SPEAR_PILLAR_ROWS, SPEAR_PILLAR_SPAWN, SPEAR_PILLAR_COLLISION, SPEAR_PILLAR_PROPS } from './spearPillarScene';
import { WHIRL_ISLES_COLS, WHIRL_ISLES_ROWS, WHIRL_ISLES_SPAWN, WHIRL_ISLES_COLLISION, WHIRL_ISLES_PROPS } from './whirlIslesScene';
import { SURF_SHACK_COLS, SURF_SHACK_ROWS, SURF_SHACK_SPAWN, SURF_SHACK_COLLISION, SURF_SHACK_PROPS } from './surfShackScene';
import { RESHIRAM_IMAGE_SRC } from './reshiramSprite';
import { ZEKROM_IMAGE_SRC } from './zekromSprite';
import { GIRATINA_IMAGE_SRC } from './giratinaSprite';
import { PALKIA_IMAGE_SRC } from './palkiaSprite';
import { DIALGA_IMAGE_SRC } from './dialgaSprite';
import { RAYQUAZA_IMAGE_SRC } from './rayquazaSprite';
import { GROUDON_IMAGE_SRC } from './groudonSprite';
import { KYOGRE_IMAGE_SRC } from './kyogreSprite';
import { LATIOS_IMAGE_SRC } from './latiosSprite';
import { LATIAS_IMAGE_SRC } from './latiasSprite';
import { DARKRAI_IMAGE_SRC } from './darkraiSprite';
import { NECROZMA_IMAGE_SRC } from './necrozmaSprite';
import { LUNALA_IMAGE_SRC } from './lunalaSprite';
import { SOLGALEO_IMAGE_SRC } from './solgaleoSprite';
import { SAMUROTT_IMAGE_SRC } from './samurottSprite';
import { EMPOLEON_IMAGE_SRC } from './empoleonSprite';
import { REGIGIGAS_IMAGE_SRC } from './regigigasSprite';
import { KORAIDON_IMAGE_SRC } from './koraidonSprite';
import { ETERNATUS_IMAGE_SRC } from './eternatusSprite';
import { CHARIZARD_IMAGE_SRC } from './charizardSprite';
import { TYRANITAR_IMAGE_SRC } from './tyranitarSprite';
import { GARCHOMP_IMAGE_SRC } from './garchompSprite';
import { URSHIFU_IMAGE_SRC } from './urshifuSprite';
import { GARDEVOIR_IMAGE_SRC } from './gardevoirSprite';
import { CELEBI_IMAGE_SRC } from './celebiSprite';
import { LUGIA_IMAGE_SRC } from './lugiaSprite';
import { ARCHALUDON_IMAGE_SRC } from './archaludonSprite';
import { GOUGINGFIRE_IMAGE_SRC } from './gougingfireSprite';
import { GREATTUSK_IMAGE_SRC } from './greattuskSprite';
import { KYUREM_IMAGE_SRC } from './kyuremSprite';
import { SALAMENCE_IMAGE_SRC } from './salamenceSprite';
import { PokemonPMDAnimator } from './pokemonPMDAnimator';
import { drawCelebiForestAura as drawCelebiForestAuraHelper, drawFollower as drawFollowerHelper, drawGardevoirPsychicAura as drawGardevoirPsychicAuraHelper, drawPokeRide as drawPokeRideHelper, findActiveResonance as findActiveResonanceHelper, renderMoveParticles as renderMoveParticlesHelper, spawnRideMountFX as spawnRideMountFXHelper, spawnRideTrailFX as spawnRideTrailFXHelper, triggerResonanceBurst as triggerResonanceBurstHelper, triggerSignatureMove as triggerSignatureMoveHelper, type ResonanceMatch, type TownPokemonFxHost } from './townPokemonFx';
import { renderOverworldPokemonNPCs, type TownPokemonOverworldHost } from './townPokemonOverworld';
import { applyInteriorResizeZoom, renderInteriorScene } from './core/interiorSceneRenderer';
import { getTileCollisionInfoHelper, handleXrayClickHelper, renderXrayOverlayHelper } from './core/xrayInspector';
import { getActiveLampsHelper, initParticlesHelper, renderPortalPulseOverlayHelper, renderWeatherParticlesHelper } from './core/weatherAndNightFx';
import {
  detectRealMoonPhase,
  getMoonPhaseProfile,
  getNextMoonPhase,
  isValidMoonPhase,
  renderNightAtmospherePass,
  renderSunsetAtmospherePass,
  type MoonPhaseId,
} from './core/nightLighting';
import { walkToObjectHelper } from './core/objectNavigation';
import { updateDomLabelsHelper } from './core/domLabels';
import { triggerPendingTargetHelper, interactFacingHelper } from './core/sceneInteractions';
import {
  findWorldPortalAtTile,
  getWorldPortalById,
  isInsidePortalBounds,
  resolveWorldPortalByRoute,
  type WorldPortalSpec,
} from './core/worldPortalConfirmation';
import {
  findOffshoreBoatAtTile,
  findWestSeaDiveSpotAtTile,
  getFoundHiddenPokeballs,
  HIDDEN_POKEBALL_ITEMS,
  SUMMIT_VISTA_POINT,
} from './world/townGeography';
import { launchAquaSurf, registerWorldSideQuestBattleListener } from './core/interactions/townLandmarkQuests';
import { rollCoralCoastSurfEncounter } from '../game/coralCoast/coralCoastOcean';
import { renderTownLivingWaterAndWildlife } from './world/townLivingFx';
import {
  renderTownPillarOcclusion,
  renderTownPorticoOverheads,
} from './world/townMarblePortico';
import {
  findPocketLandmarkAtTile,
  isPlayerAdjacentToPocketLandmark,
} from './world/townPocketLandmarks';
import { RpgOverworldController } from './core/rpgOverworldSystems';
import {
  NpcWanderController,
  isWanderingHumanNpc,
  orientationToDir,
  type NpcWanderActorInput,
} from './npcWanderController';
import { detectRealWorldAtmosphere, ROUTE_TRAINERS, TOWN_CITIZENS } from '../game/pokemonRpgData';
import {
  getDailyBeachcombingSpots,
  isBeachcombClaimedToday,
} from '../game/coralCoast/coralCoastBeachcombing';

export interface BubbleAction {
  label: string;
  tag?: string;
  href?: string;
  onClick?: () => void;
}

export interface EngineCallbacks {
  onDialogue: (name: string, lines: string[], onAction?: () => void) => void;
  onBubble?: (title: string, text: string, action?: BubbleAction | BubbleAction[]) => void;
  onCloseBubble?: () => void;
  onNavigate: (route: string) => void;
  onEncounter: () => void;
  onRefill: () => void;
  onOpenModal: (target: 'map' | 'dex') => void;
}

export interface FollowerPokemon {
  id: string;
  name: string;
  title: string;
  icon: string;
}

export interface MoveParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  type: 'flame' | 'sand' | 'claw' | 'water' | 'aura' | 'psychic' | 'cosmic' | 'shockwave' | 'spark';
  rot?: number;
  rotSpeed?: number;
}

const MEWTWO_IMAGE_SRC = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHAAAABwBAMAAAA0zul4AAAABGdBTUEAALGPC/xhBQAAACBjSFJNAAB6JgAAgIQAAPoAAACA6AAAdTAAAOpgAAA6mAAAF3CculE8AAAAIVBMVEUAAAD4+Pjg4PC4sMi4iMCYiJh4gHiIWJBQWFBAQEAAAABuf+WbAAAAAXRSTlMAQObYZgAAAWxJREFUeNrt2DGtJDEQRdGi8Ck8Co+CKRSFT8EUmkJRuChX7vGMg81Wqk52bmjpSC+wHDi+ffv27dsz8TTEPAvxhvAgXASJp+CvBEg+MIBGqNWvfCCMMWmC6G/HWDVBtHvB4ybRDfWGzDGA6IHoZLPhntkNbXNcI7S82OUDiUYY3LCuHx9YdMJAyoufn+1u2QpJSYzlKs8F6ISSvILMa8sx6IOB064igkziyDYYVJXzNfXAQQ88Y6WrktjRDiVd3u5s7YJkZUp52WfqHLMNkllSpsHmuNEEwS5LEhFY3GdzLtcCKVd5zqkXUQHzrgdil1RjjCUJpJpv1wFxvtySKVEfSPTA5TYsSSq9JEQPDD6wrC1rsx4Y3NvGmKU3NBGNMJBdc25YSmUzDMisDV2iD54+0jZOoh9WJuDlAqIbcruIKNtFRDcklzsvJf3wdjvsfhhAPAtPID0KKaX0KJRSxIMwQI/BQ+Nf4f/7/fYHGujw6q4E2bwAAAAASUVORK5CYII=';

const ARCEUS_IMAGE_SRC = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAFAAAABQCAMAAAC5zwKfAAAAMFBMVEX///+EhIyEcwDexTq9pRkA5gAAnAD/71rFADp7hJQ6QlJaWmNaY3O1tb3m5u8QEBBxRTodAAAAAXRSTlMAQObYZgAAA4dJREFUeNrl1tuO4zgMRVGRotMdWdT5/78dUdQlU6lJ2W0/DND7JQgMLFCxIjt8jCjcGiludUkdRMH/EyStERGoADd5xaJSUHTfw0vaOueZ5p6BNTcd65dO3K3BKRUHXbCKd87UX+KcwQtcaa75xf2AR78MXEFTSln/pWEUDkTTyyi1qvV0cMs5NiAXCznDP1Itz5Jxp0H83raE5lYMreQcwrkIubb93h6+4pcVwgrnQ6o9Hjn7whEuB7UZt2Sge9fFlLYN1YPeBCLDPCXcdNQQGZdIbwFTSmipGriHO6JiGciRb+DM66KB17mZgVdFcmmQqKD3h152R9eIIrHFF0BPVQHZHiYCCBbznw+oukPEQNN6ODto8tGKZR6ziGkLPCkmNY/mDxgGuEThc2AtlREcvDaipufwtIEcLohImpI2TAGECqL2DXhwa+L5TE/3msLA1z3IvtVjDce8BjYPEr1XEbGHHzwiwtNBC/u+w2J5BZkf2xajCHDgP4xsnpbWXnoAD9FW+ng8Ioz7GUTKOeXsjIueNpEr55l2wFvge5VyjYFD4F7H0Q+gNk4ABHDEEW7XCVJZsWWfjTtwQDhnqWZkE7unvlTLTBYuRFSIUemP3jr/DETpuQtENw30xo9I3punnasBKZXRGBQQE0WEF7jX1K9/JaHTUzJuzVsW2UDMO47ympML1M75dIvH+gKx0L0B6rOG1iu4q1UKpkZEqKkuEcwTdE+zc+EtOLi8GkhbZUyvw0PmKFDN2UCEbwKLKqZHpAAHwD31HLRgYG659xZEGErjnhXAD+khLs+bIBC+bxcx0PIRDGQW6IhZRKDdi/jE+YiC5QUDTRC8ctAByrqvn0csZYIWEExh6XYeA07s84g0vApum3EWLLucM9YmxAFQINOrIM/piRyETs/BH9YsiNJA9r/t9GpwUDuoCAfWvAdE9sMFMHB5NO8a9zP259BAF23VsYvoYDSQuT87D4EIfcT+LEd4FW2hHPsNORRC8BERXERYIuwKTnkevgd3m1CioW0FhDMij/23jjeqoL0tAO20pXIGfH/mgtrrwhb7SQw9AQa8gWxcBR8VtJ6++w+HLyDPt4XzoIcvX62+cYqB7l1o/vtcLPeA3Ef0KFwV2UBpIJuYL4LgJiKgiDh4XSQaz7O7QNwPWmxrRrgN9BERbhAHwneDkJhzuB7wenrcGv99YPhv7x9JGV04/CcT4gAAAABJRU5ErkJggg==';

export type TownAtmosphere = 'day' | 'sunset' | 'night';
export type TownWeather = 'petals' | 'rain' | 'stars';

export interface WeatherParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
  type: 'petal' | 'leaf' | 'raindrop' | 'ripple' | 'star' | 'meteor' | 'firefly';
  sway?: number;
  swaySpeed?: number;
  life?: number;
  maxLife?: number;
  len?: number;
}

interface DustPuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
}

interface FlyParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
  life: number;
  maxLife: number;
}

export class TownEngine implements TownPokemonFxHost, TownPokemonOverworldHost {
  canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  map: TownMap;
  callbacks: EngineCallbacks;
  currentScene: 'town' | 'home' | 'dev' | 'lab' | 'arcade' | 'reception' | 'mart' | 'tower' | 'cafe' | 'arena' | 'garden' | 'contest' | 'neighbour' | 'lighthouse' | 'boathouse' | 'forge' | 'shrine' | 'spear-pillar' | 'whirl-isles' | 'surf-shack' | 'digimon' | 'kingdom' | 'harbour' | 'sky-castle' | 'dark-castle' | 'dark-cathedral' | 'dark-forge' | 'dark-manor' | 'dark-vault' | KingdomInteriorSceneId | HarbourInteriorSceneId | SkyInteriorSceneId | DigiInteriorSceneId = 'town';
  homeFloor: '1F' | '2F' = '1F';
  towerRoom: 'lobby' | 'lounge' = 'lobby';
  public activeTowerFloor: TowerFloorCode = '1F';
  devBackgroundCanvas: HTMLCanvasElement | null = null;
  labBackgroundCanvas: HTMLCanvasElement | null = null;
  arcadeBackgroundCanvas: HTMLCanvasElement | null = null;
  gardevoirImg: HTMLImageElement | null = null;
  celebiImg: HTMLImageElement | null = null;
  lugiaImg: HTMLImageElement | null = null;
  archaludonImg: HTMLImageElement | null = null;
  gougingfireImg: HTMLImageElement | null = null;
  greattuskImg: HTMLImageElement | null = null;
  kyuremImg: HTMLImageElement | null = null;
  salamenceImg: HTMLImageElement | null = null;
  charizardImg: HTMLImageElement | null = null;
  tyranitarImg: HTMLImageElement | null = null;
  garchompImg: HTMLImageElement | null = null;
  urshifuImg: HTMLImageElement | null = null;
  blastoiseImg: HTMLImageElement | null = null;
  arceusImg: HTMLImageElement | null = null;
  mewtwoImg: HTMLImageElement | null = null;
  reshiramImg: HTMLImageElement | null = null;
  zekromImg: HTMLImageElement | null = null;
  giratinaImg: HTMLImageElement | null = null;
  palkiaImg: HTMLImageElement | null = null;
  dialgaImg: HTMLImageElement | null = null;
  rayquazaImg: HTMLImageElement | null = null;
  groudonImg: HTMLImageElement | null = null;
  kyogreImg: HTMLImageElement | null = null;
  latiosImg: HTMLImageElement | null = null;
  latiasImg: HTMLImageElement | null = null;
  darkraiImg: HTMLImageElement | null = null;
  necrozmaImg: HTMLImageElement | null = null;
  lunalaImg: HTMLImageElement | null = null;
  solgaleoImg: HTMLImageElement | null = null;
  samurottImg: HTMLImageElement | null = null;
  empoleonImg: HTMLImageElement | null = null;
  regigigasImg: HTMLImageElement | null = null;
  koraidonImg: HTMLImageElement | null = null;
  eternatusImg: HTMLImageElement | null = null;
  receptionBackgroundCanvas: HTMLCanvasElement | null = null;
  martBackgroundCanvas: HTMLCanvasElement | null = null;
  towerBackgroundCanvas: HTMLCanvasElement | null = null;
  towerLoungeBackgroundCanvas: HTMLCanvasElement | null = null;
  cafeBackgroundCanvas: HTMLCanvasElement | null = null;
  arenaBackgroundCanvas: HTMLCanvasElement | null = null;
  gardenBackgroundCanvas: HTMLCanvasElement | null = null;
  contestBackgroundCanvas: HTMLCanvasElement | null = null;
  neighbourBackgroundCanvas: HTMLCanvasElement | null = null;
  lighthouseBackgroundCanvas: HTMLCanvasElement | null = null;
  boathouseBackgroundCanvas: HTMLCanvasElement | null = null;
  emberForgeBackgroundCanvas: HTMLCanvasElement | null = null;
  shrineBackgroundCanvas: HTMLCanvasElement | null = null;
  spearPillarBackgroundCanvas: HTMLCanvasElement | null = null;
  whirlIslesBackgroundCanvas: HTMLCanvasElement | null = null;
  surfShackBackgroundCanvas: HTMLCanvasElement | null = null;
  townBackgroundCanvas: HTMLCanvasElement | null = null;
  private digiBackgroundCanvas: HTMLCanvasElement | null = null;
  private digiLiveFxRenderer:
    | ((
      ctx: CanvasRenderingContext2D,
      tick: number,
      view: { x0: number; y0: number; x1: number; y1: number },
      playerTile?: { x: number; y: number }
    ) => void)
    | null = null;
  private digiOverheadsRenderer:
    | ((
      ctx: CanvasRenderingContext2D,
      tick: number,
      view: { x0: number; y0: number; x1: number; y1: number },
      focus?: { px: number; py: number; boxHalfW?: number; boxH?: number; fx?: number; fy?: number }
    ) => void)
    | null = null;
  private kingdomBackgroundCanvas: HTMLCanvasElement | null = null;
  private kingdomLiveFxRenderer:
    | ((
      ctx: CanvasRenderingContext2D,
      tick: number,
      view: { x0: number; y0: number; x1: number; y1: number },
      excaliburAwakened?: boolean,
      events?: KingdomDynamicFxSnapshot,
      playerPx?: { x: number; y: number }
    ) => void)
    | null = null;
  private kingdomOverheadsRenderer:
    | ((
      ctx: CanvasRenderingContext2D,
      tick: number,
      view: { x0: number; y0: number; x1: number; y1: number },
      focus?: { px: number; py: number }
    ) => void)
    | null = null;
  private harbourBackgroundCanvas: HTMLCanvasElement | null = null;
  private skyCastleBackgroundCanvas: HTMLCanvasElement | null = null;
  private skyCastleLiveFxRenderer:
    | ((
      ctx: CanvasRenderingContext2D,
      tick: number,
      view: { x0: number; y0: number; x1: number; y1: number },
      plumes?: SkyPlumeMap | boolean,
      crystalAwakened?: boolean,
      atmosphere?: 'day' | 'sunset' | 'night',
      dynamicFx?: SkyDynamicFxSnapshot,
      playerWorldPx?: { x: number; y: number }
    ) => void)
    | null = null;
  private darkCastleBackgroundCanvas: HTMLCanvasElement | null = null;
  private darkCastleLiveFxRenderer:
    | ((
      ctx: CanvasRenderingContext2D,
      tick: number,
      view: { x0: number; y0: number; x1: number; y1: number },
      seals?: AbyssalSealsState | boolean
    ) => void)
    | null = null;
  private darkCastleEdgeVignetteRenderer:
    | ((ctx: CanvasRenderingContext2D, mapW: number, mapH: number) => void)
    | null = null;
  private darkCastleOverheadsRenderer:
    | ((
      ctx: CanvasRenderingContext2D,
      tick: number,
      view: { x0: number; y0: number; x1: number; y1: number },
      focus?: { px: number; py: number; boxHalfW?: number; boxH?: number; fx?: number; fy?: number }
    ) => void)
    | null = null;
  digimonPatrol = new DigimonPatrolController();
  npcWander = new NpcWanderController();
  rpgOverworld = new RpgOverworldController();
  private realClockTimer: number | null = null;
  lastDomLabelKey = '';
  public townAtmosphere: TownAtmosphere = 'day';
  public weather: TownWeather = 'petals';
  public lanternEnabled: boolean = true;
  public moonPhase: MoonPhaseId = detectRealMoonPhase();
  public wishingStarTimer = 0;
  private wishingStarCooldown = 0;
  editor: TownEditor | null = null;
  private editorLoadPromise: Promise<TownEditor> | null = null;

  // X-Ray Collision Inspector & Digimon Scale Debug Modes
  private xrayMode: boolean = false;
  xrayHoverTile: Vec | null = null;
  private readonly digiDebugMode: boolean =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('digiDebug') === '1';

  // Player state
  playerPos: Vec = { x: 18, y: 12 };
  playerTarget: Vec = { x: 18, y: 12 };
  playerDir: Dir = 'down';
  isMoving = false;
  isJumpingLedge = false;
  moveProgress = 0; // 0 to 1 between tiles
  private stepCount = 0;
  private path: Vec[] = [];
  pendingTarget: string | null = null;
  private marker: Vec | null = null;
  private autoWalkArrival: { x: number; y: number; label: string; species?: string } | null = null;
  particles: WeatherParticle[] = [];
  fireflies: WeatherParticle[] = [];
  private heldDirs: Dir[] = [];
  private bufferedDir: Dir | null = null;
  private isShiftHeld = false;
  private isBikeActive = false;
  public isRidingPokemon = false;
  public playerScale = getPlayerScale();
  private coffeeBoostTimer = 0;
  private surfEncounterGrace = 0;
  private lastResonanceKey = '';
  private dustPuffs: DustPuff[] = [];
  private flyBurstParticles: FlyParticle[] = [];
  private lastBumpTime = 0;
  private suppressedPortalRoute: string | null = null;
  private isPortalPromptOpen = false;

  // Active Walking Follower Pokémon
  public activeFollower: FollowerPokemon | null = null;
  followerPos: Vec = { x: 18, y: 13 };
  followerTarget: Vec = { x: 18, y: 13 };
  private followerTrail: Vec[] = [];
  followerDir: Dir = 'down';
  followerFacing: 'left' | 'right' = 'right';
  followerEmoteTime = 0;
  followerEmote = '❤️';
  followerWalkTick = 0;
  lucarioAttackTick = 0;
  mewtwoAttackTick = 0;
  rayquazaAttackTick = 0;
  arceusAttackTick = 0;
  reshiramAttackTick = 0;
  zekromAttackTick = 0;
  giratinaAttackTick = 0;
  palkiaAttackTick = 0;
  dialgaAttackTick = 0;
  necrozmaAttackTick = 0;
  lunalaAttackTick = 0;
  solgaleoAttackTick = 0;
  garchompAttackTick = 0;
  groudonAttackTick = 0;
  kyogreAttackTick = 0;
  tyranitarAttackTick = 0;
  gyaradosAttackTick = 0;
  snorlaxAttackTick = 0;
  samurottAttackTick = 0;
  empoleonAttackTick = 0;
  regigigasAttackTick = 0;
  koraidonAttackTick = 0;
  eternatusAttackTick = 0;
  urshifuAttackTick = 0;
  darkraiAttackTick = 0;
  latiosAttackTick = 0;
  latiasAttackTick = 0;
  charizardAttackTick = 0;
  gardevoirAttackTick = 0;
  celebiAttackTick = 0;
  lugiaAttackTick = 0;
  archaludonAttackTick = 0;
  gougingfireAttackTick = 0;
  greattuskAttackTick = 0;
  kyuremAttackTick = 0;
  salamenceAttackTick = 0;
  pmdAnimator = new PokemonPMDAnimator();

  // Signature Move Visual FX & Camera Shake
  moveParticles: MoveParticle[] = [];
  cameraShakeTime = 0;
  cameraShakeIntensity = 0;

  playerPalette: CharacterPalette = {
    skin: '#fecda5',
    hair: '#f86800',
    shirt: '#1d4ed8',
    pants: '#384870',
    shoes: '#202020',
    cap: '#de1e1b',
    isAsh: true,
  };

  // Rendering & Camera
  zoom = 3;
  defaultZoom = 2;
  private isCustomZoom = false;
  private vistaCamera: {
    prevZoom: number;
    prevCustomZoom: boolean;
    targetZoom: number;
    offsetX: number;
    offsetY: number;
    curOffsetX: number;
    curOffsetY: number;
  } | null = null;
  private skyPanorama: {
    active: boolean;
    elapsed: number;
    prevZoom: number;
    prevCustomZoom: boolean;
    camX: number;
    camY: number;
  } | null = null;
  private lastSkyReactionSpot: string | null = null;
  private lastKingdomReactionSpot: string | null = null;
  private isExternalPaused = false;
  private zoomTimeout: number | null = null;
  cameraX = 0;
  cameraY = 0;
  tick = 0;
  private isAwake = false;
  private rafId: number | null = null;
  private lastTime = 0;

  // Cleanup handlers
  private unbindEvents: (() => void)[] = [];
  private loadingWorldBg = new Set<string>();

  constructor(
    canvas: HTMLCanvasElement,
    townData: TownData,
    initialSpawn = 'town',
    callbacks: EngineCallbacks
  ) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not get 2D context');
    this.ctx = ctx;
    this.callbacks = callbacks;
    this.map =
      initialSpawn === 'digimon'
        ? createDigiMap(townData)
        : initialSpawn === 'kingdom'
          ? createKingdomMap(townData)
          : initialSpawn === 'harbour'
            ? createHarbourMap(townData)
            : initialSpawn === 'sky-castle'
              ? createSkyCastleMap(townData)
              : initialSpawn === 'dark-castle'
                ? createDarkCastleMap(townData)
                : createTownMap(townData);

    // Clear base collision on already-collected Hidden PokéBalls in Town overworld
    if (
      initialSpawn !== 'digimon' &&
      initialSpawn !== 'kingdom' &&
      initialSpawn !== 'harbour' &&
      initialSpawn !== 'sky-castle' &&
      initialSpawn !== 'dark-castle'
    ) {
      const foundBalls = getFoundHiddenPokeballs();
      for (const item of HIDDEN_POKEBALL_ITEMS) {
        if (foundBalls.has(item.id) && item.x >= 0 && item.x < this.map.w && item.y >= 0 && item.y < this.map.h) {
          this.map.collision[item.y * this.map.w + item.x] = 0;
        }
      }
    }

    // Track explicit cross-world transitions so refresh restores saved position cleanly
    let pendingRestoreRide: { followerId: string | null; forceWater?: boolean } | null = null;
    let hasExplicitWorldSpawn = false;
    const prevActivePlace =
      typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('town:prev_active_place') : null;

    if (initialSpawn === 'about' || initialSpawn === 'home') {
      this.currentScene = 'home';
      const is2F =
        typeof window !== 'undefined' &&
        (window.location.search.includes('floor=2') || window.location.hash === '#2f');
      this.homeFloor = is2F ? '2F' : '1F';
      const spawn = is2F ? HOME2F_SPAWN : HOME_SPAWN;
      this.playerPos = { x: spawn.x, y: spawn.y };
      this.playerTarget = { x: spawn.x, y: spawn.y };
      this.playerDir = spawn.dir;
      this.cameraX = ((is2F ? HOME2F_COLS : HOME_COLS) * TILE_SIZE) / 2;
      this.cameraY = ((is2F ? HOME2F_ROWS : HOME_ROWS) * TILE_SIZE) / 2;
      this.pmdAnimator.preloadPokemon('lucario');
    } else if (initialSpawn === 'dev') {
      this.currentScene = 'dev';
      gameStore.addStamp('dev');
      this.playerPos = { x: DEV_SPAWN.x, y: DEV_SPAWN.y };
      this.playerTarget = { x: DEV_SPAWN.x, y: DEV_SPAWN.y };
      this.playerDir = DEV_SPAWN.dir;
      this.cameraX = (DEV_COLS * TILE_SIZE) / 2;
      this.cameraY = (DEV_ROWS * TILE_SIZE) / 2;
    } else if (initialSpawn === 'lab') {
      this.currentScene = 'lab';
      this.playerPos = { x: LAB_SPAWN.x, y: LAB_SPAWN.y };
      this.playerTarget = { x: LAB_SPAWN.x, y: LAB_SPAWN.y };
      this.playerDir = LAB_SPAWN.dir;
      this.cameraX = (LAB_COLS * TILE_SIZE) / 2;
      this.cameraY = (LAB_ROWS * TILE_SIZE) / 2;
    } else if (initialSpawn === 'arcade') {
      this.currentScene = 'arcade';
      this.playerPos = { x: ARCADE_SPAWN.x, y: ARCADE_SPAWN.y };
      this.playerTarget = { x: ARCADE_SPAWN.x, y: ARCADE_SPAWN.y };
      this.playerDir = ARCADE_SPAWN.dir;
      this.cameraX = (ARCADE_COLS * TILE_SIZE) / 2;
      this.cameraY = (ARCADE_ROWS * TILE_SIZE) / 2;
    } else if (initialSpawn === 'reception') {
      this.currentScene = 'reception';
      this.playerPos = { x: RECEPTION_SPAWN.x, y: RECEPTION_SPAWN.y };
      this.playerTarget = { x: RECEPTION_SPAWN.x, y: RECEPTION_SPAWN.y };
      this.playerDir = RECEPTION_SPAWN.dir;
      this.cameraX = (RECEPTION_COLS * TILE_SIZE) / 2;
      this.cameraY = (RECEPTION_ROWS * TILE_SIZE) / 2;
      this.pmdAnimator.preloadPokemon('latias');
    } else if (initialSpawn === 'mart' || initialSpawn === 'shop') {
      this.currentScene = 'mart';
      this.playerPos = { x: MART_SPAWN.x, y: MART_SPAWN.y };
      this.playerTarget = { x: MART_SPAWN.x, y: MART_SPAWN.y };
      this.playerDir = MART_SPAWN.dir;
      this.cameraX = (MART_COLS * TILE_SIZE) / 2;
      this.cameraY = (MART_ROWS * TILE_SIZE) / 2;
    } else if (initialSpawn === 'tower' || initialSpawn === 'office') {
      this.currentScene = 'tower';
      const isLounge =
        typeof window !== 'undefined' &&
        (window.location.search.includes('room=lounge') || window.location.hash === '#lounge');
      this.towerRoom = isLounge ? 'lounge' : 'lobby';
      const spawn = isLounge ? TOWER_LOUNGE_SPAWN : TOWER_SPAWN;
      this.playerPos = { x: spawn.x, y: spawn.y };
      this.playerTarget = { x: spawn.x, y: spawn.y };
      this.playerDir = spawn.dir;
      this.cameraX = ((isLounge ? TOWER_LOUNGE_COLS : TOWER_COLS) * TILE_SIZE) / 2;
      this.cameraY = ((isLounge ? TOWER_LOUNGE_ROWS : TOWER_ROWS) * TILE_SIZE) / 2;
      this.pmdAnimator.preloadPokemon('xurkitree');
      this.pmdAnimator.preloadPokemon('latios');
    } else if (initialSpawn === 'cafe' || initialSpawn === 'bar' || initialSpawn === 'kiosk') {
      this.currentScene = 'cafe';
      this.playerPos = { x: CAFE_SPAWN.x, y: CAFE_SPAWN.y };
      this.playerTarget = { x: CAFE_SPAWN.x, y: CAFE_SPAWN.y };
      this.playerDir = CAFE_SPAWN.dir;
      this.cameraX = (CAFE_COLS * TILE_SIZE) / 2;
      this.cameraY = (CAFE_ROWS * TILE_SIZE) / 2;
    } else if (initialSpawn === 'arena' || initialSpawn === 'colosseum') {
      this.currentScene = 'arena';
      this.playerPos = { x: ARENA_SPAWN.x, y: ARENA_SPAWN.y };
      this.playerTarget = { x: ARENA_SPAWN.x, y: ARENA_SPAWN.y };
      this.playerDir = ARENA_SPAWN.dir;
      this.cameraX = (ARENA_COLS * TILE_SIZE) / 2;
      this.cameraY = (ARENA_ROWS * TILE_SIZE) / 2;
    } else if (initialSpawn === 'garden' || initialSpawn === 'berry') {
      this.currentScene = 'garden';
      this.playerPos = { x: GARDEN_SPAWN.x, y: GARDEN_SPAWN.y };
      this.playerTarget = { x: GARDEN_SPAWN.x, y: GARDEN_SPAWN.y };
      this.playerDir = GARDEN_SPAWN.dir;
      this.cameraX = (GARDEN_COLS * TILE_SIZE) / 2;
      this.cameraY = (GARDEN_ROWS * TILE_SIZE) / 2;
    } else if (initialSpawn === 'contest' || initialSpawn === 'stage') {
      this.currentScene = 'contest';
      this.playerPos = { x: CONTEST_SPAWN.x, y: CONTEST_SPAWN.y };
      this.playerTarget = { x: CONTEST_SPAWN.x, y: CONTEST_SPAWN.y };
      this.playerDir = CONTEST_SPAWN.dir;
      this.cameraX = (CONTEST_COLS * TILE_SIZE) / 2;
      this.cameraY = (CONTEST_ROWS * TILE_SIZE) / 2;
    } else if (initialSpawn === 'neighbour' || initialSpawn === 'villa') {
      this.currentScene = 'neighbour';
      this.playerPos = { x: NEIGHBOUR_SPAWN.x, y: NEIGHBOUR_SPAWN.y };
      this.playerTarget = { x: NEIGHBOUR_SPAWN.x, y: NEIGHBOUR_SPAWN.y };
      this.playerDir = NEIGHBOUR_SPAWN.dir;
      this.cameraX = (NEIGHBOUR_COLS * TILE_SIZE) / 2;
      this.cameraY = (NEIGHBOUR_ROWS * TILE_SIZE) / 2;
      this.pmdAnimator.preloadPokemon('gardevoir');
    } else if (initialSpawn === 'lighthouse' || initialSpawn === 'glitter-lighthouse') {
      this.currentScene = 'lighthouse';
      this.playerPos = { x: LIGHTHOUSE_SPAWN.x, y: LIGHTHOUSE_SPAWN.y };
      this.playerTarget = { x: LIGHTHOUSE_SPAWN.x, y: LIGHTHOUSE_SPAWN.y };
      this.playerDir = LIGHTHOUSE_SPAWN.dir;
      this.cameraX = (LIGHTHOUSE_COLS * TILE_SIZE) / 2;
      this.cameraY = (LIGHTHOUSE_ROWS * TILE_SIZE) / 2;
      this.pmdAnimator.preloadPokemon('samurott');
    } else if (initialSpawn === 'boathouse' || initialSpawn === 'boathouse-cottage') {
      this.currentScene = 'boathouse';
      this.playerPos = { x: BOATHOUSE_SPAWN.x, y: BOATHOUSE_SPAWN.y };
      this.playerTarget = { x: BOATHOUSE_SPAWN.x, y: BOATHOUSE_SPAWN.y };
      this.playerDir = BOATHOUSE_SPAWN.dir;
      this.cameraX = (BOATHOUSE_COLS * TILE_SIZE) / 2;
      this.cameraY = (BOATHOUSE_ROWS * TILE_SIZE) / 2;
      this.pmdAnimator.preloadPokemon('empoleon');
    } else if (initialSpawn === 'forge' || initialSpawn === 'ember-forge') {
      this.currentScene = 'forge';
      this.playerPos = { x: EMBER_FORGE_SPAWN.x, y: EMBER_FORGE_SPAWN.y };
      this.playerTarget = { x: EMBER_FORGE_SPAWN.x, y: EMBER_FORGE_SPAWN.y };
      this.playerDir = EMBER_FORGE_SPAWN.dir;
      this.cameraX = (EMBER_FORGE_COLS * TILE_SIZE) / 2;
      this.cameraY = (EMBER_FORGE_ROWS * TILE_SIZE) / 2;
      this.pmdAnimator.preloadPokemon('groudon');
    } else if (initialSpawn === 'shrine' || initialSpawn === 'ilex-torii' || initialSpawn === 'ilex-shrine') {
      this.currentScene = 'shrine';
      this.playerPos = { x: SHRINE_SPAWN.x, y: SHRINE_SPAWN.y };
      this.playerTarget = { x: SHRINE_SPAWN.x, y: SHRINE_SPAWN.y };
      this.playerDir = SHRINE_SPAWN.dir;
      this.cameraX = (SHRINE_COLS * TILE_SIZE) / 2;
      this.cameraY = (SHRINE_ROWS * TILE_SIZE) / 2;
      this.pmdAnimator.preloadPokemon('celebi');
      this.pmdAnimator.preloadPokemon('gardevoir');
    } else if (initialSpawn === 'spear-pillar' || initialSpawn === 'coronet-torii') {
      this.currentScene = 'spear-pillar';
      this.playerPos = { x: SPEAR_PILLAR_SPAWN.x, y: SPEAR_PILLAR_SPAWN.y };
      this.playerTarget = { x: SPEAR_PILLAR_SPAWN.x, y: SPEAR_PILLAR_SPAWN.y };
      this.playerDir = SPEAR_PILLAR_SPAWN.dir;
      this.cameraX = (SPEAR_PILLAR_COLS * TILE_SIZE) / 2;
      this.cameraY = (SPEAR_PILLAR_ROWS * TILE_SIZE) / 2;
      this.pmdAnimator.preloadPokemon('dialga');
      this.pmdAnimator.preloadPokemon('palkia');
    } else if (initialSpawn === 'whirl-isles' || initialSpawn === 'whirl-sanctum') {
      this.currentScene = 'whirl-isles';
      this.playerPos = { x: WHIRL_ISLES_SPAWN.x, y: WHIRL_ISLES_SPAWN.y };
      this.playerTarget = { x: WHIRL_ISLES_SPAWN.x, y: WHIRL_ISLES_SPAWN.y };
      this.playerDir = WHIRL_ISLES_SPAWN.dir;
      this.cameraX = (WHIRL_ISLES_COLS * TILE_SIZE) / 2;
      this.cameraY = (WHIRL_ISLES_ROWS * TILE_SIZE) / 2;
      this.pmdAnimator.preloadPokemon('lugia');
      this.pmdAnimator.preloadPokemon('kyogre');
    } else if (initialSpawn === 'surf-shack' || initialSpawn === 'surf-hut') {
      this.currentScene = 'surf-shack';
      this.playerPos = { x: SURF_SHACK_SPAWN.x, y: SURF_SHACK_SPAWN.y };
      this.playerTarget = { x: SURF_SHACK_SPAWN.x, y: SURF_SHACK_SPAWN.y };
      this.playerDir = SURF_SHACK_SPAWN.dir;
      this.cameraX = (SURF_SHACK_COLS * TILE_SIZE) / 2;
      this.cameraY = (SURF_SHACK_ROWS * TILE_SIZE) / 2;
      this.pmdAnimator.preloadPokemon('samurott');
      this.pmdAnimator.preloadPokemon('gyarados');
    } else if (initialSpawn === 'digimon') {
      this.currentScene = 'digimon';
      let sx = DIGI_SPAWN.x;
      let sy = DIGI_SPAWN.y;
      let sdir: Dir = DIGI_SPAWN.dir;
      const digiRespawn = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('digimon:respawn') : null;
      if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem('digimon:respawn');
      if (digiRespawn) {
        hasExplicitWorldSpawn = true;
        const [rx, ry, rdir] = digiRespawn.split(',');
        if (!isNaN(Number(rx)) && !isNaN(Number(ry))) {
          sx = Number(rx);
          sy = Number(ry);
          if (rdir === 'up' || rdir === 'down' || rdir === 'left' || rdir === 'right') sdir = rdir;
        }
      } else if (typeof window !== 'undefined' && window.location.search.includes('from=kingdom')) {
        hasExplicitWorldSpawn = true;
        sx = DIGI_KINGDOM_GATE.returnSpawn.x;
        sy = DIGI_KINGDOM_GATE.returnSpawn.y;
        sdir = DIGI_KINGDOM_GATE.returnSpawn.dir;
      } else if (typeof window !== 'undefined' && window.location.search.includes('from=dark-castle')) {
        hasExplicitWorldSpawn = true;
        sx = DIGI_DARK_CASTLE_GATE.returnSpawn.x;
        sy = DIGI_DARK_CASTLE_GATE.returnSpawn.y;
        sdir = DIGI_DARK_CASTLE_GATE.returnSpawn.dir;
      } else if (typeof window !== 'undefined' && window.location.search.includes('from=sky-castle')) {
        hasExplicitWorldSpawn = true;
        sx = DIGI_SKY_CASTLE_GATE.returnSpawn.x;
        sy = DIGI_SKY_CASTLE_GATE.returnSpawn.y;
        sdir = DIGI_SKY_CASTLE_GATE.returnSpawn.dir;
      } else if (typeof window !== 'undefined' && window.location.search.includes('from=celestia')) {
        hasExplicitWorldSpawn = true;
        sx = DIGI_CELESTIA_CITADEL.interactX;
        sy = DIGI_CELESTIA_CITADEL.interactY;
        sdir = 'down';
      } else if (typeof window !== 'undefined' && window.location.search.includes('from=frostspire')) {
        hasExplicitWorldSpawn = true;
        sx = DIGI_FROST_PALACE.interactX;
        sy = DIGI_FROST_PALACE.interactY;
        sdir = 'down';
      } else if (typeof window !== 'undefined' && window.location.search.includes('from=obsidian')) {
        hasExplicitWorldSpawn = true;
        sx = DIGI_INFERNO_CITADEL.interactX;
        sy = DIGI_INFERNO_CITADEL.interactY;
        sdir = 'down';
      } else if (typeof window !== 'undefined' && window.location.search.includes('from=skywind')) {
        hasExplicitWorldSpawn = true;
        sx = DIGI_ZEPHYR_CITADEL.interactX;
        sy = DIGI_ZEPHYR_CITADEL.interactY;
        sdir = 'down';
      }
      if (!hasExplicitWorldSpawn) {
        const savedDigi = loadSavedPlayerPosition('digimon', DIGI_COLS, DIGI_ROWS);
        if (savedDigi && (savedDigi.riding || this.isTileWalkableOnFoot(savedDigi.x, savedDigi.y))) {
          sx = savedDigi.x;
          sy = savedDigi.y;
          sdir = savedDigi.dir;
          if (savedDigi.riding) pendingRestoreRide = { followerId: savedDigi.followerId ?? null };
        }
      }
      this.playerPos = { x: sx, y: sy };
      this.playerTarget = { x: sx, y: sy };
      this.playerDir = sdir;
      this.cameraX = (sx + 0.5) * TILE_SIZE;
      this.cameraY = (sy + 0.5) * TILE_SIZE;
    } else if (initialSpawn === 'kingdom') {
      this.currentScene = 'kingdom';
      let kx = KINGDOM_SPAWN.x;
      let ky = KINGDOM_SPAWN.y;
      let kdir: Dir = KINGDOM_SPAWN.dir;
      const kingdomRespawn = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('kingdom:respawn') : null;
      if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem('kingdom:respawn');
      if (kingdomRespawn) {
        hasExplicitWorldSpawn = true;
        const [rx, ry, rdir] = kingdomRespawn.split(',');
        if (!isNaN(Number(rx)) && !isNaN(Number(ry))) {
          kx = Number(rx);
          ky = Number(ry);
          if (rdir === 'up' || rdir === 'down' || rdir === 'left' || rdir === 'right') kdir = rdir;
        }
      } else if (typeof window !== 'undefined') {
        if (window.location.search.includes('from=harbour')) {
          hasExplicitWorldSpawn = true;
          kx = KINGDOM_HARBOUR_GATE.returnSpawn.x;
          ky = KINGDOM_HARBOUR_GATE.returnSpawn.y;
          kdir = KINGDOM_HARBOUR_GATE.returnSpawn.dir;
        } else {
          for (const [slug, door] of Object.entries(KINGDOM_BUILDING_DOORS)) {
            if (window.location.search.includes(`from=${slug}`)) {
              hasExplicitWorldSpawn = true;
              kx = door.spawn.x;
              ky = door.spawn.y;
              kdir = door.spawn.dir;
              break;
            }
          }
        }
      }
      if (!hasExplicitWorldSpawn) {
        const savedKingdom = loadSavedPlayerPosition('kingdom', KINGDOM_COLS, KINGDOM_ROWS);
        if (savedKingdom && (savedKingdom.riding || this.isTileWalkableOnFoot(savedKingdom.x, savedKingdom.y))) {
          kx = savedKingdom.x;
          ky = savedKingdom.y;
          kdir = savedKingdom.dir;
          if (savedKingdom.riding) pendingRestoreRide = { followerId: savedKingdom.followerId ?? null };
        }
      }
      this.playerPos = { x: kx, y: ky };
      this.playerTarget = { x: kx, y: ky };
      this.playerDir = kdir;
      this.cameraX = (kx + 0.5) * TILE_SIZE;
      this.cameraY = (ky + 0.5) * TILE_SIZE;
    } else if (isKingdomInteriorScene(initialSpawn)) {
      const cfg = getKingdomInteriorConfig(initialSpawn)!;
      this.currentScene = cfg.id;
      this.playerPos = { x: cfg.spawn.x, y: cfg.spawn.y };
      this.playerTarget = { x: cfg.spawn.x, y: cfg.spawn.y };
      this.playerDir = cfg.spawn.dir;
      this.cameraX = cfg.scrolling ? (cfg.spawn.x + 0.5) * TILE_SIZE : (cfg.cols * TILE_SIZE) / 2;
      this.cameraY = cfg.scrolling ? (cfg.spawn.y + 0.5) * TILE_SIZE : (cfg.rows * TILE_SIZE) / 2;
      for (const pkmId of cfg.pmPreloads) {
        this.pmdAnimator.preloadPokemon(pkmId);
      }
      for (const digiId of cfg.digimonPreloads) {
        requestDigimonSprites(digiId, () => this.wake(), 'full');
      }
    } else if (initialSpawn === 'harbour') {
      this.currentScene = 'harbour';
      let hx = HARBOUR_SPAWN.x;
      let hy = HARBOUR_SPAWN.y;
      let hdir: Dir = HARBOUR_SPAWN.dir;
      const harbourRespawn = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('harbour:respawn') : null;
      if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem('harbour:respawn');
      if (harbourRespawn) {
        hasExplicitWorldSpawn = true;
        const [rx, ry, rdir] = harbourRespawn.split(',');
        if (!isNaN(Number(rx)) && !isNaN(Number(ry))) {
          hx = Number(rx);
          hy = Number(ry);
          if (rdir === 'up' || rdir === 'down' || rdir === 'left' || rdir === 'right') hdir = rdir;
        }
      } else if (typeof window !== 'undefined') {
        for (const [slug, door] of Object.entries(HARBOUR_BUILDING_DOORS)) {
          if (window.location.search.includes(`from=${slug}`)) {
            hasExplicitWorldSpawn = true;
            hx = door.spawn.x;
            hy = door.spawn.y;
            hdir = door.spawn.dir;
            break;
          }
        }
      }
      if (!hasExplicitWorldSpawn) {
        const savedHarbour = loadSavedPlayerPosition('harbour', HARBOUR_COLS, HARBOUR_ROWS);
        if (savedHarbour && (savedHarbour.riding || this.isTileWalkableOnFoot(savedHarbour.x, savedHarbour.y))) {
          hx = savedHarbour.x;
          hy = savedHarbour.y;
          hdir = savedHarbour.dir;
          if (savedHarbour.riding) pendingRestoreRide = { followerId: savedHarbour.followerId ?? null };
        }
      }
      this.playerPos = { x: hx, y: hy };
      this.playerTarget = { x: hx, y: hy };
      this.playerDir = hdir;
      this.cameraX = (hx + 0.5) * TILE_SIZE;
      this.cameraY = (hy + 0.5) * TILE_SIZE;
    } else if (isHarbourInteriorScene(initialSpawn)) {
      const cfg = getHarbourInteriorConfig(initialSpawn)!;
      this.currentScene = cfg.id;
      this.playerPos = { x: cfg.spawn.x, y: cfg.spawn.y };
      this.playerTarget = { x: cfg.spawn.x, y: cfg.spawn.y };
      this.playerDir = cfg.spawn.dir;
      this.cameraX = (cfg.cols * TILE_SIZE) / 2;
      this.cameraY = (cfg.rows * TILE_SIZE) / 2;
      for (const pkmId of cfg.pmPreloads) {
        this.pmdAnimator.preloadPokemon(pkmId);
      }
      for (const digiId of cfg.digimonPreloads) {
        requestDigimonSprites(digiId, () => this.wake(), 'full');
      }
    } else if (initialSpawn === 'sky-castle') {
      this.currentScene = 'sky-castle';
      let sx = SKY_CASTLE_SPAWN.x;
      let sy = SKY_CASTLE_SPAWN.y;
      let sdir: Dir = SKY_CASTLE_SPAWN.dir;
      const skyRespawn = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('sky-castle:respawn') : null;
      if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem('sky-castle:respawn');
      if (skyRespawn) {
        hasExplicitWorldSpawn = true;
        const [rx, ry, rdir] = skyRespawn.split(',');
        if (!isNaN(Number(rx)) && !isNaN(Number(ry))) {
          sx = Number(rx);
          sy = Number(ry);
          if (rdir === 'up' || rdir === 'down' || rdir === 'left' || rdir === 'right') sdir = rdir;
        }
      } else if (typeof window !== 'undefined') {
        for (const [slug, door] of Object.entries(SKY_CASTLE_BUILDING_DOORS)) {
          if (window.location.search.includes(`from=${slug}`)) {
            hasExplicitWorldSpawn = true;
            sx = door.spawn.x;
            sy = door.spawn.y;
            sdir = door.spawn.dir;
            break;
          }
        }
      }
      if (!hasExplicitWorldSpawn) {
        const savedSky = loadSavedPlayerPosition('sky-castle', SKY_CASTLE_COLS, SKY_CASTLE_ROWS);
        if (savedSky && this.isTileWalkableOnFoot(savedSky.x, savedSky.y)) {
          sx = savedSky.x;
          sy = savedSky.y;
          sdir = savedSky.dir;
        }
      }
      this.playerPos = { x: sx, y: sy };
      this.playerTarget = { x: sx, y: sy };
      this.playerDir = sdir;
      this.cameraX = (sx + 0.5) * TILE_SIZE;
      this.cameraY = (sy + 0.5) * TILE_SIZE;
    } else if (isSkyInteriorScene(initialSpawn)) {
      const cfg = getSkyInteriorConfig(initialSpawn)!;
      this.currentScene = cfg.id;
      this.playerPos = { x: cfg.spawn.x, y: cfg.spawn.y };
      this.playerTarget = { x: cfg.spawn.x, y: cfg.spawn.y };
      this.playerDir = cfg.spawn.dir;
      this.cameraX = cfg.scrolling ? (cfg.spawn.x + 0.5) * TILE_SIZE : (cfg.cols * TILE_SIZE) / 2;
      this.cameraY = cfg.scrolling ? (cfg.spawn.y + 0.5) * TILE_SIZE : (cfg.rows * TILE_SIZE) / 2;
      for (const pkmId of cfg.pmPreloads) {
        this.pmdAnimator.preloadPokemon(pkmId);
      }
      for (const digiId of cfg.digimonPreloads) {
        requestDigimonSprites(digiId, () => this.wake(), 'full');
      }
    } else if (isDigiInteriorScene(initialSpawn)) {
      const cfg = getDigiInteriorConfig(initialSpawn)!;
      this.currentScene = cfg.id;
      this.playerPos = { x: cfg.spawn.x, y: cfg.spawn.y };
      this.playerTarget = { x: cfg.spawn.x, y: cfg.spawn.y };
      this.playerDir = cfg.spawn.dir;
      this.cameraX = cfg.scrolling ? (cfg.spawn.x + 0.5) * TILE_SIZE : (cfg.cols * TILE_SIZE) / 2;
      this.cameraY = cfg.scrolling ? (cfg.spawn.y + 0.5) * TILE_SIZE : (cfg.rows * TILE_SIZE) / 2;
      for (const digiId of cfg.digimonPreloads) {
        requestDigimonSprites(digiId, () => this.wake(), 'full');
      }
    } else if (initialSpawn === 'dark-castle') {
      this.currentScene = 'dark-castle';
      let dx = DARK_CASTLE_SPAWN.x;
      let dy = DARK_CASTLE_SPAWN.y;
      let ddir: Dir = DARK_CASTLE_SPAWN.dir;
      const darkRespawn = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('dark-castle:respawn') : null;
      if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem('dark-castle:respawn');
      if (darkRespawn) {
        hasExplicitWorldSpawn = true;
        const [rx, ry, rdir] = darkRespawn.split(',');
        if (!isNaN(Number(rx)) && !isNaN(Number(ry))) {
          dx = Number(rx);
          dy = Number(ry);
          if (rdir === 'up' || rdir === 'down' || rdir === 'left' || rdir === 'right') ddir = rdir;
        }
      } else if (typeof window !== 'undefined') {
        if (window.location.search.includes('from=cathedral')) { hasExplicitWorldSpawn = true; dx = DARK_CASTLE_BUILDING_DOORS.cathedral.spawn.x; dy = DARK_CASTLE_BUILDING_DOORS.cathedral.spawn.y; ddir = DARK_CASTLE_BUILDING_DOORS.cathedral.spawn.dir; }
        else if (window.location.search.includes('from=forge')) { hasExplicitWorldSpawn = true; dx = DARK_CASTLE_BUILDING_DOORS.forge.spawn.x; dy = DARK_CASTLE_BUILDING_DOORS.forge.spawn.y; ddir = DARK_CASTLE_BUILDING_DOORS.forge.spawn.dir; }
        else if (window.location.search.includes('from=manor')) { hasExplicitWorldSpawn = true; dx = DARK_CASTLE_BUILDING_DOORS.manor.spawn.x; dy = DARK_CASTLE_BUILDING_DOORS.manor.spawn.y; ddir = DARK_CASTLE_BUILDING_DOORS.manor.spawn.dir; }
        else if (window.location.search.includes('from=vault')) { hasExplicitWorldSpawn = true; dx = DARK_CASTLE_BUILDING_DOORS.vault.spawn.x; dy = DARK_CASTLE_BUILDING_DOORS.vault.spawn.y; ddir = DARK_CASTLE_BUILDING_DOORS.vault.spawn.dir; }
      }
      if (!hasExplicitWorldSpawn) {
        const savedDark = loadSavedPlayerPosition('dark-castle', DARK_CASTLE_COLS, DARK_CASTLE_ROWS);
        if (savedDark && this.isTileWalkableOnFoot(savedDark.x, savedDark.y)) {
          dx = savedDark.x;
          dy = savedDark.y;
          ddir = savedDark.dir;
        }
      }
      this.playerPos = { x: dx, y: dy };
      this.playerTarget = { x: dx, y: dy };
      this.playerDir = ddir;
      this.cameraX = (dx + 0.5) * TILE_SIZE;
      this.cameraY = (dy + 0.5) * TILE_SIZE;
    } else if (initialSpawn === 'dark-cathedral') {
      this.currentScene = 'dark-cathedral';
      this.playerPos = { x: CATHEDRAL_SPAWN.x, y: CATHEDRAL_SPAWN.y };
      this.playerTarget = { x: CATHEDRAL_SPAWN.x, y: CATHEDRAL_SPAWN.y };
      this.playerDir = CATHEDRAL_SPAWN.dir;
      this.cameraX = (CATHEDRAL_SPAWN.x + 0.5) * TILE_SIZE;
      this.cameraY = (CATHEDRAL_SPAWN.y + 0.5) * TILE_SIZE;
      this.pmdAnimator.preloadPokemon('lunala');
      this.pmdAnimator.preloadPokemon('necrozma');
      this.pmdAnimator.preloadPokemon('gardevoir');
    } else if (initialSpawn === 'dark-forge') {
      this.currentScene = 'dark-forge';
      this.playerPos = { x: FORGE_SPAWN.x, y: FORGE_SPAWN.y };
      this.playerTarget = { x: FORGE_SPAWN.x, y: FORGE_SPAWN.y };
      this.playerDir = FORGE_SPAWN.dir;
      this.cameraX = (FORGE_SPAWN.x + 0.5) * TILE_SIZE;
      this.cameraY = (FORGE_SPAWN.y + 0.5) * TILE_SIZE;
      this.pmdAnimator.preloadPokemon('charizard');
      this.pmdAnimator.preloadPokemon('groudon');
      requestDigimonSprites('machinedramon', () => this.wake(), 'overworld');
    } else if (initialSpawn === 'dark-manor') {
      this.currentScene = 'dark-manor';
      this.playerPos = { x: MANOR_SPAWN.x, y: MANOR_SPAWN.y };
      this.playerTarget = { x: MANOR_SPAWN.x, y: MANOR_SPAWN.y };
      this.playerDir = MANOR_SPAWN.dir;
      this.cameraX = (MANOR_SPAWN.x + 0.5) * TILE_SIZE;
      this.cameraY = (MANOR_SPAWN.y + 0.5) * TILE_SIZE;
      this.pmdAnimator.preloadPokemon('darkrai');
      this.pmdAnimator.preloadPokemon('giratina');
      this.pmdAnimator.preloadPokemon('urshifu');
    } else if (initialSpawn === 'dark-vault') {
      this.currentScene = 'dark-vault';
      this.playerPos = { x: VAULT_SPAWN.x, y: VAULT_SPAWN.y };
      this.playerTarget = { x: VAULT_SPAWN.x, y: VAULT_SPAWN.y };
      this.playerDir = VAULT_SPAWN.dir;
      this.cameraX = (VAULT_SPAWN.x + 0.5) * TILE_SIZE;
      this.cameraY = (VAULT_SPAWN.y + 0.5) * TILE_SIZE;
      this.pmdAnimator.preloadPokemon('dialga');
      this.pmdAnimator.preloadPokemon('celebi');
      requestDigimonSprites('chronomon_dm', () => this.wake(), 'overworld');
    } else {
      this.currentScene = 'town';
      let spawnX = 48;
      let spawnY = 28;
      let spawnDir: Dir = 'down';
      let fromExitRespawn = false;

      const exitSpawn = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('town:respawn') : null;
      const lastPlace = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('town:last_place') : null;
      const autoSurf = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('town:auto_surf') === '1' : false;
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.removeItem('town:respawn');
        sessionStorage.removeItem('town:last_place');
        sessionStorage.removeItem('town:auto_surf');
      }

      if (exitSpawn) {
        fromExitRespawn = true;
        const parts = exitSpawn.split(',');
        const sx = Number(parts[0]);
        const sy = Number(parts[1]);
        const sdir = parts[2] as Dir | undefined;
        if (!isNaN(sx) && !isNaN(sy)) {
          spawnX = sx;
          spawnY = sy;
          if (sdir === 'up' || sdir === 'down' || sdir === 'left' || sdir === 'right') {
            spawnDir = sdir;
          }
        }
      } else if (typeof window !== 'undefined' && window.location.search.includes('from=digimon')) {
        const digiReturn = this.map.spawns.digimon;
        spawnX = digiReturn?.x ?? DIGI_GATE_PORTAL.returnSpawn.x;
        spawnY = digiReturn?.y ?? DIGI_GATE_PORTAL.returnSpawn.y;
        spawnDir = digiReturn?.dir ?? 'up';
      } else if (lastPlace && lastPlace !== 'town' && initialSpawn === 'town') {
        fromExitRespawn = true;
        const parts = townConfig.getExitRespawnForPlace(lastPlace).split(',');
        const sx = Number(parts[0]);
        const sy = Number(parts[1]);
        const sdir = parts[2] as Dir | undefined;
        if (!isNaN(sx) && !isNaN(sy)) {
          spawnX = sx;
          spawnY = sy;
          if (sdir === 'up' || sdir === 'down' || sdir === 'left' || sdir === 'right') {
            spawnDir = sdir;
          }
        }
      } else {
        const savedTown = loadSavedPlayerPosition('town', this.map.w, this.map.h);
        if (savedTown) {
          if (savedTown.riding) {
            spawnX = savedTown.x;
            spawnY = savedTown.y;
            spawnDir = savedTown.dir;
            pendingRestoreRide = { followerId: savedTown.followerId ?? 'samurott' };
          } else if (this.isTileWalkableOnFoot(savedTown.x, savedTown.y)) {
            spawnX = savedTown.x;
            spawnY = savedTown.y;
            spawnDir = savedTown.dir;
          } else {
            const safeTown = this.resolveSafeTownRespawn(savedTown.x, savedTown.y);
            spawnX = safeTown.x;
            spawnY = safeTown.y;
            spawnDir = savedTown.dir;
          }
        } else {
          const spawn = this.map.spawns[initialSpawn] || this.map.spawns.town;
          spawnX = spawn?.x ?? 48;
          spawnY = spawn?.y ?? 28;
          spawnDir = spawn?.dir ?? 'down';
        }
      }

      if (fromExitRespawn && !autoSurf) {
        const safePos = this.resolveSafeTownRespawn(spawnX, spawnY);
        spawnX = safePos.x;
        spawnY = safePos.y;
      }

      this.playerPos = { x: spawnX, y: spawnY };
      this.playerTarget = { x: spawnX, y: spawnY };
      this.playerDir = spawnDir;
      this.cameraX = (spawnX + 0.5) * TILE_SIZE;
      this.cameraY = (spawnY + 0.5) * TILE_SIZE;
      if (autoSurf) {
        pendingRestoreRide = { followerId: 'samurott', forceWater: true };
      }

      const flyAnim = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('town:fly_anim') : null;
      if (flyAnim) {
        sessionStorage.removeItem('town:fly_anim');
        sfx.fly();
        this.spawnFlyBurst(spawnX, spawnY);
      }
    }

    // Restore last interior tile on browser refresh (or direct URL open), while keeping door walks at entrance mat
    if (!this.isWorldScene() && shouldRestoreInteriorPosition(prevActivePlace, initialSpawn)) {
      const { cols, rows } = this.getCurrentSceneBounds();
      const savedInterior = loadSavedPlayerPosition(this.getPositionStorageKey(), cols, rows);
      if (savedInterior && savedInterior.y < rows - 1 && this.isTileWalkableOnFoot(savedInterior.x, savedInterior.y)) {
        this.playerPos = { x: savedInterior.x, y: savedInterior.y };
        this.playerTarget = { x: savedInterior.x, y: savedInterior.y };
        this.playerDir = savedInterior.dir;
      }
    }

    // TownEditor is lazy-loaded on demand via ensureEditor() to keep initial JS bundle fast
    if (this.currentScene === 'town') {
      if (gameStore.getState().autoClock) {
        this.townAtmosphere = detectRealWorldAtmosphere();
      }
      this.rpgOverworld.checkZoneTransition(this, true);
      if (typeof window !== 'undefined') {
        this.realClockTimer = window.setInterval(() => {
          if (this.currentScene === 'town' && gameStore.getState().autoClock) {
            const realMode = detectRealWorldAtmosphere();
            if (realMode !== this.townAtmosphere) {
              this.setAtmosphere(realMode, true);
            }
          }
        }, 60000);
        this.unbindEvents.push(() => {
          if (this.realClockTimer !== null) {
            clearInterval(this.realClockTimer);
            this.realClockTimer = null;
          }
        });
      }
    } else if (this.currentScene === 'digimon' || this.currentScene === 'dark-castle') {
      this.rpgOverworld.checkZoneTransition(this, true);
    }
    if (typeof Image !== 'undefined' && this.currentScene === 'town') {
      this.tyranitarImg = new Image();
      this.tyranitarImg.src = TYRANITAR_IMAGE_SRC;
      this.blastoiseImg = this.tyranitarImg;
      this.arceusImg = new Image();
      this.arceusImg.src = ARCEUS_IMAGE_SRC;
      this.mewtwoImg = new Image();
      this.mewtwoImg.src = MEWTWO_IMAGE_SRC;
      this.reshiramImg = new Image();
      this.reshiramImg.src = RESHIRAM_IMAGE_SRC;
      this.zekromImg = new Image();
      this.zekromImg.src = ZEKROM_IMAGE_SRC;
      this.giratinaImg = new Image();
      this.giratinaImg.src = GIRATINA_IMAGE_SRC;
      this.palkiaImg = new Image();
      this.palkiaImg.src = PALKIA_IMAGE_SRC;
      this.dialgaImg = new Image();
      this.dialgaImg.src = DIALGA_IMAGE_SRC;
      this.rayquazaImg = new Image();
      this.rayquazaImg.src = RAYQUAZA_IMAGE_SRC;
      this.groudonImg = new Image();
      this.groudonImg.src = GROUDON_IMAGE_SRC;
      this.kyogreImg = new Image();
      this.kyogreImg.src = KYOGRE_IMAGE_SRC;
      this.latiosImg = new Image();
      this.latiosImg.src = LATIOS_IMAGE_SRC;
      this.latiasImg = new Image();
      this.latiasImg.src = LATIAS_IMAGE_SRC;
      this.darkraiImg = new Image();
      this.darkraiImg.src = DARKRAI_IMAGE_SRC;
      this.necrozmaImg = new Image();
      this.necrozmaImg.src = NECROZMA_IMAGE_SRC;
      this.lunalaImg = new Image();
      this.lunalaImg.src = LUNALA_IMAGE_SRC;
      this.solgaleoImg = new Image();
      this.solgaleoImg.src = SOLGALEO_IMAGE_SRC;
      this.samurottImg = new Image();
      this.samurottImg.src = SAMUROTT_IMAGE_SRC;
      this.empoleonImg = new Image();
      this.empoleonImg.src = EMPOLEON_IMAGE_SRC;
      this.regigigasImg = new Image();
      this.regigigasImg.src = REGIGIGAS_IMAGE_SRC;
      this.koraidonImg = new Image();
      this.koraidonImg.src = KORAIDON_IMAGE_SRC;
      this.eternatusImg = new Image();
      this.eternatusImg.src = ETERNATUS_IMAGE_SRC;
      this.charizardImg = new Image();
      this.charizardImg.src = CHARIZARD_IMAGE_SRC;
      this.garchompImg = new Image();
      this.garchompImg.src = GARCHOMP_IMAGE_SRC;
      this.urshifuImg = new Image();
      this.urshifuImg.src = URSHIFU_IMAGE_SRC;
      this.gardevoirImg = new Image();
      this.gardevoirImg.src = GARDEVOIR_IMAGE_SRC;
      this.celebiImg = new Image();
      this.celebiImg.src = CELEBI_IMAGE_SRC;
      this.lugiaImg = new Image();
      this.lugiaImg.src = LUGIA_IMAGE_SRC;
      this.archaludonImg = new Image();
      this.archaludonImg.src = ARCHALUDON_IMAGE_SRC;
      this.gougingfireImg = new Image();
      this.gougingfireImg.src = GOUGINGFIRE_IMAGE_SRC;
      this.greattuskImg = new Image();
      this.greattuskImg.src = GREATTUSK_IMAGE_SRC;
      this.kyuremImg = new Image();
      this.kyuremImg.src = KYUREM_IMAGE_SRC;
      this.salamenceImg = new Image();
      this.salamenceImg.src = SALAMENCE_IMAGE_SRC;
    }
    townConfig.subscribe(() => {
      this.invalidateBackgroundCanvas();
      this.updateDomLabels(true);
      this.wake();
    });

    if (typeof window !== 'undefined') {
      const savedAtmo = localStorage.getItem('town:atmosphere') as TownAtmosphere | null;
      if (savedAtmo === 'day' || savedAtmo === 'sunset' || savedAtmo === 'night') {
        this.townAtmosphere = savedAtmo;
      }
      const savedWeather = localStorage.getItem('town:weather') as TownWeather | null;
      if (savedWeather === 'petals' || savedWeather === 'rain' || savedWeather === 'stars') {
        this.weather = savedWeather;
      }
      const savedLantern = localStorage.getItem('town:lantern');
      if (savedLantern !== null) {
        this.lanternEnabled = savedLantern !== 'false';
      }
      const savedMoon = localStorage.getItem('town:moonPhase');
      if (isValidMoonPhase(savedMoon)) {
        this.moonPhase = savedMoon;
      } else {
        this.moonPhase = detectRealMoonPhase();
      }
      sfx.setBgmTheme(this.townAtmosphere);

      const savedFollower = getStoredActiveFollower();
      if (savedFollower) {
        this.setActiveFollower(savedFollower, false);
      }
      if (pendingRestoreRide) {
        const standingOnFoot = this.isTileWalkableOnFoot(this.playerPos.x, this.playerPos.y);
        if (this.activeFollower) {
          const curRideClass = this.getRideClass(this.activeFollower.id);
          if (!standingOnFoot && curRideClass === 'charge') {
            const safeLand = this.findNearestWalkableLandTile(this.playerPos.x, this.playerPos.y, 6);
            if (safeLand) {
              this.playerPos = { ...safeLand };
              this.playerTarget = { ...safeLand };
              this.cameraX = (safeLand.x + 0.5) * TILE_SIZE;
              this.cameraY = (safeLand.y + 0.5) * TILE_SIZE;
            }
          }
          this.setPokeRide(true);
        } else if (pendingRestoreRide.forceWater || !standingOnFoot) {
          const safeLand = !pendingRestoreRide.forceWater
            ? this.findNearestWalkableLandTile(this.playerPos.x, this.playerPos.y, 4)
            : null;
          if (safeLand) {
            this.playerPos = { ...safeLand };
            this.playerTarget = { ...safeLand };
            this.cameraX = (safeLand.x + 0.5) * TILE_SIZE;
            this.cameraY = (safeLand.y + 0.5) * TILE_SIZE;
          } else {
            this.setActiveFollower(pendingRestoreRide.followerId || 'samurott', false);
            this.setPokeRide(true);
          }
        }
      }
    }

    this.initParticles();
    this.bindControls();
    this.handleResize();
    if (this.currentScene === 'home' || this.currentScene === 'tower') {
      this.updateFloorBadge();
      this.updateRoomGuide();
    }
    this.persistPlayerPosition();
    this.wake();
  }

  private getCurrentSceneBounds(): { cols: number; rows: number } {
    const s = this.currentScene;
    if (s === 'home') {
      return this.homeFloor === '2F'
        ? { cols: HOME2F_COLS, rows: HOME2F_ROWS }
        : { cols: HOME_COLS, rows: HOME_ROWS };
    }
    if (s === 'tower') {
      return this.towerRoom === 'lounge'
        ? { cols: TOWER_LOUNGE_COLS, rows: TOWER_LOUNGE_ROWS }
        : { cols: TOWER_COLS, rows: TOWER_ROWS };
    }
    if (s === 'dev') return { cols: DEV_COLS, rows: DEV_ROWS };
    if (s === 'lab') return { cols: LAB_COLS, rows: LAB_ROWS };
    if (s === 'arcade') return { cols: ARCADE_COLS, rows: ARCADE_ROWS };
    if (s === 'reception') return { cols: RECEPTION_COLS, rows: RECEPTION_ROWS };
    if (s === 'mart') return { cols: MART_COLS, rows: MART_ROWS };
    if (s === 'cafe') return { cols: CAFE_COLS, rows: CAFE_ROWS };
    if (s === 'arena') return { cols: ARENA_COLS, rows: ARENA_ROWS };
    if (s === 'garden') return { cols: GARDEN_COLS, rows: GARDEN_ROWS };
    if (s === 'contest') return { cols: CONTEST_COLS, rows: CONTEST_ROWS };
    if (s === 'neighbour') return { cols: NEIGHBOUR_COLS, rows: NEIGHBOUR_ROWS };
    if (s === 'lighthouse') return { cols: LIGHTHOUSE_COLS, rows: LIGHTHOUSE_ROWS };
    if (s === 'boathouse') return { cols: BOATHOUSE_COLS, rows: BOATHOUSE_ROWS };
    if (s === 'forge') return { cols: EMBER_FORGE_COLS, rows: EMBER_FORGE_ROWS };
    if (s === 'shrine') return { cols: SHRINE_COLS, rows: SHRINE_ROWS };
    if (s === 'spear-pillar') return { cols: SPEAR_PILLAR_COLS, rows: SPEAR_PILLAR_ROWS };
    if (s === 'whirl-isles') return { cols: WHIRL_ISLES_COLS, rows: WHIRL_ISLES_ROWS };
    if (s === 'surf-shack') return { cols: SURF_SHACK_COLS, rows: SURF_SHACK_ROWS };
    const digiBoundsCfg = getDigiInteriorConfig(s);
    if (digiBoundsCfg) {
      return { cols: digiBoundsCfg.cols, rows: digiBoundsCfg.rows };
    }
    if (s === 'dark-cathedral') return { cols: CATHEDRAL_COLS, rows: CATHEDRAL_ROWS };
    if (s === 'dark-forge') return { cols: FORGE_COLS, rows: FORGE_ROWS };
    if (s === 'dark-manor') return { cols: MANOR_COLS, rows: MANOR_ROWS };
    if (s === 'dark-vault') return { cols: VAULT_COLS, rows: VAULT_ROWS };
    const kingdomBoundsCfg = getKingdomInteriorConfig(s);
    if (kingdomBoundsCfg) return { cols: kingdomBoundsCfg.cols, rows: kingdomBoundsCfg.rows };
    const skyBoundsCfg = getSkyInteriorConfig(s);
    if (skyBoundsCfg) return { cols: skyBoundsCfg.cols, rows: skyBoundsCfg.rows };
    if (isHarbourInteriorScene(s)) {
      return { cols: 15, rows: 12 };
    }
    return { cols: this.map.w, rows: this.map.h };
  }

  private getPositionStorageKey(): string {
    if (this.currentScene === 'home') return `home:${this.homeFloor}`;
    if (this.currentScene === 'tower') return `tower:${this.towerRoom}`;
    return this.currentScene;
  }

  public persistPlayerPosition(): void {
    const { cols, rows } = this.getCurrentSceneBounds();
    const x = Math.max(0, Math.min(cols - 1, Math.round(this.playerPos.x)));
    const maxY = !this.isWorldScene() ? Math.max(0, rows - 2) : rows - 1;
    const y = Math.max(0, Math.min(maxY, Math.round(this.playerPos.y)));
    savePlayerPosition(this.getPositionStorageKey(), {
      x,
      y,
      dir: this.playerDir,
      riding: this.isRidingPokemon,
      followerId: this.activeFollower?.id ?? null,
    });
  }

  public initParticles() {
    initParticlesHelper(this);
  }

  public destroy() {
    skyAmbience.stop();
    this.stopSkyPanorama(true);
    this.exitScenicVista(true);
    this.persistPlayerPosition();
    this.sleep();
    this.unbindEvents.forEach((u) => u());
    this.unbindEvents = [];
  }

  isWorldScene(): boolean {
    return (
      this.currentScene === 'town' ||
      this.currentScene === 'digimon' ||
      this.currentScene === 'kingdom' ||
      this.currentScene === 'harbour' ||
      this.currentScene === 'sky-castle' ||
      this.currentScene === 'dark-castle'
    );
  }

  public invalidateBackgroundCanvas() {
    this.townBackgroundCanvas = null;
    this.digiBackgroundCanvas = null;
    this.kingdomBackgroundCanvas = null;
    this.harbourBackgroundCanvas = null;
    this.skyCastleBackgroundCanvas = null;
    this.darkCastleBackgroundCanvas = null;
  }

  public getCanvas(): HTMLCanvasElement {
    return this.canvas;
  }

  public getCameraX(): number {
    return this.cameraX;
  }

  public getCameraY(): number {
    return this.cameraY;
  }

  public setCameraPos(x: number, y: number): void {
    this.cameraX = x;
    this.cameraY = y;
    this.updateDomLabels();
    this.wake();
  }

  public getScene(): string {
    return this.currentScene;
  }

  public getZoom(): number {
    return this.zoom;
  }

  public getDefaultZoom(): number {
    return this.defaultZoom;
  }

  public setZoom(zoom: number) {
    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    this.isCustomZoom = true;
    this.zoom = Math.max(0.35 * dpr, Math.min(5.0 * dpr, zoom));
    this.updateDomLabels();
    this.showZoomIndicator();
    this.wake();
  }

  public zoomBy(factor: number) {
    this.setZoom(this.zoom * factor);
  }

  public enterScenicVista(offsetX: number, offsetY: number, zoomScale = 0.72) {
    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    const prevZoom = this.vistaCamera ? this.vistaCamera.prevZoom : this.zoom;
    const prevCustomZoom = this.vistaCamera ? this.vistaCamera.prevCustomZoom : this.isCustomZoom;
    const targetZoom = Math.max(0.65 * dpr, Math.min(4.8 * dpr, this.defaultZoom * zoomScale));
    this.vistaCamera = {
      prevZoom,
      prevCustomZoom,
      targetZoom,
      offsetX,
      offsetY,
      curOffsetX: this.vistaCamera?.curOffsetX ?? 0,
      curOffsetY: this.vistaCamera?.curOffsetY ?? 0,
    };
    this.isCustomZoom = true;
    this.wake();
  }

  public exitScenicVista(immediate = false) {
    if (!this.vistaCamera) return;
    const prev = this.vistaCamera;
    this.vistaCamera = null;
    this.isCustomZoom = prev.prevCustomZoom;
    this.zoom = prev.prevZoom;
    if (!immediate) {
      this.updateDomLabels(true);
      this.wake();
    }
  }

  public startSkyPanorama() {
    if (this.currentScene !== 'sky-castle') return;
    this.exitScenicVista(true);
    this.callbacks.onCloseBubble?.();
    const prevZoom = this.skyPanorama ? this.skyPanorama.prevZoom : this.zoom;
    const prevCustomZoom = this.skyPanorama ? this.skyPanorama.prevCustomZoom : this.isCustomZoom;
    this.isCustomZoom = true;
    this.heldDirs = [];
    this.bufferedDir = null;
    this.path = [];
    this.marker = null;
    this.skyPanorama = {
      active: true,
      elapsed: 0,
      prevZoom,
      prevCustomZoom,
      camX: this.cameraX || (this.playerPos.x + 0.5) * TILE_SIZE,
      camY: this.cameraY || (this.playerPos.y + 0.5) * TILE_SIZE,
    };
    if (typeof document !== 'undefined') {
      document.querySelector('.town')?.setAttribute('data-sky-panorama', '1');
    }
    this.updateDomLabels(true);
    this.wake();
  }

  public stopSkyPanorama(immediate = false) {
    if (!this.skyPanorama) return;
    const prev = this.skyPanorama;
    this.skyPanorama = null;
    this.zoom = prev.prevZoom;
    this.isCustomZoom = prev.prevCustomZoom;
    if (typeof document !== 'undefined') {
      document.querySelector('.town')?.removeAttribute('data-sky-panorama');
    }
    if (!immediate) {
      this.updateDomLabels(true);
      this.wake();
    }
  }

  public launchSkyJumpPad(destX: number, destY: number, destDir: Dir) {
    this.exitScenicVista(true);
    this.spawnFlyBurst(this.playerPos.x, this.playerPos.y);
    sfx.heal();
    this.path = [];
    this.marker = null;
    this.isMoving = false;
    this.moveProgress = 0;
    this.playerDir = destDir;
    this.playerPos = { x: destX, y: destY };
    this.playerTarget = { x: destX, y: destY };
    if (this.activeFollower) {
      this.followerPos = { x: destX, y: destY };
      this.followerTarget = { x: destX, y: destY };
      this.followerDir = destDir;
    }
    this.spawnFlyBurst(destX, destY);
    this.persistPlayerPosition();
    this.updateDomLabels(true);
    this.wake();
  }

  public showZoomIndicator() {
    if (typeof document === 'undefined') return;
    const indicator = document.getElementById('town-zoom-indicator');
    const text = document.getElementById('town-zoom-text');
    if (!indicator || !text) return;

    const base = this.defaultZoom > 0 ? this.defaultZoom : 1;
    const pct = Math.round((this.zoom / base) * 100);
    text.textContent = `${pct}%`;

    indicator.classList.add('is-visible');
    if (this.zoomTimeout) {
      window.clearTimeout(this.zoomTimeout);
    }
    this.zoomTimeout = window.setTimeout(() => {
      indicator.classList.remove('is-visible');
    }, 1400);
  }

  public panCamera(dx: number, dy: number) {
    this.cameraX += dx;
    this.cameraY += dy;
    this.updateDomLabels();
    this.wake();
  }

  public getEditor(): TownEditor | null {
    return this.editor;
  }

  public ensureEditor(): Promise<TownEditor> {
    if (this.editor) return Promise.resolve(this.editor);
    if (!this.editorLoadPromise) {
      this.editorLoadPromise = import('./townEditor').then(({ TownEditor }) => {
        if (!this.editor) {
          this.editor = new TownEditor(this);
        }
        this.wake();
        return this.editor;
      });
    }
    return this.editorLoadPromise;
  }

  public worldToScreen(worldX: number, worldY: number): { x: number; y: number } {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const canvasX = this.canvas.width / 2 + (worldX - this.cameraX) * this.zoom;
    const canvasY = this.canvas.height / 2 + (worldY - this.cameraY) * this.zoom;
    return {
      x: canvasX / dpr,
      y: canvasY / dpr,
    };
  }

  public isWalkable(x: number, y: number): boolean {
    return this.canWalk(x, y);
  }

  // --- X-Ray Collision & Hidden Obstacle Inspector Mode ---
  public isXray(): boolean {
    return this.xrayMode;
  }

  public setXray(enabled: boolean): void {
    if (this.xrayMode === enabled) return;
    this.xrayMode = enabled;
    if (this.canvas) {
      this.canvas.style.cursor = this.xrayMode ? 'crosshair' : '';
    }
    const xrayBtn = document.getElementById('btn-toggle-xray');
    if (xrayBtn) xrayBtn.classList.toggle('is-active', this.xrayMode);
    const devMenuBtn = document.getElementById('btn-toggle-dev-menu');
    if (devMenuBtn) devMenuBtn.classList.toggle('is-active', this.xrayMode || Boolean(this.editor?.isEnabled()));
    const burgerXray = document.getElementById('burger-item-xray');
    if (burgerXray) burgerXray.classList.toggle('is-active', this.xrayMode);
    const xrayBar = document.getElementById('town-xray-bar');
    if (xrayBar) {
      xrayBar.style.display = this.xrayMode ? 'flex' : 'none';
      xrayBar.classList.toggle('hidden', !this.xrayMode);
    }
    sfx.select();
    window.dispatchEvent(
      new CustomEvent('town:editor-toast', {
        detail: this.xrayMode
          ? '🔬 X-Ray Mode Active! Click obstacles or walls to remove them or open a path.'
          : '🔬 X-Ray Mode Disabled.',
      })
    );
    this.wake();
  }

  public toggleXray(): boolean {
    this.setXray(!this.xrayMode);
    return this.xrayMode;
  }

  public getTileCollisionInfo(x: number, y: number) {
    return getTileCollisionInfoHelper(this, x, y);
  }

  public handleXrayClick(tileX: number, tileY: number, forceDelete = false): void {
    handleXrayClickHelper(this, tileX, tileY, forceDelete);
  }

  public renderXrayOverlay(ctx: CanvasRenderingContext2D): void {
    renderXrayOverlayHelper(this, ctx);
  }

  public setPlayerTile(x: number, y: number): void {
    const clampedX = Math.max(0, Math.min(this.map.w - 1, Math.round(x)));
    const clampedY = Math.max(0, Math.min(this.map.h - 1, Math.round(y)));
    this.playerPos = { x: clampedX, y: clampedY };
    this.playerTarget = { x: clampedX, y: clampedY };
    this.isMoving = false;
    this.moveProgress = 0;
    this.cameraX = (clampedX + 0.5) * TILE_SIZE;
    this.cameraY = (clampedY + 0.5) * TILE_SIZE;
    this.updateDomLabels();
    this.persistPlayerPosition();
    this.wake();
  }

  public getPlayerPos(): Vec {
    return { ...this.playerPos };
  }

  public getPlayerDir(): Dir {
    return this.playerDir;
  }

  public getMarker(): Vec | null {
    return this.marker ? { ...this.marker } : null;
  }

  public getPath(): Vec[] {
    return [...this.path];
  }

  public isBike(): boolean {
    return this.isBikeActive;
  }

  public isRiding(): boolean {
    return this.isRidingPokemon;
  }

  /** Turns player (and active mount if riding) cleanly in place for instant direction inspection. */
  public setPlayerFacing(dir: Dir): void {
    this.playerDir = dir;
    if (this.isRidingPokemon) {
      this.followerDir = dir;
      this.followerFacing = dir === 'left' ? 'left' : 'right';
    }
    this.wake();
  }

  public getRideClass(pokemonId?: string): 'sky' | 'surf' | 'charge' {
    return resolveRideClass(pokemonId ?? this.activeFollower?.id);
  }

  private findNearestWalkableLandTile(originX: number, originY: number, maxRadius = 2): Vec | null {
    if (!this.isWorldScene() || this.isTileWalkableOnFoot(originX, originY)) {
      return { x: originX, y: originY };
    }
    for (let r = 1; r <= maxRadius; r++) {
      const candidates: Vec[] = [];
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.abs(dx) !== r && Math.abs(dy) !== r) continue;
          const nx = originX + dx;
          const ny = originY + dy;
          if (this.isTileWalkableOnFoot(nx, ny)) {
            candidates.push({ x: nx, y: ny });
          }
        }
      }
      if (candidates.length > 0) {
        const dirVec = DIRS[this.playerDir];
        candidates.sort((a, b) => {
          const da = Math.hypot(a.x - (originX + dirVec.x), a.y - (originY + dirVec.y));
          const db = Math.hypot(b.x - (originX + dirVec.x), b.y - (originY + dirVec.y));
          return da - db;
        });
        return candidates[0];
      }
    }
    return null;
  }

  private ensureSafeFootPosition() {
    if (!this.isWorldScene()) return;
    if (!this.isTileWalkableOnFoot(this.playerPos.x, this.playerPos.y)) {
      const land = this.findNearestWalkableLandTile(this.playerPos.x, this.playerPos.y, 12);
      if (land) {
        this.playerPos = { ...land };
        this.playerTarget = { ...land };
        this.isMoving = false;
        this.moveProgress = 0;
        this.persistPlayerPosition();
      }
    }
  }

  public toggleBike(): boolean {
    if (this.isRidingPokemon) {
      const land = this.findNearestWalkableLandTile(this.playerPos.x, this.playerPos.y, 2);
      if (!land) {
        sfx.bump();
        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('town:editor-toast', {
              detail: '🌊 Cannot switch to Mach Bike in deep water! Move onto land first.',
            })
          );
        }
        return false;
      }
      this.playerPos = { ...land };
      this.playerTarget = { ...land };
      this.isRidingPokemon = false;
      window.dispatchEvent(
        new CustomEvent('town:pokeride-changed', {
          detail: { active: false, follower: this.activeFollower, rideClass: this.getRideClass() },
        })
      );
    }
    this.isBikeActive = !this.isBikeActive;
    if (this.isBikeActive) {
      sfx.bikeBell();
    }
    window.dispatchEvent(
      new CustomEvent('town:bike-changed', {
        detail: { active: this.isBikeActive },
      })
    );
    this.wake();
    return this.isBikeActive;
  }

  public setBike(active: boolean) {
    if (this.isBikeActive !== active) {
      if (active && this.isRidingPokemon) {
        this.isRidingPokemon = false;
        this.ensureSafeFootPosition();
        window.dispatchEvent(
          new CustomEvent('town:pokeride-changed', {
            detail: { active: false, follower: this.activeFollower, rideClass: this.getRideClass() },
          })
        );
      }
      this.isBikeActive = active;
      if (this.isBikeActive) {
        sfx.bikeBell();
      }
      window.dispatchEvent(
        new CustomEvent('town:bike-changed', {
          detail: { active: this.isBikeActive },
        })
      );
      this.wake();
    }
  }

  public togglePokeRide(): boolean {
    if (!this.isWorldScene()) {
      if (this.isRidingPokemon) {
        this.isRidingPokemon = false;
        this.wake();
        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('town:pokeride-changed', {
              detail: {
                active: false,
                follower: this.activeFollower,
                rideClass: this.getRideClass(),
              },
            })
          );
        }
        return false;
      }
      sfx.bump();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('town:editor-toast', {
            detail: '🏠 Cannot ride a Pokémon/Digimon indoors! Step outside to the main map first.',
          })
        );
      }
      return false;
    }

    if (!this.activeFollower) {
      sfx.select();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('town:editor-toast', {
            detail: '🐾 Pick a Pokémon partner first (Press P) to ride!',
          })
        );
      }
      return false;
    }

    // If currently riding and attempting to dismount, verify safe land tile
    if (this.isRidingPokemon && this.isWorldScene()) {
      const land = this.findNearestWalkableLandTile(this.playerPos.x, this.playerPos.y, 2);
      if (!land) {
        sfx.bump();
        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('town:editor-toast', {
              detail: '🌊 Cannot dismount over water/obstacles! Guide your mount near solid land first.',
            })
          );
        }
        return true;
      }
      if (land.x !== this.playerPos.x || land.y !== this.playerPos.y) {
        this.playerPos = { ...land };
        this.playerTarget = { ...land };
        this.isMoving = false;
        this.moveProgress = 0;
      }
    }

    this.isRidingPokemon = !this.isRidingPokemon;
    const rideClass = this.getRideClass(this.activeFollower.id);

    if (this.isRidingPokemon) {
      if (this.isBikeActive) {
        this.isBikeActive = false;
        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('town:bike-changed', {
              detail: { active: false },
            })
          );
        }
      }
      this.followerPos = { ...this.playerPos };
      this.followerTarget = { ...this.playerTarget };
      this.followerTrail = [];
      sfx.confirm();

      const fid = this.activeFollower.id;
      const toastMsg =
        fid === 'pikachu'
          ? '⚡ Pikachu hopped onto your shoulder! Sprint Mode active! (Press R to dismount)'
          : rideClass === 'sky'
            ? `✈️ Sky Soar with ${this.activeFollower.name}! Fly over trees, water & obstacles! (R: Dismount)`
            : rideClass === 'surf'
              ? `🌊 Aqua Surf with ${this.activeFollower.name}! Surf across open water! (R: Dismount)`
              : `⚡ Terra Charge with ${this.activeFollower.name}! High-speed dash active! (R: Dismount)`;

      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('town:editor-toast', {
            detail: toastMsg,
          })
        );
      }
      this.spawnRideMountFX();
    } else {
      sfx.step();
      const init = this.getFollowerInitialPos(this.playerPos.x, this.playerPos.y, this.playerDir);
      this.followerPos = { ...init.pos };
      this.followerTarget = { ...init.pos };
      this.followerTrail = [...init.trail];
      this.followerDir = this.playerDir;
      this.followerFacing = this.playerDir === 'left' ? 'left' : 'right';

      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('town:editor-toast', {
            detail: `👟 Dismounted ${this.activeFollower.name}. Partner is back walking beside you.`,
          })
        );
      }
    }

    this.wake();
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('town:pokeride-changed', {
          detail: { active: this.isRidingPokemon, follower: this.activeFollower, rideClass },
        })
      );
    }
    this.persistPlayerPosition();
    return this.isRidingPokemon;
  }

  public setPokeRide(active: boolean) {
    if (this.isRidingPokemon !== active) {
      this.togglePokeRide();
    }
  }

  public flyTo(tileX: number, tileY: number, locationName?: string) {
    sfx.fly();
    if (this.currentScene !== 'town') {
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.setItem('town:respawn', `${tileX},${tileY}`);
        sessionStorage.setItem('town:fly_anim', '1');
      }
      this.callbacks.onNavigate('/');
      return;
    }

    this.heldDirs = [];
    this.bufferedDir = null;
    this.path = [];
    this.marker = null;
    this.autoWalkArrival = null;
    this.isMoving = false;
    this.isJumpingLedge = false;
    this.moveProgress = 0;

    const clampedX = Math.max(0, Math.min(this.map.w - 1, Math.round(tileX)));
    const clampedY = Math.max(0, Math.min(this.map.h - 1, Math.round(tileY)));
    this.playerPos = { x: clampedX, y: clampedY };
    this.playerTarget = { x: clampedX, y: clampedY };
    if (this.activeFollower) {
      if (this.isRidingPokemon) {
        this.followerPos = { x: clampedX, y: clampedY };
        this.followerTarget = { x: clampedX, y: clampedY };
        this.followerTrail = [];
      } else {
        const init = this.getFollowerInitialPos(clampedX, clampedY, this.playerDir);
        this.followerPos = { ...init.pos };
        this.followerTarget = { ...init.pos };
        this.followerTrail = [...init.trail];
      }
      this.followerDir = this.playerDir;
      this.followerFacing = this.playerDir === 'left' ? 'left' : 'right';
    }
    this.cameraX = (clampedX + 0.5) * TILE_SIZE;
    this.cameraY = (clampedY + 0.5) * TILE_SIZE;

    this.spawnFlyBurst(clampedX, clampedY);
    this.updateDomLabels();
    this.persistPlayerPosition();
    this.wake();

    window.dispatchEvent(
      new CustomEvent('town:fly-complete', {
        detail: { x: clampedX, y: clampedY, name: locationName },
      })
    );
  }

  public warpWithinScene(tileX: number, tileY: number, locationName?: string) {
    sfx.fly();
    this.heldDirs = [];
    this.bufferedDir = null;
    this.path = [];
    this.marker = null;
    this.autoWalkArrival = null;
    this.isMoving = false;
    this.isJumpingLedge = false;
    this.moveProgress = 0;

    const clampedX = Math.max(0, Math.min(this.map.w - 1, Math.round(tileX)));
    const clampedY = Math.max(0, Math.min(this.map.h - 1, Math.round(tileY)));
    this.playerPos = { x: clampedX, y: clampedY };
    this.playerTarget = { x: clampedX, y: clampedY };
    if (this.activeFollower) {
      if (this.isRidingPokemon) {
        this.followerPos = { x: clampedX, y: clampedY };
        this.followerTarget = { x: clampedX, y: clampedY };
        this.followerTrail = [];
      } else {
        const init = this.getFollowerInitialPos(clampedX, clampedY, this.playerDir);
        this.followerPos = { ...init.pos };
        this.followerTarget = { ...init.pos };
        this.followerTrail = [...init.trail];
      }
      this.followerDir = this.playerDir;
      this.followerFacing = this.playerDir === 'left' ? 'left' : 'right';
    }
    this.cameraX = (clampedX + 0.5) * TILE_SIZE;
    this.cameraY = (clampedY + 0.5) * TILE_SIZE;

    this.spawnFlyBurst(clampedX, clampedY);
    this.rpgOverworld.checkZoneTransition(this);
    this.updateDomLabels();
    this.persistPlayerPosition();
    this.wake();

    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('town:editor-toast', {
          detail: locationName
            ? `✨ Warped to ${locationName}!`
            : `✨ Warped to (${clampedX}, ${clampedY})!`,
        })
      );
    }
  }

  public renderVisitorMinimap(canvas: HTMLCanvasElement): void {
    if (this.editor) {
      this.editor.renderMinimap(canvas);
      return;
    }
    void this.ensureEditor().then((ed) => ed.renderMinimap(canvas));
  }

  public getMap(): TownMap {
    return this.map;
  }

  public getActiveLamps(): Lamp[] {
    return getActiveLampsHelper(this);
  }

  public handleResize = () => {
    const dpr = window.devicePixelRatio || 1;
    // Measure parent container to prevent canvas inline style feedback loop
    const container = this.canvas.parentElement || this.canvas;
    const rect = container.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    this.canvas.width = Math.round(rect.width * dpr);
    this.canvas.height = Math.round(rect.height * dpr);
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';

    const previousRatio = this.defaultZoom > 0 ? this.zoom / this.defaultZoom : 1;

    // Calculate zoom to frame the scene cleanly (cap world framing width at 45 cols so 100x100 maps keep crisp RPG scale)
    if (!applyInteriorResizeZoom(this, dpr)) {
      const framingCols = Math.min(this.map.w, 45);
      const targetW = framingCols * TILE_SIZE * 1.05;
      const zoomW = this.canvas.width / targetW;
      this.defaultZoom = Math.max(zoomW, 1.15 * dpr);
      const effectiveZoom = !this.isCustomZoom
        ? this.defaultZoom
        : previousRatio > 0
          ? this.defaultZoom * previousRatio
          : this.zoom;
      const viewW = this.canvas.width / effectiveZoom;
      const viewH = this.canvas.height / effectiveZoom;
      const mapPixelW = this.map.w * TILE_SIZE;
      const mapPixelH = this.map.h * TILE_SIZE;
      const px = (this.playerPos.x + 0.5) * TILE_SIZE;
      const py = (this.playerPos.y + 0.5) * TILE_SIZE;
      this.cameraX = mapPixelW <= viewW ? mapPixelW / 2 : Math.max(viewW / 2, Math.min(mapPixelW - viewW / 2, px));
      this.cameraY = mapPixelH <= viewH ? mapPixelH / 2 : Math.max(viewH / 2, Math.min(mapPixelH - viewH / 2, py));
    }

    if (!this.isCustomZoom) {
      this.zoom = this.defaultZoom;
    } else if (previousRatio > 0) {
      this.zoom = this.defaultZoom * previousRatio;
    }

    this.updateDomLabels(true);
    this.wake();
  };

  public recenterCamera() {
    this.isCustomZoom = false;
    this.zoom = this.defaultZoom;
    this.handleResize();
    this.updateDomLabels(true);
    this.showZoomIndicator();
    this.wake();
  }

  // Energy-efficient sleep/wake loop
  public wake() {
    if (this.isAwake) return;
    this.isAwake = true;
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  public sleep() {
    this.isAwake = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private loop = (time: number) => {
    if (!this.isAwake) return;
    const dt = Math.min((time - this.lastTime) / 1000, 0.1);
    this.lastTime = time;

    this.update(dt);
    this.render();

    // Dev, lab, reception, mart, and tower scenes continue loop for animated lights, screen scanlines, and idle states
    const hasPatrollingDigimon =
      this.isWorldScene() &&
      this.digimonPatrol.isEnabled() &&
      !this.editor?.isEnabled() &&
      townConfig.getBuildings().some((b) => b.kind === 'digimon' && !b.hidden);
    const hasWanderingNpcs =
      this.isWorldScene() &&
      !this.editor?.isEnabled() &&
      townConfig.getBuildings().some((b) => isWanderingHumanNpc(b) && b.behavior !== 'stationary');
    if (
      !this.xrayMode &&
      !hasPatrollingDigimon &&
      !hasWanderingNpcs &&
      this.currentScene !== 'dev' &&
      this.currentScene !== 'lab' &&
      this.currentScene !== 'reception' &&
      this.currentScene !== 'mart' &&
      this.currentScene !== 'tower' &&
      this.currentScene !== 'cafe' &&
      this.currentScene !== 'arena' &&
      this.currentScene !== 'garden' &&
      this.currentScene !== 'contest' &&
      this.currentScene !== 'neighbour' &&
      this.currentScene !== 'lighthouse' &&
      this.currentScene !== 'boathouse' &&
      this.currentScene !== 'forge' &&
      this.currentScene !== 'shrine' &&
      this.currentScene !== 'spear-pillar' &&
      this.currentScene !== 'whirl-isles' &&
      this.currentScene !== 'surf-shack' &&
      this.currentScene !== 'town' &&
      this.currentScene !== 'digimon' &&
      this.currentScene !== 'kingdom' &&
      this.currentScene !== 'sky-castle' &&
      this.currentScene !== 'dark-castle' &&
      this.currentScene !== 'harbour' &&
      !(this.isWorldScene() && (this.townAtmosphere === 'night' || this.townAtmosphere === 'sunset' || this.weather !== 'petals')) &&
      this.currentScene !== 'dark-cathedral' &&
      this.currentScene !== 'dark-forge' &&
      this.currentScene !== 'dark-manor' &&
      this.currentScene !== 'dark-vault' &&
      !isKingdomInteriorScene(this.currentScene) &&
      !isHarbourInteriorScene(this.currentScene) &&
      !isSkyInteriorScene(this.currentScene) &&
      !isDigiInteriorScene(this.currentScene) &&
      !this.isMoving &&
      this.path.length === 0 &&
      !this.marker &&
      this.heldDirs.length === 0 &&
      this.dustPuffs.length === 0 &&
      this.flyBurstParticles.length === 0
    ) {
      this.sleep();
      return;
    }

    this.rafId = requestAnimationFrame(this.loop);
  };

  private bindControls() {
    const codeToDir: Record<string, Dir> = {
      ArrowUp: 'up',
      KeyW: 'up',
      ArrowDown: 'down',
      KeyS: 'down',
      ArrowLeft: 'left',
      KeyA: 'left',
      ArrowRight: 'right',
      KeyD: 'right',
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (this.skyPanorama?.active && (e.code === 'Escape' || Boolean(codeToDir[e.code]))) {
        e.preventDefault();
        this.stopSkyPanorama();
        return;
      }
      // Don't intercept when user is typing in forms / modals / inputs, paused, or browsing the X-Menu
      if (
        this.isExternalPaused ||
        document.querySelector('dialog[open]') ||
        document.querySelector('[data-town-bubble]:not([hidden])') ||
        document.querySelector('#town-burger-dropdown:not(.hidden)') ||
        ['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)
      ) {
        return;
      }

      if (e.shiftKey !== this.isShiftHeld) {
        this.isShiftHeld = e.shiftKey;
        this.wake();
      }

      // Mach Bike toggle
      if (e.code === 'KeyB') {
        e.preventDefault();
        this.toggleBike();
        return;
      }

      // Poké Ride toggle
      if (e.code === 'KeyR') {
        e.preventDefault();
        this.togglePokeRide();
        return;
      }

      // Radar mini-map toggle
      if (e.code === 'KeyM') {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('town:toggle-minimap'));
        return;
      }

      // Fishing rod cast / reel-in (F — ignore Alt+F which toggles fullscreen)
      if (e.code === 'KeyF' && !e.altKey && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        this.rpgOverworld.castOrReelFishingRod(this);
        return;
      }

      // Dowsing Machine / Hidden Item Radar (G)
      if (e.code === 'KeyG') {
        e.preventDefault();
        this.rpgOverworld.triggerDowsingRadar(this);
        return;
      }

      // If town editor is enabled and NOT in playtest mode, editor handles keys
      if (this.isWorldScene() && this.editor?.isEnabled() && !this.editor.isPlaytesting()) {
        return;
      }

      if (this.rpgOverworld.hasActiveAlert()) {
        return;
      }

      const dir = codeToDir[e.code];
      if (dir) {
        e.preventDefault();
        if (this.rpgOverworld.isFishing()) {
          this.rpgOverworld.cancelFishing();
        }
        this.setDirPressed(dir, true);
      } else if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        if (this.rpgOverworld.isFishing()) {
          this.rpgOverworld.castOrReelFishingRod(this);
          return;
        }
        this.interactFacing();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.shiftKey !== this.isShiftHeld) {
        this.isShiftHeld = e.shiftKey;
        this.wake();
      }
      const dir = codeToDir[e.code];
      if (dir) {
        this.setDirPressed(dir, false);
      }
    };

    const isEditorCanvasInput = () =>
      Boolean(this.isWorldScene() && this.editor?.isEnabled() && !this.editor.isPlaytesting());
    const activeEditorPointers = new Map<number, { clientX: number; clientY: number }>();
    let editorMultiTouchActive = false;
    let prevPinchDist = 0;
    let prevPinchMid: { x: number; y: number } | null = null;

    const resetEditorTouchGesture = () => {
      activeEditorPointers.clear();
      editorMultiTouchActive = false;
      prevPinchDist = 0;
      prevPinchMid = null;
    };

    const onBlur = () => {
      this.heldDirs = [];
      this.bufferedDir = null;
      this.isShiftHeld = false;
      resetEditorTouchGesture();
    };

    const onClick = (e: MouseEvent) => {
      if (this.skyPanorama?.active) {
        this.stopSkyPanorama();
        return;
      }
      if (this.isWorldScene() && this.editor?.isEnabled()) {
        return;
      }

      const rect = this.canvas.getBoundingClientRect();
      const clickScreenX = (e.clientX - rect.left) * (this.canvas.width / rect.width);
      const clickScreenY = (e.clientY - rect.top) * (this.canvas.height / rect.height);

      // Convert screen coordinate to tile coordinate
      const worldX = (clickScreenX - this.canvas.width / 2) / this.zoom + this.cameraX;
      const worldY = (clickScreenY - this.canvas.height / 2) / this.zoom + this.cameraY;

      const targetTileX = Math.floor(worldX / TILE_SIZE);
      const targetTileY = Math.floor(worldY / TILE_SIZE);

      if (this.xrayMode) {
        this.handleXrayClick(targetTileX, targetTileY, e.shiftKey);
        return;
      }

      // In Dev Center: clicking on any prop or NPC walks to and interacts with it!
      if (this.currentScene === 'dev') {
        const isEternatusHit = (
          (targetTileX >= 11 && targetTileX <= 12 && targetTileY >= 10 && targetTileY <= 12) ||
          Math.hypot(worldX - 192, worldY - 194) <= 28
        );

        const hitProp = isEternatusHit
          ? DEV_PROPS.find((p) => p.id === 'eternatus')
          : DEV_PROPS.find(
            (p) => targetTileX >= p.x && targetTileX < p.x + p.w && targetTileY >= p.y && targetTileY < p.y + p.h
          );

        if (hitProp) {
          const isAdjacent = (
            this.playerPos.x >= hitProp.x - 1 &&
            this.playerPos.x <= hitProp.x + hitProp.w &&
            this.playerPos.y >= hitProp.y - 1 &&
            this.playerPos.y <= hitProp.y + hitProp.h
          );

          if (isAdjacent) {
            if (this.playerPos.x < hitProp.x) this.playerDir = 'right';
            else if (this.playerPos.x >= hitProp.x + hitProp.w) this.playerDir = 'left';
            else if (this.playerPos.y < hitProp.y) this.playerDir = 'down';
            else if (this.playerPos.y >= hitProp.y + hitProp.h) this.playerDir = 'up';
            this.interactFacing(hitProp.id);
            this.wake();
            return;
          }

          this.walkToObject(hitProp.id);
          this.wake();
          return;
        }

        this.pendingTarget = null;
        this.walkTo(targetTileX, targetTileY);
        return;
      }

      // In Dark Interior, Kingdom Interior & Harbour Interior scenes: clicking on props or NPCs walks to or interacts with them
      if (
        this.currentScene === 'dark-cathedral' ||
        this.currentScene === 'dark-forge' ||
        this.currentScene === 'dark-manor' ||
        this.currentScene === 'dark-vault' ||
        isKingdomInteriorScene(this.currentScene) ||
        isHarbourInteriorScene(this.currentScene) ||
        isSkyInteriorScene(this.currentScene) ||
        isDigiInteriorScene(this.currentScene)
      ) {
        const kingdomCfg = getKingdomInteriorConfig(this.currentScene);
        const harbourCfg = getHarbourInteriorConfig(this.currentScene);
        const skyCfg = getSkyInteriorConfig(this.currentScene);
        const digiCfg = getDigiInteriorConfig(this.currentScene);
        const propsList = kingdomCfg
          ? kingdomCfg.props
          : harbourCfg
            ? harbourCfg.props
            : skyCfg
              ? skyCfg.props
              : digiCfg
                ? digiCfg.props
                : this.currentScene === 'dark-cathedral'
                  ? CATHEDRAL_PROPS
                  : this.currentScene === 'dark-forge'
                    ? FORGE_PROPS
                    : this.currentScene === 'dark-manor'
                      ? MANOR_PROPS
                      : VAULT_PROPS;

        const hitProp = propsList.find(
          (p) => targetTileX >= p.x && targetTileX < p.x + p.w && targetTileY >= p.y && targetTileY < p.y + p.h
        );

        if (hitProp) {
          const isAdjacent =
            this.playerPos.x >= hitProp.x - 1 &&
            this.playerPos.x <= hitProp.x + hitProp.w &&
            this.playerPos.y >= hitProp.y - 1 &&
            this.playerPos.y <= hitProp.y + hitProp.h;

          if (isAdjacent) {
            if (this.playerPos.x < hitProp.x) this.playerDir = 'right';
            else if (this.playerPos.x >= hitProp.x + hitProp.w) this.playerDir = 'left';
            else if (this.playerPos.y < hitProp.y) this.playerDir = 'down';
            else if (this.playerPos.y >= hitProp.y + hitProp.h) this.playerDir = 'up';
            this.interactFacing(hitProp.id);
            this.wake();
            return;
          }

          this.walkToObject(hitProp.id);
          this.wake();
          return;
        }

        this.pendingTarget = null;
        this.walkTo(targetTileX, targetTileY);
        return;
      }

      // In Tech Tower: clicking on any prop or NPC walks to and interacts with it!
      if (this.currentScene === 'tower') {
        const isLounge = this.towerRoom === 'lounge';
        const props = isLounge ? TOWER_LOUNGE_PROPS : TOWER_PROPS;
        const hitProp = isLounge
          ? isTowerLoungeLatiosHit(targetTileX, targetTileY, worldX, worldY)
            ? TOWER_LOUNGE_PROPS.find((p) => p.id === 'lounge-latios')
            : props.find(
              (p) => targetTileX >= p.x && targetTileX < p.x + p.w && targetTileY >= p.y && targetTileY < p.y + p.h
            )
          : isTowerXurkitreeHit(targetTileX, targetTileY, worldX, worldY)
            ? TOWER_PROPS.find((p) => p.id === 'xurkitree')
            : props.find(
              (p) => targetTileX >= p.x && targetTileX < p.x + p.w && targetTileY >= p.y && targetTileY < p.y + p.h
            );

        if (hitProp) {
          if (hitProp.id === 'lounge' || hitProp.id === 'lounge-exit') {
            this.walkToObject(hitProp.id);
            this.wake();
            return;
          }
          const isAdjacent = (
            this.playerPos.x >= hitProp.x - 1 &&
            this.playerPos.x <= hitProp.x + hitProp.w &&
            this.playerPos.y >= hitProp.y - 1 &&
            this.playerPos.y <= hitProp.y + hitProp.h
          );

          if (isAdjacent) {
            if (this.playerPos.x < hitProp.x) this.playerDir = 'right';
            else if (this.playerPos.x >= hitProp.x + hitProp.w) this.playerDir = 'left';
            else if (this.playerPos.y < hitProp.y) this.playerDir = 'down';
            else if (this.playerPos.y >= hitProp.y + hitProp.h) this.playerDir = 'up';
            this.interactFacing(hitProp.id);
            this.wake();
            return;
          }

          this.walkToObject(hitProp.id);
          this.wake();
          return;
        }

        this.pendingTarget = null;
        this.walkTo(targetTileX, targetTileY);
        return;
      }

      // In Research Lab: clicking on any prop or Pheromosa walks to and interacts with it!
      if (this.currentScene === 'lab') {
        const pheroCx = PHEROMOSA_TILE.x * TILE_SIZE + TILE_SIZE / 2;
        const pheroCy = PHEROMOSA_TILE.y * TILE_SIZE;
        const isPheromosaHit =
          (targetTileX === PHEROMOSA_TILE.x && targetTileY >= PHEROMOSA_TILE.y - 1 && targetTileY <= PHEROMOSA_TILE.y) ||
          Math.hypot(worldX - pheroCx, worldY - pheroCy) <= 22;

        const hitProp = isPheromosaHit
          ? LAB_PROPS.find((p) => p.id === 'pheromosa')
          : LAB_PROPS.find(
            (p) => targetTileX >= p.x && targetTileX < p.x + p.w && targetTileY >= p.y && targetTileY < p.y + p.h
          );

        if (hitProp) {
          const isAdjacent =
            this.playerPos.x >= hitProp.x - 1 &&
            this.playerPos.x <= hitProp.x + hitProp.w &&
            this.playerPos.y >= hitProp.y - 1 &&
            this.playerPos.y <= hitProp.y + hitProp.h;

          if (isAdjacent) {
            if (this.playerPos.x < hitProp.x) this.playerDir = 'right';
            else if (this.playerPos.x >= hitProp.x + hitProp.w) this.playerDir = 'left';
            else if (this.playerPos.y < hitProp.y) this.playerDir = 'down';
            else if (this.playerPos.y >= hitProp.y + hitProp.h) this.playerDir = 'up';
            this.interactFacing(hitProp.id);
            this.wake();
            return;
          }

          this.walkToObject(hitProp.id);
          this.wake();
          return;
        }

        this.pendingTarget = null;
        this.walkTo(targetTileX, targetTileY);
        return;
      }

      // In Poké Center Reception: clicking on any prop, Nurse Mira, or Chansey walks to and interacts with it!
      if (this.currentScene === 'reception') {
        const hitCounterNpcId =
          targetTileX >= 5 && targetTileX <= 7 && targetTileY >= 3 && targetTileY <= 5
            ? 'mira'
            : targetTileX >= 8 && targetTileX <= 9 && targetTileY >= 3 && targetTileY <= 5
              ? 'chansey'
              : targetTileX === 12 && targetTileY === 11
                ? 'latias-medic'
                : null;
        const hitProp = hitCounterNpcId
          ? RECEPTION_PROPS.find((p) => p.id === hitCounterNpcId)
          : RECEPTION_PROPS.find(
            (p) =>
              targetTileX >= p.x &&
              targetTileX < p.x + p.w &&
              targetTileY >= p.y &&
              targetTileY < p.y + p.h
          );

        if (hitProp) {
          const isAdjacent =
            this.playerPos.x >= hitProp.x - 1 &&
            this.playerPos.x <= hitProp.x + hitProp.w &&
            this.playerPos.y >= hitProp.y - 1 &&
            this.playerPos.y <= hitProp.y + hitProp.h;
          const isAtFrontCounter =
            (hitProp.id === 'mira' || hitProp.id === 'chansey') &&
            this.playerPos.y === 6 &&
            this.playerPos.x >= 5 &&
            this.playerPos.x <= 9;

          if (isAdjacent || isAtFrontCounter) {
            if (isAtFrontCounter) this.playerDir = 'up';
            else if (this.playerPos.x < hitProp.x) this.playerDir = 'right';
            else if (this.playerPos.x >= hitProp.x + hitProp.w) this.playerDir = 'left';
            else if (this.playerPos.y < hitProp.y) this.playerDir = 'down';
            else if (this.playerPos.y >= hitProp.y + hitProp.h) this.playerDir = 'up';
            this.interactFacing(hitProp.id);
            this.wake();
            return;
          }

          this.walkToObject(hitProp.id);
          this.wake();
          return;
        }

        this.pendingTarget = null;
        this.walkTo(targetTileX, targetTileY);
        return;
      }

      // In Poké Mart: clicking any shelf, counter, Clerk Kevin, Meowth, or display walks to & interacts with it!
      if (this.currentScene === 'mart') {
        const hitCounterNpcId =
          targetTileX >= 5 && targetTileX <= 7 && targetTileY >= 3 && targetTileY <= 5
            ? 'clerk'
            : targetTileX >= 8 && targetTileX <= 9 && targetTileY >= 3 && targetTileY <= 5
              ? 'meowth'
              : null;
        const hitProp = hitCounterNpcId
          ? MART_PROPS.find((p) => p.id === hitCounterNpcId)
          : MART_PROPS.find(
            (p) =>
              targetTileX >= p.x &&
              targetTileX < p.x + p.w &&
              targetTileY >= p.y &&
              targetTileY < p.y + p.h
          );

        if (hitProp) {
          if (hitProp.id === 'exit') {
            this.pendingTarget = null;
            this.walkTo(7, MART_ROWS - 1);
            this.wake();
            return;
          }

          const isAdjacent =
            this.playerPos.x >= hitProp.x - 1 &&
            this.playerPos.x <= hitProp.x + hitProp.w &&
            this.playerPos.y >= hitProp.y - 1 &&
            this.playerPos.y <= hitProp.y + hitProp.h;
          const isAtFrontCounter =
            (hitProp.id === 'clerk' || hitProp.id === 'meowth' || hitProp.id === 'mart-marquee') &&
            this.playerPos.y === 6 &&
            this.playerPos.x >= 5 &&
            this.playerPos.x <= 9;

          if (isAdjacent || isAtFrontCounter) {
            if (isAtFrontCounter) this.playerDir = 'up';
            else if (this.playerPos.x < hitProp.x) this.playerDir = 'right';
            else if (this.playerPos.x >= hitProp.x + hitProp.w) this.playerDir = 'left';
            else if (this.playerPos.y < hitProp.y) this.playerDir = 'down';
            else if (this.playerPos.y >= hitProp.y + hitProp.h) this.playerDir = 'up';
            this.interactFacing(hitProp.id);
            this.wake();
            return;
          }

          this.walkToObject(hitProp.id);
          this.wake();
          return;
        }

        this.pendingTarget = null;
        this.walkTo(targetTileX, targetTileY);
        return;
      }

      // In Poké-Café & Bar: clicking any prop, Barista Rio, or Alcremie walks to & interacts with it!
      if (this.currentScene === 'cafe') {
        const hitCounterNpcId =
          targetTileX >= 5 && targetTileX <= 7 && targetTileY >= 3 && targetTileY <= 5
            ? 'barista'
            : targetTileX >= 8 && targetTileX <= 9 && targetTileY >= 3 && targetTileY <= 5
              ? 'alcremie'
              : null;
        const hitProp = hitCounterNpcId
          ? CAFE_PROPS.find((p) => p.id === hitCounterNpcId)
          : CAFE_PROPS.find(
            (p) =>
              targetTileX >= p.x &&
              targetTileX < p.x + p.w &&
              targetTileY >= p.y &&
              targetTileY < p.y + p.h
          );

        if (hitProp) {
          if (hitProp.id === 'exit') {
            this.pendingTarget = null;
            this.walkTo(7, CAFE_ROWS - 1);
            this.wake();
            return;
          }

          const isAdjacent =
            this.playerPos.x >= hitProp.x - 1 &&
            this.playerPos.x <= hitProp.x + hitProp.w &&
            this.playerPos.y >= hitProp.y - 1 &&
            this.playerPos.y <= hitProp.y + hitProp.h;
          const isAtFrontCounter =
            (hitProp.id === 'barista' || hitProp.id === 'alcremie' || hitProp.id === 'cafe-marquee') &&
            this.playerPos.y === 6 &&
            this.playerPos.x >= 5 &&
            this.playerPos.x <= 9;

          if (isAdjacent || isAtFrontCounter) {
            if (isAtFrontCounter) this.playerDir = 'up';
            else if (this.playerPos.x < hitProp.x) this.playerDir = 'right';
            else if (this.playerPos.x >= hitProp.x + hitProp.w) this.playerDir = 'left';
            else if (this.playerPos.y < hitProp.y) this.playerDir = 'down';
            else if (this.playerPos.y >= hitProp.y + hitProp.h) this.playerDir = 'up';
            this.interactFacing(hitProp.id);
            this.wake();
            return;
          }

          this.walkToObject(hitProp.id);
          this.wake();
          return;
        }

        this.pendingTarget = null;
        this.walkTo(targetTileX, targetTileY);
        return;
      }

      // In Battle Colosseum (/arena): clicking any NPC, Tribune, Armory, Tower Gate, Victors, or Runes walks to & interacts with it!
      if (this.currentScene === 'arena') {
        const hitDaisMewtwo =
          targetTileX >= 6 && targetTileX <= 8 && targetTileY >= 1 && targetTileY <= 2 ? 'mewtwo-boss' : null;
        const hitProp = hitDaisMewtwo
          ? ARENA_PROPS.find((p) => p.id === hitDaisMewtwo)
          : ARENA_PROPS.find(
            (p) =>
              targetTileX >= p.x &&
              targetTileX < p.x + p.w &&
              targetTileY >= p.y &&
              targetTileY < p.y + p.h
          );

        if (hitProp) {
          if (hitProp.id === 'exit') {
            this.pendingTarget = null;
            this.walkTo(7, ARENA_ROWS - 1);
            this.wake();
            return;
          }

          const isAdjacent =
            this.playerPos.x >= hitProp.x - 1 &&
            this.playerPos.x <= hitProp.x + hitProp.w &&
            this.playerPos.y >= hitProp.y - 1 &&
            this.playerPos.y <= hitProp.y + hitProp.h;

          if (isAdjacent) {
            if (this.playerPos.x < hitProp.x) this.playerDir = 'right';
            else if (this.playerPos.x >= hitProp.x + hitProp.w) this.playerDir = 'left';
            else if (this.playerPos.y < hitProp.y) this.playerDir = 'down';
            else if (this.playerPos.y >= hitProp.y + hitProp.h) this.playerDir = 'up';
            this.interactFacing(hitProp.id);
            this.wake();
            return;
          }

          this.walkToObject(hitProp.id);
          this.wake();
          return;
        }

        this.pendingTarget = null;
        this.walkTo(targetTileX, targetTileY);
        return;
      }

      // In Neon Game Corner (/arcade): clicking Deoxys, Voltorb Flip, Prize Kiosk, Claw Machine, Vending, Scoreboard, or Retro Cabinets walks to & interacts!
      if (this.currentScene === 'arcade') {
        const hitDeoxysTop =
          targetTileX >= 8 && targetTileX <= 10 && targetTileY >= 3 && targetTileY <= 6 ? 'robot' : null;
        const hitProp = hitDeoxysTop
          ? ARCADE_PROPS.find((p) => p.id === hitDeoxysTop)
          : ARCADE_PROPS.find(
            (p) =>
              targetTileX >= p.x &&
              targetTileX < p.x + p.w &&
              targetTileY >= p.y &&
              targetTileY < p.y + p.h
          );

        if (hitProp) {
          if (hitProp.id === 'exit') {
            this.pendingTarget = null;
            this.walkTo(9, ARCADE_ROWS - 1);
            this.wake();
            return;
          }

          const isAdjacent =
            this.playerPos.x >= hitProp.x - 1 &&
            this.playerPos.x <= hitProp.x + hitProp.w &&
            this.playerPos.y >= hitProp.y - 1 &&
            this.playerPos.y <= hitProp.y + hitProp.h;

          if (isAdjacent) {
            if (this.playerPos.x < hitProp.x) this.playerDir = 'right';
            else if (this.playerPos.x >= hitProp.x + hitProp.w) this.playerDir = 'left';
            else if (this.playerPos.y < hitProp.y) this.playerDir = 'down';
            else if (this.playerPos.y >= hitProp.y + hitProp.h) this.playerDir = 'up';
            this.interactFacing(hitProp.id);
            this.wake();
            return;
          }

          this.walkToObject(hitProp.id);
          this.wake();
          return;
        }

        this.pendingTarget = null;
        this.walkTo(targetTileX, targetTileY);
        return;
      }

      // In Neighbour's Day Care Cottage (/neighbour): clicking Rival Maya, Eevee, Gardevoir, Egg Pods, Link-Trade, Hearth Tea, Sparring TV, or Rater Shelf walks to & interacts!
      if (this.currentScene === 'neighbour') {
        const hitNpcHead =
          targetTileX === 5 && targetTileY === 2
            ? 'neighbour-maya'
            : targetTileX === 9 && targetTileY === 5
              ? 'daycare-gardevoir'
              : null;
        const hitProp = hitNpcHead
          ? NEIGHBOUR_PROPS.find((p) => p.id === hitNpcHead)
          : NEIGHBOUR_PROPS.find(
            (p) =>
              targetTileX >= p.x &&
              targetTileX < p.x + p.w &&
              targetTileY >= p.y &&
              targetTileY < p.y + p.h
          );

        if (hitProp) {
          if (hitProp.id === 'exit') {
            this.pendingTarget = null;
            this.walkTo(7, NEIGHBOUR_ROWS - 1);
            this.wake();
            return;
          }

          const isAdjacent =
            this.playerPos.x >= hitProp.x - 1 &&
            this.playerPos.x <= hitProp.x + hitProp.w &&
            this.playerPos.y >= hitProp.y - 1 &&
            this.playerPos.y <= hitProp.y + hitProp.h;

          if (isAdjacent) {
            if (this.playerPos.x < hitProp.x) this.playerDir = 'right';
            else if (this.playerPos.x >= hitProp.x + hitProp.w) this.playerDir = 'left';
            else if (this.playerPos.y < hitProp.y) this.playerDir = 'down';
            else if (this.playerPos.y >= hitProp.y + hitProp.h) this.playerDir = 'up';
            this.interactFacing(hitProp.id);
            this.wake();
            return;
          }

          this.walkToObject(hitProp.id);
          this.wake();
          return;
        }

        this.pendingTarget = null;
        this.walkTo(targetTileX, targetTileY);
        return;
      }

      // In Glitter Lighthouse (/lighthouse): clicking Beacon, Jasmine, Amphy, Telescope, Sonar, Dynamo, Samurott, Logbook, or Exit walks to & interacts!
      if (this.currentScene === 'lighthouse') {
        const hitNpcHead =
          targetTileX === 5 && targetTileY === 2
            ? 'keeper-jasmine'
            : targetTileX === 9 && targetTileY === 2
              ? 'beacon-amphy'
              : targetTileX === 9 && targetTileY === 6
                ? 'coast-samurott'
                : null;
        const hitProp = hitNpcHead
          ? LIGHTHOUSE_PROPS.find((p) => p.id === hitNpcHead)
          : LIGHTHOUSE_PROPS.find(
            (p) =>
              targetTileX >= p.x &&
              targetTileX < p.x + p.w &&
              targetTileY >= p.y &&
              targetTileY < p.y + p.h
          );

        if (hitProp) {
          if (hitProp.id === 'exit') {
            this.pendingTarget = null;
            this.walkTo(7, LIGHTHOUSE_ROWS - 1);
            this.wake();
            return;
          }

          const isAdjacent =
            this.playerPos.x >= hitProp.x - 1 &&
            this.playerPos.x <= hitProp.x + hitProp.w &&
            this.playerPos.y >= hitProp.y - 1 &&
            this.playerPos.y <= hitProp.y + hitProp.h;

          if (isAdjacent) {
            if (this.playerPos.x < hitProp.x) this.playerDir = 'right';
            else if (this.playerPos.x >= hitProp.x + hitProp.w) this.playerDir = 'left';
            else if (this.playerPos.y < hitProp.y) this.playerDir = 'down';
            else if (this.playerPos.y >= hitProp.y + hitProp.h) this.playerDir = 'up';
            this.interactFacing(hitProp.id);
            this.wake();
            return;
          }

          this.walkToObject(hitProp.id);
          this.wake();
          return;
        }

        this.pendingTarget = null;
        this.walkTo(targetTileX, targetTileY);
        return;
      }
      if (this.currentScene === 'forge') {
        const hitNpcHead =
          targetTileX === 5 && targetTileY === 2
            ? 'smith-flannery'
            : targetTileX === 9 && targetTileY === 2
              ? 'forge-torkoal'
              : targetTileX === 9 && targetTileY === 6
                ? 'guardian-groudon'
                : null;
        const hitProp = hitNpcHead
          ? EMBER_FORGE_PROPS.find((p) => p.id === hitNpcHead)
          : EMBER_FORGE_PROPS.find(
            (p) =>
              targetTileX >= p.x &&
              targetTileX < p.x + p.w &&
              targetTileY >= p.y &&
              targetTileY < p.y + p.h
          );

        if (hitProp) {
          if (hitProp.id === 'exit') {
            this.pendingTarget = null;
            this.walkTo(7, EMBER_FORGE_ROWS - 1);
            this.wake();
            return;
          }

          const isAdjacent =
            this.playerPos.x >= hitProp.x - 1 &&
            this.playerPos.x <= hitProp.x + hitProp.w &&
            this.playerPos.y >= hitProp.y - 1 &&
            this.playerPos.y <= hitProp.y + hitProp.h;

          if (isAdjacent) {
            if (this.playerPos.x < hitProp.x) this.playerDir = 'right';
            else if (this.playerPos.x >= hitProp.x + hitProp.w) this.playerDir = 'left';
            else if (this.playerPos.y < hitProp.y) this.playerDir = 'down';
            else if (this.playerPos.y >= hitProp.y + hitProp.h) this.playerDir = 'up';
            this.interactFacing(hitProp.id);
            this.wake();
            return;
          }

          this.walkToObject(hitProp.id);
          this.wake();
          return;
        }

        this.pendingTarget = null;
        this.walkTo(targetTileX, targetTileY);
        return;
      }
      if (this.currentScene === 'shrine') {
        const hitNpcHead =
          targetTileX === 5 && targetTileY === 2
            ? 'maiden-sayo'
            : targetTileX === 9 && targetTileY === 2
              ? 'shrine-celebi'
              : targetTileX === 9 && targetTileY === 6
                ? 'guardian-gardevoir'
                : null;
        const hitProp = hitNpcHead
          ? SHRINE_PROPS.find((p) => p.id === hitNpcHead)
          : SHRINE_PROPS.find(
            (p) =>
              targetTileX >= p.x &&
              targetTileX < p.x + p.w &&
              targetTileY >= p.y &&
              targetTileY < p.y + p.h
          );

        if (hitProp) {
          if (hitProp.id === 'exit') {
            this.pendingTarget = null;
            this.walkTo(7, SHRINE_ROWS - 1);
            this.wake();
            return;
          }

          const isAdjacent =
            this.playerPos.x >= hitProp.x - 1 &&
            this.playerPos.x <= hitProp.x + hitProp.w &&
            this.playerPos.y >= hitProp.y - 1 &&
            this.playerPos.y <= hitProp.y + hitProp.h;

          if (isAdjacent) {
            if (this.playerPos.x < hitProp.x) this.playerDir = 'right';
            else if (this.playerPos.x >= hitProp.x + hitProp.w) this.playerDir = 'left';
            else if (this.playerPos.y < hitProp.y) this.playerDir = 'down';
            else if (this.playerPos.y >= hitProp.y + hitProp.h) this.playerDir = 'up';
            this.interactFacing(hitProp.id);
            this.wake();
            return;
          }

          this.walkToObject(hitProp.id);
          this.wake();
          return;
        }

        this.pendingTarget = null;
        this.walkTo(targetTileX, targetTileY);
        return;
      }
      if (this.currentScene === 'spear-pillar') {
        const hitNpcHead =
          targetTileX === 5 && targetTileY === 2
            ? 'champion-cynthia'
            : targetTileX === 9 && targetTileY === 2
              ? 'celestial-dialga'
              : targetTileX === 9 && targetTileY === 6
                ? 'celestial-palkia'
                : null;
        const hitProp = hitNpcHead
          ? SPEAR_PILLAR_PROPS.find((p) => p.id === hitNpcHead)
          : SPEAR_PILLAR_PROPS.find(
            (p) =>
              targetTileX >= p.x &&
              targetTileX < p.x + p.w &&
              targetTileY >= p.y &&
              targetTileY < p.y + p.h
          );

        if (hitProp) {
          if (hitProp.id === 'exit') {
            this.pendingTarget = null;
            this.walkTo(7, SPEAR_PILLAR_ROWS - 1);
            this.wake();
            return;
          }

          const isAdjacent =
            this.playerPos.x >= hitProp.x - 1 &&
            this.playerPos.x <= hitProp.x + hitProp.w &&
            this.playerPos.y >= hitProp.y - 1 &&
            this.playerPos.y <= hitProp.y + hitProp.h;

          if (isAdjacent) {
            if (this.playerPos.x < hitProp.x) this.playerDir = 'right';
            else if (this.playerPos.x >= hitProp.x + hitProp.w) this.playerDir = 'left';
            else if (this.playerPos.y < hitProp.y) this.playerDir = 'down';
            else if (this.playerPos.y >= hitProp.y + hitProp.h) this.playerDir = 'up';
            this.interactFacing(hitProp.id);
            this.wake();
            return;
          }

          this.walkToObject(hitProp.id);
          this.wake();
          return;
        }

        this.pendingTarget = null;
        this.walkTo(targetTileX, targetTileY);
        return;
      }
      if (this.currentScene === 'whirl-isles') {
        const hitNpcHead =
          targetTileX === 5 && targetTileY === 2
            ? 'kimono-kura'
            : targetTileX === 9 && targetTileY === 2
              ? 'sanctum-lugia'
              : targetTileX === 9 && targetTileY === 6
                ? 'guardian-kyogre'
                : null;
        const hitProp = hitNpcHead
          ? WHIRL_ISLES_PROPS.find((p) => p.id === hitNpcHead)
          : WHIRL_ISLES_PROPS.find(
            (p) =>
              targetTileX >= p.x &&
              targetTileX < p.x + p.w &&
              targetTileY >= p.y &&
              targetTileY < p.y + p.h
          );

        if (hitProp) {
          if (hitProp.id === 'exit') {
            this.pendingTarget = null;
            this.walkTo(7, WHIRL_ISLES_ROWS - 1);
            this.wake();
            return;
          }

          const isAdjacent =
            this.playerPos.x >= hitProp.x - 1 &&
            this.playerPos.x <= hitProp.x + hitProp.w &&
            this.playerPos.y >= hitProp.y - 1 &&
            this.playerPos.y <= hitProp.y + hitProp.h;

          if (isAdjacent) {
            if (this.playerPos.x < hitProp.x) this.playerDir = 'right';
            else if (this.playerPos.x >= hitProp.x + hitProp.w) this.playerDir = 'left';
            else if (this.playerPos.y < hitProp.y) this.playerDir = 'down';
            else if (this.playerPos.y >= hitProp.y + hitProp.h) this.playerDir = 'up';
            this.interactFacing(hitProp.id);
            this.wake();
            return;
          }

          this.walkToObject(hitProp.id);
          this.wake();
          return;
        }

        this.pendingTarget = null;
        this.walkTo(targetTileX, targetTileY);
        return;
      }
      if (this.currentScene === 'surf-shack') {
        const hitNpcHead =
          targetTileX === 5 && targetTileY === 2
            ? 'surf-captain-kai'
            : targetTileX === 9 && targetTileY === 2
              ? 'shack-samurott'
              : targetTileX === 9 && targetTileY === 6
                ? 'guardian-gyarados'
                : null;
        const hitProp = hitNpcHead
          ? SURF_SHACK_PROPS.find((p) => p.id === hitNpcHead)
          : SURF_SHACK_PROPS.find(
            (p) =>
              targetTileX >= p.x &&
              targetTileX < p.x + p.w &&
              targetTileY >= p.y &&
              targetTileY < p.y + p.h
          );

        if (hitProp) {
          if (hitProp.id === 'exit') {
            this.pendingTarget = null;
            this.walkTo(7, SURF_SHACK_ROWS - 1);
            this.wake();
            return;
          }

          const isAdjacent =
            this.playerPos.x >= hitProp.x - 1 &&
            this.playerPos.x <= hitProp.x + hitProp.w &&
            this.playerPos.y >= hitProp.y - 1 &&
            this.playerPos.y <= hitProp.y + hitProp.h;

          if (isAdjacent) {
            if (this.playerPos.x < hitProp.x) this.playerDir = 'right';
            else if (this.playerPos.x >= hitProp.x + hitProp.w) this.playerDir = 'left';
            else if (this.playerPos.y < hitProp.y) this.playerDir = 'down';
            else if (this.playerPos.y >= hitProp.y + hitProp.h) this.playerDir = 'up';
            this.interactFacing(hitProp.id);
            this.wake();
            return;
          }

          this.walkToObject(hitProp.id);
          this.wake();
          return;
        }

        this.pendingTarget = null;
        this.walkTo(targetTileX, targetTileY);
        return;
      }
      if (this.currentScene === 'boathouse') {
        const hitNpcHead =
          targetTileX === 5 && targetTileY === 2
            ? 'captain-briney'
            : targetTileX === 9 && targetTileY === 2
              ? 'peeko-wingull'
              : targetTileX === 9 && targetTileY === 6
                ? 'sailor-empoleon'
                : null;
        const hitProp = hitNpcHead
          ? BOATHOUSE_PROPS.find((p) => p.id === hitNpcHead)
          : BOATHOUSE_PROPS.find(
            (p) =>
              targetTileX >= p.x &&
              targetTileX < p.x + p.w &&
              targetTileY >= p.y &&
              targetTileY < p.y + p.h
          );

        if (hitProp) {
          if (hitProp.id === 'exit') {
            this.pendingTarget = null;
            this.walkTo(7, BOATHOUSE_ROWS - 1);
            this.wake();
            return;
          }

          const isAdjacent =
            this.playerPos.x >= hitProp.x - 1 &&
            this.playerPos.x <= hitProp.x + hitProp.w &&
            this.playerPos.y >= hitProp.y - 1 &&
            this.playerPos.y <= hitProp.y + hitProp.h;

          if (isAdjacent) {
            if (this.playerPos.x < hitProp.x) this.playerDir = 'right';
            else if (this.playerPos.x >= hitProp.x + hitProp.w) this.playerDir = 'left';
            else if (this.playerPos.y < hitProp.y) this.playerDir = 'down';
            else if (this.playerPos.y >= hitProp.y + hitProp.h) this.playerDir = 'up';
            this.interactFacing(hitProp.id);
            this.wake();
            return;
          }

          this.walkToObject(hitProp.id);
          this.wake();
          return;
        }

        this.pendingTarget = null;
        this.walkTo(targetTileX, targetTileY);
        return;
      }
      if (this.currentScene === 'home') {
        const is2F = this.homeFloor === '2F';
        const props = is2F ? HOME2F_PROPS : HOME_PROPS;
        const hitProp =
          (!is2F && targetTileX >= 12 && targetTileX <= 13 && targetTileY <= 2
            ? HOME_PROPS.find((p) => p.id === 'stairs-up')
            : is2F && targetTileX >= 12 && targetTileX <= 13 && targetTileY <= 2
              ? HOME2F_PROPS.find((p) => p.id === 'home2f-stairs-down')
              : props.find(
                (p) =>
                  targetTileX >= p.x &&
                  targetTileX < p.x + p.w &&
                  targetTileY >= p.y &&
                  targetTileY < p.y + p.h
              ));

        if (hitProp) {
          if (hitProp.id === 'stairs-up') {
            sfx.door();
            this.switchHomeFloor('2F');
            return;
          }
          if (hitProp.id === 'home2f-stairs-down') {
            sfx.door();
            this.switchHomeFloor('1F');
            return;
          }
          if (hitProp.id === 'exit') {
            this.pendingTarget = null;
            this.walkTo(7, HOME_ROWS - 1);
            this.wake();
            return;
          }

          const isAdjacent =
            this.playerPos.x >= hitProp.x - 1 &&
            this.playerPos.x <= hitProp.x + hitProp.w &&
            this.playerPos.y >= hitProp.y - 1 &&
            this.playerPos.y <= hitProp.y + hitProp.h;

          if (isAdjacent) {
            if (this.playerPos.x < hitProp.x) this.playerDir = 'right';
            else if (this.playerPos.x >= hitProp.x + hitProp.w) this.playerDir = 'left';
            else if (this.playerPos.y < hitProp.y) this.playerDir = 'down';
            else if (this.playerPos.y >= hitProp.y + hitProp.h) this.playerDir = 'up';
            this.interactFacing(hitProp.id);
            this.wake();
            return;
          }

          this.walkToObject(hitProp.id);
          this.wake();
          return;
        }

        this.pendingTarget = null;
        this.walkTo(targetTileX, targetTileY);
        return;
      }

      // In Berry Garden Conservatory: clicking any berry bed, Gardevoir, Celebi, well, or blender walks to & interacts with it!
      if (this.currentScene === 'garden') {
        const npcId = isGardenNpcHit(targetTileX, targetTileY, worldX, worldY);
        const hitProp = npcId
          ? GARDEN_PROPS.find((p) => p.id === npcId)
          : GARDEN_PROPS.find(
            (p) =>
              targetTileX >= p.x &&
              targetTileX < p.x + p.w &&
              targetTileY >= p.y &&
              targetTileY < p.y + p.h
          );

        if (hitProp) {
          if (hitProp.id === 'exit') {
            this.pendingTarget = null;
            this.walkTo(7, GARDEN_ROWS - 1);
            this.wake();
            return;
          }

          const isAdjacent =
            this.playerPos.x >= hitProp.x - 1 &&
            this.playerPos.x <= hitProp.x + hitProp.w &&
            this.playerPos.y >= hitProp.y - 1 &&
            this.playerPos.y <= hitProp.y + hitProp.h;

          if (isAdjacent) {
            if (this.playerPos.x < hitProp.x) this.playerDir = 'right';
            else if (this.playerPos.x >= hitProp.x + hitProp.w) this.playerDir = 'left';
            else if (this.playerPos.y < hitProp.y) this.playerDir = 'down';
            else if (this.playerPos.y >= hitProp.y + hitProp.h) this.playerDir = 'up';
            this.interactFacing(hitProp.id);
            this.wake();
            return;
          }

          this.walkToObject(hitProp.id);
          this.wake();
          return;
        }

        this.pendingTarget = null;
        this.walkTo(targetTileX, targetTileY);
        return;
      }

      // In Grand Contest Hall: clicking stage podium, Latios, Latias, Judge Desk, Lighting Rig, Ribbon Case, or Audio Booth walks & interacts!
      if (this.currentScene === 'contest') {
        const npcId = isContestNpcHit(targetTileX, targetTileY, worldX, worldY);
        const hitProp = npcId
          ? CONTEST_PROPS.find((p) => p.id === npcId)
          : CONTEST_PROPS.find(
            (p) =>
              targetTileX >= p.x &&
              targetTileX < p.x + p.w &&
              targetTileY >= p.y &&
              targetTileY < p.y + p.h
          );

        if (hitProp) {
          if (hitProp.id === 'exit') {
            this.pendingTarget = null;
            this.walkTo(7, CONTEST_ROWS - 1);
            this.wake();
            return;
          }

          const isAdjacent =
            this.playerPos.x >= hitProp.x - 1 &&
            this.playerPos.x <= hitProp.x + hitProp.w &&
            this.playerPos.y >= hitProp.y - 1 &&
            this.playerPos.y <= hitProp.y + hitProp.h;

          if (isAdjacent) {
            if (this.playerPos.x < hitProp.x) this.playerDir = 'right';
            else if (this.playerPos.x >= hitProp.x + hitProp.w) this.playerDir = 'left';
            else if (this.playerPos.y < hitProp.y) this.playerDir = 'down';
            else if (this.playerPos.y >= hitProp.y + hitProp.h) this.playerDir = 'up';
            this.interactFacing(hitProp.id);
            this.wake();
            return;
          }

          this.walkToObject(hitProp.id);
          this.wake();
          return;
        }

        this.pendingTarget = null;
        this.walkTo(targetTileX, targetTileY);
        return;
      }

      // If clicking inside a building footprint, redirect target to its door
      for (const b of this.map.buildings) {
        const cfg = townConfig.getBuilding(b.id) || b;
        if ((cfg as any).hidden) continue;
        const bx = cfg.x;
        const by = cfg.y;
        const bw = cfg.w;
        const bh = cfg.h;
        if (targetTileX >= bx && targetTileX < bx + bw && targetTileY >= by && targetTileY < by + bh) {
          const doorX = (cfg as any).doorX ?? b.doors?.[0]?.x;
          const doorY = (cfg as any).doorY ?? b.doors?.[0]?.y;
          if (doorX !== undefined && doorY !== undefined) {
            this.pendingTarget = null;
            this.walkTo(doorX, doorY);
            return;
          }
        }
      }

      // If clicking inside a Dark Castle landmark or North Vortex portal, walk to its entrance
      if (this.currentScene === 'dark-castle') {
        if (
          targetTileX >= DARK_CASTLE_RETURN_GATE.xMin - 1 &&
          targetTileX <= DARK_CASTLE_RETURN_GATE.xMax + 1 &&
          targetTileY >= DARK_CASTLE_RETURN_GATE.yMin - 3 &&
          targetTileY <= DARK_CASTLE_RETURN_GATE.yMax
        ) {
          this.walkToObject('dark-castle-return');
          return;
        }
        const hitDarkLandmark = DARK_CASTLE_LANDMARKS.find(
          (lm) => targetTileX >= lm.x && targetTileX < lm.x + lm.w && targetTileY >= lm.y && targetTileY < lm.y + lm.h
        );
        if (hitDarkLandmark) {
          this.walkToObject(hitDarkLandmark.id);
          return;
        }
        const hitMicroSpot = DARK_CASTLE_MICRO_SPOTS.find(
          (sp) => targetTileX === sp.x && targetTileY === sp.y
        );
        if (hitMicroSpot) {
          this.walkToObject(hitMicroSpot.id);
          return;
        }
      }

      // If clicking inside a Kingdom landmark, North Drawbridge Gate, or South Harbour Gate (50, 98), walk directly there
      if (this.currentScene === 'kingdom') {
        if (
          targetTileX >= KINGDOM_RETURN_GATE.terraceXMin &&
          targetTileX <= KINGDOM_RETURN_GATE.terraceXMax &&
          targetTileY >= KINGDOM_RETURN_GATE.terraceYMin &&
          targetTileY <= KINGDOM_RETURN_GATE.terraceYMax
        ) {
          this.walkToObject('kingdom-return');
          return;
        }
        if (
          targetTileX >= KINGDOM_HARBOUR_GATE.gatehouseXMin &&
          targetTileX <= KINGDOM_HARBOUR_GATE.gatehouseXMax &&
          targetTileY >= KINGDOM_HARBOUR_GATE.gatehouseYMin &&
          targetTileY <= KINGDOM_HARBOUR_GATE.yMax
        ) {
          this.walkToObject('harbour-gate');
          return;
        }
        const hitKingdomMicro = KINGDOM_MICRO_SPOTS.find(
          (sp) =>
            targetTileX >= sp.x &&
            targetTileX < sp.x + (sp.w ?? 1) &&
            targetTileY >= sp.y &&
            targetTileY < sp.y + (sp.h ?? 1)
        );
        if (hitKingdomMicro) {
          this.walkToObject(hitKingdomMicro.id);
          return;
        }
        const hitKingdomLandmark = KINGDOM_LANDMARKS.find(
          (lm) => targetTileX >= lm.x && targetTileX < lm.x + lm.w && targetTileY >= lm.y && targetTileY < lm.y + lm.h
        );
        if (hitKingdomLandmark) {
          this.walkToObject(hitKingdomLandmark.id);
          return;
        }
        const hitKingdomEntity = townConfig.getBuildings().find((b) => {
          if (b.hidden) return false;
          if (b.kind !== 'building' && b.kind !== 'object') return false;
          return targetTileX >= b.x && targetTileX < b.x + b.w && targetTileY >= b.y && targetTileY < b.y + b.h;
        });
        if (hitKingdomEntity) {
          this.walkToObject(hitKingdomEntity.id);
          return;
        }
      }

      // If clicking inside a Sky Castle landmark, micro-spot, or South Sky-Bridge Return Gate, walk directly there
      if (this.currentScene === 'sky-castle') {
        if (
          targetTileX >= SKY_CASTLE_RETURN_GATE.xMin &&
          targetTileX <= SKY_CASTLE_RETURN_GATE.xMax &&
          targetTileY >= SKY_CASTLE_RETURN_GATE.yMin - 2 &&
          targetTileY <= SKY_CASTLE_RETURN_GATE.yMax
        ) {
          this.walkToObject('sky-castle-return');
          return;
        }
        const hitSkyMicro =
          SKY_CASTLE_MICRO_SPOTS.find((sp) => targetTileX >= sp.x && targetTileX < sp.x + (sp.w ?? 1) && targetTileY >= sp.y && targetTileY < sp.y + (sp.h ?? 1)) ||
          SKY_CASTLE_SATELLITE_SPOTS.find((sp) => targetTileX >= sp.x && targetTileX < sp.x + (sp.w ?? 1) && targetTileY >= sp.y && targetTileY < sp.y + (sp.h ?? 1));
        if (hitSkyMicro) {
          this.walkToObject(hitSkyMicro.id);
          return;
        }
        const hitSkyLandmark = SKY_CASTLE_LANDMARKS.find(
          (lm) => targetTileX >= lm.x && targetTileX < lm.x + lm.w && targetTileY >= lm.y && targetTileY < lm.y + lm.h
        );
        if (hitSkyLandmark) {
          this.walkToObject(hitSkyLandmark.id);
          return;
        }
      }

      // If clicking inside a Harbour landmark or North Kingdom Return Road, walk directly there
      if (this.currentScene === 'harbour') {
        if (targetTileX >= 21 && targetTileX <= 24 && targetTileY >= 0 && targetTileY <= 2) {
          this.walkToObject('harbour-return');
          return;
        }
        const hitHarbourLandmark = HARBOUR_LANDMARKS.find(
          (lm) => targetTileX >= lm.x && targetTileX < lm.x + lm.w && targetTileY >= lm.y && targetTileY < lm.y + lm.h
        );
        if (hitHarbourLandmark) {
          this.walkToObject(hitHarbourLandmark.id);
          return;
        }
      }

      // Check Hidden PokéBalls & Highland Summit Vista Point on click in Town Overworld
      if (this.currentScene === 'town') {
        if (this.rpgOverworld.isFishing()) {
          this.rpgOverworld.castOrReelFishingRod(this);
          return;
        }

        const hitRouteTrainer = this.rpgOverworld.findRouteTrainerAt(targetTileX, targetTileY, this);
        if (hitRouteTrainer) {
          const trPose = this.rpgOverworld.getTrainerPose(this, hitRouteTrainer);
          this.npcWander.faceToward(
            `route_trainer:${hitRouteTrainer.id}`,
            this.playerPos.x,
            this.playerPos.y,
            4.5
          );
          const isAdjTr =
            Math.abs(this.playerPos.x - trPose.tileX) + Math.abs(this.playerPos.y - trPose.tileY) <= 1;
          if (isAdjTr) {
            this.rpgOverworld.interactRouteTrainer(this, hitRouteTrainer);
            return;
          }
          const spots = [
            { x: trPose.tileX, y: trPose.tileY + 1 },
            { x: trPose.tileX, y: trPose.tileY - 1 },
            { x: trPose.tileX - 1, y: trPose.tileY },
            { x: trPose.tileX + 1, y: trPose.tileY },
          ].filter((p) => this.canWalk(p.x, p.y));
          if (spots.length > 0) {
            this.pendingTarget = `route_trainer:${hitRouteTrainer.id}`;
            this.walkTo(spots[0].x, spots[0].y);
            return;
          }
        }

        const hitCitizen = this.rpgOverworld.findTownCitizenAt(targetTileX, targetTileY, this);
        if (hitCitizen) {
          const cPose = this.rpgOverworld.getCitizenPose(this, hitCitizen);
          this.npcWander.faceToward(
            `town_citizen:${hitCitizen.id}`,
            this.playerPos.x,
            this.playerPos.y,
            4.5
          );
          const isAdjC =
            Math.abs(this.playerPos.x - cPose.tileX) + Math.abs(this.playerPos.y - cPose.tileY) <= 1;
          if (isAdjC) {
            this.rpgOverworld.interactTownCitizen(this, hitCitizen);
            return;
          }
          const spots = [
            { x: cPose.tileX, y: cPose.tileY + 1 },
            { x: cPose.tileX, y: cPose.tileY - 1 },
            { x: cPose.tileX - 1, y: cPose.tileY },
            { x: cPose.tileX + 1, y: cPose.tileY },
          ].filter((p) => this.canWalk(p.x, p.y));
          if (spots.length > 0) {
            this.pendingTarget = `town_citizen:${hitCitizen.id}`;
            this.walkTo(spots[0].x, spots[0].y);
            return;
          }
        }

        if (this.rpgOverworld.isRoamingCelebiAt(targetTileX, targetTileY)) {
          const spot = this.rpgOverworld.getRoamingSpot();
          if (Math.hypot(this.playerPos.x - spot.x, this.playerPos.y - spot.y) <= 1.8) {
            this.rpgOverworld.interactRoamingCelebi(this);
            return;
          }
          this.pendingTarget = 'roaming-celebi';
          this.walkTo(spot.x, spot.y);
          return;
        }

        const foundSet = getFoundHiddenPokeballs();
        const hitLoot = HIDDEN_POKEBALL_ITEMS.find(
          (item) => !foundSet.has(item.id) && item.x === targetTileX && item.y === targetTileY
        );
        const isVistaClick =
          targetTileX === SUMMIT_VISTA_POINT.x && targetTileY === SUMMIT_VISTA_POINT.y;

        const hitBeachSpot = !hitLoot
          ? getDailyBeachcombingSpots().find(
            (spot) => !isBeachcombClaimedToday(spot.id) && spot.x === targetTileX && spot.y === targetTileY
          )
          : undefined;
        if (hitBeachSpot) {
          if (Math.hypot(this.playerPos.x - hitBeachSpot.x, this.playerPos.y - hitBeachSpot.y) <= 1.2) {
            this.interactFacing(`beachcomb:${hitBeachSpot.id}`);
            this.wake();
            return;
          }
          this.pendingTarget = `beachcomb:${hitBeachSpot.id}`;
          this.walkTo(hitBeachSpot.x, hitBeachSpot.y);
          this.wake();
          return;
        }

        if (targetTileX >= 13 && targetTileX <= 14 && targetTileY >= 25 && targetTileY <= 26) {
          if (this.playerPos.x === 15 && (this.playerPos.y === 25 || this.playerPos.y === 26)) {
            this.playerDir = 'left';
            this.interactFacing('coral-tide-pool');
            this.wake();
            return;
          }
          this.pendingTarget = 'coral-tide-pool';
          this.walkTo(15, 25);
          this.wake();
          return;
        }

        // Direct click support on Starlight Ember-Crystal Glade (10, 95), Forge Shrine, Anvil & Onsen Footbath!
        const isEmberMedallionClick = targetTileX === 10 && targetTileY === 95;
        const isEmberForgeClick =
          (targetTileX >= 9 && targetTileX <= 11 && targetTileY >= 92 && targetTileY <= 93) ||
          (targetTileX >= 13 && targetTileX <= 14 && targetTileY === 93);
        const isEmberOnsenClick =
          (targetTileX >= 6 && targetTileX <= 7 && targetTileY === 96) ||
          (targetTileX >= 5 && targetTileX <= 7 && targetTileY >= 90 && targetTileY <= 94);

        if (isEmberMedallionClick || isEmberForgeClick || isEmberOnsenClick) {
          const dest = isEmberOnsenClick
            ? { x: 6, y: 95, id: 'ember-onsen' }
            : isEmberForgeClick && targetTileX >= 13
              ? { x: 13, y: 94, id: 'ember-glade' }
              : isEmberForgeClick
                ? { x: 10, y: 94, id: 'ember-glade' }
                : { x: 10, y: 95, id: 'ember-glade' };
          if (this.playerPos.x === dest.x && this.playerPos.y === dest.y) {
            this.playerDir = isEmberOnsenClick ? 'down' : 'up';
            this.interactFacing(dest.id);
            this.wake();
            return;
          }
          this.pendingTarget = dest.id;
          this.walkTo(dest.x, dest.y);
          this.wake();
          return;
        }

        // Direct click support for the Pocket & Southeast Landmarks (never intercept Hidden Poké Balls!)
        const hitPocket = !hitLoot ? findPocketLandmarkAtTile(targetTileX, targetTileY) : undefined;
        if (hitPocket) {
          if (
            (hitPocket.id === 'whirl-sanctum' || hitPocket.id === 'coral-islet') &&
            (!this.isRidingPokemon || this.getRideClass() === 'charge')
          ) {
            this.callbacks.onBubble?.(
              hitPocket.name,
              'Offshore island surrounded by open West Sea waters! Launch Aqua Surf from Captain Briney’s Beach House to ride across.',
              [
                {
                  label: `Launch Aqua Surf -> ${hitPocket.name}`,
                  onClick: () => launchAquaSurf(this, hitPocket.walkToX, hitPocket.walkToY, hitPocket.name),
                },
                {
                  label: "Walk to Captain Briney's Beach House (17, 44)",
                  onClick: () => {
                    this.pendingTarget = 'boathouse-cottage';
                    this.walkTo(17, 44);
                  },
                },
              ]
            );
            this.wake();
            return;
          }
          if (isPlayerAdjacentToPocketLandmark(this.playerPos.x, this.playerPos.y, hitPocket)) {
            const centerX = hitPocket.x + (hitPocket.w - 1) / 2;
            const centerY = hitPocket.y + (hitPocket.h - 1) / 2;
            const dx = centerX - this.playerPos.x;
            const dy = centerY - this.playerPos.y;
            if (Math.abs(dx) > Math.abs(dy)) {
              this.playerDir = dx >= 0 ? 'right' : 'left';
            } else {
              this.playerDir = dy >= 0 ? 'down' : 'up';
            }
            this.interactFacing(hitPocket.id);
            this.wake();
            return;
          }
          this.pendingTarget = hitPocket.id;
          this.walkTo(hitPocket.walkToX, hitPocket.walkToY);
          this.wake();
          return;
        }

        const specialTarget = hitLoot
          ? { id: hitLoot.id, x: hitLoot.x, y: hitLoot.y }
          : isVistaClick
            ? { id: SUMMIT_VISTA_POINT.id, x: SUMMIT_VISTA_POINT.x, y: SUMMIT_VISTA_POINT.y }
            : null;
        if (specialTarget) {
          const isAdj =
            Math.abs(this.playerPos.x - specialTarget.x) +
            Math.abs(this.playerPos.y - specialTarget.y) <=
            1;
          if (isAdj) {
            if (this.playerPos.x < specialTarget.x) this.playerDir = 'right';
            else if (this.playerPos.x > specialTarget.x) this.playerDir = 'left';
            else if (this.playerPos.y < specialTarget.y) this.playerDir = 'down';
            else if (this.playerPos.y > specialTarget.y) this.playerDir = 'up';
            this.interactFacing(specialTarget.id);
            this.wake();
            return;
          }
          const adjCandidates = [
            { x: specialTarget.x, y: specialTarget.y + 1 },
            { x: specialTarget.x, y: specialTarget.y - 1 },
            { x: specialTarget.x - 1, y: specialTarget.y },
            { x: specialTarget.x + 1, y: specialTarget.y },
          ].filter((p) => this.canWalk(p.x, p.y));
          if (adjCandidates.length > 0) {
            adjCandidates.sort(
              (a, b) =>
                Math.hypot(a.x - this.playerPos.x, a.y - this.playerPos.y) -
                Math.hypot(b.x - this.playerPos.x, b.y - this.playerPos.y)
            );
            this.pendingTarget = specialTarget.id;
            this.walkTo(adjCandidates[0].x, adjCandidates[0].y);
            return;
          }
        }
        const hitDive = !hitLoot && !hitPocket ? findWestSeaDiveSpotAtTile(targetTileX, targetTileY) : undefined;
        if (hitDive) {
          if (this.isRidingPokemon && this.getRideClass() !== 'charge') {
            if (Math.hypot(hitDive.x - this.playerPos.x, hitDive.y - this.playerPos.y) <= 1.5) {
              this.interactFacing('dive:' + hitDive.id);
            } else {
              this.pendingTarget = 'dive:' + hitDive.id;
              this.walkTo(hitDive.x, hitDive.y);
            }
          } else {
            this.callbacks.onBubble?.(
              hitDive.name,
              `${hitDive.lore} Launch Aqua Surf to cross open water and dive down!`,
              [
                {
                  label: `Launch Aqua Surf -> ${hitDive.name}`,
                  onClick: () => launchAquaSurf(this, hitDive.x, hitDive.y, hitDive.name),
                },
              ]
            );
          }
          this.wake();
          return;
        }

        const hitBoat = !hitLoot && !hitPocket ? findOffshoreBoatAtTile(targetTileX, targetTileY) : undefined;
        if (hitBoat) {
          if (hitBoat.id === 'boat_peeko_yacht') {
            if (this.isRidingPokemon && this.getRideClass() !== 'charge') {
              if (Math.hypot(hitBoat.cx - this.playerPos.x, hitBoat.cy - this.playerPos.y) <= 2.6) {
                this.interactFacing('boat:boat_peeko_yacht');
              } else {
                this.pendingTarget = 'boat:boat_peeko_yacht';
                this.walkTo(7, 6);
              }
            } else {
              this.callbacks.onBubble?.(
                hitBoat.name,
                hitBoat.lore,
                [
                  {
                    label: '⛵ Hail SS Peeko Breeze Ferry',
                    onClick: () => this.interactFacing('boat:boat_peeko_yacht'),
                  },
                  {
                    label: '🌊 Launch Aqua Surf -> SS Peeko Breeze',
                    onClick: () => launchAquaSurf(this, 7, 6, hitBoat.name),
                  },
                ]
              );
            }
          } else {
            if (this.isRidingPokemon && this.getRideClass() !== 'charge') {
              if (Math.hypot(hitBoat.cx - this.playerPos.x, hitBoat.cy - this.playerPos.y) <= 2.6) {
                this.interactFacing('boat:boat_angler_skiff');
              } else {
                this.pendingTarget = 'boat:boat_angler_skiff';
                this.walkTo(4, 14);
              }
            } else {
              this.callbacks.onBubble?.(
                hitBoat.name,
                `${hitBoat.lore} Surf out to the Skiff to talk with the Old Angler and upgrade your Fishing Rod!`,
                [
                  {
                    label: "🌊 Launch Aqua Surf -> Angler's Skiff",
                    onClick: () => launchAquaSurf(this, 4, 14, hitBoat.name),
                  },
                ]
              );
            }
          }
          this.wake();
          return;
        }

        if (!hitLoot && !hitPocket && targetTileX === 4 && targetTileY === 8) {
          if (this.isRidingPokemon && this.getRideClass() !== 'charge') {
            if (Math.hypot(4 - this.playerPos.x, 8 - this.playerPos.y) <= 1.5) {
              this.interactFacing('whirlpool-grotto');
            } else {
              this.pendingTarget = 'whirlpool-grotto';
              this.walkTo(5, 8);
            }
          } else {
            this.callbacks.onBubble?.(
              'Whirlpool Sea-Rock Secret Grotto 🌀',
              'Churning ocean whirlpools guard a hidden sea-cave inside this northern crag! Launch Aqua Surf to investigate.',
              [
                {
                  label: '🌊 Launch Aqua Surf -> Whirlpool Grotto',
                  onClick: () => launchAquaSurf(this, 5, 8, 'Whirlpool Sea-Rock Grotto'),
                },
              ]
            );
          }
          this.wake();
          return;
        }
      }

      // Check if clicking directly on an NPC or Pokémon
      const arenaCfg = townConfig.getBuilding('arena');
      const aceX = arenaCfg ? arenaCfg.x + Math.floor(arenaCfg.w / 2) - 1 : 28;
      const aceY = arenaCfg ? arenaCfg.y + 1 : 17;
      const hitNpc =
        this.map.npcs.find((n) => {
          const cfg = townConfig.getBuilding(n.id);
          const nx = cfg ? cfg.x : (n.id === 'ace' ? aceX : n.x);
          const ny = cfg ? cfg.y : (n.id === 'ace' ? aceY : n.y);
          const nw = cfg?.w ?? (['lugia', 'charizard', 'dialga', 'palkia', 'giratina', 'rayquaza', 'arceus', 'tyranitar', 'garchomp', 'urshifu', 'groudon', 'kyogre', 'reshiram', 'zekrom', 'samurott', 'gyarados', 'snorlax', 'latias'].includes(n.id) ? 2 : 1);
          const nh = cfg?.h ?? (['lugia', 'charizard', 'dialga', 'palkia', 'giratina', 'rayquaza', 'arceus', 'tyranitar', 'garchomp', 'urshifu', 'groudon', 'kyogre', 'reshiram', 'zekrom', 'samurott', 'gyarados', 'snorlax', 'latias'].includes(n.id) ? 2 : 1);
          return targetTileX >= nx && targetTileX < nx + nw && targetTileY >= ny && targetTileY < ny + nh;
        }) ||
        townConfig.getBuildings().find((b) => {
          if (b.hidden || (b.kind !== 'npc' && b.kind !== 'digimon')) return false;
          const anchor =
            b.kind === 'digimon'
              ? this.digimonPatrol.getInteractAnchor(b)
              : isWanderingHumanNpc(b)
                ? this.npcWander.getInteractAnchor(b)
                : { x: b.x, y: b.y, w: b.w, h: b.h };
          return (
            targetTileX >= anchor.x &&
            targetTileX < anchor.x + anchor.w &&
            targetTileY >= anchor.y &&
            targetTileY < anchor.y + anchor.h
          );
        });

      if (hitNpc) {
        const cfg = townConfig.getBuilding(hitNpc.id);
        const anchor =
          cfg?.kind === 'digimon'
            ? this.digimonPatrol.getInteractAnchor(cfg)
            : cfg && isWanderingHumanNpc(cfg)
              ? this.npcWander.getInteractAnchor(cfg)
              : null;
        if (cfg && isWanderingHumanNpc(cfg)) {
          this.npcWander.faceToward(cfg.id, this.playerPos.x, this.playerPos.y, 4.5);
        }
        const defaultNpcSize = [
          'lugia', 'charizard', 'dialga', 'palkia', 'giratina', 'rayquaza', 'arceus', 'tyranitar',
          'garchomp', 'urshifu', 'groudon', 'kyogre', 'reshiram', 'zekrom', 'samurott',
          'empoleon', 'regigigas', 'koraidon', 'eternatus', 'gyarados', 'snorlax', 'latias',
        ].includes(hitNpc.id)
          ? 2
          : 1;
        const nx = anchor ? anchor.x : cfg ? cfg.x : (hitNpc.id === 'ace' ? aceX : hitNpc.x);
        const ny = anchor ? anchor.y : cfg ? cfg.y : (hitNpc.id === 'ace' ? aceY : hitNpc.y);
        const nw = anchor ? anchor.w : ((hitNpc as any).w ?? cfg?.w ?? defaultNpcSize);
        const nh = anchor ? anchor.h : ((hitNpc as any).h ?? cfg?.h ?? defaultNpcSize);

        // If player is already adjacent to this NPC, interact immediately!
        const isAdjacent = (
          this.playerPos.x >= nx - 1 &&
          this.playerPos.x <= nx + nw &&
          this.playerPos.y >= ny - 1 &&
          this.playerPos.y <= ny + nh
        );

        if (isAdjacent) {
          if (this.playerPos.x < nx) this.playerDir = 'right';
          else if (this.playerPos.x >= nx + nw) this.playerDir = 'left';
          else if (this.playerPos.y < ny) this.playerDir = 'down';
          else if (this.playerPos.y >= ny + nh) this.playerDir = 'up';
          this.interactFacing(hitNpc.id);
          this.wake();
          return;
        }

        // Find nearest walkable adjacent tile
        let bestTile: Vec | null = null;
        let bestDist = Infinity;
        for (let dx = -1; dx <= nw; dx++) {
          for (let dy = -1; dy <= nh; dy++) {
            if (dx >= 0 && dx < nw && dy >= 0 && dy < nh) continue;
            const tx = nx + dx;
            const ty = ny + dy;
            if (this.canWalk(tx, ty)) {
              const d = Math.hypot(tx - this.playerPos.x, ty - this.playerPos.y);
              if (d < bestDist) {
                bestDist = d;
                bestTile = { x: tx, y: ty };
              }
            }
          }
        }

        if (bestTile) {
          this.pendingTarget = hitNpc.id;
          this.walkTo(bestTile.x, bestTile.y);
          return;
        }
      }

      // Clicking the Contest Stage canopy/podium upper deck on Town Square walks right up & opens the Contest Hall prompt
      if (this.currentScene === 'town') {
        const cCfg = townConfig.getBuilding('contest');
        if (
          cCfg &&
          !cCfg.hidden &&
          targetTileX >= cCfg.x &&
          targetTileX < cCfg.x + cCfg.w &&
          targetTileY >= cCfg.y &&
          targetTileY <= cCfg.y + 3
        ) {
          this.walkToObject('contest');
          this.wake();
          return;
        }
      }

      // Click on active follower to mount, or click on player to dismount Poké Ride (outdoors only)
      if (this.isWorldScene()) {
        if (this.isRidingPokemon) {
          const isPlayerHit =
            (targetTileX === this.playerPos.x && targetTileY === this.playerPos.y) ||
            Math.hypot(worldX - (this.playerPos.x * TILE_SIZE + 8), worldY - (this.playerPos.y * TILE_SIZE + 8)) <= 20;
          if (isPlayerHit) {
            this.togglePokeRide();
            return;
          }
        } else if (this.activeFollower) {
          const isFollowerHit =
            (targetTileX === this.followerPos.x && targetTileY === this.followerPos.y) ||
            Math.hypot(worldX - (this.followerPos.x * TILE_SIZE + 8), worldY - (this.followerPos.y * TILE_SIZE + 8)) <= 20;
          if (isFollowerHit) {
            this.togglePokeRide();
            return;
          }
        }
      }

      if (
        this.currentScene === 'digimon' &&
        targetTileX >= DIGI_PLAZA_CONSOLE.x &&
        targetTileX < DIGI_PLAZA_CONSOLE.x + DIGI_PLAZA_CONSOLE.w &&
        targetTileY >= DIGI_PLAZA_CONSOLE.y &&
        targetTileY < DIGI_PLAZA_CONSOLE.y + DIGI_PLAZA_CONSOLE.h
      ) {
        this.walkToObject('digidex-console');
        return;
      }
      if (
        this.currentScene === 'digimon' &&
        targetTileX >= DIGI_YGGDRASIL.x &&
        targetTileX < DIGI_YGGDRASIL.x + DIGI_YGGDRASIL.w &&
        targetTileY >= DIGI_YGGDRASIL.y &&
        targetTileY < DIGI_YGGDRASIL.y + DIGI_YGGDRASIL.h
      ) {
        this.walkToObject('yggdrasil-world-tree');
        return;
      }
      if (
        this.currentScene === 'digimon' &&
        targetTileX >= DIGI_CELESTIA_CITADEL.x &&
        targetTileX < DIGI_CELESTIA_CITADEL.x + DIGI_CELESTIA_CITADEL.w &&
        targetTileY >= DIGI_CELESTIA_CITADEL.y &&
        targetTileY < DIGI_CELESTIA_CITADEL.y + DIGI_CELESTIA_CITADEL.h
      ) {
        this.walkToObject('celestia-citadel');
        return;
      }
      if (
        this.currentScene === 'digimon' &&
        targetTileX >= DIGI_FROST_PALACE.x &&
        targetTileX < DIGI_FROST_PALACE.x + DIGI_FROST_PALACE.w &&
        targetTileY >= DIGI_FROST_PALACE.y &&
        targetTileY < DIGI_FROST_PALACE.y + DIGI_FROST_PALACE.h
      ) {
        this.walkToObject('frost-citadel');
        return;
      }
      if (
        this.currentScene === 'digimon' &&
        targetTileX >= DIGI_INFERNO_CITADEL.x &&
        targetTileX < DIGI_INFERNO_CITADEL.x + DIGI_INFERNO_CITADEL.w &&
        targetTileY >= DIGI_INFERNO_CITADEL.y &&
        targetTileY < DIGI_INFERNO_CITADEL.y + DIGI_INFERNO_CITADEL.h
      ) {
        this.walkToObject('inferno-citadel');
        return;
      }
      if (
        this.currentScene === 'digimon' &&
        targetTileX >= DIGI_ZEPHYR_CITADEL.x &&
        targetTileX < DIGI_ZEPHYR_CITADEL.x + DIGI_ZEPHYR_CITADEL.w &&
        targetTileY >= DIGI_ZEPHYR_CITADEL.y &&
        targetTileY < DIGI_ZEPHYR_CITADEL.y + DIGI_ZEPHYR_CITADEL.h
      ) {
        this.walkToObject('zephyr-citadel');
        return;
      }

      if (this.currentScene === 'town' || this.currentScene === 'digimon') {
        const hitWorldPortal = findWorldPortalAtTile(this.currentScene, targetTileX, targetTileY);
        if (hitWorldPortal) {
          this.walkToObject(hitWorldPortal.id);
          return;
        }
      }

      this.pendingTarget = null;
      this.walkTo(targetTileX, targetTileY);
    };

    const getTwoPointers = () => {
      const iter = activeEditorPointers.values();
      const p1 = iter.next().value;
      const p2 = iter.next().value;
      return p1 && p2 ? ([p1, p2] as const) : null;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!isEditorCanvasInput()) return;
      activeEditorPointers.set(e.pointerId, { clientX: e.clientX, clientY: e.clientY });
      try {
        this.canvas.setPointerCapture(e.pointerId);
      } catch {
        // Synthetic or unsupported pointer capture
      }

      if (activeEditorPointers.size === 1) {
        editorMultiTouchActive = false;
        prevPinchDist = 0;
        prevPinchMid = null;
        this.editor?.handlePointerDown(e);
        this.wake();
      } else {
        if (!editorMultiTouchActive) {
          editorMultiTouchActive = true;
          this.editor?.abortActivePointerGesture();
        }
        const pair = getTwoPointers();
        if (pair) {
          const [p1, p2] = pair;
          prevPinchMid = {
            x: (p1.clientX + p2.clientX) / 2,
            y: (p1.clientY + p2.clientY) / 2,
          };
          prevPinchDist = Math.hypot(p2.clientX - p1.clientX, p2.clientY - p1.clientY);
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isEditorCanvasInput()) {
        if (activeEditorPointers.has(e.pointerId)) {
          activeEditorPointers.set(e.pointerId, { clientX: e.clientX, clientY: e.clientY });
        }

        if (editorMultiTouchActive && activeEditorPointers.size >= 2) {
          const pair = getTwoPointers();
          if (pair) {
            const [p1, p2] = pair;
            const midX = (p1.clientX + p2.clientX) / 2;
            const midY = (p1.clientY + p2.clientY) / 2;
            const dist = Math.hypot(p2.clientX - p1.clientX, p2.clientY - p1.clientY);

            if (prevPinchMid && prevPinchDist > 8 && dist > 8) {
              const rect = this.canvas.getBoundingClientRect();
              if (rect.width > 0 && rect.height > 0) {
                const scaleX = this.canvas.width / rect.width;
                const scaleY = this.canvas.height / rect.height;
                const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
                const minZoom = (this.map.w >= 100 ? 0.35 : 0.65) * dpr;
                const maxZoom = 4.8 * dpr;
                const newZoom = Math.max(
                  minZoom,
                  Math.min(maxZoom, this.zoom * (dist / prevPinchDist))
                );

                const prevCanvasX = (prevPinchMid.x - rect.left) * scaleX;
                const prevCanvasY = (prevPinchMid.y - rect.top) * scaleY;
                const nextCanvasX = (midX - rect.left) * scaleX;
                const nextCanvasY = (midY - rect.top) * scaleY;

                const worldX = (prevCanvasX - this.canvas.width / 2) / this.zoom + this.cameraX;
                const worldY = (prevCanvasY - this.canvas.height / 2) / this.zoom + this.cameraY;

                this.cameraX = worldX - (nextCanvasX - this.canvas.width / 2) / newZoom;
                this.cameraY = worldY - (nextCanvasY - this.canvas.height / 2) / newZoom;

                if (Math.abs(newZoom - this.zoom) > 0.0001) {
                  this.isCustomZoom = true;
                  this.zoom = newZoom;
                  this.showZoomIndicator();
                }
                this.updateDomLabels();
                this.wake();
              }
            }

            prevPinchMid = { x: midX, y: midY };
            prevPinchDist = dist;
          }
          return;
        }

        if (!editorMultiTouchActive) {
          this.editor?.handlePointerMove(e);
          this.wake();
        }
        return;
      }

      if (this.xrayMode) {
        const rect = this.canvas.getBoundingClientRect();
        const mouseScreenX = (e.clientX - rect.left) * (this.canvas.width / rect.width);
        const mouseScreenY = (e.clientY - rect.top) * (this.canvas.height / rect.height);
        const worldX = (mouseScreenX - this.canvas.width / 2) / this.zoom + this.cameraX;
        const worldY = (mouseScreenY - this.canvas.height / 2) / this.zoom + this.cameraY;
        const tx = Math.floor(worldX / TILE_SIZE);
        const ty = Math.floor(worldY / TILE_SIZE);

        if (!this.xrayHoverTile || this.xrayHoverTile.x !== tx || this.xrayHoverTile.y !== ty) {
          this.xrayHoverTile = { x: tx, y: ty };
          this.wake();
        }
      } else if (this.currentScene === 'dev') {
        const rect = this.canvas.getBoundingClientRect();
        const mouseScreenX = (e.clientX - rect.left) * (this.canvas.width / rect.width);
        const mouseScreenY = (e.clientY - rect.top) * (this.canvas.height / rect.height);
        const worldX = (mouseScreenX - this.canvas.width / 2) / this.zoom + this.cameraX;
        const worldY = (mouseScreenY - this.canvas.height / 2) / this.zoom + this.cameraY;
        const tx = Math.floor(worldX / TILE_SIZE);
        const ty = Math.floor(worldY / TILE_SIZE);

        const isEternatusHover = (
          (tx >= 11 && tx <= 12 && ty >= 10 && ty <= 12) ||
          Math.hypot(worldX - 192, worldY - 194) <= 28
        );
        const hitProp = isEternatusHover || DEV_PROPS.some(
          (p) => tx >= p.x && tx < p.x + p.w && ty >= p.y && ty < p.y + p.h
        );
        this.canvas.style.cursor = hitProp ? 'pointer' : '';
      } else if (this.currentScene === 'tower') {
        const rect = this.canvas.getBoundingClientRect();
        const mouseScreenX = (e.clientX - rect.left) * (this.canvas.width / rect.width);
        const mouseScreenY = (e.clientY - rect.top) * (this.canvas.height / rect.height);
        const worldX = (mouseScreenX - this.canvas.width / 2) / this.zoom + this.cameraX;
        const worldY = (mouseScreenY - this.canvas.height / 2) / this.zoom + this.cameraY;
        const tx = Math.floor(worldX / TILE_SIZE);
        const ty = Math.floor(worldY / TILE_SIZE);

        const hitProp =
          this.towerRoom === 'lounge'
            ? isTowerLoungeLatiosHit(tx, ty, worldX, worldY) ||
            TOWER_LOUNGE_PROPS.some((p) => tx >= p.x && tx < p.x + p.w && ty >= p.y && ty < p.y + p.h)
            : isTowerXurkitreeHit(tx, ty, worldX, worldY) ||
            TOWER_PROPS.some((p) => tx >= p.x && tx < p.x + p.w && ty >= p.y && ty < p.y + p.h);
        this.canvas.style.cursor = hitProp ? 'pointer' : '';
      } else if (this.currentScene === 'lab') {
        const rect = this.canvas.getBoundingClientRect();
        const mouseScreenX = (e.clientX - rect.left) * (this.canvas.width / rect.width);
        const mouseScreenY = (e.clientY - rect.top) * (this.canvas.height / rect.height);
        const worldX = (mouseScreenX - this.canvas.width / 2) / this.zoom + this.cameraX;
        const worldY = (mouseScreenY - this.canvas.height / 2) / this.zoom + this.cameraY;
        const tx = Math.floor(worldX / TILE_SIZE);
        const ty = Math.floor(worldY / TILE_SIZE);

        const pheroCx = PHEROMOSA_TILE.x * TILE_SIZE + TILE_SIZE / 2;
        const pheroCy = PHEROMOSA_TILE.y * TILE_SIZE;
        const isPheromosaHover =
          (tx === PHEROMOSA_TILE.x && ty >= PHEROMOSA_TILE.y - 1 && ty <= PHEROMOSA_TILE.y) ||
          Math.hypot(worldX - pheroCx, worldY - pheroCy) <= 22;
        const hitProp = isPheromosaHover || LAB_PROPS.some(
          (p) => tx >= p.x && tx < p.x + p.w && ty >= p.y && ty < p.y + p.h
        );
        this.canvas.style.cursor = hitProp ? 'pointer' : '';
      } else if (this.currentScene === 'reception') {
        const rect = this.canvas.getBoundingClientRect();
        const mouseScreenX = (e.clientX - rect.left) * (this.canvas.width / rect.width);
        const mouseScreenY = (e.clientY - rect.top) * (this.canvas.height / rect.height);
        const worldX = (mouseScreenX - this.canvas.width / 2) / this.zoom + this.cameraX;
        const worldY = (mouseScreenY - this.canvas.height / 2) / this.zoom + this.cameraY;
        const tx = Math.floor(worldX / TILE_SIZE);
        const ty = Math.floor(worldY / TILE_SIZE);

        const isDeskHit = (tx >= 5 && tx <= 9 && ty >= 3 && ty <= 5) || (tx === 12 && ty === 11);
        const hitProp =
          isDeskHit ||
          RECEPTION_PROPS.some((p) => tx >= p.x && tx < p.x + p.w && ty >= p.y && ty < p.y + p.h);
        this.canvas.style.cursor = hitProp ? 'pointer' : '';
      } else if (this.currentScene === 'mart') {
        const rect = this.canvas.getBoundingClientRect();
        const mouseScreenX = (e.clientX - rect.left) * (this.canvas.width / rect.width);
        const mouseScreenY = (e.clientY - rect.top) * (this.canvas.height / rect.height);
        const worldX = (mouseScreenX - this.canvas.width / 2) / this.zoom + this.cameraX;
        const worldY = (mouseScreenY - this.canvas.height / 2) / this.zoom + this.cameraY;
        const tx = Math.floor(worldX / TILE_SIZE);
        const ty = Math.floor(worldY / TILE_SIZE);

        const isCounterHit = tx >= 5 && tx <= 9 && ty >= 3 && ty <= 5;
        const hitProp =
          isCounterHit ||
          MART_PROPS.some((p) => tx >= p.x && tx < p.x + p.w && ty >= p.y && ty < p.y + p.h);
        this.canvas.style.cursor = hitProp ? 'pointer' : '';
      } else if (this.currentScene === 'cafe') {
        const rect = this.canvas.getBoundingClientRect();
        const mouseScreenX = (e.clientX - rect.left) * (this.canvas.width / rect.width);
        const mouseScreenY = (e.clientY - rect.top) * (this.canvas.height / rect.height);
        const worldX = (mouseScreenX - this.canvas.width / 2) / this.zoom + this.cameraX;
        const worldY = (mouseScreenY - this.canvas.height / 2) / this.zoom + this.cameraY;
        const tx = Math.floor(worldX / TILE_SIZE);
        const ty = Math.floor(worldY / TILE_SIZE);

        const isCounterHit = tx >= 5 && tx <= 9 && ty >= 3 && ty <= 5;
        const hitProp =
          isCounterHit ||
          CAFE_PROPS.some((p) => tx >= p.x && tx < p.x + p.w && ty >= p.y && ty < p.y + p.h);
        this.canvas.style.cursor = hitProp ? 'pointer' : '';
      } else if (this.currentScene === 'arena') {
        const rect = this.canvas.getBoundingClientRect();
        const mouseScreenX = (e.clientX - rect.left) * (this.canvas.width / rect.width);
        const mouseScreenY = (e.clientY - rect.top) * (this.canvas.height / rect.height);
        const worldX = (mouseScreenX - this.canvas.width / 2) / this.zoom + this.cameraX;
        const worldY = (mouseScreenY - this.canvas.height / 2) / this.zoom + this.cameraY;
        const tx = Math.floor(worldX / TILE_SIZE);
        const ty = Math.floor(worldY / TILE_SIZE);

        const isDaisHit = tx >= 6 && tx <= 8 && ty >= 1 && ty <= 2;
        const hitProp =
          isDaisHit ||
          ARENA_PROPS.some((p) => tx >= p.x && tx < p.x + p.w && ty >= p.y && ty < p.y + p.h);
        this.canvas.style.cursor = hitProp ? 'pointer' : '';
      } else if (this.currentScene === 'arcade') {
        const rect = this.canvas.getBoundingClientRect();
        const mouseScreenX = (e.clientX - rect.left) * (this.canvas.width / rect.width);
        const mouseScreenY = (e.clientY - rect.top) * (this.canvas.height / rect.height);
        const worldX = (mouseScreenX - this.canvas.width / 2) / this.zoom + this.cameraX;
        const worldY = (mouseScreenY - this.canvas.height / 2) / this.zoom + this.cameraY;
        const tx = Math.floor(worldX / TILE_SIZE);
        const ty = Math.floor(worldY / TILE_SIZE);

        const isDeoxysHit = tx >= 8 && tx <= 10 && ty >= 3 && ty <= 6;
        const hitProp =
          isDeoxysHit ||
          ARCADE_PROPS.some((p) => tx >= p.x && tx < p.x + p.w && ty >= p.y && ty < p.y + p.h);
        this.canvas.style.cursor = hitProp ? 'pointer' : '';
      } else if (this.currentScene === 'neighbour') {
        const rect = this.canvas.getBoundingClientRect();
        const mouseScreenX = (e.clientX - rect.left) * (this.canvas.width / rect.width);
        const mouseScreenY = (e.clientY - rect.top) * (this.canvas.height / rect.height);
        const worldX = (mouseScreenX - this.canvas.width / 2) / this.zoom + this.cameraX;
        const worldY = (mouseScreenY - this.canvas.height / 2) / this.zoom + this.cameraY;
        const tx = Math.floor(worldX / TILE_SIZE);
        const ty = Math.floor(worldY / TILE_SIZE);

        const isNpcHead = (tx === 5 && ty === 2) || (tx === 9 && ty === 5);
        const hitProp =
          isNpcHead ||
          NEIGHBOUR_PROPS.some((p) => tx >= p.x && tx < p.x + p.w && ty >= p.y && ty < p.y + p.h);
        this.canvas.style.cursor = hitProp ? 'pointer' : '';
      } else if (this.currentScene === 'lighthouse') {
        const rect = this.canvas.getBoundingClientRect();
        const mouseScreenX = (e.clientX - rect.left) * (this.canvas.width / rect.width);
        const mouseScreenY = (e.clientY - rect.top) * (this.canvas.height / rect.height);
        const worldX = (mouseScreenX - this.canvas.width / 2) / this.zoom + this.cameraX;
        const worldY = (mouseScreenY - this.canvas.height / 2) / this.zoom + this.cameraY;
        const tx = Math.floor(worldX / TILE_SIZE);
        const ty = Math.floor(worldY / TILE_SIZE);

        const isNpcHead = (tx === 5 && ty === 2) || (tx === 9 && ty === 2) || (tx === 9 && ty === 6);
        const hitProp =
          isNpcHead ||
          LIGHTHOUSE_PROPS.some((p) => tx >= p.x && tx < p.x + p.w && ty >= p.y && ty < p.y + p.h);
        this.canvas.style.cursor = hitProp ? 'pointer' : '';
      } else if (this.currentScene === 'boathouse') {
        const rect = this.canvas.getBoundingClientRect();
        const mouseScreenX = (e.clientX - rect.left) * (this.canvas.width / rect.width);
        const mouseScreenY = (e.clientY - rect.top) * (this.canvas.height / rect.height);
        const worldX = (mouseScreenX - this.canvas.width / 2) / this.zoom + this.cameraX;
        const worldY = (mouseScreenY - this.canvas.height / 2) / this.zoom + this.cameraY;
        const tx = Math.floor(worldX / TILE_SIZE);
        const ty = Math.floor(worldY / TILE_SIZE);

        const isNpcHead = (tx === 5 && ty === 2) || (tx === 9 && ty === 2) || (tx === 9 && ty === 6);
        const hitProp =
          isNpcHead ||
          BOATHOUSE_PROPS.some((p) => tx >= p.x && tx < p.x + p.w && ty >= p.y && ty < p.y + p.h);
        this.canvas.style.cursor = hitProp ? 'pointer' : '';
      } else if (this.currentScene === 'forge') {
        const rect = this.canvas.getBoundingClientRect();
        const mouseScreenX = (e.clientX - rect.left) * (this.canvas.width / rect.width);
        const mouseScreenY = (e.clientY - rect.top) * (this.canvas.height / rect.height);
        const worldX = (mouseScreenX - this.canvas.width / 2) / this.zoom + this.cameraX;
        const worldY = (mouseScreenY - this.canvas.height / 2) / this.zoom + this.cameraY;
        const tx = Math.floor(worldX / TILE_SIZE);
        const ty = Math.floor(worldY / TILE_SIZE);

        const isNpcHead = (tx === 5 && ty === 2) || (tx === 9 && ty === 2) || (tx === 9 && ty === 6);
        const hitProp =
          isNpcHead ||
          EMBER_FORGE_PROPS.some((p) => tx >= p.x && tx < p.x + p.w && ty >= p.y && ty < p.y + p.h);
        this.canvas.style.cursor = hitProp ? 'pointer' : '';
      } else if (this.currentScene === 'shrine') {
        const rect = this.canvas.getBoundingClientRect();
        const mouseScreenX = (e.clientX - rect.left) * (this.canvas.width / rect.width);
        const mouseScreenY = (e.clientY - rect.top) * (this.canvas.height / rect.height);
        const worldX = (mouseScreenX - this.canvas.width / 2) / this.zoom + this.cameraX;
        const worldY = (mouseScreenY - this.canvas.height / 2) / this.zoom + this.cameraY;
        const tx = Math.floor(worldX / TILE_SIZE);
        const ty = Math.floor(worldY / TILE_SIZE);

        const isNpcHead = (tx === 5 && ty === 2) || (tx === 9 && ty === 2) || (tx === 9 && ty === 6);
        const hitProp =
          isNpcHead ||
          SHRINE_PROPS.some((p) => tx >= p.x && tx < p.x + p.w && ty >= p.y && ty < p.y + p.h);
        this.canvas.style.cursor = hitProp ? 'pointer' : '';
      } else if (this.currentScene === 'spear-pillar') {
        const rect = this.canvas.getBoundingClientRect();
        const mouseScreenX = (e.clientX - rect.left) * (this.canvas.width / rect.width);
        const mouseScreenY = (e.clientY - rect.top) * (this.canvas.height / rect.height);
        const worldX = (mouseScreenX - this.canvas.width / 2) / this.zoom + this.cameraX;
        const worldY = (mouseScreenY - this.canvas.height / 2) / this.zoom + this.cameraY;
        const tx = Math.floor(worldX / TILE_SIZE);
        const ty = Math.floor(worldY / TILE_SIZE);

        const isNpcHead = (tx === 5 && ty === 2) || (tx === 9 && ty === 2) || (tx === 9 && ty === 6);
        const hitProp =
          isNpcHead ||
          SPEAR_PILLAR_PROPS.some((p) => tx >= p.x && tx < p.x + p.w && ty >= p.y && ty < p.y + p.h);
        this.canvas.style.cursor = hitProp ? 'pointer' : '';
      } else if (this.currentScene === 'whirl-isles') {
        const rect = this.canvas.getBoundingClientRect();
        const mouseScreenX = (e.clientX - rect.left) * (this.canvas.width / rect.width);
        const mouseScreenY = (e.clientY - rect.top) * (this.canvas.height / rect.height);
        const worldX = (mouseScreenX - this.canvas.width / 2) / this.zoom + this.cameraX;
        const worldY = (mouseScreenY - this.canvas.height / 2) / this.zoom + this.cameraY;
        const tx = Math.floor(worldX / TILE_SIZE);
        const ty = Math.floor(worldY / TILE_SIZE);

        const isNpcHead = (tx === 5 && ty === 2) || (tx === 9 && ty === 2) || (tx === 9 && ty === 6);
        const hitProp =
          isNpcHead ||
          WHIRL_ISLES_PROPS.some((p) => tx >= p.x && tx < p.x + p.w && ty >= p.y && ty < p.y + p.h);
        this.canvas.style.cursor = hitProp ? 'pointer' : '';
      } else if (this.currentScene === 'surf-shack') {
        const rect = this.canvas.getBoundingClientRect();
        const mouseScreenX = (e.clientX - rect.left) * (this.canvas.width / rect.width);
        const mouseScreenY = (e.clientY - rect.top) * (this.canvas.height / rect.height);
        const worldX = (mouseScreenX - this.canvas.width / 2) / this.zoom + this.cameraX;
        const worldY = (mouseScreenY - this.canvas.height / 2) / this.zoom + this.cameraY;
        const tx = Math.floor(worldX / TILE_SIZE);
        const ty = Math.floor(worldY / TILE_SIZE);

        const isNpcHead = (tx === 5 && ty === 2) || (tx === 9 && ty === 2) || (tx === 9 && ty === 6);
        const hitProp =
          isNpcHead ||
          SURF_SHACK_PROPS.some((p) => tx >= p.x && tx < p.x + p.w && ty >= p.y && ty < p.y + p.h);
        this.canvas.style.cursor = hitProp ? 'pointer' : '';
      } else if (this.currentScene === 'home') {
        const rect = this.canvas.getBoundingClientRect();
        const mouseScreenX = (e.clientX - rect.left) * (this.canvas.width / rect.width);
        const mouseScreenY = (e.clientY - rect.top) * (this.canvas.height / rect.height);
        const worldX = (mouseScreenX - this.canvas.width / 2) / this.zoom + this.cameraX;
        const worldY = (mouseScreenY - this.canvas.height / 2) / this.zoom + this.cameraY;
        const tx = Math.floor(worldX / TILE_SIZE);
        const ty = Math.floor(worldY / TILE_SIZE);

        const props = this.homeFloor === '2F' ? HOME2F_PROPS : HOME_PROPS;
        const isStairs = tx >= 12 && tx <= 13 && ty <= 2;
        const hitProp =
          isStairs ||
          props.some((p) => tx >= p.x && tx < p.x + p.w && ty >= p.y && ty < p.y + p.h);
        this.canvas.style.cursor = hitProp ? 'pointer' : '';
      } else if (this.currentScene === 'garden') {
        const rect = this.canvas.getBoundingClientRect();
        const mouseScreenX = (e.clientX - rect.left) * (this.canvas.width / rect.width);
        const mouseScreenY = (e.clientY - rect.top) * (this.canvas.height / rect.height);
        const worldX = (mouseScreenX - this.canvas.width / 2) / this.zoom + this.cameraX;
        const worldY = (mouseScreenY - this.canvas.height / 2) / this.zoom + this.cameraY;
        const tx = Math.floor(worldX / TILE_SIZE);
        const ty = Math.floor(worldY / TILE_SIZE);

        const hitProp =
          Boolean(isGardenNpcHit(tx, ty, worldX, worldY)) ||
          GARDEN_PROPS.some((p) => tx >= p.x && tx < p.x + p.w && ty >= p.y && ty < p.y + p.h);
        this.canvas.style.cursor = hitProp ? 'pointer' : '';
      } else if (this.currentScene === 'contest') {
        const rect = this.canvas.getBoundingClientRect();
        const mouseScreenX = (e.clientX - rect.left) * (this.canvas.width / rect.width);
        const mouseScreenY = (e.clientY - rect.top) * (this.canvas.height / rect.height);
        const worldX = (mouseScreenX - this.canvas.width / 2) / this.zoom + this.cameraX;
        const worldY = (mouseScreenY - this.canvas.height / 2) / this.zoom + this.cameraY;
        const tx = Math.floor(worldX / TILE_SIZE);
        const ty = Math.floor(worldY / TILE_SIZE);

        const hitProp =
          Boolean(isContestNpcHit(tx, ty, worldX, worldY)) ||
          CONTEST_PROPS.some((p) => tx >= p.x && tx < p.x + p.w && ty >= p.y && ty < p.y + p.h);
        this.canvas.style.cursor = hitProp ? 'pointer' : '';
      } else if (this.currentScene === 'town') {
        const rect = this.canvas.getBoundingClientRect();
        const mouseScreenX = (e.clientX - rect.left) * (this.canvas.width / rect.width);
        const mouseScreenY = (e.clientY - rect.top) * (this.canvas.height / rect.height);
        const worldX = (mouseScreenX - this.canvas.width / 2) / this.zoom + this.cameraX;
        const worldY = (mouseScreenY - this.canvas.height / 2) / this.zoom + this.cameraY;
        const tx = Math.floor(worldX / TILE_SIZE);
        const ty = Math.floor(worldY / TILE_SIZE);

        const hitInteractive =
          Boolean(findPocketLandmarkAtTile(tx, ty)) ||
          Boolean(findWestSeaDiveSpotAtTile(tx, ty)) ||
          Boolean(this.rpgOverworld.findRouteTrainerAt(tx, ty, this)) ||
          Boolean(this.rpgOverworld.findTownCitizenAt(tx, ty, this)) ||
          townConfig.getBuildings().some((b) => {
            if (!isWanderingHumanNpc(b)) return false;
            const a = this.npcWander.getInteractAnchor(b);
            return tx >= a.x && tx < a.x + a.w && ty >= a.y && ty < a.y + a.h;
          }) ||
          (tx === SUMMIT_VISTA_POINT.x && ty === SUMMIT_VISTA_POINT.y) ||
          HIDDEN_POKEBALL_ITEMS.some(
            (item) => item.x === tx && item.y === ty && !getFoundHiddenPokeballs().has(item.id)
          );
        this.canvas.style.cursor = hitInteractive ? 'pointer' : '';
      }
    };

    const onMouseLeave = () => {
      if (this.xrayHoverTile) {
        this.xrayHoverTile = null;
        this.wake();
      }
      if (this.canvas) {
        this.canvas.style.cursor = '';
      }
    };

    const finishEditorPointer = (e: PointerEvent, isCancel: boolean) => {
      const hadPointer = activeEditorPointers.has(e.pointerId);
      activeEditorPointers.delete(e.pointerId);
      try {
        if (this.canvas.hasPointerCapture(e.pointerId)) {
          this.canvas.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore capture release errors
      }

      if (editorMultiTouchActive) {
        if (activeEditorPointers.size < 2) {
          prevPinchDist = 0;
          prevPinchMid = null;
        }
        if (activeEditorPointers.size === 0) {
          editorMultiTouchActive = false;
        }
        return;
      }

      if (hadPointer && isEditorCanvasInput()) {
        if (isCancel) {
          this.editor?.abortActivePointerGesture();
        } else {
          this.editor?.handlePointerUp(e);
        }
        this.wake();
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      finishEditorPointer(e, false);
    };

    const onPointerCancel = (e: PointerEvent) => {
      finishEditorPointer(e, true);
    };

    const onWheel = (e: WheelEvent) => {
      // Prevent browser window from scrolling while hovering/wheeling over the town canvas
      e.preventDefault();

      const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
      // Exponential zoom based on deltaY (silky smooth for mouse wheel and precision trackpads)
      const zoomFactor = Math.exp(-e.deltaY * 0.0018);
      const minZoom = (this.map.w >= 100 ? 0.35 : 0.65) * dpr;
      const maxZoom = 4.8 * dpr;
      const newZoom = Math.max(minZoom, Math.min(maxZoom, this.zoom * zoomFactor));

      if (Math.abs(newZoom - this.zoom) > 0.0001) {
        // Zoom centered around mouse pointer if in editor mode
        if (this.isWorldScene() && this.editor?.isEnabled() && !this.editor.isPlaytesting()) {
          const rect = this.canvas.getBoundingClientRect();
          const mouseCanvasX = (e.clientX - rect.left) * dpr;
          const mouseCanvasY = (e.clientY - rect.top) * dpr;
          const worldX = (mouseCanvasX - this.canvas.width / 2) / this.zoom + this.cameraX;
          const worldY = (mouseCanvasY - this.canvas.height / 2) / this.zoom + this.cameraY;
          this.cameraX = worldX - (mouseCanvasX - this.canvas.width / 2) / newZoom;
          this.cameraY = worldY - (mouseCanvasY - this.canvas.height / 2) / newZoom;
        }

        this.isCustomZoom = true;
        this.zoom = newZoom;
        this.updateDomLabels();
        this.showZoomIndicator();
        this.wake();
      }
    };

    let touchStartDist = 0;
    let touchStartZoom = this.zoom;

    const onTouchStart = (e: TouchEvent) => {
      if (isEditorCanvasInput()) return;
      if (e.touches.length === 2) {
        touchStartDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        touchStartZoom = this.zoom;
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (isEditorCanvasInput()) return;
      if (e.touches.length === 2 && touchStartDist > 0) {
        e.preventDefault();
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const scale = dist / touchStartDist;
        const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
        const minZoom = (this.map.w >= 100 ? 0.35 : 0.65) * dpr;
        const maxZoom = 4.8 * dpr;
        const newZoom = Math.max(minZoom, Math.min(maxZoom, touchStartZoom * scale));
        if (Math.abs(newZoom - this.zoom) > 0.001) {
          this.isCustomZoom = true;
          this.zoom = newZoom;
          this.updateDomLabels();
          this.showZoomIndicator();
          this.wake();
        }
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (isEditorCanvasInput()) return;
      if (e.touches.length < 2) {
        touchStartDist = 0;
      }
    };

    const onContextMenu = (e: MouseEvent) => {
      if (this.isWorldScene() && this.editor?.isEnabled()) {
        e.preventDefault();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    this.canvas.addEventListener('click', onClick);
    this.canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);
    this.canvas.addEventListener('wheel', onWheel, { passive: false });
    this.canvas.addEventListener('touchstart', onTouchStart, { passive: true });
    this.canvas.addEventListener('touchmove', onTouchMove, { passive: false });
    this.canvas.addEventListener('touchend', onTouchEnd, { passive: true });
    this.canvas.addEventListener('contextmenu', onContextMenu);
    this.canvas.addEventListener('mouseleave', onMouseLeave);
    window.addEventListener('resize', this.handleResize);

    const onSetAtmo = (e: Event) => {
      const custom = e as CustomEvent<{ atmosphere: TownAtmosphere }>;
      if (custom.detail?.atmosphere) this.setAtmosphere(custom.detail.atmosphere);
    };
    const onCycleAtmo = () => {
      this.cycleAtmosphere();
    };
    const onSetWeather = (e: Event) => {
      const custom = e as CustomEvent<{ weather: TownWeather }>;
      if (custom.detail?.weather) this.setWeather(custom.detail.weather);
    };
    const onCycleWeather = () => {
      this.cycleWeather();
    };
    const onToggleLantern = (e: Event) => {
      const custom = e as CustomEvent<{ enabled?: boolean }>;
      this.toggleLantern(custom.detail?.enabled);
    };
    const onCycleMoon = () => {
      this.cycleMoonPhase();
    };
    const onMakeWish = () => {
      this.makeWishingStarWish();
    };
    const onBubbleClosed = () => {
      this.exitScenicVista();
    };
    const onToggleSkyAmbience = () => {
      const next = skyAmbience.toggle();
      if (this.currentScene === 'sky-castle' && next) {
        skyAmbience.update(this.playerPos.x, this.playerPos.y, true, skyEvents.isGoldenGustActive());
      }
    };
    const onStartSkyPanorama = () => {
      this.startSkyPanorama();
    };
    const onStopSkyPanorama = () => {
      this.stopSkyPanorama();
    };
    const onTriggerSkyEvent = (e: Event) => {
      const evType = (e as CustomEvent<{ type?: string }>).detail?.type;
      if (evType === 'starfall') {
        skyEvents.triggerStarfall();
      } else if (evType === 'gust') {
        skyEvents.triggerGoldenGust();
      } else if (evType === 'merchant') {
        skyEvents.triggerSkyMerchant();
      }
      this.wake();
    };

    window.addEventListener('town:set-atmosphere', onSetAtmo);
    window.addEventListener('town:cycle-atmosphere', onCycleAtmo);
    window.addEventListener('town:set-weather', onSetWeather);
    window.addEventListener('town:cycle-weather', onCycleWeather);
    window.addEventListener('town:toggle-lantern', onToggleLantern);
    window.addEventListener('town:cycle-moon-phase', onCycleMoon);
    window.addEventListener('town:make-wish', onMakeWish);
    window.addEventListener('town:bubble-closed', onBubbleClosed);
    window.addEventListener('sky:toggle-ambience', onToggleSkyAmbience);
    window.addEventListener('sky:start-panorama', onStartSkyPanorama);
    window.addEventListener('sky:stop-panorama', onStopSkyPanorama);
    window.addEventListener('sky:trigger-event', onTriggerSkyEvent);

    const onSetFollower = (e: Event) => {
      const custom = e as CustomEvent<{ followerId: string | null }>;
      if (custom.detail !== undefined) this.setActiveFollower(custom.detail.followerId);
    };
    const onTogglePokeRide = () => {
      this.togglePokeRide();
    };
    window.addEventListener('town:toggle-pokeride', onTogglePokeRide);
    const unsubSideQuestBattle = registerWorldSideQuestBattleListener(this);
    const onTriggerMove = (e: Event) => {
      const custom = e as CustomEvent<{ pokemonId: string; originX?: number; originY?: number }>;
      if (custom.detail?.pokemonId) {
        this.triggerSignatureMove(custom.detail.pokemonId, custom.detail.originX, custom.detail.originY);
      }
    };

    const onLocate = (e: Event) => {
      const custom = e as CustomEvent<{
        propId?: string;
        targetId?: string;
        target?: string;
        id?: string;
      }>;
      const id =
        custom.detail?.propId ||
        custom.detail?.targetId ||
        custom.detail?.id ||
        custom.detail?.target;
      if (id) {
        this.walkToObject(id);
      }
    };

    const onPause = () => {
      this.isExternalPaused = true;
      this.heldDirs = [];
      this.bufferedDir = null;
      this.isShiftHeld = false;
    };
    const onResume = () => {
      this.isExternalPaused = false;
    };
    const onFocusCanvas = () => {
      this.isExternalPaused = false;
      this.canvas.focus({ preventScroll: true });
    };

    const onCoffeeBoost = (e: Event) => {
      const ce = e as CustomEvent<{ seconds?: number }>;
      this.activateCoffeeBoost(ce.detail?.seconds);
    };
    const onTowerFloor = (e: Event) => {
      const custom = e as CustomEvent<{ floor: TowerFloorCode }>;
      if (custom.detail?.floor) {
        this.setTowerFloor(custom.detail.floor, false);
      }
    };

    window.addEventListener('town:set-follower', onSetFollower);
    window.addEventListener('town:trigger-move', onTriggerMove);
    window.addEventListener('town:locate', onLocate);
    window.addEventListener('town:walk-to', onLocate);
    document.addEventListener('town:quick-visit', onLocate);
    document.addEventListener('town:pause', onPause);
    document.addEventListener('town:resume', onResume);
    document.addEventListener('town:focus', onFocusCanvas);
    window.addEventListener('town:coffee-boost', onCoffeeBoost);
    window.addEventListener('town:tower-floor', onTowerFloor);

    const onSetDigiCompanion = (e: Event) => {
      const custom = e as CustomEvent<{ companionId: string | null }>;
      if (custom.detail !== undefined) {
        this.setActiveFollower(custom.detail.companionId);
      }
    };
    const onToggleDigiPatrol = (e: Event) => {
      const custom = e as CustomEvent<{ enabled?: boolean }>;
      const next =
        typeof custom.detail?.enabled === 'boolean'
          ? custom.detail.enabled
          : !this.digimonPatrol.isEnabled();
      this.digimonPatrol.setEnabled(next);
      window.dispatchEvent(
        new CustomEvent('digimon:patrol-changed', { detail: { enabled: next } })
      );
      window.dispatchEvent(
        new CustomEvent('town:editor-toast', {
          detail: next
            ? '🚶 Auto Digimon Patrol: ACTIVE (Digimon roam freely across the island)'
            : '⏸️ Auto Digimon Patrol: PAUSED (Digimon returned to anchor tiles)',
        })
      );
      this.wake();
    };
    window.addEventListener('digimon:set-companion', onSetDigiCompanion);
    window.addEventListener('digimon:toggle-patrol', onToggleDigiPatrol);

    const onDigiHubWarp = (e: Event) => {
      if (this.currentScene !== 'digimon') return;
      const ce = e as CustomEvent<{
        x?: number;
        y?: number;
        label?: string;
        pulse?: boolean;
        safeNearest?: boolean;
      }>;
      if (ce.detail?.pulse) {
        void import('./digiLiveFx').then((m) => m.triggerYggdrasilRootPulse('#fde047'));
        this.spawnFlyBurst(50, 51);
      }
      if (typeof ce.detail?.x === 'number' && typeof ce.detail?.y === 'number') {
        if (ce.detail.safeNearest) {
          const safe =
            this.findNearestWalkableLandTile(ce.detail.x, ce.detail.y + 2, 4) ?? {
              x: ce.detail.x,
              y: Math.min(this.map.h - 2, ce.detail.y + 2),
            };
          this.warpWithinScene(safe.x, safe.y, ce.detail.label);
          this.setPlayerFacing('up');
        } else {
          this.warpWithinScene(ce.detail.x, ce.detail.y, ce.detail.label);
        }
      }
      this.wake();
    };
    window.addEventListener('digimon:hub-warp', onDigiHubWarp);

    const onDigiScaleChanged = (e: Event) => {
      const ce = e as CustomEvent<{ id?: string; targetHeight?: number }>;
      if (ce.detail?.id && typeof ce.detail.targetHeight === 'number') {
        const entry = getDigimonById(ce.detail.id);
        if (entry) entry.overworldTargetHeight = ce.detail.targetHeight;
      }
      this.wake();
    };
    window.addEventListener('digimon:scale-changed', onDigiScaleChanged);

    const onPlayerAppearanceChanged = () => {
      this.playerScale = getPlayerScale();
      this.wake();
    };
    window.addEventListener('player:appearance-changed', onPlayerAppearanceChanged);

    const onPlayerSetFacing = (e: Event) => {
      const ce = e as CustomEvent<{ dir?: Dir }>;
      if (ce.detail?.dir) {
        this.setPlayerFacing(ce.detail.dir);
      }
    };
    window.addEventListener('player:set-facing', onPlayerSetFacing);

    const onMountDigiCompanion = (e: Event) => {
      const ce = e as CustomEvent<{ companionId?: string | null }>;
      const companionId = ce.detail?.companionId ?? null;
      if (!companionId) {
        this.setActiveFollower(null);
        return;
      }
      this.setActiveFollower(companionId);
      if (this.isWorldScene() && !this.isRidingPokemon) {
        this.togglePokeRide();
      }
      this.wake();
    };
    window.addEventListener('digimon:mount-companion', onMountDigiCompanion);

    const onReceptionHeal = (e: Event) => {
      const ce = e as CustomEvent<{ partyCount?: number; text?: string }>;
      const count = ce.detail?.partyCount ?? Math.max(1, gameStore.getState().party.length);
      triggerHealAnimation(count, ce.detail?.text);
      this.wake();
    };
    window.addEventListener('town:reception-heal-anim', onReceptionHeal);

    const onReceptionHighlightStation = (e: Event) => {
      const ce = e as CustomEvent<{ propId?: string | null }>;
      setHighlightedReceptionStation(ce.detail?.propId ?? null);
      this.wake();
    };
    window.addEventListener('reception:highlight-station', onReceptionHighlightStation);

    const onReceptionSyncVisual = (e: Event) => {
      const ce = e as CustomEvent<{ slots?: ReceptionSlotStatus[] }>;
      if (Array.isArray(ce.detail?.slots)) {
        syncReceptionVisualState(ce.detail.slots);
        this.wake();
      }
    };
    window.addEventListener('reception:sync-visual', onReceptionSyncVisual);

    const onReceptionStationFx = (e: Event) => {
      const ce = e as CustomEvent<{ kind?: ReceptionFxKind; label?: string }>;
      if (ce.detail?.kind) {
        triggerReceptionStationFx(ce.detail.kind, ce.detail.label);
        this.wake();
      }
    };
    window.addEventListener('reception:station-fx', onReceptionStationFx);

    const onReceptionLatiasBlessing = (e: Event) => {
      const ce = e as CustomEvent<{ durationMs?: number }>;
      triggerLatiasBlessing(ce.detail?.durationMs ?? 1700);
      this.wake();
    };
    window.addEventListener('reception:latias-blessing', onReceptionLatiasBlessing);

    const onLuckyEgg = () => {
      this.activateCoffeeBoost(25);
      this.wake();
    };
    window.addEventListener('town:claim-lucky-egg', onLuckyEgg);

    const onMartCashAnim = (e: Event) => {
      const ce = e as CustomEvent<{ text?: string }>;
      triggerCashRegisterAnimation(ce.detail?.text || 'CHA-CHING!');
      this.wake();
    };
    window.addEventListener('town:mart-cash-anim', onMartCashAnim);

    const onMartHighlightShelf = (e: Event) => {
      const ce = e as CustomEvent<{ propId?: string | null }>;
      setHighlightedMartShelf(ce.detail?.propId ?? null);
      this.wake();
    };
    window.addEventListener('mart:highlight-shelf', onMartHighlightShelf);

    const onMartSyncVisual = (e: Event) => {
      const ce = e as CustomEvent<Partial<MartVisualState>>;
      if (ce.detail && typeof ce.detail === 'object') {
        syncMartVisualState(ce.detail);
        this.wake();
      }
    };
    window.addEventListener('mart:sync-visual', onMartSyncVisual);

    const onMartShelfFx = (e: Event) => {
      const ce = e as CustomEvent<{ propId?: string; label?: string; color?: string }>;
      if (ce.detail?.propId) {
        triggerMartShelfFx(ce.detail.propId, ce.detail.label || 'UPDATED!', ce.detail.color || '#38bdf8');
        this.wake();
      }
    };
    window.addEventListener('mart:shelf-fx', onMartShelfFx);

    const onLabHighlightStation = (e: Event) => {
      const ce = e as CustomEvent<{ propId?: string | null }>;
      setHighlightedLabStation(ce.detail?.propId ?? null);
      this.wake();
    };
    window.addEventListener('lab:highlight-station', onLabHighlightStation);

    const onLabTriggerEffect = (e: Event) => {
      const ce = e as CustomEvent<{ kind?: LabEffectKind; text?: string; color?: string }>;
      triggerLabEffect(ce.detail?.kind || 'fossil', ce.detail?.text, ce.detail?.color);
      this.wake();
    };
    window.addEventListener('lab:trigger-effect', onLabTriggerEffect);

    const onLabSyncVisual = (e: Event) => {
      const ce = e as CustomEvent<{
        starterId?: string | null;
        hasShinyCharm?: boolean;
        fossilsRevived?: number;
        readyEvos?: number;
        readyQuests?: number;
      }>;
      syncLabVisualState(ce.detail || {});
      this.wake();
    };
    window.addEventListener('lab:sync-visual', onLabSyncVisual);
    const initLabGs = gameStore.getState();
    syncLabVisualState({
      starterId: initLabGs.starterId,
      hasShinyCharm: initLabGs.keyItems.includes('shiny_charm'),
      fossilsRevived: initLabGs.fossilsRevived || 0,
    });

    const onTowerHighlightStation = (e: Event) => {
      const ce = e as CustomEvent<{ propId?: string | null }>;
      setHighlightedTowerStation(ce.detail?.propId ?? null);
      this.wake();
    };
    window.addEventListener('tower:highlight-station', onTowerHighlightStation);

    const onTowerTriggerEffect = (e: Event) => {
      const ce = e as CustomEvent<{ kind?: TowerEffectKind; text?: string; color?: string }>;
      triggerTowerEffect(ce.detail?.kind || 'battle', ce.detail?.text, ce.detail?.color);
      this.wake();
    };
    window.addEventListener('tower:trigger-effect', onTowerTriggerEffect);

    const onTowerSyncVisual = (e: Event) => {
      const ce = e as CustomEvent<{
        outbreakSpecies?: string | null;
        floorsCleared?: number;
        hasStratosBadge?: boolean;
        rotomForm?: TowerRotomFormVisual;
        overclockBest?: number;
        dailyReady?: boolean;
      }>;
      syncTowerVisualState(ce.detail || {});
      this.wake();
    };
    window.addEventListener('tower:sync-visual', onTowerSyncVisual);
    syncTowerVisualState({
      outbreakSpecies: initLabGs.activeBuffs.outbreakSpecies || null,
      floorsCleared: initLabGs.towerFloorCleared || 0,
      hasStratosBadge: initLabGs.badges.includes('stratos'),
      overclockBest: initLabGs.towerOverclockBest || 0,
    });

    const onSwitchTowerRoom = (e: Event) => {
      const ce = e as CustomEvent<{ room?: 'lobby' | 'lounge' }>;
      const targetRoom = ce.detail?.room;
      if (this.currentScene === 'tower' && (targetRoom === 'lobby' || targetRoom === 'lounge')) {
        if (this.towerRoom !== targetRoom) {
          this.switchTowerRoom(targetRoom);
        }
      }
    };
    window.addEventListener('town:switch-tower-room', onSwitchTowerRoom);

    const onTowerLoungeFx = (e: Event) => {
      const ce = e as CustomEvent<{ kind?: LoungeFxKind; text?: string }>;
      triggerTowerLoungeFx(ce.detail?.kind || 'brew', ce.detail?.text);
      this.wake();
    };
    window.addEventListener('tower:lounge-fx', onTowerLoungeFx);

    setTowerLoungeSkyView(loadLoungeSkyView());
    const onTowerLoungeSky = (e: Event) => {
      const ce = e as CustomEvent<{ view?: LoungeSkyView }>;
      if (ce.detail?.view) {
        setTowerLoungeSkyView(ce.detail.view);
        this.wake();
      }
    };
    window.addEventListener('tower:lounge-sky', onTowerLoungeSky);

    const onCafeBrewAnim = (e: Event) => {
      const ce = e as CustomEvent<{ text?: string; station?: CafeEffectStation }>;
      triggerCafeBrewAnimation(ce.detail?.text || 'FRESH BREW!', ce.detail?.station || 'espresso');
      this.wake();
    };
    window.addEventListener('town:cafe-brew-anim', onCafeBrewAnim);

    const onCafeHighlightStation = (e: Event) => {
      const ce = e as CustomEvent<{ propId?: string | null }>;
      setHighlightedCafeStation(ce.detail?.propId ?? null);
      this.wake();
    };
    window.addEventListener('cafe:highlight-station', onCafeHighlightStation);

    const onCafeSyncVisual = (e: Event) => {
      const ce = e as CustomEvent<{ activeBuffCount?: number; bgmPlaying?: boolean; voucherReady?: boolean }>;
      syncCafeVisualState(ce.detail || {});
      this.wake();
    };
    window.addEventListener('cafe:sync-visual', onCafeSyncVisual);
    const nowInitCafe = Date.now();
    syncCafeVisualState({
      activeBuffCount: [
        initLabGs.activeBuffs.xpBoostUntil,
        initLabGs.activeBuffs.shinyBoostUntil,
        initLabGs.activeBuffs.speedBoostUntil,
      ].filter((t) => Boolean(t && t > nowInitCafe)).length,
      bgmPlaying: sfx.isBgmEnabled(),
      voucherReady: (initLabGs.cafeLoyaltyStamps || 0) >= 5,
    });

    const onArcadeFx = (e: Event) => {
      const ce = e as CustomEvent<{ text?: string; color?: string; kind?: ArcadeEffectKind; propId?: string }>;
      triggerArcadeAnimation(
        ce.detail?.text || 'GAME CORNER!',
        ce.detail?.color || '#fde047',
        ce.detail?.kind || 'coin',
        ce.detail?.propId
      );
      this.wake();
    };
    window.addEventListener('town:arcade-fx', onArcadeFx);

    const onArcadeHighlightStation = (e: Event) => {
      const ce = e as CustomEvent<{ propId?: string | null }>;
      setHighlightedArcadeStation(ce.detail?.propId ?? null);
      this.wake();
    };
    window.addEventListener('arcade:highlight-station', onArcadeHighlightStation);

    const onArcadeSyncVisual = (e: Event) => {
      const ce = e as CustomEvent<{
        hasHeuristicBadge?: boolean;
        voltorbLevel?: number;
        clawGrabbing?: boolean;
        slotsFever?: boolean;
      }>;
      syncArcadeVisualState(ce.detail || {});
      this.wake();
    };
    window.addEventListener('arcade:sync-visual', onArcadeSyncVisual);
    syncArcadeVisualState({
      hasHeuristicBadge: initLabGs.badges.includes('heuristic'),
      clawGrabbing: false,
    });

    const onDevFx = (e: Event) => {
      const ce = e as CustomEvent<{ text?: string; color?: string; kind?: DevEffectKind }>;
      triggerDevDojoAnimation(ce.detail?.text || 'DOJO TRAINING!', ce.detail?.color || '#38bdf8', ce.detail?.kind || 'ev');
      this.wake();
    };
    window.addEventListener('town:dev-fx', onDevFx);

    const onDevHighlightStation = (e: Event) => {
      const ce = e as CustomEvent<{ propId?: string | null }>;
      setHighlightedDevStation(ce.detail?.propId ?? null);
      this.wake();
    };
    window.addEventListener('dev:highlight-station', onDevHighlightStation);

    const onDevSyncVisual = (e: Event) => {
      const ce = e as CustomEvent<{
        hasCascadeBadge?: boolean;
        drillsDone?: number;
        gymWins?: number;
        beltRank?: string;
        claimableBelts?: number;
        sparFreeLeft?: number;
      }>;
      syncDevVisualState(ce.detail || {});
      this.wake();
    };
    window.addEventListener('dev:sync-visual', onDevSyncVisual);
    syncDevVisualState({
      hasCascadeBadge: initLabGs.badges.includes('cascade'),
      drillsDone: initLabGs.dojoDrillsCount || 0,
      gymWins: initLabGs.cascadeGymWins || 0,
    });

    const onArenaFx = (e: Event) => {
      const ce = e as CustomEvent<{ text?: string; color?: string; kind?: ArenaEffectKind; propId?: string }>;
      triggerArenaBattleAnimation(
        ce.detail?.text || 'GLADIATOR CLASH!',
        ce.detail?.color || '#d97706',
        ce.detail?.kind || 'clash',
        ce.detail?.propId
      );
      this.wake();
    };
    window.addEventListener('town:arena-fx', onArenaFx);

    const onArenaHighlightStation = (e: Event) => {
      const ce = e as CustomEvent<{ propId?: string | null }>;
      setHighlightedArenaStation(ce.detail?.propId ?? null);
      this.wake();
    };
    window.addEventListener('arena:highlight-station', onArenaHighlightStation);

    const onArenaSyncVisual = (e: Event) => {
      const ce = e as CustomEvent<Partial<ArenaVisualState>>;
      syncArenaVisualState(ce.detail || {});
      this.wake();
    };
    window.addEventListener('arena:sync-visual', onArenaSyncVisual);
    syncArenaVisualState({
      hasTacticalBadge: initLabGs.badges.includes('tactical'),
      inBattle: false,
      bestStreak: initLabGs.arenaStreakBest || 0,
    });

    const onGardenFx = (e: Event) => {
      const ce = e as CustomEvent<{ text?: string; color?: string }>;
      triggerGardenHarvestAnimation(ce.detail?.text || 'FRESH BERRIES HARVESTED! 🍇', ce.detail?.color || '#fde047');
      this.wake();
    };
    window.addEventListener('town:garden-fx', onGardenFx);

    const onGardenHighlightStation = (e: Event) => {
      const ce = e as CustomEvent<{ propId?: string | null }>;
      setHighlightedGardenStation(ce.detail?.propId ?? null);
      this.wake();
    };
    window.addEventListener('garden:highlight-station', onGardenHighlightStation);

    const onGardenBlenderSpin = (e: Event) => {
      const ce = e as CustomEvent<{ rpm?: number }>;
      triggerBlenderSpinAnimation(ce.detail?.rpm ?? 3600);
      this.wake();
    };
    window.addEventListener('garden:blender-spin-fx', onGardenBlenderSpin);

    const onGardenSyncPlots = (e: Event) => {
      const ce = e as CustomEvent<{ plots?: LiveGardenPlotVisual[] }>;
      if (ce.detail?.plots) {
        syncGardenPlotsVisual(ce.detail.plots);
        this.wake();
      }
    };
    window.addEventListener('garden:sync-plots', onGardenSyncPlots);

    const onGardenWaterSplash = (e: Event) => {
      const ce = e as CustomEvent<{ plotIdx?: number }>;
      triggerWateringSplash(ce.detail?.plotIdx);
      this.wake();
    };
    window.addEventListener('garden:water-splash', onGardenWaterSplash);

    const onGardenSyncVisual = (e: Event) => {
      const ce = e as CustomEvent<Partial<GardenVisualState>>;
      if (ce.detail) {
        syncGardenVisualState(ce.detail);
        this.wake();
      }
    };
    window.addEventListener('garden:sync-visual', onGardenSyncVisual);

    const onContestFx = (e: Event) => {
      const ce = e as CustomEvent<{ text?: string; color?: string; preset?: ContestSpotlightMode }>;
      triggerContestAppealAnimation(
        ce.detail?.text || 'BRILLIANT APPEAL! ✨',
        ce.detail?.color || '#fde047',
        ce.detail?.preset
      );
      this.wake();
    };
    window.addEventListener('town:contest-fx', onContestFx);

    const onContestHighlightStation = (e: Event) => {
      const ce = e as CustomEvent<{ propId?: string | null }>;
      setHighlightedContestStation(ce.detail?.propId ?? null);
      this.wake();
    };
    window.addEventListener('contest:highlight-station', onContestHighlightStation);

    const onContestSyncVisual = (e: Event) => {
      const ce = e as CustomEvent<{ ribbonsEarned?: number; claimableVip?: number; rhythmReady?: boolean }>;
      syncContestVisualState(ce.detail || {});
      this.wake();
    };
    window.addEventListener('contest:sync-visual', onContestSyncVisual);

    const onNeighbourFx = (e: Event) => {
      const ce = e as CustomEvent<{ text?: string; color?: string; kind?: NeighbourEffectKind; propId?: string }>;
      triggerNeighbourAnimation(
        ce.detail?.text || 'NEIGHBOUR FRIENDSHIP +10! 🏡',
        ce.detail?.color || '#fbbf24',
        ce.detail?.kind || 'heart',
        ce.detail?.propId
      );
      this.wake();
    };
    window.addEventListener('town:neighbour-fx', onNeighbourFx);

    const onNeighbourHighlightStation = (e: Event) => {
      const ce = e as CustomEvent<{ propId?: string | null }>;
      setHighlightedNeighbourStation(ce.detail?.propId ?? null);
      this.wake();
    };
    window.addEventListener('neighbour:highlight-station', onNeighbourHighlightStation);

    const onNeighbourSyncVisual = (e: Event) => {
      const ce = e as CustomEvent<{
        eggCount?: number;
        eggsReady?: number;
        mayaTradeDone?: boolean;
        inSparring?: boolean;
        eggColors?: string[];
        boardedSpecies?: Array<{ speciesId: string; color: string; isShiny?: boolean }>;
      }>;
      syncNeighbourVisualState(ce.detail || {});
      this.wake();
    };
    window.addEventListener('neighbour:sync-visual', onNeighbourSyncVisual);
    syncNeighbourVisualState({
      eggCount: initLabGs.eggs.length,
      eggsReady: initLabGs.eggs.filter((eg) => eg.stepsLeft <= 1).length,
      mayaTradeDone: initLabGs.mayaTradeDone,
      inSparring: false,
      eggColors: initLabGs.eggs.map((eg) => eg.color),
      boardedSpecies: (initLabGs.dayCareSlots || []).map((slot) => ({
        speciesId: slot.mon.speciesId,
        color: slot.mon.color,
        isShiny: slot.mon.isShiny,
      })),
    });

    const onHomeFx = (e: Event) => {
      const ce = e as CustomEvent<{ text?: string; color?: string; kind?: HomeEffectKind; propId?: string; floor?: '1F' | '2F' }>;
      triggerHomeAnimation(
        ce.detail?.text || 'WELCOME HOME!',
        ce.detail?.color || '#fde047',
        ce.detail?.kind || 'heal',
        ce.detail?.propId,
        ce.detail?.floor || (this.currentScene === 'home' ? this.homeFloor : undefined)
      );
      this.wake();
    };
    window.addEventListener('town:home-fx', onHomeFx);

    const onHomeHighlightStation = (e: Event) => {
      const ce = e as CustomEvent<{ propId?: string | null }>;
      setHighlightedHomeStation(ce.detail?.propId ?? null);
      this.wake();
    };
    window.addEventListener('home:highlight-station', onHomeHighlightStation);

    const onHomeSyncVisual = (e: Event) => {
      const ce = e as CustomEvent<{ bgmPlaying?: boolean; outfitId?: string; tvChannel?: number }>;
      syncHomeVisualState(ce.detail || {});
      this.wake();
    };
    window.addEventListener('home:sync-visual', onHomeSyncVisual);
    syncHomeVisualState({
      bgmPlaying: sfx.isBgmEnabled(),
      outfitId: initLabGs.trainerOutfit || 'classic',
    });

    const onSwitchHomeFloor = (e: Event) => {
      if (this.currentScene !== 'home') return;
      const ce = e as CustomEvent<{ floor?: '1F' | '2F' }>;
      const next = ce.detail?.floor || (this.homeFloor === '1F' ? '2F' : '1F');
      if (next !== this.homeFloor) {
        sfx.door();
        this.switchHomeFloor(next);
      }
    };
    window.addEventListener('town:switch-home-floor', onSwitchHomeFloor);

    const onVaultFx = (e: Event) => {
      const ce = e as CustomEvent<{
        text?: string;
        color?: string;
        alignedMask?: boolean[];
        spinBoost?: boolean;
        shake?: number;
      }>;
      if (ce.detail?.alignedMask || ce.detail?.spinBoost) {
        setVaultGearState(ce.detail.alignedMask ?? [], Boolean(ce.detail.spinBoost));
      }
      if (ce.detail?.shake && ce.detail.shake > 0) {
        this.cameraShakeTime = Math.max(this.cameraShakeTime, 12);
        this.cameraShakeIntensity = Math.max(this.cameraShakeIntensity, ce.detail.shake);
      }
      if (ce.detail?.text) {
        triggerVaultChronoWave(ce.detail.text, ce.detail?.color || '#fbbf24');
      }
      this.wake();
    };
    window.addEventListener('town:vault-fx', onVaultFx);

    const onManorFx = (e: Event) => {
      const ce = e as CustomEvent<{ text?: string; color?: string; shake?: number; shieldsBroken?: number }>;
      if (typeof ce.detail?.shieldsBroken === 'number') {
        setManorTrialProgress(ce.detail.shieldsBroken);
      }
      if (ce.detail?.shake && ce.detail.shake > 0) {
        this.cameraShakeTime = Math.max(this.cameraShakeTime, 12);
        this.cameraShakeIntensity = Math.max(this.cameraShakeIntensity, ce.detail.shake);
      }
      if (ce.detail?.text) {
        triggerManorShadowWave(ce.detail.text, ce.detail?.color || '#ef4444');
      }
      this.wake();
    };
    window.addEventListener('town:manor-fx', onManorFx);

    const onCathedralFx = (e: Event) => {
      const ce = e as CustomEvent<{ text?: string; color?: string; stage?: number; shake?: number }>;
      if (typeof ce.detail?.stage === 'number') {
        setCathedralOrganStage(ce.detail.stage);
      }
      if (ce.detail?.shake && ce.detail.shake > 0) {
        this.cameraShakeTime = Math.max(this.cameraShakeTime, 12);
        this.cameraShakeIntensity = Math.max(this.cameraShakeIntensity, ce.detail.shake);
      }
      if (ce.detail?.text) {
        triggerCathedralEchoWave(ce.detail.text, ce.detail?.color || '#c084fc');
      }
      this.wake();
    };
    window.addEventListener('town:cathedral-fx', onCathedralFx);

    const onForgeFx = (e: Event) => {
      const ce = e as CustomEvent<{ text?: string; color?: string; stability?: number; shake?: number }>;
      if (typeof ce.detail?.stability === 'number') {
        setForgeReactorStability(ce.detail.stability);
      }
      if (ce.detail?.shake && ce.detail.shake > 0) {
        this.cameraShakeTime = Math.max(this.cameraShakeTime, 12);
        this.cameraShakeIntensity = Math.max(this.cameraShakeIntensity, ce.detail.shake);
      }
      if (ce.detail?.text) {
        triggerForgePlasmaWave(ce.detail.text, ce.detail?.color || '#fb923c');
      }
      this.wake();
    };
    window.addEventListener('town:forge-fx', onForgeFx);

    const onKingdomFx = (e: Event) => {
      const ce = e as CustomEvent<{ text?: string; color?: string }>;
      triggerKingdomWave(this.currentScene, ce.detail?.text || 'AVALON BLESSING!', ce.detail?.color || '#fbbf24');
      this.wake();
    };
    window.addEventListener('town:kingdom-fx', onKingdomFx);

    const onKingdomTimeMode = () => {
      this.wake();
    };
    window.addEventListener('kingdom:time-mode', onKingdomTimeMode);

    const onTriggerKingdomEvent = (e: Event) => {
      const evType = (e as CustomEvent<{ type?: string }>).detail?.type;
      if (evType === 'jousting') {
        kingdomEvents.triggerJoustingTournament();
      } else if (evType === 'parade') {
        kingdomEvents.triggerRoyalParade();
      } else if (evType === 'caravan') {
        kingdomEvents.triggerTravellingCaravan();
      }
      this.wake();
    };
    window.addEventListener('kingdom:trigger-event', onTriggerKingdomEvent);

    const onHarbourFx = (e: Event) => {
      const ce = e as CustomEvent<{ text?: string; color?: string }>;
      triggerHarbourWave(this.currentScene, ce.detail?.text || 'ADMIRALTY SALUTE!', ce.detail?.color || '#38bdf8');
      this.wake();
    };
    window.addEventListener('town:harbour-fx', onHarbourFx);

    const onSkyFx = (e: Event) => {
      const ce = e as CustomEvent<{ text?: string; color?: string }>;
      triggerSkyWave(this.currentScene, ce.detail?.text || 'CELESTIAL RESONANCE!', ce.detail?.color || '#38bdf8');
      this.wake();
    };
    window.addEventListener('town:sky-fx', onSkyFx);

    const onRpgFish = () => {
      this.rpgOverworld.castOrReelFishingRod(this);
    };
    window.addEventListener('town:rpg-fish', onRpgFish);

    const onRpgDowsing = () => {
      this.rpgOverworld.triggerDowsingRadar(this);
    };
    window.addEventListener('town:rpg-dowsing', onRpgDowsing);

    const onRpgTalkFollower = () => {
      if (!this.rpgOverworld.tryInteractWithFollower(this, true)) {
        window.dispatchEvent(
          new CustomEvent('town:editor-toast', {
            detail: '🐾 Pick a Starter or Partner Pokémon first to chat with them!',
          })
        );
      }
    };
    window.addEventListener('town:rpg-talk-follower', onRpgTalkFollower);

    const onSetAutoClock = (e: Event) => {
      const raw = (e as CustomEvent<boolean | { enabled?: boolean }>).detail;
      const enabled = typeof raw === 'boolean' ? raw : Boolean(raw?.enabled);
      gameStore.setAutoClock(enabled);
      if (enabled) {
        this.setAtmosphere(detectRealWorldAtmosphere(), true);
      }
    };
    window.addEventListener('town:set-autoclock', onSetAutoClock);

    const onPageHidePersist = () => this.persistPlayerPosition();
    window.addEventListener('pagehide', onPageHidePersist);
    window.addEventListener('beforeunload', onPageHidePersist);

    this.unbindEvents.push(
      () => window.removeEventListener('pagehide', onPageHidePersist),
      () => window.removeEventListener('beforeunload', onPageHidePersist),
      () => window.removeEventListener('keydown', onKeyDown),
      () => window.removeEventListener('keyup', onKeyUp),
      () => window.removeEventListener('blur', onBlur),
      () => this.canvas.removeEventListener('click', onClick),
      () => this.canvas.removeEventListener('pointerdown', onPointerDown),
      () => window.removeEventListener('pointermove', onPointerMove),
      () => window.removeEventListener('pointerup', onPointerUp),
      () => window.removeEventListener('pointercancel', onPointerCancel),
      () => this.canvas.removeEventListener('wheel', onWheel),
      () => this.canvas.removeEventListener('touchstart', onTouchStart),
      () => this.canvas.removeEventListener('touchmove', onTouchMove),
      () => this.canvas.removeEventListener('touchend', onTouchEnd),
      () => this.canvas.removeEventListener('contextmenu', onContextMenu),
      () => this.canvas.removeEventListener('mouseleave', onMouseLeave),
      () => window.removeEventListener('resize', this.handleResize),
      () => window.removeEventListener('town:set-atmosphere', onSetAtmo),
      () => window.removeEventListener('town:cycle-atmosphere', onCycleAtmo),
      () => window.removeEventListener('town:set-weather', onSetWeather),
      () => window.removeEventListener('town:cycle-weather', onCycleWeather),
      () => window.removeEventListener('town:toggle-lantern', onToggleLantern),
      () => window.removeEventListener('town:cycle-moon-phase', onCycleMoon),
      () => window.removeEventListener('town:make-wish', onMakeWish),
      () => window.removeEventListener('town:bubble-closed', onBubbleClosed),
      () => window.removeEventListener('sky:toggle-ambience', onToggleSkyAmbience),
      () => window.removeEventListener('sky:start-panorama', onStartSkyPanorama),
      () => window.removeEventListener('sky:stop-panorama', onStopSkyPanorama),
      () => window.removeEventListener('sky:trigger-event', onTriggerSkyEvent),
      () => window.removeEventListener('town:set-follower', onSetFollower),
      () => window.removeEventListener('town:trigger-move', onTriggerMove),
      () => window.removeEventListener('town:locate', onLocate),
      () => window.removeEventListener('town:walk-to', onLocate),
      () => document.removeEventListener('town:quick-visit', onLocate),
      () => document.removeEventListener('town:pause', onPause),
      () => document.removeEventListener('town:resume', onResume),
      () => document.removeEventListener('town:focus', onFocusCanvas),
      () => window.removeEventListener('town:coffee-boost', onCoffeeBoost),
      () => window.removeEventListener('town:tower-floor', onTowerFloor),
      () => window.removeEventListener('town:reception-heal-anim', onReceptionHeal),
      () => window.removeEventListener('reception:highlight-station', onReceptionHighlightStation),
      () => window.removeEventListener('reception:sync-visual', onReceptionSyncVisual),
      () => window.removeEventListener('reception:station-fx', onReceptionStationFx),
      () => window.removeEventListener('reception:latias-blessing', onReceptionLatiasBlessing),
      () => window.removeEventListener('town:claim-lucky-egg', onLuckyEgg),
      () => window.removeEventListener('town:mart-cash-anim', onMartCashAnim),
      () => window.removeEventListener('mart:highlight-shelf', onMartHighlightShelf),
      () => window.removeEventListener('mart:sync-visual', onMartSyncVisual),
      () => window.removeEventListener('mart:shelf-fx', onMartShelfFx),
      () => window.removeEventListener('lab:highlight-station', onLabHighlightStation),
      () => window.removeEventListener('lab:trigger-effect', onLabTriggerEffect),
      () => window.removeEventListener('lab:sync-visual', onLabSyncVisual),
      () => window.removeEventListener('tower:highlight-station', onTowerHighlightStation),
      () => window.removeEventListener('tower:trigger-effect', onTowerTriggerEffect),
      () => window.removeEventListener('tower:sync-visual', onTowerSyncVisual),
      () => window.removeEventListener('town:switch-tower-room', onSwitchTowerRoom),
      () => window.removeEventListener('tower:lounge-fx', onTowerLoungeFx),
      () => window.removeEventListener('tower:lounge-sky', onTowerLoungeSky),
      () => window.removeEventListener('town:cafe-brew-anim', onCafeBrewAnim),
      () => window.removeEventListener('cafe:highlight-station', onCafeHighlightStation),
      () => window.removeEventListener('cafe:sync-visual', onCafeSyncVisual),
      () => window.removeEventListener('town:arcade-fx', onArcadeFx),
      () => window.removeEventListener('arcade:highlight-station', onArcadeHighlightStation),
      () => window.removeEventListener('arcade:sync-visual', onArcadeSyncVisual),
      () => window.removeEventListener('town:dev-fx', onDevFx),
      () => window.removeEventListener('dev:highlight-station', onDevHighlightStation),
      () => window.removeEventListener('dev:sync-visual', onDevSyncVisual),
      () => window.removeEventListener('town:arena-fx', onArenaFx),
      () => window.removeEventListener('arena:highlight-station', onArenaHighlightStation),
      () => window.removeEventListener('arena:sync-visual', onArenaSyncVisual),
      () => window.removeEventListener('town:garden-fx', onGardenFx),
      () => window.removeEventListener('garden:highlight-station', onGardenHighlightStation),
      () => window.removeEventListener('garden:blender-spin-fx', onGardenBlenderSpin),
      () => window.removeEventListener('garden:sync-plots', onGardenSyncPlots),
      () => window.removeEventListener('garden:water-splash', onGardenWaterSplash),
      () => window.removeEventListener('garden:sync-visual', onGardenSyncVisual),
      () => window.removeEventListener('town:contest-fx', onContestFx),
      () => window.removeEventListener('contest:highlight-station', onContestHighlightStation),
      () => window.removeEventListener('contest:sync-visual', onContestSyncVisual),
      () => window.removeEventListener('town:neighbour-fx', onNeighbourFx),
      () => window.removeEventListener('neighbour:highlight-station', onNeighbourHighlightStation),
      () => window.removeEventListener('neighbour:sync-visual', onNeighbourSyncVisual),
      () => window.removeEventListener('town:home-fx', onHomeFx),
      () => window.removeEventListener('home:highlight-station', onHomeHighlightStation),
      () => window.removeEventListener('home:sync-visual', onHomeSyncVisual),
      () => window.removeEventListener('town:switch-home-floor', onSwitchHomeFloor),
      () => window.removeEventListener('town:vault-fx', onVaultFx),
      () => window.removeEventListener('town:manor-fx', onManorFx),
      () => window.removeEventListener('town:cathedral-fx', onCathedralFx),
      () => window.removeEventListener('town:forge-fx', onForgeFx),
      () => window.removeEventListener('town:kingdom-fx', onKingdomFx),
      () => window.removeEventListener('kingdom:time-mode', onKingdomTimeMode),
      () => window.removeEventListener('kingdom:trigger-event', onTriggerKingdomEvent),
      () => window.removeEventListener('town:harbour-fx', onHarbourFx),
      () => window.removeEventListener('town:sky-fx', onSkyFx),
      () => window.removeEventListener('town:rpg-fish', onRpgFish),
      () => window.removeEventListener('town:rpg-dowsing', onRpgDowsing),
      () => window.removeEventListener('town:rpg-talk-follower', onRpgTalkFollower),
      () => window.removeEventListener('town:set-autoclock', onSetAutoClock),
      () => window.removeEventListener('digimon:set-companion', onSetDigiCompanion),
      () => window.removeEventListener('digimon:toggle-patrol', onToggleDigiPatrol),
      () => window.removeEventListener('digimon:hub-warp', onDigiHubWarp),
      () => window.removeEventListener('digimon:scale-changed', onDigiScaleChanged),
      () => window.removeEventListener('player:appearance-changed', onPlayerAppearanceChanged),
      () => window.removeEventListener('player:set-facing', onPlayerSetFacing),
      () => window.removeEventListener('digimon:mount-companion', onMountDigiCompanion),
      unsubSideQuestBattle
    );
  }

  public walkTo(
    targetX: number,
    targetY: number,
    opts?: { arrivalLabel?: string; arrivalSpecies?: string }
  ) {
    this.exitScenicVista();
    if (this.isPortalPromptOpen) {
      const targetPortal = findWorldPortalAtTile(this.currentScene, targetX, targetY);
      if (!targetPortal || targetPortal.route !== this.suppressedPortalRoute) {
        this.isPortalPromptOpen = false;
        this.callbacks.onCloseBubble?.();
      }
    }
    this.heldDirs = [];
    this.bufferedDir = null;
    this.autoWalkArrival = null;
    const is2F = this.currentScene === 'home' && this.homeFloor === '2F';
    const kingdomCfgWalk = getKingdomInteriorConfig(this.currentScene);
    const harbourCfgWalk = getHarbourInteriorConfig(this.currentScene);
    const skyCfgWalk = getSkyInteriorConfig(this.currentScene);
    const digiCfgWalk = getDigiInteriorConfig(this.currentScene);
    const cols =
      kingdomCfgWalk
        ? kingdomCfgWalk.cols
        : digiCfgWalk
          ? digiCfgWalk.cols
          : skyCfgWalk
            ? skyCfgWalk.cols
            : this.currentScene === 'home'
              ? (is2F ? HOME2F_COLS : HOME_COLS)
              : this.currentScene === 'dev'
                ? DEV_COLS
                : this.currentScene === 'lab'
                  ? LAB_COLS
                  : this.currentScene === 'arcade'
                    ? ARCADE_COLS
                    : this.currentScene === 'reception'
                      ? RECEPTION_COLS
                      : this.currentScene === 'mart'
                        ? MART_COLS
                        : this.currentScene === 'tower'
                          ? (this.towerRoom === 'lounge' ? TOWER_LOUNGE_COLS : TOWER_COLS)
                          : this.currentScene === 'cafe'
                            ? CAFE_COLS
                            : this.currentScene === 'arena'
                              ? ARENA_COLS
                              : this.currentScene === 'garden'
                                ? GARDEN_COLS
                                : this.currentScene === 'contest'
                                  ? CONTEST_COLS
                                  : this.currentScene === 'neighbour'
                                    ? NEIGHBOUR_COLS
                                    : this.currentScene === 'lighthouse'
                                      ? LIGHTHOUSE_COLS
                                      : this.currentScene === 'boathouse'
                                        ? BOATHOUSE_COLS
                                        : this.currentScene === 'forge'
                                          ? EMBER_FORGE_COLS
                                          : this.currentScene === 'shrine'
                                            ? SHRINE_COLS
                                            : this.currentScene === 'spear-pillar'
                                              ? SPEAR_PILLAR_COLS
                                              : this.currentScene === 'whirl-isles'
                                                ? WHIRL_ISLES_COLS
                                                : this.currentScene === 'surf-shack'
                                                  ? SURF_SHACK_COLS
                                                  : this.currentScene === 'dark-cathedral'
                                                    ? CATHEDRAL_COLS
                                                    : this.currentScene === 'dark-forge'
                                                      ? FORGE_COLS
                                                      : this.currentScene === 'dark-manor'
                                                        ? MANOR_COLS
                                                        : this.currentScene === 'dark-vault'
                                                          ? VAULT_COLS
                                                          : isKingdomInteriorScene(this.currentScene) || isHarbourInteriorScene(this.currentScene)
                                                            ? 15
                                                            : this.map.w;
    const rows =
      kingdomCfgWalk
        ? kingdomCfgWalk.rows
        : digiCfgWalk
          ? digiCfgWalk.rows
          : skyCfgWalk
            ? skyCfgWalk.rows
            : this.currentScene === 'home'
              ? (is2F ? HOME2F_ROWS : HOME_ROWS)
              : this.currentScene === 'dev'
                ? DEV_ROWS
                : this.currentScene === 'lab'
                  ? LAB_ROWS
                  : this.currentScene === 'arcade'
                    ? ARCADE_ROWS
                    : this.currentScene === 'reception'
                      ? RECEPTION_ROWS
                      : this.currentScene === 'mart'
                        ? MART_ROWS
                        : this.currentScene === 'tower'
                          ? (this.towerRoom === 'lounge' ? TOWER_LOUNGE_ROWS : TOWER_ROWS)
                          : this.currentScene === 'cafe'
                            ? CAFE_ROWS
                            : this.currentScene === 'arena'
                              ? ARENA_ROWS
                              : this.currentScene === 'garden'
                                ? GARDEN_ROWS
                                : this.currentScene === 'contest'
                                  ? CONTEST_ROWS
                                  : this.currentScene === 'neighbour'
                                    ? NEIGHBOUR_ROWS
                                    : this.currentScene === 'lighthouse'
                                      ? LIGHTHOUSE_ROWS
                                      : this.currentScene === 'boathouse'
                                        ? BOATHOUSE_ROWS
                                        : this.currentScene === 'forge'
                                          ? EMBER_FORGE_ROWS
                                          : this.currentScene === 'shrine'
                                            ? SHRINE_ROWS
                                            : this.currentScene === 'spear-pillar'
                                              ? SPEAR_PILLAR_ROWS
                                              : this.currentScene === 'whirl-isles'
                                                ? WHIRL_ISLES_ROWS
                                                : this.currentScene === 'surf-shack'
                                                  ? SURF_SHACK_ROWS
                                                  : this.currentScene === 'dark-cathedral'
                                                    ? CATHEDRAL_ROWS
                                                    : this.currentScene === 'dark-forge'
                                                      ? FORGE_ROWS
                                                      : this.currentScene === 'dark-manor'
                                                        ? MANOR_ROWS
                                                        : this.currentScene === 'dark-vault'
                                                          ? VAULT_ROWS
                                                          : isKingdomInteriorScene(this.currentScene) || isHarbourInteriorScene(this.currentScene)
                                                            ? 12
                                                            : this.map.h;
    if (targetX < 0 || targetX >= cols || targetY < 0 || targetY >= rows) return;
    const start = this.isMoving ? this.playerTarget : this.playerPos;
    const collisionMap =
      kingdomCfgWalk
        ? kingdomCfgWalk.collision
        : harbourCfgWalk
          ? harbourCfgWalk.collision
          : skyCfgWalk
            ? skyCfgWalk.collision
            : digiCfgWalk
              ? digiCfgWalk.collision
              : this.currentScene === 'home'
                ? is2F
                  ? HOME2F_COLLISION
                  : HOME_COLLISION
                : this.currentScene === 'dev'
                  ? DEV_COLLISION
                  : this.currentScene === 'lab'
                    ? LAB_COLLISION
                    : this.currentScene === 'arcade'
                      ? ARCADE_COLLISION
                      : this.currentScene === 'reception'
                        ? RECEPTION_COLLISION
                        : this.currentScene === 'mart'
                          ? MART_COLLISION
                          : this.currentScene === 'tower'
                            ? (this.towerRoom === 'lounge' ? TOWER_LOUNGE_COLLISION : TOWER_COLLISION)
                            : this.currentScene === 'cafe'
                              ? CAFE_COLLISION
                              : this.currentScene === 'arena'
                                ? ARENA_COLLISION
                                : this.currentScene === 'garden'
                                  ? GARDEN_COLLISION
                                  : this.currentScene === 'contest'
                                    ? CONTEST_COLLISION
                                    : this.currentScene === 'neighbour'
                                      ? NEIGHBOUR_COLLISION
                                      : this.currentScene === 'lighthouse'
                                        ? LIGHTHOUSE_COLLISION
                                        : this.currentScene === 'boathouse'
                                          ? BOATHOUSE_COLLISION
                                          : this.currentScene === 'forge'
                                            ? EMBER_FORGE_COLLISION
                                            : this.currentScene === 'shrine'
                                              ? SHRINE_COLLISION
                                              : this.currentScene === 'spear-pillar'
                                                ? SPEAR_PILLAR_COLLISION
                                                : this.currentScene === 'whirl-isles'
                                                  ? WHIRL_ISLES_COLLISION
                                                  : this.currentScene === 'surf-shack'
                                                    ? SURF_SHACK_COLLISION
                                                    : this.currentScene === 'dark-cathedral'
                                                      ? CATHEDRAL_COLLISION
                                                      : this.currentScene === 'dark-forge'
                                                        ? FORGE_COLLISION
                                                        : this.currentScene === 'dark-manor'
                                                          ? MANOR_COLLISION
                                                          : this.currentScene === 'dark-vault'
                                                            ? VAULT_COLLISION
                                                            : this.getEffectiveCollisionMap();

    let destX = targetX;
    let destY = targetY;
    if (collisionMap[destY * cols + destX] !== 0) {
      const neighbors = [
        { x: destX, y: destY + 1 },
        { x: destX, y: destY - 1 },
        { x: destX + 1, y: destY },
        { x: destX - 1, y: destY },
      ].filter(
        (n) => n.x >= 0 && n.x < cols && n.y >= 0 && n.y < rows && collisionMap[n.y * cols + n.x] === 0
      );
      if (neighbors.length > 0) {
        neighbors.sort(
          (a, b) => Math.hypot(a.x - start.x, a.y - start.y) - Math.hypot(b.x - start.x, b.y - start.y)
        );
        destX = neighbors[0].x;
        destY = neighbors[0].y;
      }
    }

    let navCollision = collisionMap;
    if (this.currentScene === 'town') {
      const blockedDoors = new Uint8Array(collisionMap);
      const maskDoorTile = (dx: number, dy: number) => {
        if (dx < 0 || dx >= cols || dy < 0 || dy >= rows) return;
        if (dx === start.x && dy === start.y) return;
        if (Math.abs(dx - destX) + Math.abs(dy - destY) <= 1) return;
        blockedDoors[dy * cols + dx] = 1;
      };
      for (const b of this.map.buildings) {
        const cfg = townConfig.getBuilding(b.id);
        if (cfg?.hidden) continue;
        const doorX = cfg?.doorX ?? b.doors?.[0]?.x;
        const doorY = cfg?.doorY ?? b.doors?.[0]?.y;
        const route = cfg?.link ?? b.route;
        if (doorX !== undefined && doorY !== undefined && route) {
          maskDoorTile(doorX, doorY);
          if (b.id === 'villa' || cfg?.id === 'villa') {
            maskDoorTile(doorX + 1, doorY);
          }
        }
        const hasCustomDoor = Boolean(
          cfg && (cfg.x !== b.x || cfg.y !== b.y || cfg.doorX !== undefined || cfg.doorY !== undefined)
        );
        if (!hasCustomDoor && Array.isArray(b.doors)) {
          for (const d of b.doors) maskDoorTile(d.x, d.y);
        }
      }
      for (const cfg of townConfig.getBuildings()) {
        if (cfg.hidden || cfg.kind !== 'building' || !cfg.link) continue;
        const doorX = cfg.doorX !== undefined ? cfg.doorX : cfg.x + Math.floor(cfg.w / 2);
        const doorY = cfg.doorY !== undefined ? cfg.doorY : cfg.y + cfg.h - 1;
        maskDoorTile(doorX, doorY);
        if (cfg.id === 'villa') maskDoorTile(doorX + 1, doorY);
      }
      navCollision = blockedDoors;
    }

    const found = findPath(start, { x: destX, y: destY }, navCollision, cols, rows);
    if (found && found.length > 0) {
      this.marker = { x: destX, y: destY };
      this.path = found;
      if (opts?.arrivalLabel) {
        this.autoWalkArrival = {
          x: destX,
          y: destY,
          label: opts.arrivalLabel,
          species: opts.arrivalSpecies,
        };
      }
      this.wake();
    } else if (found && found.length === 0 && opts?.arrivalLabel && start.x === destX && start.y === destY) {
      sfx.confirm();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('town:autowalk-arrived', {
            detail: { x: destX, y: destY, label: opts.arrivalLabel, species: opts.arrivalSpecies },
          })
        );
      }
    } else if (this.pendingTarget) {
      const t = this.pendingTarget;
      this.pendingTarget = null;
      this.triggerPendingTarget(t);
    }
  }

  public isTileWalkableOnFoot(x: number, y: number): boolean {
    return this.checkTileWalkableOnFoot(x, y, false);
  }

  private checkTileWalkableOnFoot(x: number, y: number, ignoreDigimon = false): boolean {
    if (x < 0 || x >= this.map.w || y < 0 || y >= this.map.h) return false;

    // 1. Explicit tile brush overrides
    const override = townConfig.getTileOverride(x, y);
    if (override === 'walkable_override') return true;
    if (
      override === 'solid_override' ||
      override === 'water' ||
      override === 'shallow_water' ||
      override === 'cliff' ||
      override === 'ledge' ||
      override === 'hedge' ||
      override === 'fence' ||
      override === 'fence_water'
    ) {
      return false;
    }

    // 2. Dynamic entities from townConfig (Buildings, NPCs, Objects, Props, Trees, Benches, Signs)
    for (const b of townConfig.getBuildings()) {
      if (b.hidden) continue;

      // Open-air walkable zones (arenas, gardens, contest grounds)
      if (b.id === 'arena' || b.id === 'garden' || b.id === 'contest') continue;

      // Patrol Digimon occupy their active patrol footprint (ignored during own terrain sampling)
      if (b.kind === 'digimon') {
        if (ignoreDigimon) continue;
        const anchor = this.digimonPatrol.getInteractAnchor(b);
        if (x >= anchor.x && x < anchor.x + anchor.w && y >= anchor.y && y < anchor.y + anchor.h) {
          return false;
        }
        continue;
      }

      // Wandering Character NPCs occupy their live wander tile (ignored during own terrain sampling)
      if (isWanderingHumanNpc(b)) {
        if (ignoreDigimon) continue;
        const anchor = this.npcWander.getInteractAnchor(b);
        if (x >= anchor.x && x < anchor.x + anchor.w && y >= anchor.y && y < anchor.y + anchor.h) {
          return false;
        }
        continue;
      }

      // Tree collision: trunk row at bottom of tree footprint
      if (b.kind === 'tree') {
        const trunkY = b.y + b.h - 1;
        if (x >= b.x && x < b.x + b.w && y >= trunkY && y < b.y + b.h) {
          return false;
        }
        continue;
      }

      // Check if coordinate is inside entity footprint
      if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) {
        // Buildings: footprint is solid EXCEPT entrance door (keep Kingdom medieval building footprints solid so player stops at portcullis front tile)
        if (b.kind === 'building') {
          if (this.currentScene === 'kingdom') {
            return false;
          }
          const doorX = b.doorX !== undefined ? b.doorX : b.x + Math.floor(b.w / 2);
          const doorY = b.doorY !== undefined ? b.doorY : b.y + b.h - 1;
          const isDoor =
            ((x === doorX || (b.w >= 6 && (x === doorX - 1 || x === doorX + 1))) &&
              (y === doorY || y === b.y + b.h - 1));
          if (isDoor) continue;
          return false;
        }

        // All other objects, NPCs, benches, hedges, signs, water fences are solid obstacles
        return false;
      }
    }

    // 2b. Live Overworld Route Trainers & Friendly Town Citizens occupy their active wandering tile
    if (
      !ignoreDigimon &&
      this.currentScene === 'town' &&
      (this.rpgOverworld.findRouteTrainerAt(x, y, this) || this.rpgOverworld.findTownCitizenAt(x, y, this))
    ) {
      return false;
    }

    // 3. Tile override clearing base fence/obstacle (or extending bridges over water/cliffs)
    const isStairsOverride =
      override === 'cliff_stairs' ||
      override === 'cliff_stairs_n' ||
      override === 'cliff_stairs_e' ||
      override === 'cliff_stairs_s' ||
      override === 'cliff_stairs_w';
    if (
      override === 'grass' ||
      override === 'cobble' ||
      override === 'sand' ||
      isStairsOverride ||
      override === 'bridge_wood' ||
      override === 'lab_paver' ||
      override === 'dev_paver' ||
      override === 'tall_grass' ||
      override === 'cyber_grid' ||
      override === 'lava_rock' ||
      override === 'cryo_ice' ||
      override === 'holy_marble' ||
      override === 'castle_flagstone' ||
      override === 'royal_carpet' ||
      override === 'tudor_cobble' ||
      override === 'drawbridge_wood'
    ) {
      const baseGround = this.map.ground[y * this.map.w + x];
      if (
        baseGround === Tile.FENCE ||
        baseGround === Tile.CLIFF ||
        baseGround === Tile.LEDGE ||
        override === 'bridge_wood' ||
        isStairsOverride ||
        ((this.currentScene === 'digimon' ||
          this.currentScene === 'kingdom' ||
          this.currentScene === 'harbour' ||
          this.currentScene === 'sky-castle' ||
          this.currentScene === 'dark-castle') &&
          baseGround === Tile.WATER) ||
        ((x === 38 || x === 39) && y === 30)
      ) {
        return true;
      }
    }

    // 4. Base map terrain collision (island boundaries, cliffs, water)
    return this.map.collision[y * this.map.w + x] === 0;
  }

  public isTileWalkable(x: number, y: number): boolean {
    if (this.isTileWalkableOnFoot(x, y)) return true;

    // Poké Ride All-Terrain Traversal (Sky Soar & Aqua Surf)
    // Keep floating/abyssal castles ('sky-castle', 'dark-castle') strictly bounded to bridges/islands
    if (
      this.isRidingPokemon &&
      this.activeFollower &&
      this.isWorldScene() &&
      this.currentScene !== 'sky-castle' &&
      this.currentScene !== 'dark-castle' &&
      (!this.editor || !this.editor.isEnabled())
    ) {
      // Keep mount inside map bounds (prevent flying off the edge of the canvas)
      if (x < 1 || x >= this.map.w - 1 || y < 1 || y >= this.map.h - 1) return false;

      const rideClass = this.getRideClass(this.activeFollower.id);
      if (rideClass === 'charge') return false;

      const override = townConfig.getTileOverride(x, y);
      if (override === 'solid_override') return false;

      // Check dynamic entities: Buildings, NPCs, and Digimon remain solid;
      // Sky Soar mounts (Latios, flying Pokémon, and winged Digimon) soar cleanly over
      // trees, bushes, benches, lamps, signs, flowerbeds, fountains, fences, and decorative objects.
      for (const b of townConfig.getBuildings()) {
        if (b.hidden) continue;
        if (b.id === 'arena' || b.id === 'garden' || b.id === 'contest') continue;

        if (b.kind === 'digimon') {
          const anchor = this.digimonPatrol.getInteractAnchor(b);
          if (x >= anchor.x && x < anchor.x + anchor.w && y >= anchor.y && y < anchor.y + anchor.h) {
            return false;
          }
          continue;
        }

        if (isWanderingHumanNpc(b)) {
          const anchor = this.npcWander.getInteractAnchor(b);
          if (x >= anchor.x && x < anchor.x + anchor.w && y >= anchor.y && y < anchor.y + anchor.h) {
            return false;
          }
          continue;
        }

        if (b.kind === 'tree') {
          if (rideClass === 'sky') continue;
          const trunkY = b.y + b.h - 1;
          if (x >= b.x && x < b.x + b.w && y >= trunkY && y < b.y + b.h) {
            return false;
          }
          continue;
        }

        if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) {
          if (b.kind === 'building') {
            if (this.currentScene === 'kingdom') {
              return false;
            }
            const doorX = b.doorX !== undefined ? b.doorX : b.x + Math.floor(b.w / 2);
            const doorY = b.doorY !== undefined ? b.doorY : b.y + b.h - 1;
            const isDoor =
              ((x === doorX || (b.w >= 6 && (x === doorX - 1 || x === doorX + 1))) &&
                (y === doorY || y === b.y + b.h - 1));
            if (isDoor) continue;
            return false;
          }
          if (b.kind === 'npc') {
            return false;
          }
          // Sky mounts soar freely over trees, benches, lamps, signs, bushes, flowerbeds & scenic props
          if (rideClass === 'sky') {
            continue;
          }
          return false;
        }
      }

      if (
        this.currentScene === 'town' &&
        (this.rpgOverworld.findRouteTrainerAt(x, y, this) || this.rpgOverworld.findTownCitizenAt(x, y, this))
      ) {
        return false;
      }

      const baseGround = this.map.ground[y * this.map.w + x];
      if (rideClass === 'sky') {
        // Keep the 6 major interactive File Island monuments (Yggdrasil, DigiDex Console, 4 Citadels) solid
        if (this.currentScene === 'digimon' && isDigiMajorStructureTile(x, y)) {
          return false;
        }
        // Soar cleanly over trees, water, waterfalls, lava, cliffs, ledges, fences, hedges, rocks & props
        return true;
      } else if (rideClass === 'surf') {
        if (this.currentScene === 'town' && findOffshoreBoatAtTile(x, y)) {
          return false;
        }
        if (
          override === 'water' ||
          override === 'shallow_water' ||
          baseGround === Tile.WATER ||
          baseGround === Tile.SHALLOW_WATER
        ) {
          return true;
        }
      }
    }

    return false;
  }

  private getEffectiveCollisionMap(): Uint8Array {
    const coll = new Uint8Array(this.map.w * this.map.h);
    for (let y = 0; y < this.map.h; y++) {
      for (let x = 0; x < this.map.w; x++) {
        coll[y * this.map.w + x] = this.isTileWalkable(x, y) ? 0 : 1;
      }
    }
    return coll;
  }

  public stopMovementForEvent() {
    this.path = [];
    this.heldDirs = [];
    this.bufferedDir = null;
    this.pendingTarget = null;
    this.marker = null;
    this.autoWalkArrival = null;
  }

  public setAtmosphere(mode: TownAtmosphere, fromAutoClock = false) {
    this.townAtmosphere = mode;
    if (mode !== 'night' && this.wishingStarTimer > 0) {
      this.wishingStarTimer = 0;
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('town:wishing-star-active', { detail: { active: false } }));
      }
    }
    if (!fromAutoClock) {
      gameStore.setAutoClock(false);
    }
    if (typeof window !== 'undefined') {
      localStorage.setItem('town:atmosphere', mode);
    }
    sfx.setBgmTheme(mode);
    this.initParticles();
    this.wake();
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('town:atmosphere-changed', {
          detail: {
            atmosphere: this.townAtmosphere,
            weather: this.weather,
            lanternEnabled: this.lanternEnabled,
            moonPhase: this.moonPhase,
            autoClock: gameStore.getState().autoClock,
          },
        })
      );
    }
  }

  public toggleLantern(force?: boolean): boolean {
    this.lanternEnabled = typeof force === 'boolean' ? force : !this.lanternEnabled;
    if (typeof window !== 'undefined') {
      localStorage.setItem('town:lantern', String(this.lanternEnabled));
      window.dispatchEvent(
        new CustomEvent('town:night-state-changed', {
          detail: { lanternEnabled: this.lanternEnabled, moonPhase: this.moonPhase },
        })
      );
    }
    sfx.select();
    this.wake();
    return this.lanternEnabled;
  }

  public setMoonPhase(phase: MoonPhaseId): MoonPhaseId {
    this.moonPhase = phase;
    if (typeof window !== 'undefined') {
      localStorage.setItem('town:moonPhase', phase);
      window.dispatchEvent(
        new CustomEvent('town:night-state-changed', {
          detail: { lanternEnabled: this.lanternEnabled, moonPhase: this.moonPhase },
        })
      );
    }
    this.wake();
    return this.moonPhase;
  }

  public cycleMoonPhase(): MoonPhaseId {
    sfx.select();
    return this.setMoonPhase(getNextMoonPhase(this.moonPhase));
  }

  public makeWishingStarWish(): { granted: boolean; rewardText: string } {
    if (this.townAtmosphere !== 'night' || this.wishingStarTimer <= 0) {
      return {
        granted: false,
        rewardText: 'Wait for a shooting star in the night sky before wishing!',
      };
    }

    this.wishingStarTimer = 0;
    this.wishingStarCooldown = 720;
    sfx.heal();
    this.spawnFlyBurst(this.playerPos.x, this.playerPos.y);

    const roll = Math.random();
    let rewardText = '';
    if (roll < 0.45) {
      gameStore.addBagItem('duskball', 1);
      rewardText = '★ Starlight Wish granted! Received 1× Dusk Ball!';
    } else if (roll < 0.8) {
      gameStore.addMoney(60);
      rewardText = '★ Starlight Wish granted! Found ₽60 Starlight Dust!';
    } else {
      gameStore.extendBuff('shinyBoostUntil', 5 * 60 * 1000);
      rewardText = '★ Starlight Wish granted! 5-min Shiny Sparkle Blessing active!';
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('town:wishing-star-active', { detail: { active: false } }));
      window.dispatchEvent(
        new CustomEvent('town:night-state-changed', {
          detail: { lanternEnabled: this.lanternEnabled, moonPhase: this.moonPhase, rewardText },
        })
      );
    }
    this.wake();
    return { granted: true, rewardText };
  }

  public triggerDowsingRadar(): void {
    this.rpgOverworld.triggerDowsingRadar(this);
  }

  public castOrReelFishingRod(): boolean {
    return this.rpgOverworld.castOrReelFishingRod(this);
  }

  public cycleAtmosphere(): TownAtmosphere {
    const next: TownAtmosphere =
      this.townAtmosphere === 'day' ? 'sunset' : this.townAtmosphere === 'sunset' ? 'night' : 'day';
    sfx.select();
    this.setAtmosphere(next);
    return this.townAtmosphere;
  }

  public setWeather(w: TownWeather) {
    this.weather = w;
    if (typeof window !== 'undefined') {
      localStorage.setItem('town:weather', w);
    }
    sfx.select();
    this.initParticles();
    this.wake();
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('town:weather-changed', {
          detail: { weather: this.weather, atmosphere: this.townAtmosphere },
        })
      );
    }
  }

  public cycleWeather(): TownWeather {
    const next: TownWeather =
      this.weather === 'petals' ? 'rain' : this.weather === 'rain' ? 'stars' : 'petals';
    this.setWeather(next);
    return this.weather;
  }

  public harvestBerries() {
    try {
      const STORAGE_KEY = 'critterdex:v1';
      let data: any = { seen: {}, caught: {}, steps: 0, balls: 0, quiz: [] };
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        data = JSON.parse(raw);
      }
      data.balls = (data.balls || 0) + 3;
      data.met = true;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      sfx.heal();
      if (this.callbacks.onBubble) {
        this.callbacks.onBubble(
          'Berry Harvest 🍇',
          `You picked fresh Oran, Sitrus & Cheri berries! +3 Poké Balls added to your bag. Total Poké Balls: ${data.balls} 🎒`
        );
      }
    } catch {
      if (this.callbacks.onBubble) {
        this.callbacks.onBubble('Berry Harvest 🍇', 'You picked some delicious berries! (+3 Poké Balls)');
      }
    }
  }

  public walkToObject(id: string) {
    walkToObjectHelper(this, id);
  }

  public getActiveHeldDir(): Dir | null {
    if (this.heldDirs.length === 0) return null;
    return this.heldDirs[this.heldDirs.length - 1];
  }

  public setDirPressed(dir: Dir, pressed: boolean) {
    if (pressed) {
      if (!this.heldDirs.includes(dir)) {
        this.heldDirs.push(dir);
      } else {
        this.heldDirs = this.heldDirs.filter((d) => d !== dir);
        this.heldDirs.push(dir);
      }
      this.path = [];
      this.pendingTarget = null;
      this.marker = null;
      this.autoWalkArrival = null;

      if (!this.isMoving) {
        this.stepTowards(dir);
      } else {
        this.bufferedDir = dir;
      }
      this.wake();
    } else {
      this.heldDirs = this.heldDirs.filter((d) => d !== dir);
      if (this.bufferedDir === dir) {
        this.bufferedDir = null;
      }
    }
  }

  private canHopLedgeDown(fromX: number, fromY: number): boolean {
    if (this.currentScene !== 'town') return false;
    const ledgeY = fromY + 1;
    const landY = fromY + 2;
    if (fromX < 0 || fromX >= this.map.w || landY >= this.map.h) return false;
    const ov = townConfig.getTileOverride(fromX, ledgeY);
    const isLedge =
      ov === 'ledge' ||
      ((ov === null || ov === undefined) &&
        this.map.ground[ledgeY * this.map.w + fromX] === Tile.LEDGE);
    if (!isLedge) return false;
    return this.canWalk(fromX, landY);
  }

  private stepTowards(dir: Dir) {
    this.playerDir = dir;
    const next = {
      x: this.playerPos.x + DIRS[dir].x,
      y: this.playerPos.y + DIRS[dir].y,
    };

    if (this.canWalk(next.x, next.y)) {
      this.isJumpingLedge = false;
      this.onPlayerStepStart(next);
      this.playerTarget = next;
      this.isMoving = true;
      this.moveProgress = 0;
      this.wake();
    } else if (dir === 'down' && this.canHopLedgeDown(this.playerPos.x, this.playerPos.y)) {
      const hopDest = { x: this.playerPos.x, y: this.playerPos.y + 2 };
      this.onPlayerStepStart(hopDest);
      this.playerTarget = hopDest;
      this.isMoving = true;
      this.isJumpingLedge = true;
      this.moveProgress = 0;
      sfx.select();
      this.wake();
    } else {
      this.isMoving = false;
      this.isJumpingLedge = false;
      this.moveProgress = 0;
      const now = performance.now();
      if (now - this.lastBumpTime > 300) {
        sfx.bump();
        this.lastBumpTime = now;
      }
      this.wake();
    }
  }

  public queueMove(dir: Dir) {
    this.path = []; // cancel auto path
    this.pendingTarget = null;
    this.marker = null;
    this.autoWalkArrival = null;
    this.playerDir = dir;

    if (this.isMoving) {
      this.bufferedDir = dir;
      return;
    }

    this.stepTowards(dir);
  }

  canWalk(x: number, y: number): boolean {
    if (this.currentScene === 'home') {
      if (this.homeFloor === '2F') {
        if (x < 0 || x >= HOME2F_COLS || y < 0 || y >= HOME2F_ROWS) return false;
        return HOME2F_COLLISION[y * HOME2F_COLS + x] === 0;
      }
      return isHomeWalkable(x, y);
    }
    if (this.currentScene === 'dev') {
      if (x < 0 || x >= DEV_COLS || y < 0 || y >= DEV_ROWS) return false;
      return DEV_COLLISION[y * DEV_COLS + x] === 0;
    }
    if (this.currentScene === 'lab') {
      if (x < 0 || x >= LAB_COLS || y < 0 || y >= LAB_ROWS) return false;
      return LAB_COLLISION[y * LAB_COLS + x] === 0;
    }
    if (this.currentScene === 'arcade') {
      if (x < 0 || x >= ARCADE_COLS || y < 0 || y >= ARCADE_ROWS) return false;
      return ARCADE_COLLISION[y * ARCADE_COLS + x] === 0;
    }
    if (this.currentScene === 'reception') {
      if (x < 0 || x >= RECEPTION_COLS || y < 0 || y >= RECEPTION_ROWS) return false;
      return RECEPTION_COLLISION[y * RECEPTION_COLS + x] === 0;
    }
    if (this.currentScene === 'mart') {
      if (x < 0 || x >= MART_COLS || y < 0 || y >= MART_ROWS) return false;
      return MART_COLLISION[y * MART_COLS + x] === 0;
    }
    if (this.currentScene === 'tower') {
      if (this.towerRoom === 'lounge') {
        if (x < 0 || x >= TOWER_LOUNGE_COLS || y < 0 || y >= TOWER_LOUNGE_ROWS) return false;
        return TOWER_LOUNGE_COLLISION[y * TOWER_LOUNGE_COLS + x] === 0;
      }
      if (x < 0 || x >= TOWER_COLS || y < 0 || y >= TOWER_ROWS) return false;
      return TOWER_COLLISION[y * TOWER_COLS + x] === 0;
    }
    if (this.currentScene === 'cafe') {
      if (x < 0 || x >= CAFE_COLS || y < 0 || y >= CAFE_ROWS) return false;
      return CAFE_COLLISION[y * CAFE_COLS + x] === 0;
    }
    if (this.currentScene === 'arena') {
      if (x < 0 || x >= ARENA_COLS || y < 0 || y >= ARENA_ROWS) return false;
      return ARENA_COLLISION[y * ARENA_COLS + x] === 0;
    }
    if (this.currentScene === 'garden') {
      if (x < 0 || x >= GARDEN_COLS || y < 0 || y >= GARDEN_ROWS) return false;
      return GARDEN_COLLISION[y * GARDEN_COLS + x] === 0;
    }
    if (this.currentScene === 'contest') {
      if (x < 0 || x >= CONTEST_COLS || y < 0 || y >= CONTEST_ROWS) return false;
      return CONTEST_COLLISION[y * CONTEST_COLS + x] === 0;
    }
    if (this.currentScene === 'neighbour') {
      if (x < 0 || x >= NEIGHBOUR_COLS || y < 0 || y >= NEIGHBOUR_ROWS) return false;
      return NEIGHBOUR_COLLISION[y * NEIGHBOUR_COLS + x] === 0;
    }
    if (this.currentScene === 'lighthouse') {
      if (x < 0 || x >= LIGHTHOUSE_COLS || y < 0 || y >= LIGHTHOUSE_ROWS) return false;
      return LIGHTHOUSE_COLLISION[y * LIGHTHOUSE_COLS + x] === 0;
    }
    if (this.currentScene === 'boathouse') {
      if (x < 0 || x >= BOATHOUSE_COLS || y < 0 || y >= BOATHOUSE_ROWS) return false;
      return BOATHOUSE_COLLISION[y * BOATHOUSE_COLS + x] === 0;
    }
    if (this.currentScene === 'forge') {
      if (x < 0 || x >= EMBER_FORGE_COLS || y < 0 || y >= EMBER_FORGE_ROWS) return false;
      return EMBER_FORGE_COLLISION[y * EMBER_FORGE_COLS + x] === 0;
    }
    if (this.currentScene === 'shrine') {
      if (x < 0 || x >= SHRINE_COLS || y < 0 || y >= SHRINE_ROWS) return false;
      return SHRINE_COLLISION[y * SHRINE_COLS + x] === 0;
    }
    if (this.currentScene === 'spear-pillar') {
      if (x < 0 || x >= SPEAR_PILLAR_COLS || y < 0 || y >= SPEAR_PILLAR_ROWS) return false;
      return SPEAR_PILLAR_COLLISION[y * SPEAR_PILLAR_COLS + x] === 0;
    }
    if (this.currentScene === 'whirl-isles') {
      if (x < 0 || x >= WHIRL_ISLES_COLS || y < 0 || y >= WHIRL_ISLES_ROWS) return false;
      return WHIRL_ISLES_COLLISION[y * WHIRL_ISLES_COLS + x] === 0;
    }
    if (this.currentScene === 'surf-shack') {
      if (x < 0 || x >= SURF_SHACK_COLS || y < 0 || y >= SURF_SHACK_ROWS) return false;
      return SURF_SHACK_COLLISION[y * SURF_SHACK_COLS + x] === 0;
    }
    if (this.currentScene === 'dark-cathedral') {
      if (x < 0 || x >= CATHEDRAL_COLS || y < 0 || y >= CATHEDRAL_ROWS) return false;
      return CATHEDRAL_COLLISION[y * CATHEDRAL_COLS + x] === 0;
    }
    if (this.currentScene === 'dark-forge') {
      if (x < 0 || x >= FORGE_COLS || y < 0 || y >= FORGE_ROWS) return false;
      return FORGE_COLLISION[y * FORGE_COLS + x] === 0;
    }
    if (this.currentScene === 'dark-manor') {
      if (x < 0 || x >= MANOR_COLS || y < 0 || y >= MANOR_ROWS) return false;
      return MANOR_COLLISION[y * MANOR_COLS + x] === 0;
    }
    if (this.currentScene === 'dark-vault') {
      if (x < 0 || x >= VAULT_COLS || y < 0 || y >= VAULT_ROWS) return false;
      return VAULT_COLLISION[y * VAULT_COLS + x] === 0;
    }
    const kingdomCfg = getKingdomInteriorConfig(this.currentScene);
    if (kingdomCfg) {
      if (x < 0 || x >= kingdomCfg.cols || y < 0 || y >= kingdomCfg.rows) return false;
      return kingdomCfg.collision[y * kingdomCfg.cols + x] === 0;
    }
    const harbourCfg = getHarbourInteriorConfig(this.currentScene);
    if (harbourCfg) {
      if (x < 0 || x >= harbourCfg.cols || y < 0 || y >= harbourCfg.rows) return false;
      return harbourCfg.collision[y * harbourCfg.cols + x] === 0;
    }
    const skyCfg = getSkyInteriorConfig(this.currentScene);
    if (skyCfg) {
      if (x < 0 || x >= skyCfg.cols || y < 0 || y >= skyCfg.rows) return false;
      return skyCfg.collision[y * skyCfg.cols + x] === 0;
    }
    const digiCfg = getDigiInteriorConfig(this.currentScene);
    if (digiCfg) {
      if (x < 0 || x >= digiCfg.cols || y < 0 || y >= digiCfg.rows) return false;
      return digiCfg.collision[y * digiCfg.cols + x] === 0;
    }
    return this.isTileWalkable(x, y);
  }

  private update(dt: number) {
    this.tick++;
    if (this.vistaCamera) {
      const alpha = Math.min(1, dt * 5.5);
      this.zoom += (this.vistaCamera.targetZoom - this.zoom) * alpha;
      this.vistaCamera.curOffsetX += (this.vistaCamera.offsetX - this.vistaCamera.curOffsetX) * alpha;
      this.vistaCamera.curOffsetY += (this.vistaCamera.offsetY - this.vistaCamera.curOffsetY) * alpha;
      if (
        Math.abs(this.vistaCamera.targetZoom - this.zoom) > 0.004 ||
        Math.abs(this.vistaCamera.offsetX - this.vistaCamera.curOffsetX) > 0.5 ||
        Math.abs(this.vistaCamera.offsetY - this.vistaCamera.curOffsetY) > 0.5
      ) {
        this.wake();
      }
    }
    if (this.currentScene === 'sky-castle') {
      skyEvents.tick();
      if (this.tick % 6 === 0) {
        skyAmbience.update(this.playerPos.x, this.playerPos.y, true, skyEvents.isGoldenGustActive());
      }
      if (this.skyPanorama?.active) {
        this.skyPanorama.elapsed += dt;
        const segDur = 3.2;
        const totalDur = SKY_PANORAMA_WAYPOINTS.length * segDur;
        if (this.skyPanorama.elapsed >= totalDur) {
          this.stopSkyPanorama();
          window.dispatchEvent(
            new CustomEvent('town:editor-toast', { detail: '📸 Sky Castle Panorama Tour complete!' })
          );
        } else {
          const idx = Math.min(SKY_PANORAMA_WAYPOINTS.length - 1, Math.floor(this.skyPanorama.elapsed / segDur));
          const nxt = (idx + 1) % SKY_PANORAMA_WAYPOINTS.length;
          const u = (this.skyPanorama.elapsed - idx * segDur) / segDur;
          const smooth = u * u * (3 - 2 * u);
          const a = SKY_PANORAMA_WAYPOINTS[idx];
          const b = SKY_PANORAMA_WAYPOINTS[nxt];
          const tx = ((a.x + (b.x - a.x) * smooth) + 0.5) * TILE_SIZE;
          const ty = ((a.y + (b.y - a.y) * smooth) + 0.5) * TILE_SIZE;
          const lerpAlpha = Math.min(1, dt * 4.5);
          this.skyPanorama.camX += (tx - this.skyPanorama.camX) * lerpAlpha;
          this.skyPanorama.camY += (ty - this.skyPanorama.camY) * lerpAlpha;
          const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
          const targetPanoZoom = Math.max(0.75 * dpr, Math.min(2.1 * dpr, this.defaultZoom * 0.62));
          this.zoom += (targetPanoZoom - this.zoom) * Math.min(1, dt * 3.5);
          this.wake();
        }
      }
    } else {
      skyAmbience.stop();
      if (this.skyPanorama?.active) {
        this.stopSkyPanorama(true);
      }
    }
    if (this.currentScene === 'kingdom') {
      kingdomEvents.tick();
    }
    if (this.rpgOverworld.isFishing()) {
      this.wake();
    }
    if (this.isMoving) {
      this.followerWalkTick++;
    }
    if (this.lucarioAttackTick > 0) {
      this.lucarioAttackTick--;
    }
    if (this.mewtwoAttackTick > 0) {
      this.mewtwoAttackTick--;
    }
    if (this.rayquazaAttackTick > 0) {
      this.rayquazaAttackTick--;
    }
    if (this.arceusAttackTick > 0) {
      this.arceusAttackTick--;
    }
    if (this.reshiramAttackTick > 0) {
      this.reshiramAttackTick--;
    }
    if (this.zekromAttackTick > 0) {
      this.zekromAttackTick--;
    }
    if (this.giratinaAttackTick > 0) {
      this.giratinaAttackTick--;
    }
    if (this.palkiaAttackTick > 0) {
      this.palkiaAttackTick--;
    }
    if (this.dialgaAttackTick > 0) {
      this.dialgaAttackTick--;
    }
    if (this.necrozmaAttackTick > 0) {
      this.necrozmaAttackTick--;
    }
    if (this.lunalaAttackTick > 0) {
      this.lunalaAttackTick--;
    }
    if (this.solgaleoAttackTick > 0) {
      this.solgaleoAttackTick--;
    }
    if (this.garchompAttackTick > 0) {
      this.garchompAttackTick--;
    }
    if (this.groudonAttackTick > 0) {
      this.groudonAttackTick--;
    }
    if (this.kyogreAttackTick > 0) {
      this.kyogreAttackTick--;
    }
    if (this.tyranitarAttackTick > 0) {
      this.tyranitarAttackTick--;
    }
    if (this.gyaradosAttackTick > 0) {
      this.gyaradosAttackTick--;
    }
    if (this.snorlaxAttackTick > 0) {
      this.snorlaxAttackTick--;
    }
    if (this.samurottAttackTick > 0) {
      this.samurottAttackTick--;
    }
    if (this.empoleonAttackTick > 0) {
      this.empoleonAttackTick--;
    }
    if (this.regigigasAttackTick > 0) {
      this.regigigasAttackTick--;
    }
    if (this.koraidonAttackTick > 0) {
      this.koraidonAttackTick--;
    }
    if (this.eternatusAttackTick > 0) {
      this.eternatusAttackTick--;
    }
    if (this.urshifuAttackTick > 0) {
      this.urshifuAttackTick--;
    }
    if (this.darkraiAttackTick > 0) {
      this.darkraiAttackTick--;
    }
    if (this.latiosAttackTick > 0) {
      this.latiosAttackTick--;
    }
    if (this.latiasAttackTick > 0) {
      this.latiasAttackTick--;
    }
    this.rpgOverworld.tick(this);
    if (this.charizardAttackTick > 0) {
      this.charizardAttackTick--;
    }
    if (this.gardevoirAttackTick > 0) {
      this.gardevoirAttackTick--;
    }
    if (this.celebiAttackTick > 0) {
      this.celebiAttackTick--;
    }
    if (this.lugiaAttackTick > 0) {
      this.lugiaAttackTick--;
    }
    if (this.archaludonAttackTick > 0) {
      this.archaludonAttackTick--;
    }
    if (this.gougingfireAttackTick > 0) {
      this.gougingfireAttackTick--;
    }
    if (this.greattuskAttackTick > 0) {
      this.greattuskAttackTick--;
    }
    if (this.kyuremAttackTick > 0) {
      this.kyuremAttackTick--;
    }
    if (this.salamenceAttackTick > 0) {
      this.salamenceAttackTick--;
    }

    const buildings = townConfig.getBuildings();
    if (this.currentScene === 'digimon' || buildings.some((b) => b.kind === 'digimon' && !b.hidden)) {
      const halfViewTilesX = Math.ceil((this.canvas.width / Math.max(0.1, this.zoom)) / (2 * TILE_SIZE)) + 10;
      const halfViewTilesY = Math.ceil((this.canvas.height / Math.max(0.1, this.zoom)) / (2 * TILE_SIZE)) + 10;
      const camTileX = this.cameraX / TILE_SIZE;
      const camTileY = this.cameraY / TILE_SIZE;
      const patrolMoving = this.digimonPatrol.update(
        dt,
        buildings,
        this.playerPos.x,
        this.playerPos.y,
        Boolean(this.editor?.isEnabled()),
        (tx, ty) => this.checkTileWalkableOnFoot(tx, ty, true),
        this.currentScene,
        {
          minTileX: camTileX - halfViewTilesX,
          maxTileX: camTileX + halfViewTilesX,
          minTileY: camTileY - halfViewTilesY,
          maxTileY: camTileY + halfViewTilesY,
        }
      );
      if (patrolMoving) {
        this.wake();
      }
    }

    // Update tile-aware local wandering for Character NPCs & Overworld Route Trainers!
    const wanderActors: NpcWanderActorInput[] = [];
    for (const b of buildings) {
      if (!isWanderingHumanNpc(b)) continue;
      wanderActors.push({
        id: b.id,
        anchorX: b.x,
        anchorY: b.y,
        defaultDir: orientationToDir(b.orientation),
        behavior: b.behavior ?? 'patrol_small',
        radius: 2,
      });
    }
    if (this.currentScene === 'town') {
      const alertFrozen = this.rpgOverworld.hasActiveAlert();
      for (const tr of ROUTE_TRAINERS) {
        wanderActors.push({
          id: `route_trainer:${tr.id}`,
          anchorX: tr.x,
          anchorY: tr.y,
          defaultDir: tr.facing,
          behavior: 'patrol_small',
          radius: 2,
          frozen: alertFrozen,
        });
      }
      for (const citizen of TOWN_CITIZENS) {
        wanderActors.push({
          id: `town_citizen:${citizen.id}`,
          anchorX: citizen.x,
          anchorY: citizen.y,
          defaultDir: citizen.facing,
          behavior: 'patrol_small',
          radius: 2,
          frozen: alertFrozen,
        });
      }
    }
    if (wanderActors.length > 0) {
      const npcMoved = this.npcWander.update(
        dt,
        wanderActors,
        this.playerPos.x,
        this.playerPos.y,
        Boolean(this.editor?.isEnabled()),
        (tx, ty) =>
          this.checkTileWalkableOnFoot(tx, ty, true) &&
          !this.map.doors.has(ty * this.map.w + tx)
      );
      if (npcMoved) {
        this.wake();
      }
    }

    // Update dynamic weather particles & nocturnal shooting stars
    const totalW = this.map.w * TILE_SIZE;
    const totalH = this.map.h * TILE_SIZE;

    if (this.wishingStarCooldown > 0) this.wishingStarCooldown--;
    if (this.wishingStarTimer > 0) {
      this.wishingStarTimer--;
      if (this.wishingStarTimer === 0 && typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('town:wishing-star-active', { detail: { active: false } }));
      }
    }

    if (this.weather === 'stars' || this.townAtmosphere === 'night') {
      const meteorRateMult = this.townAtmosphere === 'night'
        ? getMoonPhaseProfile(this.moonPhase).meteorRateMult
        : 1;
      const interval = this.weather === 'stars'
        ? 160
        : Math.max(140, Math.round(290 / meteorRateMult));
      if (this.tick % interval === 0 && Math.random() < 0.85) {
        const halfViewW = (this.canvas.width / this.zoom) / 2;
        const halfViewH = (this.canvas.height / this.zoom) / 2;
        const viewW = halfViewW * 2;
        const viewH = halfViewH * 2;
        const spawnX = Math.max(
          24,
          Math.min(totalW - 24, this.cameraX - halfViewW + Math.random() * viewW)
        );
        const spawnY = Math.max(
          16,
          Math.min(totalH * 0.85, this.cameraY - halfViewH + Math.random() * (viewH * 0.45))
        );
        this.particles.push({
          x: spawnX,
          y: spawnY,
          vx: -6.5,
          vy: 4.2,
          size: 2,
          len: 26,
          alpha: 0.95,
          color: '#ffffff',
          type: 'meteor',
          life: 0,
          maxLife: 35,
        });

        if (
          this.townAtmosphere === 'night' &&
          this.currentScene === 'town' &&
          this.wishingStarCooldown <= 0 &&
          this.wishingStarTimer <= 0
        ) {
          this.wishingStarTimer = 360;
          if (typeof window !== 'undefined') {
            window.dispatchEvent(
              new CustomEvent('town:wishing-star-active', {
                detail: { active: true, moonPhase: this.moonPhase },
              })
            );
          }
        }
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      if (p.type === 'meteor') {
        p.x += p.vx;
        p.y += p.vy;
        p.life = (p.life || 0) + 1;
        p.alpha = Math.max(0, 0.95 * (1 - p.life / (p.maxLife || 35)));
        if (p.life >= (p.maxLife || 35)) {
          this.particles.splice(i, 1);
        }
        continue;
      }

      if (p.type === 'ripple') {
        p.life = (p.life || 0) + 1;
        p.size += 0.35;
        p.alpha = Math.max(0, 0.5 * (1 - p.life / (p.maxLife || 14)));
        if (p.life >= (p.maxLife || 14)) {
          this.particles.splice(i, 1);
        }
        continue;
      }

      if (p.type === 'petal' || p.type === 'leaf') {
        p.x += p.vx + Math.sin(this.tick * (p.swaySpeed || 0.03) + (p.sway || 0)) * 0.55;
        p.y += p.vy;
        if (p.x > totalW) p.x = 0;
        if (p.y > totalH) p.y = 0;
      } else if (p.type === 'raindrop') {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y > totalH || p.x < 0) {
          // 8% chance to spawn water ripple on landing
          if (Math.random() < 0.08 && this.particles.length < 85) {
            this.particles.push({
              x: p.x,
              y: p.y > totalH ? totalH - 4 : p.y,
              vx: 0,
              vy: 0,
              size: 1.5,
              alpha: 0.5,
              color: 'rgba(180, 220, 255, 0.6)',
              type: 'ripple',
              life: 0,
              maxLife: 14,
            });
          }
          p.y = -10;
          p.x = Math.random() * (totalW + 60);
        }
      } else if (p.type === 'star') {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = totalW;
        if (p.y < 0) p.y = totalH;
      }
    }

    // Update fireflies (night only)
    if (this.townAtmosphere === 'night') {
      for (const f of this.fireflies) {
        f.vx += (Math.random() - 0.5) * 0.08;
        f.vy += (Math.random() - 0.5) * 0.08;
        f.vx = Math.max(-0.4, Math.min(0.4, f.vx));
        f.vy = Math.max(-0.4, Math.min(0.4, f.vy));
        f.x += f.vx;
        f.y += f.vy;
        if (f.x < 0) f.x = totalW;
        if (f.x > totalW) f.x = 0;
        if (f.y < 0) f.y = totalH;
        if (f.y > totalH) f.y = 0;
      }
    }

    // Update signature move particles & camera shake
    if (this.cameraShakeTime > 0) this.cameraShakeTime--;
    if (this.followerEmoteTime > 0) this.followerEmoteTime--;
    for (let i = this.moveParticles.length - 1; i >= 0; i--) {
      const p = this.moveParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.life++;
      p.alpha = Math.max(0, 0.95 * (1 - p.life / p.maxLife));
      if (p.life >= p.maxLife) {
        this.moveParticles.splice(i, 1);
      }
    }

    if (this.isMoving) {
      const rideClass = this.isRidingPokemon ? this.getRideClass() : null;
      const baseSpeed = this.isRidingPokemon
        ? rideClass === 'charge'
          ? 14.5
          : rideClass === 'sky'
            ? 14.2
            : 13.5 // Fast Poké Ride velocity!
        : this.isBikeActive
          ? 12.1
          : this.isShiftHeld
            ? 8.8
            : 5.5; // tiles per second (Shift = running shoes, Bike = Mach bike!)
      const hasSpeedBuff =
        this.coffeeBoostTimer > 0 || (gameStore.getState().activeBuffs.speedBoostUntil || 0) > Date.now();
      const gustMult =
        this.currentScene === 'sky-castle' && skyEvents.isGoldenGustActive()
          ? 1.28
          : this.currentScene === 'kingdom' && kingdomEvents.isParadeActive()
            ? 1.18
            : 1.0;
      const speed = (this.isJumpingLedge
        ? 3.8
        : hasSpeedBuff
          ? baseSpeed * 1.45
          : baseSpeed) * gustMult;
      this.moveProgress += dt * speed;

      // Emit footstep / tire dust puffs or Poké Ride elemental trails when moving
      if ((this.isShiftHeld || this.isBikeActive || this.isRidingPokemon || hasSpeedBuff) && this.tick % (this.isRidingPokemon ? 3 : this.isBikeActive ? 3 : 5) === 0) {
        const curDrawX = (this.playerPos.x + (this.playerTarget.x - this.playerPos.x) * this.moveProgress) * TILE_SIZE;
        const curDrawY = (this.playerPos.y + (this.playerTarget.y - this.playerPos.y) * this.moveProgress) * TILE_SIZE;
        if (this.isRidingPokemon) {
          this.spawnRideTrailFX(curDrawX, curDrawY);
        } else {
          this.spawnDustPuff(curDrawX, curDrawY);
        }
      }

      if (this.moveProgress >= 1) {
        const wasJumpingLedge = this.isJumpingLedge;
        this.isJumpingLedge = false;
        this.playerPos = { ...this.playerTarget };
        this.persistPlayerPosition();
        if (this.activeFollower) {
          this.followerPos = { ...this.followerTarget };
        }
        this.stepCount++;
        sfx.step();
        if (wasJumpingLedge) {
          for (let i = 0; i < 3; i++) {
            this.spawnDustPuff(this.playerPos.x * TILE_SIZE, this.playerPos.y * TILE_SIZE);
          }
        }

        // Check tile triggers
        const prevScene = this.currentScene;
        const prevFloor = this.homeFloor;
        const prevTowerRoom = this.towerRoom;
        this.onStepComplete();
        if (this.currentScene !== prevScene || this.homeFloor !== prevFloor || this.towerRoom !== prevTowerRoom) {
          this.heldDirs = [];
          this.bufferedDir = null;
          this.isMoving = false;
          this.moveProgress = 0;
          return;
        }

        // If path is complete, clear marker and trigger pending interaction
        if (this.path.length > 0) {
          const nextStep = this.path.shift()!;
          const dx = nextStep.x - this.playerPos.x;
          const dy = nextStep.y - this.playerPos.y;

          if (dx === 1) this.playerDir = 'right';
          else if (dx === -1) this.playerDir = 'left';
          else if (dy === 1) this.playerDir = 'down';
          else if (dy === -1) this.playerDir = 'up';

          this.onPlayerStepStart(nextStep);
          this.playerTarget = nextStep;
          this.moveProgress = Math.max(0, this.moveProgress - 1);
          this.isMoving = true;
        } else {
          this.marker = null;
          if (
            this.autoWalkArrival &&
            this.playerPos.x === this.autoWalkArrival.x &&
            this.playerPos.y === this.autoWalkArrival.y
          ) {
            const arrived = this.autoWalkArrival;
            this.autoWalkArrival = null;
            sfx.confirm();
            if (typeof window !== 'undefined') {
              window.dispatchEvent(new CustomEvent('town:autowalk-arrived', { detail: arrived }));
            }
          }
          if (this.pendingTarget) {
            const t = this.pendingTarget;
            this.pendingTarget = null;
            this.triggerPendingTarget(t);
          }

          // Check if WASD key is held or if a direction was buffered
          const nextDir = this.bufferedDir || this.getActiveHeldDir();
          this.bufferedDir = null;

          if (nextDir) {
            this.playerDir = nextDir;
            const next = {
              x: this.playerPos.x + DIRS[nextDir].x,
              y: this.playerPos.y + DIRS[nextDir].y,
            };

            if (this.canWalk(next.x, next.y)) {
              this.isJumpingLedge = false;
              this.onPlayerStepStart(next);
              this.playerTarget = next;
              this.moveProgress = Math.max(0, this.moveProgress - 1);
              this.isMoving = true;
            } else if (nextDir === 'down' && this.canHopLedgeDown(this.playerPos.x, this.playerPos.y)) {
              const hopDest = { x: this.playerPos.x, y: this.playerPos.y + 2 };
              this.onPlayerStepStart(hopDest);
              this.playerTarget = hopDest;
              this.moveProgress = Math.max(0, this.moveProgress - 1);
              this.isMoving = true;
              this.isJumpingLedge = true;
              sfx.select();
            } else {
              this.isMoving = false;
              this.moveProgress = 0;
              const now = performance.now();
              if (now - this.lastBumpTime > 300) {
                sfx.bump();
                this.lastBumpTime = now;
              }
            }
          } else {
            this.isMoving = false;
            this.moveProgress = 0;
          }
        }
      }
    } else if (this.path.length > 0) {
      const nextStep = this.path.shift()!;
      const dx = nextStep.x - this.playerPos.x;
      const dy = nextStep.y - this.playerPos.y;

      if (dx === 1) this.playerDir = 'right';
      else if (dx === -1) this.playerDir = 'left';
      else if (dy === 1) this.playerDir = 'down';
      else if (dy === -1) this.playerDir = 'up';

      this.onPlayerStepStart(nextStep);
      this.playerTarget = nextStep;
      this.isMoving = true;
      this.moveProgress = 0;
    } else if (this.heldDirs.length > 0) {
      const activeDir = this.getActiveHeldDir();
      if (activeDir) {
        this.stepTowards(activeDir);
      }
    }

    if (this.coffeeBoostTimer > 0) {
      this.coffeeBoostTimer = Math.max(0, this.coffeeBoostTimer - dt);
    }

    if (this.tick % 12 === 0 && typeof window !== 'undefined') {
      const res = findActiveResonanceHelper(this);
      const nextKey = res ? `${res.id}:${res.followerId}:${res.nearbyId}` : '';
      if (nextKey !== this.lastResonanceKey) {
        this.lastResonanceKey = nextKey;
        window.dispatchEvent(new CustomEvent('town:resonance-available', { detail: res }));
      }
    }

    // Update dust puff particles
    for (let i = this.dustPuffs.length - 1; i >= 0; i--) {
      const p = this.dustPuffs[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life += dt;
      p.alpha = Math.max(0, 1 - p.life / p.maxLife);
      if (p.life >= p.maxLife) {
        this.dustPuffs.splice(i, 1);
      }
    }

    // Update fly burst particles
    for (let i = this.flyBurstParticles.length - 1; i >= 0; i--) {
      const p = this.flyBurstParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.life += dt;
      p.alpha = Math.max(0, 1 - p.life / p.maxLife);
      if (p.life >= p.maxLife) {
        this.flyBurstParticles.splice(i, 1);
      }
    }
  }

  spawnDustPuff(x: number, y: number) {
    const count = this.isBikeActive ? 2 : 1;
    for (let i = 0; i < count; i++) {
      let ox = 8;
      let oy = 14;
      let vx = (Math.random() - 0.5) * 0.4;
      let vy = -0.2 - Math.random() * 0.3;
      if (this.playerDir === 'left') {
        ox = 14 + Math.random() * 2;
        vx = 0.5 + Math.random() * 0.5;
      } else if (this.playerDir === 'right') {
        ox = 2 - Math.random() * 2;
        vx = -0.5 - Math.random() * 0.5;
      } else if (this.playerDir === 'up') {
        oy = 15;
        vy = 0.3 + Math.random() * 0.4;
      } else if (this.playerDir === 'down') {
        oy = 12;
        vy = -0.3 - Math.random() * 0.4;
      }
      this.dustPuffs.push({
        x: x + ox,
        y: y + oy,
        vx,
        vy,
        size: 2 + Math.random() * 2,
        alpha: 0.8,
        life: 0,
        maxLife: 0.35 + Math.random() * 0.15,
      });
    }
  }

  public spawnFlyBurst(tileX: number, tileY: number) {
    const cx = (tileX + 0.5) * TILE_SIZE;
    const cy = (tileY + 0.5) * TILE_SIZE;
    const colors = ['#38bdf8', '#7dd3fc', '#ffffff', '#bae6fd', '#0284c7'];
    for (let i = 0; i < 30; i++) {
      const angle = (i / 30) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
      const speed = 1.2 + Math.random() * 2.8;
      this.flyBurstParticles.push({
        x: cx + Math.cos(angle) * 3,
        y: cy + Math.sin(angle) * 3,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 1.5 + Math.random() * 2,
        alpha: 1,
        color: colors[i % colors.length],
        life: 0,
        maxLife: 0.55 + Math.random() * 0.25,
      });
    }
  }

  public activateCoffeeBoost(durationSec = 30) {
    this.coffeeBoostTimer = durationSec;
    sfx.confirm();
    const curDrawX = this.playerPos.x * TILE_SIZE;
    const curDrawY = this.playerPos.y * TILE_SIZE;
    for (let i = 0; i < 8; i++) {
      this.spawnDustPuff(curDrawX, curDrawY);
    }
    window.dispatchEvent(new CustomEvent('town:lucky-egg-boost', { detail: { duration: durationSec } }));
    if (this.callbacks.onBubble) {
      this.callbacks.onBubble(
        '🥚 Lucky Egg Turbo Buff Active!',
        `Chansey's Lucky Egg has filled you with boundless energy! Character movement speed is boosted by +50% for ${durationSec} seconds. Enjoy exploring Zulfan's Portfolio Town!`
      );
    }
  }

  private drawMachBike(
    ctx: CanvasRenderingContext2D,
    dir: Dir,
    x: number,
    y: number,
    tick: number,
    isMoving: boolean
  ) {
    ctx.save();
    const frameColor = '#e11d48';
    const frameHighlight = '#fda4af';
    const chromeColor = '#cbd5e1';
    const tireColor = '#0f172a';
    const rimColor = '#64748b';
    const pedalColor = '#facc15';

    if (dir === 'left' || dir === 'right') {
      const isLeft = dir === 'left';
      const frontWheelX = isLeft ? x + 1 : x + 12;
      const rearWheelX = isLeft ? x + 12 : x + 1;
      const wheelY = y + 11;

      // 1. Wheels
      ctx.fillStyle = tireColor;
      ctx.fillRect(rearWheelX, wheelY, 4, 4);
      ctx.fillRect(frontWheelX, wheelY, 4, 4);

      ctx.fillStyle = rimColor;
      ctx.fillRect(rearWheelX + 1, wheelY + 1, 2, 2);
      ctx.fillRect(frontWheelX + 1, wheelY + 1, 2, 2);

      // Rotating spokes
      if (isMoving) {
        ctx.fillStyle = chromeColor;
        const spokeTick = Math.floor(tick / 2) % 2;
        if (spokeTick === 0) {
          ctx.fillRect(rearWheelX + 1, wheelY + 1, 1, 2);
          ctx.fillRect(frontWheelX + 1, wheelY + 1, 1, 2);
        } else {
          ctx.fillRect(rearWheelX + 1, wheelY + 2, 2, 1);
          ctx.fillRect(frontWheelX + 1, wheelY + 2, 2, 1);
        }
      }

      // 2. Bike Frame
      ctx.fillStyle = frameColor;
      const midX = isLeft ? x + 7 : x + 6;
      ctx.fillRect(midX, y + 12, 3, 2);
      if (isLeft) {
        ctx.fillRect(x + 9, y + 12, 3, 1);
        ctx.fillRect(x + 5, y + 9, 3, 3);
        ctx.fillRect(x + 8, y + 8, 2, 4);
        ctx.fillRect(x + 4, y + 8, 4, 2);
        ctx.fillRect(x + 2, y + 9, 2, 3);
      } else {
        ctx.fillRect(x + 4, y + 12, 3, 1);
        ctx.fillRect(x + 8, y + 9, 3, 3);
        ctx.fillRect(x + 6, y + 8, 2, 4);
        ctx.fillRect(x + 8, y + 8, 4, 2);
        ctx.fillRect(x + 12, y + 9, 2, 3);
      }

      // Frame highlight
      ctx.fillStyle = frameHighlight;
      ctx.fillRect(isLeft ? x + 5 : x + 9, y + 8, 2, 1);

      // 3. Handlebars
      ctx.fillStyle = chromeColor;
      const hbX = isLeft ? x + 3 : x + 11;
      ctx.fillRect(hbX, y + 6, 2, 2);
      ctx.fillStyle = '#334155';
      ctx.fillRect(isLeft ? x + 2 : x + 12, y + 6, 1, 2);

      // 4. Saddle / Seat
      ctx.fillStyle = '#1e293b';
      const saddleX = isLeft ? x + 8 : x + 5;
      ctx.fillRect(saddleX, y + 7, 3, 2);

      // 5. Pedals
      ctx.fillStyle = pedalColor;
      const pedalAngle = isMoving ? tick * 0.4 : 0;
      const pedX = Math.round(midX + 1 + Math.cos(pedalAngle) * 2);
      const pedY = Math.round(y + 12 + Math.sin(pedalAngle) * 2);
      ctx.fillRect(pedX, pedY, 2, 1.5);
    } else if (dir === 'down') {
      // Facing Down
      ctx.fillStyle = chromeColor;
      ctx.fillRect(x + 4, y + 7, 8, 2);
      ctx.fillStyle = '#334155';
      ctx.fillRect(x + 3, y + 7, 1, 2);
      ctx.fillRect(x + 12, y + 7, 1, 2);

      ctx.fillStyle = frameColor;
      ctx.fillRect(x + 7, y + 8, 2, 4);

      ctx.fillStyle = tireColor;
      ctx.fillRect(x + 7, y + 11, 2, 5);
      ctx.fillStyle = rimColor;
      ctx.fillRect(x + 7.5, y + 12, 1, 3);

      ctx.fillStyle = pedalColor;
      const pedTick = tick % 8 < 4;
      ctx.fillRect(x + 4, y + 13 + (pedTick ? 0 : 1), 2, 1);
      ctx.fillRect(x + 10, y + 13 + (pedTick ? 1 : 0), 2, 1);
    } else {
      // Facing Up
      ctx.fillStyle = tireColor;
      ctx.fillRect(x + 7, y + 11, 2, 5);
      ctx.fillStyle = rimColor;
      ctx.fillRect(x + 7.5, y + 12, 1, 3);

      ctx.fillStyle = frameColor;
      ctx.fillRect(x + 7, y + 8, 2, 4);

      ctx.fillStyle = '#1e293b';
      ctx.fillRect(x + 6, y + 7, 4, 2);

      ctx.fillStyle = chromeColor;
      ctx.fillRect(x + 5, y + 5, 6, 1.5);
    }

    ctx.restore();
  }

  renderPathAndMarker(ctx: CanvasRenderingContext2D) {
    // 1. Breadcrumbs along remaining steps in this.path
    if (this.path.length > 0) {
      ctx.save();
      // Connective dashed guide line
      ctx.beginPath();
      const startX = (this.playerPos.x + (this.playerTarget.x - this.playerPos.x) * this.moveProgress + 0.5) * TILE_SIZE;
      const startY = (this.playerPos.y + (this.playerTarget.y - this.playerPos.y) * this.moveProgress + 0.5) * TILE_SIZE;
      ctx.moveTo(startX, startY);
      for (const step of this.path) {
        ctx.lineTo((step.x + 0.5) * TILE_SIZE, (step.y + 0.5) * TILE_SIZE);
      }
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([3, 3]);
      ctx.stroke();
      ctx.restore();

      // Glowing breadcrumb dots at each waypoint
      for (let i = 0; i < this.path.length; i++) {
        const step = this.path[i];
        const px = (step.x + 0.5) * TILE_SIZE;
        const py = (step.y + 0.5) * TILE_SIZE;
        const pulse = 0.6 + 0.4 * Math.sin(this.tick * 0.15 + i * 0.4);

        ctx.save();
        ctx.fillStyle = `rgba(56, 189, 248, ${0.35 * pulse})`;
        ctx.beginPath();
        ctx.arc(px, py, 3.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(224, 242, 254, ${0.9 * pulse})`;
        ctx.beginPath();
        ctx.arc(px, py, 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 2. Animated Pulsing Destination Target Ring at this.marker
    if (this.marker) {
      ctx.save();
      const mx = (this.marker.x + 0.5) * TILE_SIZE;
      const my = (this.marker.y + 0.5) * TILE_SIZE;

      // Expanding ripple ring
      const rippleProgress = (this.tick % 36) / 36;
      const rippleRadius = 4 + rippleProgress * 12;
      const rippleAlpha = (1 - rippleProgress) * 0.85;

      ctx.strokeStyle = `rgba(56, 189, 248, ${rippleAlpha})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(mx, my, rippleRadius, 0, Math.PI * 2);
      ctx.stroke();

      // Inner glowing ring
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(mx, my, 5, 0, Math.PI * 2);
      ctx.stroke();

      // Center focal point
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(mx, my, 2, 0, Math.PI * 2);
      ctx.fill();

      // Floating bobbing target pin above the tile
      const bounce = Math.sin(this.tick * 0.18) * 3;
      const pinY = my - 12 + bounce;

      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(mx, pinY + 5);
      ctx.lineTo(mx - 3.5, pinY);
      ctx.lineTo(mx + 3.5, pinY);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(mx, pinY - 1, 3.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(mx - 0.8, pinY - 1.8, 1.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  private triggerPendingTarget(id: string) {
    triggerPendingTargetHelper(this, id);
  }

  private resolveSafeTownRespawn(x: number, y: number): { x: number; y: number } {
    if (this.checkTileWalkableOnFoot(x, y)) return { x, y };
    const offsets = [
      { dx: 0, dy: 1 },
      { dx: -1, dy: 1 },
      { dx: 1, dy: 1 },
      { dx: -1, dy: 0 },
      { dx: 1, dy: 0 },
      { dx: 0, dy: 2 },
      { dx: -2, dy: 1 },
      { dx: 2, dy: 1 },
    ];
    for (const { dx, dy } of offsets) {
      const cx = x + dx;
      const cy = y + dy;
      if (this.checkTileWalkableOnFoot(cx, cy)) return { x: cx, y: cy };
    }
    return { x, y };
  }

  exitCurrentSceneToTown() {
    sfx.door();
    if (this.currentScene === 'dark-cathedral') {
      const s = DARK_CASTLE_BUILDING_DOORS.cathedral.spawn;
      if (typeof sessionStorage !== 'undefined') sessionStorage.setItem('dark-castle:respawn', `${s.x},${s.y},${s.dir}`);
      this.callbacks.onNavigate('/dark-castle?from=cathedral');
      return;
    }
    if (this.currentScene === 'dark-forge') {
      const s = DARK_CASTLE_BUILDING_DOORS.forge.spawn;
      if (typeof sessionStorage !== 'undefined') sessionStorage.setItem('dark-castle:respawn', `${s.x},${s.y},${s.dir}`);
      this.callbacks.onNavigate('/dark-castle?from=forge');
      return;
    }
    if (this.currentScene === 'dark-manor') {
      const s = DARK_CASTLE_BUILDING_DOORS.manor.spawn;
      if (typeof sessionStorage !== 'undefined') sessionStorage.setItem('dark-castle:respawn', `${s.x},${s.y},${s.dir}`);
      this.callbacks.onNavigate('/dark-castle?from=manor');
      return;
    }
    if (this.currentScene === 'dark-vault') {
      const s = DARK_CASTLE_BUILDING_DOORS.vault.spawn;
      if (typeof sessionStorage !== 'undefined') sessionStorage.setItem('dark-castle:respawn', `${s.x},${s.y},${s.dir}`);
      this.callbacks.onNavigate('/dark-castle?from=vault');
      return;
    }
    const kingdomExitCfg = getKingdomInteriorConfig(this.currentScene);
    if (kingdomExitCfg) {
      if (typeof sessionStorage !== 'undefined') sessionStorage.setItem('kingdom:respawn', kingdomExitCfg.exitRespawn);
      this.callbacks.onNavigate(kingdomExitCfg.exitRoute);
      return;
    }
    const harbourExitCfg = getHarbourInteriorConfig(this.currentScene);
    if (harbourExitCfg) {
      if (typeof sessionStorage !== 'undefined') sessionStorage.setItem('harbour:respawn', harbourExitCfg.exitRespawn);
      this.callbacks.onNavigate(harbourExitCfg.exitRoute);
      return;
    }
    const skyExitCfg = getSkyInteriorConfig(this.currentScene);
    if (skyExitCfg) {
      if (typeof sessionStorage !== 'undefined') sessionStorage.setItem('sky-castle:respawn', skyExitCfg.exitRespawn);
      this.callbacks.onNavigate(skyExitCfg.exitRoute);
      return;
    }
    const digiExitCfg = getDigiInteriorConfig(this.currentScene);
    if (digiExitCfg) {
      if (typeof sessionStorage !== 'undefined') sessionStorage.setItem('digimon:respawn', digiExitCfg.exitRespawn);
      this.callbacks.onNavigate(digiExitCfg.exitRoute);
      return;
    }
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem('town:respawn', townConfig.getExitRespawnForPlace(this.currentScene));
    }
    this.callbacks.onNavigate('/');
  }

  public promptWorldPortal(portal: WorldPortalSpec): void {
    this.heldDirs = [];
    this.bufferedDir = null;
    this.path = [];
    this.marker = null;
    this.pendingTarget = null;
    this.suppressedPortalRoute = portal.route;
    this.isPortalPromptOpen = true;
    sfx.select();

    const confirmTravel = () => {
      this.isPortalPromptOpen = false;
      sfx.door();
      if (portal.respawn && typeof sessionStorage !== 'undefined') {
        sessionStorage.setItem(portal.respawn.key, portal.respawn.value);
      }
      this.callbacks.onNavigate(portal.route);
    };

    const stayHere = () => {
      this.isPortalPromptOpen = false;
      this.suppressedPortalRoute = portal.route;
      this.wake();
    };

    if (this.callbacks.onBubble) {
      this.callbacks.onBubble(portal.title, portal.description, [
        { label: portal.confirmLabel, tag: 'GO', onClick: confirmTravel },
        { label: portal.stayLabel, onClick: stayHere },
      ]);
    } else {
      this.callbacks.onDialogue(portal.title, [portal.description], confirmTravel);
    }
    this.wake();
  }

  public promptWorldPortalById(id: string): boolean {
    const portal = getWorldPortalById(id);
    if (!portal || portal.scene !== this.currentScene) return false;
    this.promptWorldPortal(portal);
    return true;
  }

  public tryInteractWorldPortal(fx: number, fy: number): boolean {
    const portal =
      findWorldPortalAtTile(this.currentScene, this.playerPos.x, this.playerPos.y) ??
      findWorldPortalAtTile(this.currentScene, fx, fy);
    if (!portal) return false;
    this.promptWorldPortal(portal);
    return true;
  }

  public isStandingOnWorldPortal(portal: WorldPortalSpec): boolean {
    return (
      portal.scene === this.currentScene &&
      isInsidePortalBounds(portal, this.playerPos.x, this.playerPos.y)
    );
  }

  private onStepComplete() {
    if (this.currentScene === 'tower') {
      if (this.towerRoom === 'lobby') {
        if (this.playerPos.x === 7 && this.playerPos.y === TOWER_ROWS - 1) {
          this.exitCurrentSceneToTown();
          return;
        }
        if (this.playerPos.x === 12 && this.playerPos.y === 13) {
          sfx.door();
          this.switchTowerRoom('lounge');
          return;
        }
      } else {
        if (this.playerPos.x === 7 && this.playerPos.y === TOWER_LOUNGE_ROWS - 1) {
          sfx.door();
          this.switchTowerRoom('lobby');
          return;
        }
      }
      return;
    }

    const digiExitStepCfg = getDigiInteriorConfig(this.currentScene);
    if (digiExitStepCfg) {
      if (this.playerPos.x === digiExitStepCfg.exitTile.x && this.playerPos.y === digiExitStepCfg.exitTile.y) {
        this.exitCurrentSceneToTown();
      }
      return;
    }

    const kingdomExitStepCfg = getKingdomInteriorConfig(this.currentScene);
    if (kingdomExitStepCfg) {
      const kExit = kingdomExitStepCfg.exitTile ?? { x: 7, y: 11 };
      if (this.playerPos.x === kExit.x && this.playerPos.y === kExit.y) {
        this.exitCurrentSceneToTown();
      }
      return;
    }

    const skyExitStepCfg = getSkyInteriorConfig(this.currentScene);
    if (skyExitStepCfg) {
      const skyExit = skyExitStepCfg.exitTile ?? { x: 7, y: 11 };
      if (this.playerPos.x === skyExit.x && this.playerPos.y === skyExit.y) {
        this.exitCurrentSceneToTown();
      }
      return;
    }

    const simpleExits: Record<string, { x: number; y: number }> = {
      mart: { x: 7, y: MART_ROWS - 1 },
      cafe: { x: 7, y: CAFE_ROWS - 1 },
      arena: { x: 7, y: 11 },
      garden: { x: 7, y: GARDEN_ROWS - 1 },
      contest: { x: 7, y: CONTEST_ROWS - 1 },
      neighbour: { x: 7, y: 11 },
      lighthouse: { x: 7, y: LIGHTHOUSE_ROWS - 1 },
      boathouse: { x: 7, y: BOATHOUSE_ROWS - 1 },
      forge: { x: 7, y: EMBER_FORGE_ROWS - 1 },
      shrine: { x: 7, y: SHRINE_ROWS - 1 },
      'spear-pillar': { x: 7, y: SPEAR_PILLAR_ROWS - 1 },
      'whirl-isles': { x: 7, y: WHIRL_ISLES_ROWS - 1 },
      'surf-shack': { x: 7, y: SURF_SHACK_ROWS - 1 },
      reception: { x: 7, y: RECEPTION_ROWS - 1 },
      'dark-cathedral': CATHEDRAL_EXIT_TILE,
      'dark-forge': FORGE_EXIT_TILE,
      'dark-manor': MANOR_EXIT_TILE,
      'dark-vault': VAULT_EXIT_TILE,
      'kingdom-castle': { x: 7, y: 11 },
      'kingdom-blacksmith': { x: 7, y: 11 },
      'kingdom-tavern': { x: 7, y: 11 },
      'kingdom-mage-tower': { x: 7, y: 11 },
      'kingdom-barracks': { x: 7, y: 11 },
      'kingdom-chapel': { x: 7, y: 11 },
      'kingdom-jousting': { x: 7, y: 11 },
      'harbour-lighthouse': { x: 7, y: 11 },
      'harbour-warehouse': { x: 7, y: 11 },
      'harbour-inn': { x: 7, y: 11 },
      'harbour-galleon': { x: 7, y: 11 },
      'harbour-market': { x: 7, y: 11 },
      arcade: { x: 9, y: 13 },
      lab: { x: 7, y: LAB_ROWS - 1 },
      dev: { x: 7, y: DEV_ROWS - 1 },
    };
    const exitTile = simpleExits[this.currentScene];
    if (exitTile) {
      if (this.playerPos.x === exitTile.x && this.playerPos.y === exitTile.y) {
        this.exitCurrentSceneToTown();
      }
      return;
    }

    if (this.currentScene === 'home') {
      if (this.homeFloor === '1F') {
        if (this.playerPos.x === 7 && this.playerPos.y === 14) {
          this.exitCurrentSceneToTown();
          return;
        }
        if ((this.playerPos.x === 12 || this.playerPos.x === 13) && this.playerPos.y === 2) {
          sfx.step();
          this.switchHomeFloor('2F');
          return;
        }
      } else {
        // In 2F
        if ((this.playerPos.x === 12 || this.playerPos.x === 13) && this.playerPos.y === 2) {
          sfx.step();
          this.switchHomeFloor('1F');
          return;
        }
      }
      return;
    }

    const tileIdx = this.playerPos.y * this.map.w + this.playerPos.x;

    // 1. Dynamic building door triggers from townConfig (door tile or entrance step walking up)
    for (const b of this.map.buildings) {
      const cfg = townConfig.getBuilding(b.id);
      if (cfg?.hidden) continue;
      const doorX = cfg?.doorX ?? b.doors?.[0]?.x;
      const doorY = cfg?.doorY ?? b.doors?.[0]?.y;
      const route = cfg?.link ?? b.route;
      if (doorX !== undefined && doorY !== undefined && route) {
        const isDoubleDoor = b.id === 'villa' || cfg?.id === 'villa';
        const matchDoorX =
          this.playerPos.x === doorX || (isDoubleDoor && this.playerPos.x === doorX + 1);
        if (
          this.path.length === 0 &&
          ((matchDoorX && this.playerPos.y === doorY) ||
            (matchDoorX && this.playerPos.y === doorY + 1 && this.playerDir === 'up'))
        ) {
          sfx.door();
          this.callbacks.onNavigate(route);
          return;
        }
      }
      // Check static b.doors only if the building has not been moved or given a custom door in townConfig
      const hasMovedOrCustomDoor = Boolean(
        cfg &&
        (cfg.x !== b.x ||
          cfg.y !== b.y ||
          cfg.doorX !== undefined ||
          cfg.doorY !== undefined)
      );
      if (!hasMovedOrCustomDoor && Array.isArray(b.doors)) {
        for (const d of b.doors) {
          if (
            this.path.length === 0 &&
            ((d.x === this.playerPos.x && d.y === this.playerPos.y) ||
              (d.x === this.playerPos.x && d.y === this.playerPos.y + 1 && this.playerDir === 'up'))
          ) {
            sfx.door();
            this.callbacks.onNavigate(route || '/');
            return;
          }
        }
      }
    }

    // 1b. Extra townConfig buildings (e.g., Observatory Annex -> /lab or custom editor buildings with link)
    if (this.currentScene === 'town') {
      for (const cfg of townConfig.getBuildings()) {
        if (cfg.hidden || cfg.kind !== 'building' || !cfg.link) continue;
        const doorX = cfg.doorX !== undefined ? cfg.doorX : cfg.x + Math.floor(cfg.w / 2);
        const doorY = cfg.doorY !== undefined ? cfg.doorY : cfg.y + cfg.h - 1;
        const isDoubleDoor = cfg.id === 'villa';
        const matchDoorX =
          this.playerPos.x === doorX || (isDoubleDoor && this.playerPos.x === doorX + 1);
        if (
          this.path.length === 0 &&
          ((matchDoorX && this.playerPos.y === doorY) ||
            (matchDoorX && this.playerPos.y === doorY + 1 && this.playerDir === 'up'))
        ) {
          sfx.door();
          this.callbacks.onNavigate(cfg.link);
          return;
        }
      }
    }

    // Static door fallback (Town <-> Digi-Sanctuary <-> Medieval Kingdom portal gates or non-town scenes; skip stale town building doors)
    const route = this.map.doors.get(tileIdx);
    const worldPortal = route ? resolveWorldPortalByRoute(this.currentScene, route) : undefined;
    if (worldPortal) {
      if (this.suppressedPortalRoute !== worldPortal.route) {
        this.promptWorldPortal(worldPortal);
        return;
      }
    } else {
      if (this.suppressedPortalRoute) {
        this.suppressedPortalRoute = null;
      }
      if (this.isPortalPromptOpen) {
        this.isPortalPromptOpen = false;
        this.callbacks.onCloseBubble?.();
      }
      if (route && this.currentScene !== 'town') {
        if (this.currentScene === 'sky-castle') {
          const stampMap: Record<string, SkyRallyStampId> = {
            '/sky-castle/citadel': 'citadel',
            '/sky-castle/windmill': 'windmill',
            '/sky-castle/workshop': 'workshop',
            '/sky-castle/inn': 'inn',
            '/sky-castle/observatory': 'observatory',
            '/sky-castle/chapel': 'chapel',
          };
          const stampId = stampMap[route];
          if (stampId) {
            awardRallyStamp(stampId);
          }
        }
        sfx.door();
        this.callbacks.onNavigate(route);
        return;
      }
    }

    if (this.currentScene === 'sky-castle') {
      const shardPickup = skyEvents.collectShardNear(this.playerPos.x, this.playerPos.y);
      if (shardPickup.collected) {
        sfx.heal();
        this.spawnFlyBurst(this.playerPos.x, this.playerPos.y);
        window.dispatchEvent(
          new CustomEvent('town:editor-toast', {
            detail: `🌠 Collected Starlight Shard! (${shardPickup.totalShards} total)`,
          })
        );
      }
      if (this.activeFollower) {
        const spot = SKY_PARTNER_REACTION_SPOTS.find((s) => s.contains(this.playerPos.x, this.playerPos.y));
        if (spot) {
          if (this.lastSkyReactionSpot !== spot.id) {
            this.lastSkyReactionSpot = spot.id;
            this.followerEmote = spot.emote;
            this.followerEmoteTime = 110;
            const firstTime = markPartnerReactionSeen(spot.id);
            if (firstTime) {
              window.dispatchEvent(
                new CustomEvent('town:editor-toast', {
                  detail: `${spot.emote} ${spot.message}`,
                })
              );
            }
          }
        } else {
          this.lastSkyReactionSpot = null;
        }
      }
    }

    if (this.currentScene === 'kingdom') {
      const inWestGlade = this.playerPos.x <= 3 && this.playerPos.y >= 43 && this.playerPos.y <= 52;
      const inEastGlade = this.playerPos.x >= 96 && this.playerPos.y >= 43 && this.playerPos.y <= 52;
      if (inWestGlade || inEastGlade) {
        const gladeId = inWestGlade ? 'west-postern-glade' : 'east-postern-glade';
        const gladeName = inWestGlade ? 'Whispering Pine Glade' : 'Sunlit Oak Glade';
        const { firstTime } = recordKingdomGlade(gladeId);
        if (firstTime) {
          sfx.heal();
          this.spawnFlyBurst(this.playerPos.x, this.playerPos.y);
          window.dispatchEvent(
            new CustomEvent('town:editor-toast', {
              detail: `🌲 Discovered ${gladeName}! Search the clearing for a hidden Royal Chest.`,
            })
          );
        }
      }
      if (this.activeFollower) {
        const spot = KINGDOM_PARTNER_REACTION_SPOTS.find((s) => s.contains(this.playerPos.x, this.playerPos.y));
        if (spot) {
          if (this.lastKingdomReactionSpot !== spot.id) {
            this.lastKingdomReactionSpot = spot.id;
            this.followerEmote = spot.emote;
            this.followerEmoteTime = 110;
            const firstTime = markKingdomPartnerReactionSeen(spot.id);
            if (firstTime) {
              window.dispatchEvent(
                new CustomEvent('town:editor-toast', {
                  detail: `${spot.emote} ${spot.message}`,
                })
              );
            }
          }
        } else {
          this.lastKingdomReactionSpot = null;
        }
      }
    }

    // 2. RPG Overworld Zone Transitions, Repel, Route Trainers & Tall Grass Encounters
    if (this.currentScene === 'digimon' || this.currentScene === 'dark-castle') {
      this.rpgOverworld.checkZoneTransition(this);
    }
    if (this.currentScene === 'town') {
      this.rpgOverworld.checkZoneTransition(this);
      if (gameStore.tickRepelStep()) {
        window.dispatchEvent(
          new CustomEvent('town:editor-toast', {
            detail: '💨 Max Repel wore off! Wild Pokémon may appear in tall grass again.',
          })
        );
      }
      const hatchedEggs = gameStore.tickEggSteps();
      if (hatchedEggs.length > 0) {
        const h = hatchedEggs[0];
        sfx.catchSuccess();
        this.spawnFlyBurst(this.playerPos.x, this.playerPos.y);
        this.callbacks.onBubble?.(
          '🥚 Oh? Pokémon Egg Hatching!',
          `Congratulations! Your Egg hatched into ${h.icon} ${h.name}${h.isShiny ? ' ✨ RARE SHINY!' : ''} (Lv.5) and was sent to your ${h.intoParty ? 'Active Party' : "Bill's PC Box"}!`
        );
      }
      if (this.rpgOverworld.checkRouteTrainerSight(this)) {
        return;
      }
    }

    const customOverride = townConfig.getTileOverride(this.playerPos.x, this.playerPos.y);
    if (this.map.ground[tileIdx] === 2 || customOverride === 'tall_grass') {
      this.rpgOverworld.spawnGrassRustle(this.playerPos.x, this.playerPos.y);
      if (gameStore.getState().repelSteps <= 0) {
        document.dispatchEvent(
          new CustomEvent('town:grass', {
            detail: {
              at: { ...this.playerPos },
              zone: this.rpgOverworld.getCurrentZone(this),
              atmosphere: this.townAtmosphere,
            },
          })
        );
      }
    }

    // Coral Coast Open-Sea Surf Encounters when surfing West Ocean (x <= 15, y <= 62)
    if (
      this.currentScene === 'town' &&
      this.isRidingPokemon &&
      this.getRideClass() === 'surf' &&
      this.playerPos.x <= 15 &&
      this.playerPos.y <= 62 &&
      (this.map.ground[tileIdx] === Tile.WATER || this.map.ground[tileIdx] === Tile.SHALLOW_WATER)
    ) {
      if (this.surfEncounterGrace > 0) {
        this.surfEncounterGrace -= 1;
      } else if (gameStore.getState().repelSteps <= 0 && Math.random() < 0.11) {
        this.surfEncounterGrace = 6;
        sfx.encounter();
        this.spawnFlyBurst(this.playerPos.x, this.playerPos.y);
        const leadLv = gameStore.getState().party[0]?.level || 16;
        const nearWhirlpoolCave =
          Math.hypot(this.playerPos.x - 4, this.playerPos.y - 8) <= 3.5;
        const detail = rollCoralCoastSurfEncounter({
          atmosphere: this.townAtmosphere,
          weather: this.weather,
          leadLevel: leadLv,
          nearWhirlpoolCave,
        });
        window.dispatchEvent(new CustomEvent('town:wild-encounter', { detail }));
      }
    }
  }

  public getHomeFloor(): '1F' | '2F' {
    return this.homeFloor;
  }

  public getTowerRoom(): 'lobby' | 'lounge' {
    return this.towerRoom;
  }

  public switchTowerRoom(room: 'lobby' | 'lounge') {
    this.towerRoom = room;
    if (room === 'lounge') {
      this.pmdAnimator.preloadPokemon('latios');
      this.playerPos = { x: TOWER_LOUNGE_SPAWN.x, y: TOWER_LOUNGE_SPAWN.y };
      this.playerTarget = { x: TOWER_LOUNGE_SPAWN.x, y: TOWER_LOUNGE_SPAWN.y };
      this.playerDir = TOWER_LOUNGE_SPAWN.dir;
      this.cameraX = (TOWER_LOUNGE_COLS * TILE_SIZE) / 2;
      this.cameraY = (TOWER_LOUNGE_ROWS * TILE_SIZE) / 2;
      try {
        history.replaceState(null, '', '/tower?room=lounge');
      } catch { }
    } else {
      this.pmdAnimator.preloadPokemon('xurkitree');
      this.playerPos = { x: 12, y: 14 };
      this.playerTarget = { x: 12, y: 14 };
      this.playerDir = 'down';
      this.cameraX = (TOWER_COLS * TILE_SIZE) / 2;
      this.cameraY = (TOWER_ROWS * TILE_SIZE) / 2;
      try {
        history.replaceState(null, '', '/tower');
      } catch { }
    }
    this.path = [];
    this.isMoving = false;
    this.pendingTarget = null;
    this.marker = null;
    this.handleResize();
    this.updateFloorBadge();
    this.updateRoomGuide();
    this.updateDomLabels(true);
    window.dispatchEvent(new CustomEvent('town:tower-room-changed', { detail: { room: this.towerRoom } }));
    this.wake();
  }

  public switchHomeFloor(floor: '1F' | '2F') {
    this.homeFloor = floor;
    if (floor === '2F') {
      this.pmdAnimator.preloadPokemon('lucario');
      this.playerPos = { x: 12, y: 4 };
      this.playerTarget = { x: 12, y: 4 };
      this.playerDir = 'down';
      this.cameraX = (HOME2F_COLS * TILE_SIZE) / 2;
      this.cameraY = (HOME2F_ROWS * TILE_SIZE) / 2;
      try {
        history.replaceState(null, '', '/about?floor=2');
      } catch { }
    } else {
      this.playerPos = { x: 12, y: 4 };
      this.playerTarget = { x: 12, y: 4 };
      this.playerDir = 'down';
      this.cameraX = (HOME_COLS * TILE_SIZE) / 2;
      this.cameraY = (HOME_ROWS * TILE_SIZE) / 2;
      try {
        history.replaceState(null, '', '/about');
      } catch { }
    }
    this.path = [];
    this.isMoving = false;
    this.pendingTarget = null;
    this.marker = null;
    this.updateFloorBadge();
    this.updateRoomGuide();
    this.updateDomLabels();
    window.dispatchEvent(new CustomEvent('town:home-floor-changed', { detail: { floor: this.homeFloor } }));
    this.wake();
  }

  private updateFloorBadge() {
    const chip = document.querySelector('[data-floor-chip]');
    if (this.currentScene === 'tower') {
      const label = this.towerRoom === 'lounge' ? '6F LOUNGE' : '1F HQ';
      if (chip) {
        chip.textContent = label;
        chip.removeAttribute('hidden');
        chip.setAttribute('title', 'Click to switch between Silph Spire Lobby (1F) & Sky Lounge (6F)');
      }
      document.documentElement.setAttribute('data-floor', label);
      return;
    }
    if (chip) {
      chip.textContent = this.homeFloor;
      chip.removeAttribute('hidden');
    }
    document.documentElement.setAttribute('data-floor', this.homeFloor);
  }

  private updateRoomGuide() {
    const titleEl = document.querySelector('[data-town-guide-title]');
    const textEl = document.querySelector('[data-town-guide-text]');
    if (this.currentScene === 'home') {
      if (this.homeFloor === '2F') {
        if (titleEl) titleEl.textContent = "ZULFAN'S PLACE";
        if (textEl)
          textEl.textContent =
            'The TV works, you can leave Zulfan a note on the fridge, sit at his desk, or say hi to the twin on the couch. Take the stairs back down to the shop.';
      } else {
        if (titleEl) titleEl.textContent = 'CRATE & CLOSET';
        if (textEl)
          textEl.textContent =
            "Pick a song on the jukebox, dig the crates for a Crate Match, call in a request at the DJ booth and browse the closet. The stairs at the back go up to Zulfan's place. Step on the mat to leave.";
      }
    } else if (this.currentScene === 'tower') {
      if (this.towerRoom === 'lounge') {
        if (titleEl) titleEl.textContent = 'EXECUTIVE SKY LOUNGE · 6F PENTHOUSE';
        if (textEl)
          textEl.textContent =
            'Welcome to the 6F Executive Sky Lounge above the clouds! Order +Speed Brews or Sky Berry Matcha from Barista Vera, receive Latios’s Eon Jet-Stream Blessing, relax on the VIP Cloud Sofas to heal & bond with your Party, scan Swarms via the Sky Telescope, or play Penthouse Lo-Fi Vinyl. Take the South Lift back to 1F Lobby.';
      } else {
        if (titleEl) titleEl.textContent = 'SILPH SPIRE · 5F ELEVATOR & RADIO TOWER';
        if (textEl)
          textEl.textContent =
            'Silph Spire & Radio Tower HQ! Talk to Xurkitree AI Host behind the reception counter, climb 1F–5F via Rotom Bay & Vault Terminal for Exp. Share (3F), Old Amber (4F), and Cloud Stratos Badge (5F), broadcast Overworld Swarms at Radio Array & Outbreak Radar, or ride the Glass Sky Lift to the 6F Executive Sky Lounge!';
      }
    }
  }

  public setTowerFloor(floor: TowerFloorCode, notify: boolean = true) {
    this.activeTowerFloor = floor;
    sfx.door();
    this.wake();
    if (notify) {
      const tabId =
        floor === '1F'
          ? 'floor-1'
          : floor === '2F'
            ? 'floor-2'
            : floor === '3F'
              ? 'floor-3'
              : floor === '4F'
                ? 'floor-4'
                : 'floor-5';
      window.dispatchEvent(
        new CustomEvent('town:tower-floor-changed', {
          detail: { floor, tabId },
        })
      );
    }
  }

  public openWingDirectoryMenu() {
    sfx.select();
    if (this.callbacks.onBubble) {
      this.callbacks.onBubble(
        `Silph Spire Station Directory 🗼 (Active Sensor: ${this.activeTowerFloor})`,
        'Navigate directly to any Silph Spire & Radio Tower station inside this hall:',
        [
          {
            label: '⚡ 1F Reception: Xurkitree AI Host',
            onClick: () => {
              this.setTowerFloor('1F');
              this.walkToObject('xurkitree');
            },
          },
          {
            label: '🤖 2F Relay: Rotom & Magnet Bay',
            onClick: () => {
              this.setTowerFloor('2F');
              this.walkToObject('robotics-bay');
            },
          },
          {
            label: '📡 3F Core: Silph Radio Array',
            onClick: () => {
              this.setTowerFloor('3F');
              this.walkToObject('server-rack');
            },
          },
          {
            label: '🛰️ 3F Array: Outbreak Radar Console',
            onClick: () => {
              this.setTowerFloor('3F');
              this.walkToObject('enterprise-hub');
            },
          },
          {
            label: '🔑 4F Vault: Elevator & Key Vault',
            onClick: () => {
              this.setTowerFloor('4F');
              this.walkToObject('career-terminal');
            },
          },
        ]
      );
    }
  }

  public interactFacing(targetId?: string) {
    interactFacingHelper(this, targetId);
  }

  public updateDomLabels(force = false) {
    updateDomLabelsHelper(this, force);
  }

  private render() {
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;

    if (renderInteriorScene(this, ctx)) {
      return;
    }

    // Smooth camera following player with map boundary clamps (+ optional scenic vista offset)
    const vistaOx = this.vistaCamera ? this.vistaCamera.curOffsetX : 0;
    const vistaOy = this.vistaCamera ? this.vistaCamera.curOffsetY : 0;
    const targetCamX =
      (this.playerPos.x + (this.playerTarget.x - this.playerPos.x) * this.moveProgress + 0.5) * TILE_SIZE + vistaOx;
    const targetCamY =
      (this.playerPos.y + (this.playerTarget.y - this.playerPos.y) * this.moveProgress + 0.5) * TILE_SIZE + vistaOy;

    const viewW = this.canvas.width / this.zoom;
    const viewH = this.canvas.height / this.zoom;
    const mapPixelW = this.map.w * TILE_SIZE;
    const mapPixelH = this.map.h * TILE_SIZE;
    const activeCamX = this.skyPanorama?.active ? this.skyPanorama.camX : targetCamX;
    const activeCamY = this.skyPanorama?.active ? this.skyPanorama.camY : targetCamY;

    // Horizontal camera positioning & boundary clamping
    if (mapPixelW <= viewW) {
      this.cameraX = mapPixelW / 2;
    } else if (this.isWorldScene() && this.editor?.isEnabled() && !this.editor.isPlaytesting()) {
      this.cameraX = Math.max(viewW / 2, Math.min(mapPixelW - viewW / 2, this.cameraX));
    } else {
      this.cameraX = Math.max(viewW / 2, Math.min(mapPixelW - viewW / 2, activeCamX));
    }

    // Vertical camera positioning & boundary clamping (with north headroom on /digimon so Back to Town never clips)
    const northPad = this.currentScene === 'digimon' ? 36 : 0;
    const minCamY = Math.max(120, viewH / 2 - northPad);
    if (mapPixelH <= viewH) {
      this.cameraY = mapPixelH / 2;
    } else if (this.isWorldScene() && this.editor?.isEnabled() && !this.editor.isPlaytesting()) {
      this.cameraY = Math.max(minCamY, Math.min(mapPixelH - viewH / 2, this.cameraY));
    } else {
      this.cameraY = Math.max(minCamY, Math.min(mapPixelH - viewH / 2, activeCamY));
    }

    ctx.save();
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Dark surround backdrop (Deep data sea on /digimon, pure black framing for Kingdom/Harbour/Sky/Dark maps, dark forest on Town)
    ctx.fillStyle =
      this.currentScene === 'digimon'
        ? '#0e3d6b'
        : this.currentScene === 'kingdom' ||
          this.currentScene === 'harbour' ||
          this.currentScene === 'sky-castle' ||
          this.currentScene === 'dark-castle'
          ? '#000000'
          : '#162e1d';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Apply zoom & center camera
    ctx.translate(this.canvas.width / 2, this.canvas.height / 2);
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-this.cameraX, -this.cameraY);

    let shakeX = 0;
    let shakeY = 0;
    if (this.cameraShakeTime > 0) {
      shakeX = (Math.random() - 0.5) * this.cameraShakeIntensity;
      shakeY = (Math.random() - 0.5) * this.cameraShakeIntensity;
      ctx.translate(shakeX, shakeY);
    }

    if (this.currentScene === 'digimon') {
      // 1. Procedural Digi-Sanctuary Island Background Canvas (lazy-loaded)
      if ((!this.digiBackgroundCanvas || !this.digiOverheadsRenderer) && !this.loadingWorldBg.has('digimon')) {
        this.loadingWorldBg.add('digimon');
        import('./digiBackground')
          .then((m) => {
            if (!this.digiBackgroundCanvas) {
              this.digiBackgroundCanvas = m.createDigiBackgroundCanvas(this.map);
            }
            this.digiLiveFxRenderer = m.renderDigiWorldLiveFx;
            this.digiOverheadsRenderer = m.renderDigiWorldOverheads;
            this.loadingWorldBg.delete('digimon');
            this.wake();
          })
          .catch(() => this.loadingWorldBg.delete('digimon'));
      }
      if (this.digiBackgroundCanvas) {
        this.drawClippedWorldBg(ctx, this.digiBackgroundCanvas);
      }
      if (this.digiLiveFxRenderer) {
        const halfW = this.canvas.width / (2 * this.zoom);
        const halfH = this.canvas.height / (2 * this.zoom);
        const interpTileX = this.playerPos.x + (this.playerTarget.x - this.playerPos.x) * this.moveProgress;
        const interpTileY = this.playerPos.y + (this.playerTarget.y - this.playerPos.y) * this.moveProgress;
        this.digiLiveFxRenderer(
          ctx,
          this.tick,
          {
            x0: this.cameraX - halfW,
            y0: this.cameraY - halfH,
            x1: this.cameraX + halfW,
            y1: this.cameraY + halfH,
          },
          { x: interpTileX, y: interpTileY }
        );
      }

      // Animated Digital Return Gate, Kingdom Portal Gate, Dark Castle Void Gate, Sky Castle Cloud Gate & DigiDex Console holographic pulses
      this.renderPortalPulseOverlay(ctx, DIGI_RETURN_GATE.xMin, DIGI_RETURN_GATE.yMin);
      this.renderPortalPulseOverlay(ctx, DIGI_KINGDOM_GATE.xMin, DIGI_KINGDOM_GATE.yMin);
      this.renderPortalPulseOverlay(ctx, DIGI_DARK_CASTLE_GATE.xMin, DIGI_DARK_CASTLE_GATE.yMin + 0.5);
      this.renderPortalPulseOverlay(ctx, DIGI_SKY_CASTLE_GATE.xMin, DIGI_SKY_CASTLE_GATE.yMin + 0.5);
      const pulse = 0.25 + 0.2 * Math.sin(this.tick * 0.08);
      ctx.fillStyle = `rgba(0, 240, 255, ${pulse})`;
      ctx.fillRect(DIGI_PLAZA_CONSOLE.x * TILE_SIZE + 16, DIGI_PLAZA_CONSOLE.y * TILE_SIZE + 14, 16, 2);
    } else if (this.currentScene === 'sky-castle') {
      // 1. Sky Castle 80x80 100% Procedural Pixel-Art Floating Citadel Canvas (viewport-clipped 60 FPS)
      if (
        (!this.skyCastleBackgroundCanvas || !this.skyCastleLiveFxRenderer) &&
        !this.loadingWorldBg.has('sky-castle')
      ) {
        this.loadingWorldBg.add('sky-castle');
        import('./skyCastleBackground')
          .then((m) => {
            if (!this.skyCastleBackgroundCanvas) {
              this.skyCastleBackgroundCanvas = m.createSkyCastleBackgroundCanvas(this.map, () => {
                this.invalidateBackgroundCanvas();
                this.wake();
              });
            }
            this.skyCastleLiveFxRenderer = m.renderSkyCastleLiveFx;
            this.loadingWorldBg.delete('sky-castle');
            this.wake();
          })
          .catch(() => this.loadingWorldBg.delete('sky-castle'));
      }
      if (this.skyCastleBackgroundCanvas) {
        this.drawClippedWorldBg(ctx, this.skyCastleBackgroundCanvas);
      }

      if (this.skyCastleLiveFxRenderer) {
        const halfW = this.canvas.width / (2 * this.zoom);
        const halfH = this.canvas.height / (2 * this.zoom);
        const playerWorldPx = {
          x: (this.playerPos.x + (this.playerTarget.x - this.playerPos.x) * this.moveProgress) * TILE_SIZE + 8,
          y: (this.playerPos.y + (this.playerTarget.y - this.playerPos.y) * this.moveProgress) * TILE_SIZE + 8,
        };
        this.skyCastleLiveFxRenderer(
          ctx,
          this.tick,
          {
            x0: this.cameraX - halfW,
            y0: this.cameraY - halfH,
            x1: this.cameraX + halfW,
            y1: this.cameraY + halfH,
          },
          getSkyPlumes(),
          hasCrystalAwakened(),
          this.townAtmosphere,
          skyEvents.getSnapshot(),
          playerWorldPx
        );
      }

      this.renderPortalPulseOverlay(ctx, SKY_CASTLE_RETURN_GATE.xMin, SKY_CASTLE_RETURN_GATE.yMin);
    } else if (this.currentScene === 'dark-castle') {
      // 1. Dark Castle 50x50 100% Procedural Pixel-Art Citadel Canvas (lazy-loaded)
      if (
        (!this.darkCastleBackgroundCanvas ||
          !this.darkCastleLiveFxRenderer ||
          !this.darkCastleEdgeVignetteRenderer ||
          !this.darkCastleOverheadsRenderer) &&
        !this.loadingWorldBg.has('dark-castle')
      ) {
        this.loadingWorldBg.add('dark-castle');
        import('./darkCastleBackground')
          .then((m) => {
            if (!this.darkCastleBackgroundCanvas) {
              this.darkCastleBackgroundCanvas = m.createDarkCastleBackgroundCanvas(this.map, () => {
                this.invalidateBackgroundCanvas();
              });
            }
            this.darkCastleLiveFxRenderer = m.renderDarkCastleLiveFx;
            this.darkCastleEdgeVignetteRenderer = m.renderDarkCastleEdgeVignette;
            this.darkCastleOverheadsRenderer = m.renderDarkCastleOverheads;
            this.loadingWorldBg.delete('dark-castle');
            this.wake();
          })
          .catch(() => this.loadingWorldBg.delete('dark-castle'));
      }
      if (this.darkCastleBackgroundCanvas) {
        ctx.drawImage(this.darkCastleBackgroundCanvas, 0, 0);
      }

      if (this.darkCastleLiveFxRenderer) {
        const halfW = this.canvas.width / (2 * this.zoom);
        const halfH = this.canvas.height / (2 * this.zoom);
        this.darkCastleLiveFxRenderer(
          ctx,
          this.tick,
          {
            x0: this.cameraX - halfW,
            y0: this.cameraY - halfH,
            x1: this.cameraX + halfW,
            y1: this.cameraY + halfH,
          },
          getAbyssalSeals()
        );
      }

      this.renderPortalPulseOverlay(ctx, DARK_CASTLE_RETURN_GATE.xMin, DARK_CASTLE_RETURN_GATE.yMin);
    } else if (this.currentScene === 'harbour') {
      // 1. Harbour Town 45x60 Coastal Canvas backed by pixel-art image (lazy-loaded)
      if (!this.harbourBackgroundCanvas && !this.loadingWorldBg.has('harbour')) {
        this.loadingWorldBg.add('harbour');
        import('./harbourBackground')
          .then((m) => {
            this.harbourBackgroundCanvas = m.createHarbourBackgroundCanvas(this.map, () => {
              this.invalidateBackgroundCanvas();
              this.wake();
            });
            this.loadingWorldBg.delete('harbour');
            this.wake();
          })
          .catch(() => this.loadingWorldBg.delete('harbour'));
      }
      if (this.harbourBackgroundCanvas) {
        ctx.drawImage(this.harbourBackgroundCanvas, 0, 0);
      }
    } else if (this.currentScene === 'kingdom') {
      // 1. Royal Kingdom 100x100 100% Procedural Pixel-Art 3-Tier Capital Canvas (viewport-clipped)
      if (
        (!this.kingdomBackgroundCanvas ||
          !this.kingdomLiveFxRenderer ||
          !this.kingdomOverheadsRenderer) &&
        !this.loadingWorldBg.has('kingdom')
      ) {
        this.loadingWorldBg.add('kingdom');
        import('./kingdomBackground')
          .then((m) => {
            if (!this.kingdomBackgroundCanvas) {
              this.kingdomBackgroundCanvas = m.createKingdomBackgroundCanvas(this.map, () => {
                this.invalidateBackgroundCanvas();
                this.wake();
              });
            }
            this.kingdomLiveFxRenderer = m.renderKingdomLiveFx;
            this.kingdomOverheadsRenderer = m.renderKingdomOverheads;
            this.loadingWorldBg.delete('kingdom');
            this.wake();
          })
          .catch(() => this.loadingWorldBg.delete('kingdom'));
      }
      if (this.kingdomBackgroundCanvas) {
        this.drawClippedWorldBg(ctx, this.kingdomBackgroundCanvas);
      }

      if (this.kingdomLiveFxRenderer) {
        const halfW = this.canvas.width / (2 * this.zoom);
        const halfH = this.canvas.height / (2 * this.zoom);
        const playerWorldPx = {
          x: (this.playerPos.x + (this.playerTarget.x - this.playerPos.x) * this.moveProgress) * TILE_SIZE + 8,
          y: (this.playerPos.y + (this.playerTarget.y - this.playerPos.y) * this.moveProgress) * TILE_SIZE + 8,
        };
        this.kingdomLiveFxRenderer(
          ctx,
          this.tick,
          {
            x0: this.cameraX - halfW,
            y0: this.cameraY - halfH,
            x1: this.cameraX + halfW,
            y1: this.cameraY + halfH,
          },
          hasExcaliburAwakened(),
          kingdomEvents.getSnapshot(),
          playerWorldPx
        );
      }

      this.renderPortalPulseOverlay(ctx, KINGDOM_RETURN_GATE.xMin, KINGDOM_RETURN_GATE.yMin);
    } else {
      // 1. Procedural 2D Pixel-Art Background Canvas (lazy-loaded)
      if (!this.townBackgroundCanvas && !this.loadingWorldBg.has('town')) {
        this.loadingWorldBg.add('town');
        import('./townBackground')
          .then((m) => {
            this.townBackgroundCanvas = m.createTownBackgroundCanvas(this.map);
            this.loadingWorldBg.delete('town');
            this.wake();
          })
          .catch(() => this.loadingWorldBg.delete('town'));
      }
      if (this.townBackgroundCanvas) {
        this.drawClippedWorldBg(ctx, this.townBackgroundCanvas);
      }

      // 2. Sparkling animated water reflection on the fountain pool & courtyard basin
      const fountain = townConfig.getBuilding('fountain') || { x: 30, y: 52 };
      const basin = townConfig.getBuilding('basin') || { x: 41, y: 15 };
      const shimmer = Math.sin(this.tick * 0.08);
      ctx.fillStyle = `rgba(180, 240, 255, ${0.28 + shimmer * 0.16})`;
      ctx.beginPath();
      ctx.arc((fountain.x + 2) * TILE_SIZE, (fountain.y + 2) * TILE_SIZE, 1.7 * TILE_SIZE, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc((basin.x + 1) * TILE_SIZE, (basin.y + 1) * TILE_SIZE, 0.7 * TILE_SIZE, 0, Math.PI * 2);
      ctx.fill();

      // 3. Living 100x100 Waterfalls, Coastal Surf, River Sparkles, Swimming Fish & Wildlife
      renderTownLivingWaterAndWildlife(this, ctx);

      // 3b. Animated South Digi-Gate Portal rings & sunset/night halo at (47..49, 95..96)
      this.renderPortalPulseOverlay(ctx, DIGI_GATE_PORTAL.xMin, DIGI_GATE_PORTAL.yMin);
    }

    const halfViewW = (this.canvas.width / this.zoom) / 2;
    const halfViewH = (this.canvas.height / this.zoom) / 2;
    const lightBounds = {
      minX: this.cameraX - halfViewW - 80,
      maxX: this.cameraX + halfViewW + 80,
      minY: this.cameraY - halfViewH - 80,
      maxY: this.cameraY + halfViewH + 80,
    };

    // 4. Subtle daytime campfire warmth ONLY (Sunset & Night use dedicated lighting passes!)
    if (this.townAtmosphere === 'day') {
      renderLighting(ctx, this.getActiveLamps(), lightBounds, 0.55);
    }

    // 7. Click target pulse marker & pathfinding breadcrumbs
    this.renderPathAndMarker(ctx);

    // 8. NPCs (Reading dynamic positions from townConfig)
    renderOverworldPokemonNPCs(this, ctx);

    // 8a-bis. RPG Overworld Route Trainers & Roaming Legendary Celebi
    if (this.currentScene === 'town') {
      this.rpgOverworld.renderWorldEntities(this, ctx);
    }

    // 8b. Custom spawned Digimon (Digimon World DS lazy sprite slicing + orientation)
    this.renderCustomDigimonEntities(ctx);

    // 9. Dust puffs beneath player
    for (const p of this.dustPuffs) {
      ctx.fillStyle = `rgba(226, 232, 240, ${p.alpha * 0.75})`;
      ctx.fillRect(Math.floor(p.x), Math.floor(p.y), Math.floor(p.size), Math.floor(p.size));
    }

    // 9. Follower & Player
    const followerX = this.isMoving
      ? this.followerPos.x + (this.followerTarget.x - this.followerPos.x) * this.moveProgress
      : this.followerPos.x;
    const followerY = this.isMoving
      ? this.followerPos.y + (this.followerTarget.y - this.followerPos.y) * this.moveProgress
      : this.followerPos.y;
    const followerPx = this.activeFollower
      ? { x: followerX * TILE_SIZE, y: followerY * TILE_SIZE }
      : null;
    const playerY = this.isMoving
      ? this.playerPos.y + (this.playerTarget.y - this.playerPos.y) * this.moveProgress
      : this.playerPos.y;

    const drawX =
      (this.playerPos.x + (this.playerTarget.x - this.playerPos.x) * this.moveProgress) * TILE_SIZE;
    const drawY =
      (this.playerPos.y + (this.playerTarget.y - this.playerPos.y) * this.moveProgress) * TILE_SIZE;
    const stepFrame = this.isMoving ? Math.floor(this.moveProgress * 4) : 0;
    const hopArcY = this.isJumpingLedge
      ? -Math.round(Math.sin(Math.min(1, this.moveProgress) * Math.PI) * 11)
      : 0;

    if (this.isJumpingLedge) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.38)';
      ctx.beginPath();
      ctx.ellipse(drawX + 8, drawY + 14, 6, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    if (this.isRidingPokemon && this.activeFollower) {
      this.drawPokeRide(ctx, drawX, drawY + hopArcY, stepFrame);
      if (this.currentScene === 'town') {
        renderTownPillarOcclusion(ctx, this.map, playerY, Infinity);
      }
    } else {
      const drawPlayerSprite = () => {
        if (this.isBikeActive) {
          // Sitting on Mach Bike: render Ash slightly raised
          const bikeYOffset = -2 + hopArcY;
          drawCharacter(ctx, this.playerPalette, this.playerDir, 0, drawX, drawY + bikeYOffset, this.playerScale);
          this.drawMachBike(ctx, this.playerDir, drawX, drawY + hopArcY, this.tick, this.isMoving);
        } else {
          drawCharacter(ctx, this.playerPalette, this.playerDir, stepFrame, drawX, drawY + hopArcY, this.playerScale);
        }
      };

      if (this.activeFollower && followerY <= playerY) {
        this.drawFollower(ctx);
        if (this.currentScene === 'town' && followerY < playerY) {
          renderTownPillarOcclusion(ctx, this.map, followerY, playerY);
        }
        drawPlayerSprite();
        if (this.currentScene === 'town') {
          renderTownPillarOcclusion(ctx, this.map, playerY, Infinity);
        }
      } else if (this.activeFollower && followerY > playerY) {
        drawPlayerSprite();
        if (this.currentScene === 'town') {
          renderTownPillarOcclusion(ctx, this.map, playerY, followerY);
        }
        this.drawFollower(ctx);
        if (this.currentScene === 'town') {
          renderTownPillarOcclusion(ctx, this.map, followerY, Infinity);
        }
      } else {
        drawPlayerSprite();
        if (this.currentScene === 'town') {
          renderTownPillarOcclusion(ctx, this.map, playerY, Infinity);
        }
      }
    }

    // Signature move visual burst particles
    this.renderMoveParticles(ctx);

    // RPG Overworld player overlays (Grass rustle leaves, Fishing rod/bobber, Dowsing Radar)
    if (this.currentScene === 'town') {
      this.rpgOverworld.renderPlayerOverlays(this, ctx, drawX, drawY);
      // 9b. Classical White Marble Portico Overhead Pediments & Triumphal Arches (2.5D walk-under depth!)
      renderTownPorticoOverheads(ctx, this.map);
    } else if (this.currentScene === 'digimon' && this.digiOverheadsRenderer) {
      // 9c. Colossal 2.5D Central Yggdrasil Canopy (fades opacity cleanly whenever character/follower walks behind!)
      const halfW = this.canvas.width / (2 * this.zoom);
      const halfH = this.canvas.height / (2 * this.zoom);
      const ridingDigi =
        this.isRidingPokemon && this.activeFollower
          ? getDigimonById(this.activeFollower.id)
          : undefined;
      const ridingH = ridingDigi
        ? Math.round(
          resolveDigimonOverworldHeight(ridingDigi.id, ridingDigi.overworldTargetHeight || 32) *
          getDigimonMountScale(ridingDigi, getEffectiveRidePosition(ridingDigi.id).mountScale)
        )
        : 0;
      const ridingScale =
        this.isRidingPokemon && this.activeFollower
          ? getEffectiveRiderScale(this.activeFollower.id)
          : this.playerScale;
      this.digiOverheadsRenderer(
        ctx,
        this.tick,
        {
          x0: this.cameraX - halfW,
          y0: this.cameraY - halfH,
          x1: this.cameraX + halfW,
          y1: this.cameraY + halfH,
        },
        {
          px: drawX + 8,
          py: drawY + 16,
          boxHalfW: this.isRidingPokemon
            ? Math.max(20, Math.round(ridingH * 0.42))
            : Math.max(12, Math.round(12 * this.playerScale)),
          boxH: this.isRidingPokemon
            ? Math.max(52, Math.round(ridingH * 1.25), Math.round(ridingH + 22 * ridingScale))
            : Math.max(34, Math.round(34 * this.playerScale)),
          fx: followerPx && !this.isRidingPokemon ? followerPx.x + 8 : undefined,
          fy: followerPx && !this.isRidingPokemon ? followerPx.y + 16 : undefined,
        }
      );
    } else if (this.currentScene === 'dark-castle' && this.darkCastleOverheadsRenderer) {
      const halfW = this.canvas.width / (2 * this.zoom);
      const halfH = this.canvas.height / (2 * this.zoom);
      this.darkCastleOverheadsRenderer(
        ctx,
        this.tick,
        {
          x0: this.cameraX - halfW,
          y0: this.cameraY - halfH,
          x1: this.cameraX + halfW,
          y1: this.cameraY + halfH,
        },
        {
          px: drawX + 8,
          py: drawY + 16,
          boxHalfW: Math.max(12, Math.round(12 * this.playerScale)),
          boxH: Math.max(34, Math.round(34 * this.playerScale)),
          fx: followerPx && !this.isRidingPokemon ? followerPx.x + 8 : undefined,
          fy: followerPx && !this.isRidingPokemon ? followerPx.y + 16 : undefined,
        }
      );
    } else if (this.currentScene === 'kingdom') {
      this.rpgOverworld.renderPlayerOverlays(this, ctx, drawX, drawY);
      if (this.kingdomOverheadsRenderer) {
        const halfW = this.canvas.width / (2 * this.zoom);
        const halfH = this.canvas.height / (2 * this.zoom);
        this.kingdomOverheadsRenderer(
          ctx,
          this.tick,
          {
            x0: this.cameraX - halfW,
            y0: this.cameraY - halfH,
            x1: this.cameraX + halfW,
            y1: this.cameraY + halfH,
          },
          {
            px: drawX + 8,
            py: drawY + 16,
          }
        );
      }
    }

    // Fly burst particles
    for (const p of this.flyBurstParticles) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
      ctx.restore();
    }

    // Authentic Pokémon tall grass immersion (grass blades rustle over trainer's feet — skipped when soaring high in the sky)
    if (this.isWorldScene() && !this.isJumpingLedge && !(this.isRidingPokemon && this.getRideClass() === 'sky')) {
      const curTile = this.map.ground[this.playerPos.y * this.map.w + this.playerPos.x];
      if (curTile === 2) {
        ctx.fillStyle = '#458f2f';
        ctx.fillRect(drawX + 1, drawY + 11, 14, 5);
        ctx.fillStyle = '#55a437';
        ctx.fillRect(drawX + 2, drawY + 9, 3, 4);
        ctx.fillRect(drawX + 7, drawY + 8, 3, 5);
        ctx.fillRect(drawX + 11, drawY + 10, 3, 4);
        ctx.fillStyle = '#8ce458';
        ctx.fillRect(drawX + 3, drawY + 8, 2, 2);
        ctx.fillRect(drawX + 8, drawY + 7, 2, 2);
      }
    }

    // 10. Day / Sunset / Night Atmosphere Overlay, Subtractive Lightmap & Dynamic Lighting
    if (this.isWorldScene()) {
      const portalCoords =
        this.currentScene === 'digimon'
          ? [
            { x: DIGI_RETURN_GATE.xMin, y: DIGI_RETURN_GATE.yMin, inner: 'rgba(0, 240, 255, 0.42)', mid: 'rgba(251, 191, 36, 0.16)' },
            { x: DIGI_KINGDOM_GATE.xMin, y: DIGI_KINGDOM_GATE.yMin, inner: 'rgba(251, 191, 36, 0.42)', mid: 'rgba(220, 38, 38, 0.18)' },
            { x: DIGI_DARK_CASTLE_GATE.xMin, y: DIGI_DARK_CASTLE_GATE.yMin + 0.5, inner: 'rgba(244, 63, 94, 0.44)', mid: 'rgba(147, 51, 234, 0.20)' },
            { x: DIGI_SKY_CASTLE_GATE.xMin, y: DIGI_SKY_CASTLE_GATE.yMin + 0.5, inner: 'rgba(125, 211, 252, 0.44)', mid: 'rgba(251, 191, 36, 0.20)' },
          ]
          : this.currentScene === 'kingdom'
            ? [{ x: KINGDOM_RETURN_GATE.xMin, y: KINGDOM_RETURN_GATE.yMin, inner: 'rgba(251, 191, 36, 0.40)', mid: 'rgba(56, 189, 248, 0.16)' }]
            : this.currentScene === 'harbour'
              ? [{ x: HARBOUR_RETURN_GATE.xMin, y: HARBOUR_RETURN_GATE.yMin, inner: 'rgba(251, 191, 36, 0.38)', mid: 'rgba(56, 189, 248, 0.14)' }]
              : this.currentScene === 'sky-castle'
                ? [{ x: SKY_CASTLE_RETURN_GATE.xMin, y: SKY_CASTLE_RETURN_GATE.yMin - 1, inner: 'rgba(125, 211, 252, 0.42)', mid: 'rgba(251, 191, 36, 0.18)' }]
                : this.currentScene === 'dark-castle'
                  ? [{ x: DARK_CASTLE_RETURN_GATE.xMin, y: DARK_CASTLE_RETURN_GATE.yMin - 1, inner: 'rgba(244, 63, 94, 0.44)', mid: 'rgba(147, 51, 234, 0.22)' }]
                  : [{ x: DIGI_GATE_PORTAL.xMin, y: DIGI_GATE_PORTAL.yMin, inner: 'rgba(0, 240, 255, 0.42)', mid: 'rgba(251, 191, 36, 0.16)' }];

      if (this.townAtmosphere === 'sunset' || this.townAtmosphere === 'night') {
        const nightCtx = {
          lamps: this.getActiveLamps(),
          lightBounds,
          playerPx: { x: drawX, y: drawY + hopArcY },
          followerPx,
          shakeX,
          shakeY,
          portals: portalCoords,
        };
        if (this.townAtmosphere === 'sunset') {
          renderSunsetAtmospherePass(this, ctx, nightCtx);
        } else {
          renderNightAtmospherePass(this, ctx, nightCtx);
        }
      } else if (this.currentScene === 'dark-castle' && this.darkCastleEdgeVignetteRenderer) {
        this.darkCastleEdgeVignetteRenderer(ctx, this.map.w, this.map.h);
      }

      // Rainy weather cool ambient wash
      if (this.weather === 'rain') {
        ctx.fillStyle = 'rgba(20, 45, 80, 0.12)';
        ctx.fillRect(0, 0, this.map.w * TILE_SIZE, this.map.h * TILE_SIZE);
      }
    }

    // 11. Dynamic Weather Particles & Fireflies
    this.renderWeatherParticles(ctx);

    // 12. Town Editor Overlay (Grid, Building Dragging, Coordinates Tooltip)
    if (this.isWorldScene() && this.editor?.isEnabled()) {
      this.editor.renderOverlay(ctx);
    }

    // 13. X-Ray Collision & Hidden Obstacle Inspector Overlay
    if (this.xrayMode) {
      this.renderXrayOverlay(ctx);
    }

    ctx.restore();

    // Position HTML DOM labels
    this.updateDomLabels();
  }

  private static readonly DIGIMON_ZONE_AURAS: Record<string, { inner: string; rim: string }> = {
    flame: { inner: 'rgba(249, 115, 22, 0.30)', rim: 'rgba(251, 146, 60, 0.65)' },
    cyber: { inner: 'rgba(14, 165, 233, 0.30)', rim: 'rgba(56, 189, 248, 0.65)' },
    aqua: { inner: 'rgba(6, 182, 212, 0.30)', rim: 'rgba(103, 232, 249, 0.65)' },
    holy: { inner: 'rgba(251, 191, 36, 0.28)', rim: 'rgba(253, 224, 71, 0.65)' },
    plaza: { inner: 'rgba(0, 240, 255, 0.28)', rim: 'rgba(251, 191, 36, 0.65)' },
  };

  private drawClippedWorldBg(ctx: CanvasRenderingContext2D, bg: HTMLCanvasElement) {
    const halfW = this.canvas.width / (2 * this.zoom);
    const halfH = this.canvas.height / (2 * this.zoom);
    const pad = TILE_SIZE;
    const sx = Math.max(0, Math.floor(this.cameraX - halfW - pad));
    const sy = Math.max(0, Math.floor(this.cameraY - halfH - pad));
    const ex = Math.min(bg.width, Math.ceil(this.cameraX + halfW + pad));
    const ey = Math.min(bg.height, Math.ceil(this.cameraY + halfH + pad));
    const sw = ex - sx;
    const sh = ey - sy;
    if (sw > 0 && sh > 0) {
      ctx.drawImage(bg, sx, sy, sw, sh, sx, sy, sw, sh);
    }
  }

  private renderPortalPulseOverlay(ctx: CanvasRenderingContext2D, startTileX: number, startTileY: number) {
    renderPortalPulseOverlayHelper(this, ctx, startTileX, startTileY);
  }

  /**
   * Renders all placed `kind === 'digimon'` entities with lazy DS sprite slicing,
   * elemental ground aura, N/S/W/E orientation mirroring, and distance-prioritized streaming.
   */
  private renderCustomDigimonEntities(ctx: CanvasRenderingContext2D) {
    const buildings = townConfig.getBuildings();
    if (buildings.length === 0) return;

    const halfViewW = (this.canvas.width / this.zoom) / 2;
    const halfViewH = (this.canvas.height / this.zoom) / 2;
    const cullMarginX = TILE_SIZE * 3;
    const cullMarginTop = TILE_SIZE * 2;
    const cullMarginBottom = TILE_SIZE * 5;
    const minViewX = this.cameraX - halfViewW - cullMarginX;
    const maxViewX = this.cameraX + halfViewW + cullMarginX;
    const minViewY = this.cameraY - halfViewH - cullMarginTop;
    const maxViewY = this.cameraY + halfViewH + cullMarginBottom;
    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    const showSpeechBubbles = this.zoom >= 1.0 * dpr;

    let missingQueue: Array<{ id: string; dist2: number }> | null = null;
    const seenMissing = new Set<string>();
    const visibleDrawList: Array<{
      b: (typeof buildings)[number];
      entry: DigimonCatalogEntry;
      pose: ReturnType<DigimonPatrolController['getRenderPose']>;
      bwPx: number;
      centerX: number;
      footY: number;
    }> = [];

    for (let i = 0; i < buildings.length; i++) {
      const b = buildings[i];
      if (b.kind !== 'digimon' || b.hidden) continue;

      const digiId = b.subType || b.id;
      const entry = getDigimonById(digiId);
      if (!entry) continue;

      const pose = this.digimonPatrol.getRenderPose(b);
      const bwPx = Math.max(TILE_SIZE, (b.w || 2) * TILE_SIZE);
      const bhPx = Math.max(TILE_SIZE, (b.h || 2) * TILE_SIZE);
      const centerX = pose.tileX * TILE_SIZE + bwPx / 2;
      const footY = pose.tileY * TILE_SIZE + bhPx - 2;
      if (centerX < minViewX || centerX > maxViewX || footY < minViewY || footY > maxViewY) {
        continue;
      }

      const cached = getDigimonSpritesSync(entry.id);
      if (!cached && !seenMissing.has(entry.id)) {
        seenMissing.add(entry.id);
        const dx = centerX - this.cameraX;
        const dy = footY - this.cameraY;
        if (!missingQueue) missingQueue = [];
        missingQueue.push({ id: entry.id, dist2: dx * dx + dy * dy });
      }

      visibleDrawList.push({ b, entry, pose, bwPx, centerX, footY });
    }

    // Back-to-front Y-depth sort so tall colossi cleanly overlap northern neighbors
    visibleDrawList.sort((a, b) => a.footY - b.footY || a.centerX - b.centerX);

    ctx.save();
    for (let i = 0; i < visibleDrawList.length; i++) {
      const { b, entry, pose, bwPx, centerX, footY } = visibleDrawList[i];
      const bob = pose.isWalking
        ? Math.abs(Math.sin(this.tick * 0.28 + b.x)) * 1.4
        : Math.sin(this.tick * 0.055 + b.x * 0.7) * 0.8;

      const entityScale = b.scaleMultiplier || 1;
      const digiHeightScale = DIGIMON_OVERWORLD_SCALE * entityScale;
      const cachedSprites = getDigimonSpritesSync(entry.id);
      const selected = cachedSprites
        ? selectDigimonOverworldFrame(entry, cachedSprites, pose.orientation, this.tick, false, pose.isWalking)
        : null;
      const metrics =
        cachedSprites && selected?.frame
          ? resolveDigimonFrameMetrics(entry, cachedSprites, selected.frame, digiHeightScale, digiHeightScale > 1.05)
          : null;
      const fallbackH = Math.max(18, Math.round((entry.overworldTargetHeight || 32) * digiHeightScale));
      const shadowRx = metrics ? metrics.shadowRx : Math.max(12, Math.round(13 * entityScale));
      const shadowRy = metrics ? metrics.shadowRy : Math.max(4, Number((4.4 * entityScale).toFixed(1)));
      const bubbleTopOffset = metrics ? metrics.coreTopOffset : fallbackH;
      const aura = TownEngine.DIGIMON_ZONE_AURAS[entry.elementZone] || TownEngine.DIGIMON_ZONE_AURAS.plaza;

      ctx.fillStyle = aura.inner;
      ctx.beginPath();
      ctx.ellipse(centerX, footY, shadowRx + 3.5, shadowRy + 1.2, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = aura.rim;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(centerX, footY, shadowRx + 2.2, shadowRy + 0.5, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(4, 10, 24, 0.48)';
      ctx.beginPath();
      ctx.ellipse(centerX, footY, shadowRx, shadowRy, 0, 0, Math.PI * 2);
      ctx.fill();

      this.drawDigimonOverworldSprite(
        ctx,
        entry,
        pose.orientation,
        this.tick,
        pose.isWalking,
        centerX,
        footY + bob,
        digiHeightScale,
        true,
        true
      );

      if (showSpeechBubbles) {
        const halfSpread = metrics ? Math.max(10, Math.min(24, Math.round(metrics.drawW * 0.45))) : bwPx / 2 - 2;
        const bx = Math.round(centerX + halfSpread - 4);
        const by = Math.round(footY - bubbleTopOffset - 6 + Math.sin(this.tick * 0.08 + b.x * 0.5) * 1.4);
        ctx.fillStyle = '#091526';
        ctx.beginPath();
        ctx.roundRect(bx, by, 13, 9, 3);
        ctx.fill();
        ctx.strokeStyle = '#00f0ff';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.fillStyle = '#67e8f9';
        ctx.fillRect(bx + 2.5, by + 3.5, 1.5, 1.5);
        ctx.fillRect(bx + 5.5, by + 3.5, 1.5, 1.5);
        ctx.fillRect(bx + 8.5, by + 3.5, 1.5, 1.5);
      }
    }
    ctx.restore();

    // Stream missing visible Digimon sprites closest-to-camera first without flooding the queue
    if (missingQueue && missingQueue.length > 0 && getPendingDigimonLoadCount() < 4) {
      missingQueue.sort((a, b) => a.dist2 - b.dist2);
      let enqueued = 0;
      for (const item of missingQueue) {
        if (getPendingDigimonLoadCount() >= 4 || enqueued >= 3) break;
        requestDigimonSprites(item.id, () => this.wake(), 'overworld');
        enqueued++;
      }
    }
  }

  drawDigimonOverworldSprite(
    ctx: CanvasRenderingContext2D,
    entry: DigimonCatalogEntry,
    orientation: 'N' | 'S' | 'E' | 'W',
    animTick: number,
    isWalking: boolean,
    centerX: number,
    footY: number,
    heightScale = 1,
    drawLoadingFallback = true,
    skipRequest = false
  ): boolean {
    const sprites = skipRequest
      ? getDigimonSpritesSync(entry.id)
      : requestDigimonSprites(entry.id, () => this.wake(), 'overworld');
    if (!sprites) {
      if (drawLoadingFallback) {
        const pulse = 0.4 + 0.3 * Math.sin(this.tick * 0.12);
        ctx.fillStyle = `rgba(0, 240, 255, ${pulse})`;
        ctx.fillRect(centerX - 8, footY - 24, 16, 22);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 1;
        ctx.strokeRect(centerX - 8, footY - 24, 16, 22);
      }
      return false;
    }

    const { frame, flipX } = selectDigimonOverworldFrame(
      entry,
      sprites,
      orientation,
      animTick,
      false,
      isWalking
    );
    if (!frame) return false;

    drawNormalizedDigimonSprite(ctx, entry, sprites, frame, {
      centerX,
      footY,
      flipX,
      scaleMultiplier: heightScale,
      allowDsUpscale: heightScale > 1.01,
      debugOverlay: this.digiDebugMode && this.currentScene === 'digimon',
    });
    return true;
  }

  private renderWeatherParticles(ctx: CanvasRenderingContext2D) {
    renderWeatherParticlesHelper(this, ctx);
  }

  private onPlayerStepStart(newTarget: Vec) {
    this.exitScenicVista();
    if (!this.activeFollower) return;

    if (this.isRidingPokemon) {
      this.followerPos = { ...this.playerPos };
      this.followerTarget = { ...newTarget };
      this.followerDir = this.playerDir;
      this.followerFacing = this.playerDir === 'left' ? 'left' : 'right';
      return;
    }

    this.followerPos = { ...this.followerTarget };

    // Check if player is reversing direction towards the follower (into the gap tile or follower's tile)
    const isReversing =
      (newTarget.x === this.followerPos.x && newTarget.y === this.followerPos.y) ||
      (this.followerTrail.length > 0 &&
        newTarget.x === this.followerTrail[0].x &&
        newTarget.y === this.followerTrail[0].y);

    if (isReversing) {
      // Step follower backwards away from player to maintain the 1-tile gap
      const dx = this.followerPos.x - newTarget.x;
      const dy = this.followerPos.y - newTarget.y;
      const backupX = this.followerPos.x + dx;
      const backupY = this.followerPos.y + dy;

      if (this.canWalk(backupX, backupY)) {
        this.followerTarget = { x: backupX, y: backupY };
      } else {
        // Wall behind: follower holds position
        this.followerTarget = { ...this.followerPos };
      }
      this.followerTrail = [{ ...newTarget }];
    } else {
      // Normal movement along the breadcrumb trail (1-tile gap behind player)
      if (this.followerTrail.length > 0) {
        this.followerTarget = { ...this.followerTrail[0] };
        this.followerTrail.shift();
      } else {
        this.followerTarget = { ...this.playerPos };
      }
      this.followerTrail.push({ ...this.playerPos });
    }

    const dx = this.followerTarget.x - this.followerPos.x;
    const dy = this.followerTarget.y - this.followerPos.y;
    if (dx > 0) {
      this.followerDir = 'right';
      this.followerFacing = 'right';
    } else if (dx < 0) {
      this.followerDir = 'left';
      this.followerFacing = 'left';
    } else if (dy > 0) {
      this.followerDir = 'down';
      if (this.playerDir === 'right' || this.playerDir === 'left') {
        this.followerFacing = this.playerDir;
      }
    } else if (dy < 0) {
      this.followerDir = 'up';
      if (this.playerDir === 'right' || this.playerDir === 'left') {
        this.followerFacing = this.playerDir;
      }
    } else {
      // Stationary: face towards the player
      const pdx = this.playerPos.x - this.followerPos.x;
      const pdy = this.playerPos.y - this.followerPos.y;
      if (Math.abs(pdx) >= Math.abs(pdy)) {
        if (pdx !== 0) {
          this.followerDir = pdx > 0 ? 'right' : 'left';
          this.followerFacing = pdx > 0 ? 'right' : 'left';
        }
      } else {
        if (pdy !== 0) {
          this.followerDir = pdy > 0 ? 'down' : 'up';
        }
      }
    }
  }

  private getTileBehind(x: number, y: number, dir: Dir, dist = 1): Vec {
    if (dir === 'up') return { x, y: y + dist };
    if (dir === 'down') return { x, y: y - dist };
    if (dir === 'left') return { x: x + dist, y };
    return { x: x - dist, y };
  }

  private getFollowerInitialPos(playerX: number, playerY: number, dir: Dir): { pos: Vec; trail: Vec[] } {
    const behind1 = this.getTileBehind(playerX, playerY, dir, 1);
    const behind2 = this.getTileBehind(playerX, playerY, dir, 2);

    // Prefer 2-tile distance (1-tile empty gap between player and follower)
    if (this.canWalk(behind2.x, behind2.y) && this.canWalk(behind1.x, behind1.y)) {
      return { pos: behind2, trail: [behind1] };
    }
    // If 2 tiles straight behind is blocked, check adjacent walkable tiles of behind1
    const alts: Vec[] = [
      { x: behind1.x + 1, y: behind1.y },
      { x: behind1.x - 1, y: behind1.y },
      { x: behind1.x, y: behind1.y + 1 },
      { x: behind1.x, y: behind1.y - 1 },
    ];
    for (const alt of alts) {
      if (alt.x === playerX && alt.y === playerY) continue;
      if (this.canWalk(alt.x, alt.y) && this.canWalk(behind1.x, behind1.y)) {
        return { pos: alt, trail: [behind1] };
      }
    }
    // Fallback: 1-tile distance if tight space
    if (this.canWalk(behind1.x, behind1.y)) {
      return { pos: behind1, trail: [behind1] };
    }
    return { pos: { x: playerX, y: playerY }, trail: [{ x: playerX, y: playerY }] };
  }

  public getActiveFollower(): FollowerPokemon | null {
    return this.activeFollower;
  }

  public setActiveFollower(id: string | null, announce = true) {
    if (!id || id === 'none' || id === 'dismiss') {
      if (this.isRidingPokemon) {
        this.isRidingPokemon = false;
        this.ensureSafeFootPosition();
        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('town:pokeride-changed', {
              detail: { active: false, follower: null, rideClass: 'charge' },
            })
          );
        }
      }
      this.activeFollower = null;
      if (typeof window !== 'undefined') {
        setStoredActiveFollower(null);
      }
      this.wake();
      if (announce && typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('town:editor-toast', {
            detail:
              this.currentScene === 'digimon'
                ? '👟 Partner companion diistirahatkan.'
                : '👟 Pokémon partner diistirahatkan.',
          })
        );
        window.dispatchEvent(
          new CustomEvent('town:follower-changed', {
            detail: { follower: null, followerId: null },
          })
        );
        window.dispatchEvent(
          new CustomEvent('digimon:companion-changed', {
            detail: { companion: null, companionId: null },
          })
        );
      }
      return;
    }

    const followersMap: Record<string, { name: string; title: string; icon: string }> = {
      lucario: { name: 'Lucario', title: 'Aura Guardian', icon: '🌀' },
      charizard: { name: 'Charizard', title: 'Flame Titan', icon: '🔥' },
      gardevoir: { name: 'Gardevoir', title: 'Psychic/Fairy Guardian', icon: '🧚' },
      celebi: { name: 'Celebi', title: 'Time Travel Forest Guardian', icon: '🌿' },
      tyranitar: { name: 'Tyranitar', title: 'Armor Rock', icon: '🪨' },
      garchomp: { name: 'Garchomp', title: 'Mach Dragon', icon: '🦈' },
      urshifu: { name: 'Urshifu', title: 'Rapid Strike', icon: '🌊' },
      rayquaza: { name: 'Rayquaza', title: 'Sky High Dragon', icon: '🐉' },
      mewtwo: { name: 'Mewtwo', title: 'Psychic Overlord', icon: '🔮' },
      arceus: { name: 'Arceus', title: 'Alpha Architect', icon: '✨' },
      dialga: { name: 'Dialga', title: 'Temporal Dragon', icon: '⏳' },
      palkia: { name: 'Palkia', title: 'Spatial Dragon', icon: '🌌' },
      pikachu: { name: 'Pikachu', title: 'Electric Mascot', icon: '⚡' },
      reshiram: { name: 'Reshiram', title: 'Vast White Dragon', icon: '🤍' },
      zekrom: { name: 'Zekrom', title: 'Deep Black Dragon', icon: '🖤' },
      giratina: { name: 'Giratina', title: 'Renegade Shadow', icon: '👻' },
      groudon: { name: 'Groudon', title: 'Continent Titan', icon: '🌋' },
      kyogre: { name: 'Kyogre', title: 'Sea Basin Titan', icon: '🌊' },
      gyarados: { name: 'Gyarados', title: 'Atrocious Water Titan', icon: '🌊' },
      snorlax: { name: 'Snorlax', title: 'Sleeping Titan', icon: '😴' },
      latios: { name: 'Latios', title: 'Eon Jet Guardian', icon: '✈️' },
      latias: { name: 'Latias', title: 'Eon Mist Guardian', icon: '💖' },
      darkrai: { name: 'Darkrai', title: 'Pitch-Black Shadow', icon: '🌑' },
      necrozma: { name: 'Necrozma', title: 'Prism Solar Light', icon: '🦁' },
      lunala: { name: 'Lunala', title: 'Moone Lunar Beast', icon: '🌙' },
      solgaleo: { name: 'Solgaleo', title: 'Sunne Solar Beast', icon: '☀️' },
      samurott: { name: 'Samurott', title: 'Formidable Seamitar', icon: '⚔️' },
      empoleon: { name: 'Empoleon', title: 'Emperor Hydro Trident', icon: '🐧' },
      regigigas: { name: 'Regigigas', title: 'Colossal Continent Mover', icon: '🗿' },
      koraidon: { name: 'Koraidon', title: 'Winged King Apex Rider', icon: '🦖' },
      eternatus: { name: 'Eternatus', title: 'Dynamax Core Sovereign', icon: '☄️' },
      lugia: { name: 'Lugia', title: 'Guardian of the Seas', icon: '🌊' },
      archaludon: { name: 'Archaludon', title: 'Alloy Railgun Dragon', icon: '⚡' },
      gougingfire: { name: 'Gouging Fire', title: 'Paradox Magma Sovereign', icon: '🔥' },
      greattusk: { name: 'Great Tusk', title: 'Paradox Iron-Tusk Titan', icon: '🐘' },
      kyurem: { name: 'Kyurem', title: 'Boundary Ice Dragon', icon: '❄️' },
      salamence: { name: 'Salamence', title: 'Sky Crimson Wing', icon: '🐲' },
    };

    const rawLower = id.trim().toLowerCase();
    const cleanId = rawLower.replace(/[^a-z]/g, '');
    const exactPokemon = Object.prototype.hasOwnProperty.call(followersMap, rawLower) ? rawLower : undefined;
    const exactDigimon = !exactPokemon ? getDigimonById(id) : undefined;
    const fuzzyPokemon =
      !exactPokemon && !exactDigimon
        ? Object.keys(followersMap).find((k) => cleanId.includes(k))
        : undefined;
    const matchedKey = exactPokemon || fuzzyPokemon;
    const digiMatch = exactDigimon;
    if (!matchedKey && !digiMatch) return;

    const companionId = matchedKey || digiMatch!.id;
    this.pmdAnimator.preloadPokemon(companionId);
    const data = matchedKey
      ? followersMap[matchedKey]
      : {
        name: digiMatch!.name,
        title: `${digiMatch!.stage} · ${digiMatch!.attribute}`,
        icon: digiMatch!.iconEmoji,
      };
    this.activeFollower = {
      id: companionId,
      name: data.name,
      title: data.title,
      icon: data.icon,
    };
    if (digiMatch) {
      requestDigimonSprites(digiMatch.id, () => this.wake(), 'overworld');
    }

    if (this.isRidingPokemon) {
      if (this.getRideClass(companionId) === 'charge') {
        this.ensureSafeFootPosition();
      }
      this.followerPos = { ...this.playerPos };
      this.followerTarget = { ...this.playerTarget };
      this.followerTrail = [];
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('town:pokeride-changed', {
            detail: { active: true, follower: this.activeFollower, rideClass: this.getRideClass(companionId) },
          })
        );
      }
    } else {
      const init = this.getFollowerInitialPos(this.playerPos.x, this.playerPos.y, this.playerDir);
      this.followerPos = { ...init.pos };
      this.followerTarget = { ...init.pos };
      this.followerTrail = [...init.trail];
    }
    this.followerDir = this.playerDir;
    this.followerFacing = this.playerDir === 'left' ? 'left' : 'right';
    this.followerEmoteTime = 90;
    this.followerEmote = '❤️';

    if (typeof window !== 'undefined') {
      setStoredActiveFollower(companionId);
    }
    sfx.confirm();
    this.wake();

    if (announce && typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('town:editor-toast', {
          detail: `🤝 ${data.icon} ${data.name} (${data.title}) is now your walking partner!`,
        })
      );
      window.dispatchEvent(
        new CustomEvent('town:follower-changed', {
          detail: { follower: this.activeFollower, followerId: this.activeFollower.id },
        })
      );
      window.dispatchEvent(
        new CustomEvent('digimon:companion-changed', {
          detail: { companion: this.activeFollower, companionId: this.activeFollower.id },
        })
      );
    }
  }

  public triggerSignatureMove(pokemonId: string, originX?: number, originY?: number) {
    triggerSignatureMoveHelper(this, pokemonId, originX, originY);
  }

  private drawFollower(ctx: CanvasRenderingContext2D) {
    drawFollowerHelper(this, ctx);
  }

  public drawGardevoirPsychicAura(
    ctx: CanvasRenderingContext2D,
    coreX: number,
    coreY: number,
    withSparkles: boolean = true
  ) {
    drawGardevoirPsychicAuraHelper(ctx, this.tick, coreX, coreY, withSparkles);
  }

  public drawCelebiForestAura(
    ctx: CanvasRenderingContext2D,
    coreX: number,
    coreY: number,
    withSparkles: boolean = true
  ) {
    drawCelebiForestAuraHelper(ctx, this.tick, coreX, coreY, withSparkles);
  }

  private spawnRideMountFX() {
    spawnRideMountFXHelper(this);
  }

  private spawnRideTrailFX(drawX: number, drawY: number) {
    spawnRideTrailFXHelper(this, drawX, drawY);
  }

  private drawPokeRide(
    ctx: CanvasRenderingContext2D,
    drawX: number,
    drawY: number,
    stepFrame: number
  ) {
    drawPokeRideHelper(this, ctx, drawX, drawY, stepFrame);
  }

  private renderMoveParticles(ctx: CanvasRenderingContext2D) {
    renderMoveParticlesHelper(this, ctx);
  }

  public getActiveResonance(): ResonanceMatch | null {
    return findActiveResonanceHelper(this);
  }

  public triggerResonanceBurst(): ResonanceMatch | null {
    const match = triggerResonanceBurstHelper(this);
    if (!match) return null;
    if (match.grantsSpeedBoost) {
      this.coffeeBoostTimer = 15;
    }
    if (match.shiftsWeather && this.weather === 'petals') {
      this.setWeather(match.shiftsWeather);
    }
    return match;
  }
}
