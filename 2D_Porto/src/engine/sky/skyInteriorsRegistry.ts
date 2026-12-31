import type { PokemonPMDAnimator } from '../pokemonPMDAnimator';
import type { SkyInteriorProp } from '../skyInteriorShared';
import { SKY_CASTLE_BUILDING_DOORS } from '../skyCastleMap';

const fmtSpawn = (s: { x: number; y: number; dir: string }) => `${s.x},${s.y},${s.dir}`;
import {
  CITADEL_COLS,
  CITADEL_ROWS,
  CITADEL_SPAWN,
  CITADEL_COLLISION,
  CITADEL_EXIT_TILE,
  CITADEL_FRAME_BG,
  CITADEL_LABELS,
  CITADEL_PROPS,
  renderCitadelOverhead,
  renderCitadelScene,
} from './citadelScene';
import {
  WINDMILL_COLS,
  WINDMILL_ROWS,
  WINDMILL_SPAWN,
  WINDMILL_COLLISION,
  WINDMILL_EXIT_TILE,
  WINDMILL_FRAME_BG,
  WINDMILL_LABELS,
  WINDMILL_PROPS,
  renderWindmillOverhead,
  renderWindmillScene,
} from './windmillScene';
import {
  WORKSHOP_COLS,
  WORKSHOP_ROWS,
  WORKSHOP_SPAWN,
  WORKSHOP_COLLISION,
  WORKSHOP_EXIT_TILE,
  WORKSHOP_FRAME_BG,
  WORKSHOP_LABELS,
  WORKSHOP_PROPS,
  renderWorkshopOverhead,
  renderWorkshopScene,
} from './workshopScene';
import {
  INN_COLS,
  INN_ROWS,
  INN_SPAWN,
  INN_COLLISION,
  INN_EXIT_TILE,
  INN_FRAME_BG,
  INN_LABELS,
  INN_PROPS,
  renderInnOverhead,
  renderInnScene,
} from './innScene';
import {
  OBSERVATORY_COLS,
  OBSERVATORY_ROWS,
  OBSERVATORY_SPAWN,
  OBSERVATORY_COLLISION,
  OBSERVATORY_EXIT_TILE,
  OBSERVATORY_FRAME_BG,
  OBSERVATORY_LABELS,
  OBSERVATORY_PROPS,
  renderObservatoryOverhead,
  renderObservatoryScene,
} from './observatoryScene';
import {
  CHAPEL_COLS,
  CHAPEL_ROWS,
  CHAPEL_SPAWN,
  CHAPEL_COLLISION,
  CHAPEL_EXIT_TILE,
  CHAPEL_FRAME_BG,
  CHAPEL_LABELS,
  CHAPEL_PROPS,
  renderChapelOverhead,
  renderChapelScene,
} from './chapelScene';

export type SkyInteriorSceneId =
  | 'sky-citadel'
  | 'sky-windmill'
  | 'sky-workshop'
  | 'sky-inn'
  | 'sky-observatory'
  | 'sky-chapel';

export interface SkyInteriorConfig {
  id: SkyInteriorSceneId;
  cols: number;
  rows: number;
  scrolling?: boolean;
  singleProximityLabels?: boolean;
  frameBg?: string;
  exitTile?: { x: number; y: number };
  spawn: typeof CITADEL_SPAWN;
  collision: Uint8Array;
  props: SkyInteriorProp[];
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

const REGISTRY: Record<SkyInteriorSceneId, SkyInteriorConfig> = {
  'sky-citadel': {
    id: 'sky-citadel',
    cols: CITADEL_COLS,
    rows: CITADEL_ROWS,
    scrolling: true,
    singleProximityLabels: true,
    frameBg: CITADEL_FRAME_BG,
    exitTile: CITADEL_EXIT_TILE,
    spawn: CITADEL_SPAWN,
    collision: CITADEL_COLLISION,
    props: CITADEL_PROPS,
    render: renderCitadelScene,
    renderOverhead: renderCitadelOverhead,
    exitRespawn: fmtSpawn(SKY_CASTLE_BUILDING_DOORS.citadel.spawn),
    exitRoute: '/sky-castle?from=citadel',
    waveColor: '#38bdf8',
    pmPreloads: ['rayquaza'],
    digimonPreloads: ['imp_paladin', 'valkyrimon'],
    title: 'White Marble Sky Citadel',
    icon: '👑',
    guideText:
      'Welcome inside White Marble Sky Citadel! Ascend the Grand Colonnade past twin marble fountains and warrior galleries to synchronize all 3 Sovereign Pillars beside Rayquaza, Imperialdramon PM & Valkyrimon.',
    labels: CITADEL_LABELS,
  },
  'sky-windmill': {
    id: 'sky-windmill',
    cols: WINDMILL_COLS,
    rows: WINDMILL_ROWS,
    scrolling: true,
    singleProximityLabels: true,
    frameBg: WINDMILL_FRAME_BG,
    exitTile: WINDMILL_EXIT_TILE,
    spawn: WINDMILL_SPAWN,
    collision: WINDMILL_COLLISION,
    props: WINDMILL_PROPS,
    render: renderWindmillScene,
    renderOverhead: renderWindmillOverhead,
    exitRespawn: fmtSpawn(SKY_CASTLE_BUILDING_DOORS.windmill.spawn),
    exitRoute: '/sky-castle?from=windmill',
    waveColor: '#38bdf8',
    pmPreloads: ['latios'],
    digimonPreloads: ['vortexdramon', 'varodurumon'],
    title: 'Upper Cloud Windmill',
    icon: '🌬️',
    guideText:
      'Welcome inside Upper Cloud Windmill! Ascend the cedar-and-brass stairs to calibrate the 4 Jetstream Turbine Blades beside Latios, Vortexdramon & Varodurumon.',
    labels: WINDMILL_LABELS,
  },
  'sky-workshop': {
    id: 'sky-workshop',
    cols: WORKSHOP_COLS,
    rows: WORKSHOP_ROWS,
    scrolling: true,
    singleProximityLabels: true,
    frameBg: WORKSHOP_FRAME_BG,
    exitTile: WORKSHOP_EXIT_TILE,
    spawn: WORKSHOP_SPAWN,
    collision: WORKSHOP_COLLISION,
    props: WORKSHOP_PROPS,
    render: renderWorkshopScene,
    renderOverhead: renderWorkshopOverhead,
    exitRespawn: fmtSpawn(SKY_CASTLE_BUILDING_DOORS.workshop.spawn),
    exitRoute: '/sky-castle?from=workshop',
    waveColor: '#22d3ee',
    pmPreloads: ['reshiram'],
    digimonPreloads: ['plusiamon', 'crossmon'],
    title: 'Lower Sky-Dock Workshop',
    icon: '⚙️',
    guideText:
      'Welcome inside Lower Sky-Dock Workshop! Step past the Relay Core turntable and gantry pillars to ignite the 4-stage Aether Thruster circuit beside Reshiram, Plusiamon & Crossmon.',
    labels: WORKSHOP_LABELS,
  },
  'sky-inn': {
    id: 'sky-inn',
    cols: INN_COLS,
    rows: INN_ROWS,
    scrolling: true,
    singleProximityLabels: true,
    frameBg: INN_FRAME_BG,
    exitTile: INN_EXIT_TILE,
    spawn: INN_SPAWN,
    collision: INN_COLLISION,
    props: INN_PROPS,
    render: renderInnScene,
    renderOverhead: renderInnOverhead,
    exitRespawn: fmtSpawn(SKY_CASTLE_BUILDING_DOORS.inn.spawn),
    exitRoute: '/sky-castle?from=inn',
    waveColor: '#f59e0b',
    pmPreloads: ['latias'],
    digimonPreloads: ['phoenixmon', 'zhuqiaomon'],
    title: 'Cloudhaven Timber Inn',
    icon: '🏠',
    guideText:
      'Welcome inside Cloudhaven Timber Inn! Gather around the brass Samovar and brick Oak Hearth beside Latias, Phoenixmon & Zhuqiaomon to serve all 3 Sky-Berry Tavern Orders.',
    labels: INN_LABELS,
  },
  'sky-observatory': {
    id: 'sky-observatory',
    cols: OBSERVATORY_COLS,
    rows: OBSERVATORY_ROWS,
    scrolling: true,
    singleProximityLabels: true,
    frameBg: OBSERVATORY_FRAME_BG,
    exitTile: OBSERVATORY_EXIT_TILE,
    spawn: OBSERVATORY_SPAWN,
    collision: OBSERVATORY_COLLISION,
    props: OBSERVATORY_PROPS,
    render: renderObservatoryScene,
    renderOverhead: renderObservatoryOverhead,
    exitRespawn: fmtSpawn(SKY_CASTLE_BUILDING_DOORS.observatory.spawn),
    exitRoute: '/sky-castle?from=observatory',
    waveColor: '#c084fc',
    pmPreloads: ['deoxys'],
    digimonPreloads: ['gracenovamon', 'amaterasumon'],
    title: 'Golden Astral Observatory',
    icon: '🔭',
    guideText:
      'Welcome inside Golden Astral Observatory! Explore the starry planetarium rotunda, crystal columns, and armillary wing to align all 4 Amethyst Star-Lenses beside Deoxys, GraceNovamon & Amaterasumon.',
    labels: OBSERVATORY_LABELS,
  },
  'sky-chapel': {
    id: 'sky-chapel',
    cols: CHAPEL_COLS,
    rows: CHAPEL_ROWS,
    scrolling: true,
    singleProximityLabels: true,
    frameBg: CHAPEL_FRAME_BG,
    exitTile: CHAPEL_EXIT_TILE,
    spawn: CHAPEL_SPAWN,
    collision: CHAPEL_COLLISION,
    props: CHAPEL_PROPS,
    render: renderChapelScene,
    renderOverhead: renderChapelOverhead,
    exitRespawn: fmtSpawn(SKY_CASTLE_BUILDING_DOORS.chapel.spawn),
    exitRoute: '/sky-castle?from=chapel',
    waveColor: '#60a5fa',
    pmPreloads: ['arceus'],
    digimonPreloads: ['seraphimon', 'sakuyamon'],
    title: 'Radiant Sky Chapel',
    icon: '⛪',
    guideText:
      'Welcome inside Radiant Sky Chapel! Ascend past twin reflection canals, choir pews & the Sanctuary Halo Font to chime the 3 Sapphire Sky-Bell Hymns beside Arceus, Seraphimon & Sakuyamon.',
    labels: CHAPEL_LABELS,
  },
};

export function isSkyInteriorScene(scene: string): scene is SkyInteriorSceneId {
  return scene in REGISTRY;
}

export function getSkyInteriorConfig(scene: string): SkyInteriorConfig | null {
  return isSkyInteriorScene(scene) ? REGISTRY[scene] : null;
}
