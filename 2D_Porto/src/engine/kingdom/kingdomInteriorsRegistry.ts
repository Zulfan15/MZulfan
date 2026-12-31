import type { PokemonPMDAnimator } from '../pokemonPMDAnimator';
import type { KingdomInteriorProp } from '../kingdomInteriorShared';
import { KINGDOM_BUILDING_DOORS } from '../kingdomMap';
import type { Dir } from '../types';

const fmtSpawn = (sp: { x: number; y: number; dir: Dir }) => `${sp.x},${sp.y},${sp.dir}`;
import {
  THRONE_COLS,
  THRONE_ROWS,
  THRONE_SPAWN,
  THRONE_COLLISION,
  THRONE_PROPS,
  renderThroneHallScene,
} from './throneHallScene';
import {
  BLACKSMITH_COLS,
  BLACKSMITH_ROWS,
  BLACKSMITH_SPAWN,
  BLACKSMITH_COLLISION,
  BLACKSMITH_EXIT_TILE,
  BLACKSMITH_FRAME_BG,
  BLACKSMITH_LABELS,
  BLACKSMITH_PROPS,
  renderBlacksmithOverhead,
  renderBlacksmithScene,
} from './blacksmithScene';
import {
  TAVERN_COLS,
  TAVERN_ROWS,
  TAVERN_SPAWN,
  TAVERN_COLLISION,
  TAVERN_PROPS,
  renderTavernScene,
} from './tavernScene';
import {
  MAGE_COLS,
  MAGE_ROWS,
  MAGE_SPAWN,
  MAGE_COLLISION,
  MAGE_EXIT_TILE,
  MAGE_FRAME_BG,
  MAGE_LABELS,
  MAGE_PROPS,
  renderMageTowerOverhead,
  renderMageTowerScene,
} from './mageTowerScene';
import {
  BARRACKS_COLS,
  BARRACKS_ROWS,
  BARRACKS_SPAWN,
  BARRACKS_COLLISION,
  BARRACKS_PROPS,
  renderBarracksScene,
} from './barracksScene';
import {
  ABBEY_COLS,
  ABBEY_ROWS,
  ABBEY_SPAWN,
  ABBEY_COLLISION,
  ABBEY_PROPS,
  renderAbbeyScene,
} from './abbeyScene';
import {
  JOUSTING_COLS,
  JOUSTING_ROWS,
  JOUSTING_SPAWN,
  JOUSTING_COLLISION,
  JOUSTING_PROPS,
  renderJoustingScene,
} from './joustingScene';

export type KingdomInteriorSceneId =
  | 'kingdom-castle'
  | 'kingdom-blacksmith'
  | 'kingdom-tavern'
  | 'kingdom-mage-tower'
  | 'kingdom-barracks'
  | 'kingdom-chapel'
  | 'kingdom-jousting';

export interface KingdomInteriorConfig {
  id: KingdomInteriorSceneId;
  cols: number;
  rows: number;
  scrolling?: boolean;
  singleProximityLabels?: boolean;
  frameBg?: string;
  exitTile?: { x: number; y: number };
  spawn: typeof THRONE_SPAWN;
  collision: Uint8Array;
  props: KingdomInteriorProp[];
  render: (
    ctx: CanvasRenderingContext2D,
    tick: number,
    pmdAnimator?: PokemonPMDAnimator,
    playerTileY?: number,
  ) => void;
  renderOverhead?: (ctx: CanvasRenderingContext2D, tick: number, playerTileY?: number) => void;
  exitRespawn: string;
  exitRoute: string;
  waveColor: string;
  pmPreloads: string[];
  digimonPreloads: string[];
  title: string;
  icon: string;
  guideText: string;
  labels: Record<
    string,
    {
      x: number;
      y: number;
      w: number;
      h: number;
      lift?: number;
      anchorBelow?: boolean;
      belowOffset?: number;
      proximity?: boolean;
    }
  >;
}

const REGISTRY: Record<KingdomInteriorSceneId, KingdomInteriorConfig> = {
  'kingdom-castle': {
    id: 'kingdom-castle',
    cols: THRONE_COLS,
    rows: THRONE_ROWS,
    spawn: THRONE_SPAWN,
    collision: THRONE_COLLISION,
    props: THRONE_PROPS,
    render: renderThroneHallScene,
    exitRespawn: fmtSpawn(KINGDOM_BUILDING_DOORS.castle.spawn),
    exitRoute: '/kingdom?from=castle',
    waveColor: '#fbbf24',
    pmPreloads: ['solgaleo'],
    digimonPreloads: ['omnimon', 'gallantmon'],
    title: 'Grand Throne Hall',
    icon: '👑',
    guideText: 'Welcome to Grand Throne Hall (15×12)! Walk up the royal red carpet to commune with King Solgaleo and the Royal Knights Omnimon & Gallantmon.',
    labels: {
      solgaleo: { x: 7, y: 2, w: 1, h: 1, lift: 1.3 },
      'royal-throne': { x: 6, y: 1, w: 3, h: 1, lift: 0.95 },
      'royal-charter': { x: 1, y: 3, w: 2, h: 2, lift: 0.55 },
      'treasury-coffer': { x: 12, y: 3, w: 2, h: 2, lift: 0.55 },
      omnimon: { x: 2, y: 6, w: 1, h: 1, lift: 1.05 },
      gallantmon: { x: 12, y: 6, w: 1, h: 1, lift: 1.05 },
      'sovereign-seal': { x: 7, y: 6, w: 1, h: 1, lift: 1.0 },
      'vanguard-display': { x: 1, y: 8, w: 2, h: 2, lift: 0.5 },
      'diplomacy-lectern': { x: 12, y: 8, w: 2, h: 2, lift: 0.5 },
    },
  },
  'kingdom-blacksmith': {
    id: 'kingdom-blacksmith',
    cols: BLACKSMITH_COLS,
    rows: BLACKSMITH_ROWS,
    scrolling: true,
    singleProximityLabels: false,
    frameBg: BLACKSMITH_FRAME_BG,
    exitTile: BLACKSMITH_EXIT_TILE,
    spawn: BLACKSMITH_SPAWN,
    collision: BLACKSMITH_COLLISION,
    props: BLACKSMITH_PROPS,
    render: renderBlacksmithScene,
    renderOverhead: renderBlacksmithOverhead,
    exitRespawn: fmtSpawn(KINGDOM_BUILDING_DOORS.blacksmith.spawn),
    exitRoute: '/kingdom?from=blacksmith',
    waveColor: '#fb923c',
    pmPreloads: ['archaludon', 'tyranitar'],
    digimonPreloads: ['cannondramon'],
    title: 'Dragonflame Blacksmith',
    icon: '⚒️',
    guideText: 'Welcome to the Grand Royal Foundry (23×20)! Ascend past molten gold conduits to the Elevated Blast Hearth beside Archaludon, inspect the West Stack Armory & Waterwheel Bellows with Tyranitar, or quench steel with Cannondramon.',
    labels: BLACKSMITH_LABELS,
  },
  'kingdom-tavern': {
    id: 'kingdom-tavern',
    cols: TAVERN_COLS,
    rows: TAVERN_ROWS,
    spawn: TAVERN_SPAWN,
    collision: TAVERN_COLLISION,
    props: TAVERN_PROPS,
    render: renderTavernScene,
    exitRespawn: fmtSpawn(KINGDOM_BUILDING_DOORS.tavern.spawn),
    exitRoute: '/kingdom?from=tavern',
    waveColor: '#f59e0b',
    pmPreloads: ['empoleon', 'snorlax', 'samurott'],
    digimonPreloads: [],
    title: 'Golden Griffin Tavern',
    icon: '🍺',
    guideText: 'Welcome to The Golden Griffin Inn (15×12)! Feast with Snorlax, order drinks from Empoleon, and read Mission Quests beside Samurott.',
    labels: {
      empoleon: { x: 7, y: 2, w: 1, h: 1, lift: 1.25 },
      'oak-bar': { x: 6, y: 1, w: 3, h: 1, lift: 0.95 },
      'quest-board': { x: 1, y: 3, w: 2, h: 2, lift: 0.55 },
      'ale-barrels': { x: 12, y: 3, w: 2, h: 2, lift: 0.55 },
      snorlax: { x: 2, y: 6, w: 1, h: 1, lift: 1.05 },
      samurott: { x: 12, y: 6, w: 1, h: 1, lift: 1.05 },
      'banquet-table': { x: 7, y: 6, w: 1, h: 1, lift: 1.0 },
      'hearth-fireplace': { x: 1, y: 8, w: 2, h: 2, lift: 0.5 },
      'bard-stage': { x: 12, y: 8, w: 2, h: 2, lift: 0.5 },
    },
  },
  'kingdom-mage-tower': {
    id: 'kingdom-mage-tower',
    cols: MAGE_COLS,
    rows: MAGE_ROWS,
    scrolling: true,
    singleProximityLabels: false,
    frameBg: MAGE_FRAME_BG,
    exitTile: MAGE_EXIT_TILE,
    spawn: MAGE_SPAWN,
    collision: MAGE_COLLISION,
    props: MAGE_PROPS,
    render: renderMageTowerScene,
    renderOverhead: renderMageTowerOverhead,
    exitRespawn: fmtSpawn(KINGDOM_BUILDING_DOORS['mage-tower'].spawn),
    exitRoute: '/kingdom?from=mage-tower',
    waveColor: '#c084fc',
    pmPreloads: ['mewtwo', 'latias', 'latios'],
    digimonPreloads: [],
    title: 'Astral Mage Sanctum',
    icon: '🔮',
    guideText: 'Welcome to the Grand Arcane Sanctum (23×20)! Ascend the stepped octagonal tower past glowing ley-lines to consult Archmage Mewtwo beneath the Brass Observatory, or inspect the Codex, Alembic, Mana Prism & Orrery with Latias & Latios.',
    labels: MAGE_LABELS,
  },
  'kingdom-barracks': {
    id: 'kingdom-barracks',
    cols: BARRACKS_COLS,
    rows: BARRACKS_ROWS,
    spawn: BARRACKS_SPAWN,
    collision: BARRACKS_COLLISION,
    props: BARRACKS_PROPS,
    render: renderBarracksScene,
    exitRespawn: fmtSpawn(KINGDOM_BUILDING_DOORS.barracks.spawn),
    exitRoute: '/kingdom?from=barracks',
    waveColor: '#38bdf8',
    pmPreloads: ['lucario', 'salamence'],
    digimonPreloads: ['kentaurosmon'],
    title: "Knights' Barracks",
    icon: '🛡️',
    guideText: "Welcome to Knights' Order Barracks (15×12)! Inspect the Hall of Valor and train beside Lucario, Kentaurosmon & Salamence.",
    labels: {
      lucario: { x: 7, y: 2, w: 1, h: 1, lift: 1.25 },
      'war-map': { x: 6, y: 1, w: 3, h: 1, lift: 0.95 },
      'honors-banner': { x: 1, y: 3, w: 2, h: 2, lift: 0.55 },
      'archery-rack': { x: 12, y: 3, w: 2, h: 2, lift: 0.55 },
      kentaurosmon: { x: 2, y: 6, w: 1, h: 1, lift: 1.05 },
      salamence: { x: 12, y: 6, w: 1, h: 1, lift: 1.05 },
      'vanguard-crest': { x: 7, y: 6, w: 1, h: 1, lift: 1.0 },
      'training-dummy': { x: 1, y: 8, w: 2, h: 2, lift: 0.5 },
      'quarters-trunk': { x: 12, y: 8, w: 2, h: 2, lift: 0.5 },
    },
  },
  'kingdom-chapel': {
    id: 'kingdom-chapel',
    cols: ABBEY_COLS,
    rows: ABBEY_ROWS,
    spawn: ABBEY_SPAWN,
    collision: ABBEY_COLLISION,
    props: ABBEY_PROPS,
    render: renderAbbeyScene,
    exitRespawn: fmtSpawn(KINGDOM_BUILDING_DOORS.chapel.spawn),
    exitRoute: '/kingdom?from=chapel',
    waveColor: '#60a5fa',
    pmPreloads: ['lugia'],
    digimonPreloads: ['seraphimon', 'guardiangemon'],
    title: 'Saint Avalon Abbey',
    icon: '⛪',
    guideText: 'Welcome to Saint Avalon Abbey (15×12)! Ring the Cathedral Bells with Guardian Lugia and choir Digimon Seraphimon & GuardiAngemon.',
    labels: {
      lugia: { x: 7, y: 2, w: 1, h: 1, lift: 1.3 },
      'rose-stained-glass': { x: 6, y: 1, w: 3, h: 1, lift: 0.95 },
      'bell-carillon': { x: 1, y: 3, w: 2, h: 2, lift: 0.55 },
      'contact-scroll': { x: 12, y: 3, w: 2, h: 2, lift: 0.55 },
      seraphimon: { x: 2, y: 6, w: 1, h: 1, lift: 1.05 },
      guardiangemon: { x: 12, y: 6, w: 1, h: 1, lift: 1.05 },
      'grace-altar': { x: 7, y: 6, w: 1, h: 1, lift: 1.0 },
      'chapel-pews': { x: 1, y: 8, w: 2, h: 2, lift: 0.5 },
      'blessing-font': { x: 12, y: 8, w: 2, h: 2, lift: 0.5 },
    },
  },
  'kingdom-jousting': {
    id: 'kingdom-jousting',
    cols: JOUSTING_COLS,
    rows: JOUSTING_ROWS,
    spawn: JOUSTING_SPAWN,
    collision: JOUSTING_COLLISION,
    props: JOUSTING_PROPS,
    render: renderJoustingScene,
    exitRespawn: fmtSpawn(KINGDOM_BUILDING_DOORS.jousting.spawn),
    exitRoute: '/kingdom?from=jousting',
    waveColor: '#ef4444',
    pmPreloads: ['koraidon'],
    digimonPreloads: ['blackwargreymon', 'imp_fighter'],
    title: 'Royal Jousting Arena',
    icon: '🐎',
    guideText: 'Welcome to the Stone Jousting Colosseum (15×12)! Step onto the golden sand tournament pit to face Koraidon, BlackWarGreymon & Imperialdramon!',
    labels: {
      koraidon: { x: 7, y: 2, w: 1, h: 1, lift: 1.3 },
      'royal-pavilion': { x: 6, y: 1, w: 3, h: 1, lift: 0.95 },
      'lance-rack': { x: 1, y: 3, w: 2, h: 2, lift: 0.55 },
      'herald-drum': { x: 12, y: 3, w: 2, h: 2, lift: 0.55 },
      blackwargreymon: { x: 2, y: 6, w: 1, h: 1, lift: 1.05 },
      imp_fighter: { x: 12, y: 6, w: 1, h: 1, lift: 1.05 },
      'sand-stable': { x: 1, y: 8, w: 2, h: 2, lift: 0.5 },
      'arena-scoreboard': { x: 12, y: 8, w: 2, h: 2, lift: 0.5 },
    },
  },
};

export function isKingdomInteriorScene(id: string): id is KingdomInteriorSceneId {
  return id in REGISTRY;
}

export function getKingdomInteriorConfig(id: string): KingdomInteriorConfig | undefined {
  return isKingdomInteriorScene(id) ? REGISTRY[id] : undefined;
}
