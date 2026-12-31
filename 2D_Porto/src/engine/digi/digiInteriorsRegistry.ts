import {
  CELESTIA_COLLISION,
  CELESTIA_COLS,
  CELESTIA_FRAME_BG,
  CELESTIA_PROPS,
  CELESTIA_ROWS,
  CELESTIA_SPAWN,
  renderCelestiaOverhead,
  renderCelestiaScene,
} from './celestiaScene';
import {
  FROSTSPIRE_COLLISION,
  FROSTSPIRE_COLS,
  FROSTSPIRE_FRAME_BG,
  FROSTSPIRE_PROPS,
  FROSTSPIRE_ROWS,
  FROSTSPIRE_SPAWN,
  renderFrostspireOverhead,
  renderFrostspireScene,
} from './frostspireScene';
import {
  OBSIDIAN_COLLISION,
  OBSIDIAN_COLS,
  OBSIDIAN_FRAME_BG,
  OBSIDIAN_PROPS,
  OBSIDIAN_ROWS,
  OBSIDIAN_SPAWN,
  renderObsidianOverhead,
  renderObsidianScene,
} from './obsidianScene';
import {
  SKYWIND_COLLISION,
  SKYWIND_COLS,
  SKYWIND_FRAME_BG,
  SKYWIND_PROPS,
  SKYWIND_ROWS,
  SKYWIND_SPAWN,
  renderSkywindOverhead,
  renderSkywindScene,
} from './skywindScene';
import type { DigiInteriorProp } from './digiInteriorShared';

export type DigiInteriorSceneId = 'digi-celestia' | 'digi-frostspire' | 'digi-obsidian' | 'digi-skywind';

export interface DigiInteriorConfig {
  id: DigiInteriorSceneId;
  cols: number;
  rows: number;
  scrolling?: boolean;
  proximityLabels?: boolean;
  labelRadiusTiles?: number;
  frameBg?: string;
  spawn: typeof CELESTIA_SPAWN;
  exitTile: { x: number; y: number };
  collision: Uint8Array;
  props: DigiInteriorProp[];
  render: (ctx: CanvasRenderingContext2D, tick: number) => void;
  renderOverhead?: (ctx: CanvasRenderingContext2D, tick: number) => void;
  exitRespawn: string;
  exitRoute: string;
  waveColor: string;
  digimonPreloads: string[];
  title: string;
  icon: string;
  guideText: string;
  labels: Record<string, { x: number; y: number; w: number; h: number; lift?: number }>;
}

const REGISTRY: Record<DigiInteriorSceneId, DigiInteriorConfig> = {
  'digi-celestia': {
    id: 'digi-celestia',
    cols: CELESTIA_COLS,
    rows: CELESTIA_ROWS,
    scrolling: true,
    proximityLabels: true,
    labelRadiusTiles: 2.8,
    frameBg: CELESTIA_FRAME_BG,
    spawn: CELESTIA_SPAWN,
    exitTile: { x: 15, y: 27 },
    collision: CELESTIA_COLLISION,
    props: CELESTIA_PROPS,
    render: renderCelestiaScene,
    renderOverhead: renderCelestiaOverhead,
    exitRespawn: '76,81,down',
    exitRoute: '/digimon?from=celestia',
    waveColor: '#fbbf24',
    digimonPreloads: ['amaterasumon', 'sakuyamon_x', 'shogun_alphamon'],
    title: 'Celestia Imperial Citadel',
    icon: '🏯',
    guideText:
      'Explore the 31×28 Grand Hall of Celestia Imperial Citadel! Stroll from the Entry Foyer past the Twin Koi Canals, Sakura Gardens & Guardian Wings, ascend the Grand Marble Staircase to the Sovereign Terrace, and battle Sakuyamon X, Shogun Alphamon & Amaterasumon.',
    labels: {
      'yata-mirror-altar': { x: 14, y: 2, w: 3, h: 1, lift: -0.1 },
      amaterasumon: { x: 15, y: 6, w: 1, h: 1, lift: -0.15 },
      'magatama-pedestal': { x: 15, y: 16, w: 1, h: 1, lift: -0.45 },
      sakuyamon_x: { x: 3, y: 14, w: 1, h: 1, lift: 1.8 },
      shogun_alphamon: { x: 27, y: 14, w: 1, h: 1, lift: 1.8 },
      'lotus-spring': { x: 6, y: 17, w: 3, h: 1, lift: -0.1 },
      'ema-wish-wall': { x: 5, y: 22, w: 3, h: 2, lift: 0.4 },
      'celestia-chronicle': { x: 9, y: 24, w: 3, h: 2, lift: 0.4 },
      'suzu-bell-rack': { x: 23, y: 22, w: 3, h: 2, lift: 0.4 },
    },
  },
  'digi-frostspire': {
    id: 'digi-frostspire',
    cols: FROSTSPIRE_COLS,
    rows: FROSTSPIRE_ROWS,
    scrolling: true,
    proximityLabels: true,
    labelRadiusTiles: 2.8,
    frameBg: FROSTSPIRE_FRAME_BG,
    spawn: FROSTSPIRE_SPAWN,
    exitTile: { x: 15, y: 27 },
    collision: FROSTSPIRE_COLLISION,
    props: FROSTSPIRE_PROPS,
    render: renderFrostspireScene,
    renderOverhead: renderFrostspireOverhead,
    exitRespawn: '23,82,down',
    exitRoute: '/digimon?from=frostspire',
    waveColor: '#38bdf8',
    digimonPreloads: ['gracenovamon', 'fenriloogamon_tm', 'gaspiritamon'],
    title: 'Frostspire Aurora Citadel',
    icon: '❄️',
    guideText:
      'Explore the 31×28 Gothic Glacier Cathedral of Frostspire Aurora Citadel! Stroll from the Entry Narthex past the Twin Glacier Basins & Wing Bastions, ascend the Grand Frost-Marble Staircase to GraceNovamon’s Terrace, and battle Fenriloogamon TM, Gaspiritamon & GraceNovamon.',
    labels: {
      'rose-window-altar': { x: 14, y: 2, w: 3, h: 1, lift: -0.1 },
      gracenovamon: { x: 15, y: 6, w: 1, h: 1, lift: -0.15 },
      'aurora-compass-altar': { x: 15, y: 16, w: 1, h: 1, lift: -0.45 },
      fenriloogamon_tm: { x: 3, y: 14, w: 1, h: 1, lift: 1.8 },
      gaspiritamon: { x: 27, y: 14, w: 1, h: 1, lift: 1.8 },
      'glacier-spring': { x: 6, y: 17, w: 3, h: 1, lift: -0.1 },
      'aurora-rune-wall': { x: 5, y: 22, w: 3, h: 2, lift: 0.4 },
      'frostspire-chronicle': { x: 9, y: 24, w: 3, h: 2, lift: 0.4 },
      'aurora-organ-rack': { x: 23, y: 22, w: 3, h: 2, lift: 0.4 },
    },
  },
  'digi-obsidian': {
    id: 'digi-obsidian',
    cols: OBSIDIAN_COLS,
    rows: OBSIDIAN_ROWS,
    scrolling: true,
    proximityLabels: true,
    labelRadiusTiles: 2.8,
    frameBg: OBSIDIAN_FRAME_BG,
    spawn: OBSIDIAN_SPAWN,
    exitTile: { x: 15, y: 27 },
    collision: OBSIDIAN_COLLISION,
    props: OBSIDIAN_PROPS,
    render: renderObsidianScene,
    renderOverhead: renderObsidianOverhead,
    exitRespawn: '22,35,down',
    exitRoute: '/digimon?from=obsidian',
    waveColor: '#f97316',
    digimonPreloads: ['ragnaloardmon', 'bryweludramon', 'fanglongmon_rm'],
    title: 'Obsidian Dragon Citadel',
    icon: '🔥',
    guideText:
      'Explore the 31×28 Volcanic Basalt Keep of Obsidian Dragon Citadel! Stroll from the Foundry Narthex past the Twin Magma Canals & Dragon Bastions, ascend the Basalt-Gold Staircase to RagnaLoardmon’s Terrace, and battle BryweLudramon, Fanglongmon RM & RagnaLoardmon.',
    labels: {
      'furnace-core-altar': { x: 14, y: 2, w: 3, h: 1, lift: -0.1 },
      ragnaloardmon: { x: 15, y: 6, w: 1, h: 1, lift: -0.15 },
      'dragon-crucible-altar': { x: 15, y: 16, w: 1, h: 1, lift: -0.45 },
      bryweludramon: { x: 3, y: 14, w: 1, h: 1, lift: 1.8 },
      fanglongmon_rm: { x: 27, y: 14, w: 1, h: 1, lift: 1.8 },
      'magma-caldera-spring': { x: 6, y: 17, w: 3, h: 1, lift: -0.1 },
      'ember-oath-stele': { x: 5, y: 22, w: 3, h: 2, lift: 0.4 },
      'obsidian-chronicle': { x: 9, y: 24, w: 3, h: 2, lift: 0.4 },
      'dragon-anvil-forge': { x: 23, y: 22, w: 3, h: 2, lift: 0.4 },
    },
  },
  'digi-skywind': {
    id: 'digi-skywind',
    cols: SKYWIND_COLS,
    rows: SKYWIND_ROWS,
    scrolling: true,
    proximityLabels: true,
    labelRadiusTiles: 2.8,
    frameBg: SKYWIND_FRAME_BG,
    spawn: SKYWIND_SPAWN,
    exitTile: { x: 15, y: 27 },
    collision: SKYWIND_COLLISION,
    props: SKYWIND_PROPS,
    render: renderSkywindScene,
    renderOverhead: renderSkywindOverhead,
    exitRespawn: '78,34,down',
    exitRoute: '/digimon?from=skywind',
    waveColor: '#38bdf8',
    digimonPreloads: ['vortexdramon_x', 'jesmon_x', 'jupitermon_wm'],
    title: 'Skywind Aether Citadel',
    icon: '🍃',
    guideText:
      'Explore the 31×28 Grand Celestial Marble Palace of Skywind Aether Citadel! Stroll from the Portico Foyer past the Twin Azure Mirror Canals & Colonnade Wings, ascend the White-Marble Staircase to Vortexdramon X’s Terrace, and battle Jesmon X, Jupitermon WM & Vortexdramon X.',
    labels: {
      'sky-oculus-altar': { x: 14, y: 2, w: 3, h: 1, lift: -0.1 },
      vortexdramon_x: { x: 15, y: 6, w: 1, h: 1, lift: -0.15 },
      'wind-rose-altar': { x: 15, y: 16, w: 1, h: 1, lift: -0.45 },
      jesmon_x: { x: 3, y: 14, w: 1, h: 1, lift: 1.8 },
      jupitermon_wm: { x: 27, y: 14, w: 1, h: 1, lift: 1.8 },
      'aether-fountain-spring': { x: 6, y: 17, w: 3, h: 1, lift: -0.1 },
      'aether-oracle-stele': { x: 5, y: 22, w: 3, h: 2, lift: 0.4 },
      'skywind-chronicle': { x: 9, y: 24, w: 3, h: 2, lift: 0.4 },
      'aeolian-wind-harp': { x: 23, y: 22, w: 3, h: 2, lift: 0.4 },
    },
  },
};

export function isDigiInteriorScene(scene: string): scene is DigiInteriorSceneId {
  return scene in REGISTRY;
}

export function getDigiInteriorConfig(scene: string): DigiInteriorConfig | undefined {
  return isDigiInteriorScene(scene) ? REGISTRY[scene] : undefined;
}
