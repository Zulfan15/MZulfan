import type { TownEngine } from '../TownEngine';
import { DIGI_GATE_PORTAL, TOWN_OFFSET_X } from '../map';
import { DIGI_CELESTIA_CITADEL, DIGI_DARK_CASTLE_GATE, DIGI_FROST_PALACE, DIGI_INFERNO_CITADEL, DIGI_KINGDOM_GATE, DIGI_PLAZA_CONSOLE, DIGI_RETURN_GATE, DIGI_SKY_CASTLE_GATE, DIGI_YGGDRASIL, DIGI_ZEPHYR_CITADEL } from '../digiMap';
import { SKY_CASTLE_LANDMARKS, SKY_CASTLE_MICRO_SPOTS, SKY_CASTLE_RETURN_GATE, SKY_CASTLE_SATELLITE_SPOTS } from '../skyCastleMap';
import { getSkyPlumes, hasCrystalAwakened } from '../skyInteriorShared';
import { getSkyInteriorConfig, isSkyInteriorScene } from '../sky/skyInteriorsRegistry';
import { getDigiInteriorConfig, isDigiInteriorScene } from '../digi/digiInteriorsRegistry';
import { KINGDOM_HARBOUR_GATE, KINGDOM_LANDMARKS, KINGDOM_MICRO_SPOTS, KINGDOM_RETURN_GATE } from '../kingdomMap';
import { getKingdomInteriorConfig, isKingdomInteriorScene } from '../kingdom/kingdomInteriorsRegistry';
import { HARBOUR_LANDMARKS, HARBOUR_RETURN_GATE } from '../harbourMap';
import { getHarbourInteriorConfig, isHarbourInteriorScene } from '../harbour/harbourInteriorsRegistry';
import {
  DARK_CASTLE_LANDMARKS,
  DARK_CASTLE_MICRO_SPOTS,
  DARK_CASTLE_RETURN_GATE,
} from '../darkCastleMap';
import { getAbyssalSeals, isAllSealsUnlocked } from '../darkInteriorShared';
import { CATHEDRAL_LABELS } from '../cathedralScene';
import { FORGE_LABELS } from '../forgeScene';
import { MANOR_LABELS } from '../manorScene';
import { VAULT_LABELS } from '../vaultScene';
import { TILE_SIZE } from '../sprites';
import { townConfig } from '../townConfig';

const cachedUnscaledWidths = new WeakMap<HTMLElement, number>();

interface WorldLabelCandidate {
  btn: HTMLButtonElement;
  id: string;
  rawCssX: number;
  rawCssY: number;
  priority: number;
  essential: boolean;
}

function getButtonBaseWidth(btn: HTMLButtonElement): number {
  const cached = cachedUnscaledWidths.get(btn);
  if (cached && cached > 24) return cached;
  const measured = btn.offsetWidth;
  if (measured > 24) {
    cachedUnscaledWidths.set(btn, measured);
    return measured;
  }
  const textLen = (btn.textContent || '').trim().length;
  return Math.max(66, Math.round(textLen * 7.2 + 26));
}

function placeWorldLabelsSmart(
  candidates: WorldLabelCandidate[],
  rect: DOMRect,
  labelScale: number,
  isEditorOpen: boolean
): void {
  const isOverview = !isEditorOpen && labelScale < 0.66;
  const boxH = (isOverview ? 21 : 25) * labelScale;
  const minTopY = 36;
  const maxBottomY = Math.max(minTopY + 10, Math.floor(rect.height - 8));

  const sorted = [...candidates].sort(
    (a, b) => b.priority - a.priority || a.rawCssY - b.rawCssY || a.rawCssX - b.rawCssX
  );

  const placed: Array<{ l: number; r: number; t: number; b: number }> = [];
  const offsets: ReadonlyArray<[number, number]> = [
    [0, 0],
    [0, 20],
    [0, -20],
    [0, 35],
    [0, -35],
    [-18, 18],
    [18, 18],
    [-18, -18],
    [18, -18],
    [0, 50],
  ];

  for (const item of sorted) {
    if (
      item.rawCssX < -64 ||
      item.rawCssX > rect.width + 64 ||
      item.rawCssY < -48 ||
      item.rawCssY > rect.height + 44
    ) {
      item.btn.style.visibility = 'hidden';
      continue;
    }

    const boxW = getButtonBaseWidth(item.btn) * labelScale;
    const actualH = Math.max(boxH, (item.btn.offsetHeight || 26) * labelScale);
    const minItemTopY = Math.ceil(actualH + 10);
    const minLeftX = Math.ceil(boxW / 2 + 8);
    const maxRightX = Math.max(minLeftX, Math.floor(rect.width - boxW / 2 - 8));
    const baseX = Math.max(minLeftX, Math.min(maxRightX, item.rawCssX));
    const baseY = Math.max(minItemTopY, Math.min(maxBottomY, item.rawCssY));

    const padX = 3;
    const padY = 3;
    const hasOverlap = (cx: number, cy: number): boolean => {
      const l = cx - boxW / 2 - padX;
      const r = cx + boxW / 2 + padX;
      const t = cy - boxH - padY;
      const b = cy + padY;
      for (const p of placed) {
        if (l < p.r && r > p.l && t < p.b && b > p.t) return true;
      }
      return false;
    };

    let chosenX: number | null = null;
    let chosenY: number | null = null;

    for (const [dx, dy] of offsets) {
      const cx = Math.max(minLeftX, Math.min(maxRightX, baseX + dx * labelScale));
      const cy = Math.max(minItemTopY, Math.min(maxBottomY, baseY + dy * labelScale));
      if (!hasOverlap(cx, cy)) {
        chosenX = cx;
        chosenY = cy;
        break;
      }
    }

    if (chosenX === null || chosenY === null) {
      if (item.essential || isEditorOpen) {
        chosenX = baseX;
        chosenY = Math.min(maxBottomY, baseY + Math.round(24 * labelScale));
      } else {
        item.btn.style.visibility = 'hidden';
        continue;
      }
    }

    placed.push({
      l: chosenX - boxW / 2 - padX,
      r: chosenX + boxW / 2 + padX,
      t: chosenY - boxH - padY,
      b: chosenY + padY,
    });

    item.btn.style.left = `${Math.round(chosenX)}px`;
    item.btn.style.top = `${Math.round(chosenY)}px`;
    item.btn.style.transform = '';
    item.btn.style.zIndex = String(10 + Math.min(20, Math.round(item.priority / 6)));
    item.btn.style.visibility = 'visible';
  }
}

export function updateDomLabelsHelper(engine: TownEngine, force = false): void {
    const container = document.querySelector('[data-town-labels]');
    if (!container) return;

    const selectedBuilding =
      engine.editor && engine.editor.isEnabled() && !engine.editor.isPlaytesting()
        ? engine.editor.getSelectedBuilding()
        : null;
    const labelKey = [
      engine.currentScene,
      engine.currentScene === 'home' ? engine.homeFloor : engine.currentScene === 'tower' ? engine.towerRoom : '',
      Math.round(engine.cameraX * 2),
      Math.round(engine.cameraY * 2),
      Math.round(engine.playerPos.x * 2),
      Math.round(engine.playerPos.y * 2),
      Math.round(engine.zoom * 100),
      engine.canvas.width,
      engine.canvas.height,
      engine.editor?.isEnabled() ? 1 : 0,
      engine.editor?.isPlaytesting() ? 1 : 0,
      selectedBuilding
        ? `${selectedBuilding.id}:${selectedBuilding.x},${selectedBuilding.y},${selectedBuilding.orientation || ''}`
        : '',
    ].join('|');
    if (!force && labelKey === engine.lastDomLabelKey) return;
    engine.lastDomLabelKey = labelKey;

    const dpr = window.devicePixelRatio || 1;
    const rect = engine.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    (container as HTMLElement).style.setProperty('--label-scale', '1');

    if (engine.currentScene === 'home') {
      const is2F = engine.homeFloor === '2F';
      const home1FLabels: Record<string, { x: number; y: number; w: number; h: number; lift?: number }> = {
        'shop-posters': { x: 1, y: 1, w: 4, h: 1, lift: 0 },
        'shop-polaroids': { x: 8, y: 1, w: 4, h: 1, lift: 0 },
        'stairs-up': { x: 12, y: 2, w: 2, h: 1, lift: 0.5 },
        'shop-jukebox': { x: 1, y: 3, w: 2, h: 2, lift: 0.25 },
        crates: { x: 5, y: 4, w: 3, h: 1, lift: 0.4 },
        'shop-closet': { x: 9, y: 4, w: 3, h: 1, lift: 0.45 },
        lounge: { x: 1, y: 7, w: 2, h: 2, lift: 0.35 },
        decks: { x: 4, y: 7, w: 5, h: 1, lift: 0.55 },
        'sneaker-rack': { x: 10, y: 8, w: 2, h: 1, lift: 0.35 },
        mirror: { x: 13, y: 7, w: 1, h: 2, lift: 0.65 },
        counter: { x: 1, y: 11, w: 3, h: 1, lift: 0.45 },
        motorbike: { x: 10, y: 12, w: 2, h: 1, lift: 0.35 },
      };

      const home2FLabels: Record<string, { x: number; y: number; w: number; h: number; lift?: number }> = {
        'home2f-fridge': { x: 1, y: 2, w: 1, h: 2, lift: 1.0 },
        'home2f-tv': { x: 5, y: 2, w: 3, h: 1, lift: 1.8 },
        'home2f-bookshelf': { x: 9, y: 2, w: 2, h: 1, lift: 1.2 },
        'home2f-stairs-down': { x: 12, y: 2, w: 2, h: 1, lift: 0.5 },
        'home2f-coffee': { x: 3, y: 6, w: 1, h: 1, lift: 0.75 },
        'home2f-twin': { x: 7, y: 6, w: 2, h: 1, lift: 1.45 },
        'home2f-bed': { x: 1, y: 9, w: 2, h: 2, lift: 0.55 },
        'home2f-server': { x: 9, y: 9, w: 1, h: 1, lift: 0.85 },
        'home2f-computer': { x: 10, y: 9, w: 3, h: 1, lift: 1.6 },
      };

      const activeLabels = is2F ? home2FLabels : home1FLabels;
      const inactiveLabels = is2F ? home1FLabels : home2FLabels;

      const buttons = container.querySelectorAll<HTMLButtonElement>('.town-label');
      buttons.forEach((btn) => {
        const id = btn.getAttribute('data-id');
        if (!id) return;
        if (inactiveLabels[id]) {
          btn.style.visibility = 'hidden';
          btn.style.display = 'none';
          return;
        }
        if (!activeLabels[id]) return;

        btn.style.display = '';
        const obj = activeLabels[id];
        const worldX = (obj.x + obj.w / 2) * TILE_SIZE;
        const worldY = (obj.y - (obj.lift ?? 0)) * TILE_SIZE;

        const canvasX = engine.canvas.width / 2 + (worldX - engine.cameraX) * engine.zoom;
        const canvasY = engine.canvas.height / 2 + (worldY - engine.cameraY) * engine.zoom;

        const cssX = canvasX / dpr;
        const cssY = canvasY / dpr;

        btn.style.left = `${Math.round(cssX)}px`;
        btn.style.top = `${Math.round(cssY)}px`;
        btn.style.transform = '';
        btn.style.visibility = 'visible';
      });
      return;
    }


    if (engine.currentScene === 'tower') {
      const towerLabels: Record<string, { x: number; y: number; w: number; h: number; lift?: number }> =
        engine.towerRoom === 'lounge'
          ? {
              'lounge-bar': { x: 1, y: 3, w: 4, h: 2, lift: 0.35 },
              'lounge-latios': { x: 10, y: 5, w: 3, h: 1, lift: -0.65 },
              'lounge-sofa': { x: 5, y: 7, w: 5, h: 2, lift: 0.35 },
              'lounge-telescope': { x: 1, y: 8, w: 2, h: 2, lift: 0.35 },
              'lounge-jukebox': { x: 12, y: 8, w: 2, h: 2, lift: 0.35 },
              'lounge-exit': { x: 6, y: 12, w: 3, h: 1, lift: 0.15 },
            }
          : {
              xurkitree: { x: 5, y: 6, w: 5, h: 1, lift: -0.78 },
              porygon: { x: 5, y: 6, w: 5, h: 1, lift: -0.78 },
              'robotics-bay': { x: 1, y: 4, w: 3, h: 2, lift: 0.35 },
              'server-rack': { x: 11, y: 4, w: 3, h: 3, lift: 0.35 },
              'career-terminal': { x: 1, y: 9, w: 3, h: 2, lift: 0.35 },
              'enterprise-hub': { x: 11, y: 9, w: 3, h: 2, lift: 0.35 },
              'holo-architecture': { x: 1, y: 12, w: 3, h: 2, lift: 0.12 },
              lounge: { x: 11, y: 12, w: 3, h: 2, lift: 0.16 },
            };

      const buttons = container.querySelectorAll<HTMLButtonElement>('.town-label');
      buttons.forEach((btn) => {
        const id = btn.getAttribute('data-id');
        if (!id || !towerLabels[id]) {
          btn.style.visibility = 'hidden';
          btn.style.display = 'none';
          return;
        }

        btn.style.display = '';
        const obj = towerLabels[id];
        const worldX = (obj.x + obj.w / 2) * TILE_SIZE;
        const worldY = (obj.y - (obj.lift ?? 0)) * TILE_SIZE;

        const canvasX = engine.canvas.width / 2 + (worldX - engine.cameraX) * engine.zoom;
        const canvasY = engine.canvas.height / 2 + (worldY - engine.cameraY) * engine.zoom;

        const cssX = canvasX / dpr;
        const cssY = canvasY / dpr;

        btn.style.left = `${Math.round(cssX)}px`;
        btn.style.top = `${Math.round(cssY)}px`;
        btn.style.transform = '';
        btn.style.visibility = 'visible';
      });
      return;
    }


    if (engine.currentScene === 'mart') {
      const martLabels: Record<string, { x: number; y: number; w: number; h: number; lift?: number }> = {
        clerk: { x: 5, y: 3, w: 1, h: 1, lift: 0.75 },
        meowth: { x: 9, y: 3, w: 1, h: 1, lift: 0.75 },
        'services-shelf': { x: 1, y: 4, w: 3, h: 2, lift: 0.35 },
        'tech-tms': { x: 11, y: 4, w: 3, h: 2, lift: 0.35 },
        'potions-shelf': { x: 1, y: 8, w: 3, h: 2, lift: 0.35 },
        'drink-cooler': { x: 12, y: 8, w: 2, h: 2, lift: 0.35 },
        'starter-packs': { x: 2, y: 12, w: 2, h: 2, lift: 0.35 },
        'key-showcase': { x: 10, y: 12, w: 3, h: 2, lift: 0.35 },
      };

      const buttons = container.querySelectorAll<HTMLButtonElement>('.town-label');
      buttons.forEach((btn) => {
        const id = btn.getAttribute('data-id');
        if (!id || !martLabels[id]) {
          btn.style.visibility = 'hidden';
          btn.style.display = 'none';
          return;
        }

        btn.style.display = '';
        const obj = martLabels[id];
        const worldX = (obj.x + obj.w / 2) * TILE_SIZE;
        const worldY = (obj.y - (obj.lift ?? 0)) * TILE_SIZE;

        const canvasX = engine.canvas.width / 2 + (worldX - engine.cameraX) * engine.zoom;
        const canvasY = engine.canvas.height / 2 + (worldY - engine.cameraY) * engine.zoom;

        const dpr = window.devicePixelRatio || 1;
        const cssX = canvasX / dpr;
        const cssY = canvasY / dpr;

        btn.style.left = `${Math.round(cssX)}px`;
        btn.style.top = `${Math.round(cssY)}px`;
        btn.style.transform = '';
        btn.style.visibility = 'visible';
      });
      return;
    }


    if (engine.currentScene === 'cafe') {
      const cafeLabels: Record<string, { x: number; y: number; w: number; h: number; lift?: number }> = {
        barista: { x: 5, y: 3, w: 1, h: 1, lift: 0.75 },
        alcremie: { x: 9, y: 3, w: 1, h: 1, lift: 0.75 },
        'vinyl-jukebox': { x: 1, y: 4, w: 3, h: 2, lift: 0.35 },
        'pastry-case': { x: 11, y: 4, w: 3, h: 2, lift: 0.35 },
        'roast-board': { x: 1, y: 8, w: 3, h: 2, lift: 0.35 },
        'craft-tap': { x: 12, y: 8, w: 2, h: 2, lift: 0.35 },
        'chalkboard-menu': { x: 2, y: 12, w: 2, h: 2, lift: 0.35 },
        'vip-booth': { x: 10, y: 12, w: 3, h: 2, lift: 0.35 },
      };

      const buttons = container.querySelectorAll<HTMLButtonElement>('.town-label');
      buttons.forEach((btn) => {
        const id = btn.getAttribute('data-id');
        if (!id || !cafeLabels[id]) {
          btn.style.visibility = 'hidden';
          btn.style.display = 'none';
          return;
        }

        btn.style.display = '';
        const obj = cafeLabels[id];
        const worldX = (obj.x + obj.w / 2) * TILE_SIZE;
        const worldY = (obj.y - (obj.lift ?? 0)) * TILE_SIZE;

        const canvasX = engine.canvas.width / 2 + (worldX - engine.cameraX) * engine.zoom;
        const canvasY = engine.canvas.height / 2 + (worldY - engine.cameraY) * engine.zoom;

        const dpr = window.devicePixelRatio || 1;
        const cssX = canvasX / dpr;
        const cssY = canvasY / dpr;

        btn.style.left = `${Math.round(cssX)}px`;
        btn.style.top = `${Math.round(cssY)}px`;
        btn.style.transform = '';
        btn.style.visibility = 'visible';
      });
      return;
    }


    if (engine.currentScene === 'arena') {
      const arenaLabels: Record<string, { x: number; y: number; w: number; h: number; lift?: number }> = {
        'mewtwo-boss': { x: 7, y: 2, w: 1, h: 1, lift: 0.45 },
        'lucario-coach': { x: 2, y: 6, w: 1, h: 1, lift: 0.9 },
        'referee-dan': { x: 12, y: 6, w: 1, h: 1, lift: 0.9 },
        'battle-terminal': { x: 1, y: 3, w: 2, h: 2, lift: 0.5 },
        'algorithm-dojo': { x: 12, y: 3, w: 2, h: 2, lift: 0.5 },
        'trophy-vault': { x: 1, y: 8, w: 2, h: 2, lift: 0.35 },
        'stat-radar': { x: 12, y: 8, w: 2, h: 2, lift: 0.35 },
      };

      const buttons = container.querySelectorAll<HTMLButtonElement>('.town-label');
      buttons.forEach((btn) => {
        const id = btn.getAttribute('data-id');
        if (!id || !arenaLabels[id]) {
          btn.style.visibility = 'hidden';
          btn.style.display = 'none';
          return;
        }

        btn.style.display = '';
        const obj = arenaLabels[id];
        const worldX = (obj.x + obj.w / 2) * TILE_SIZE;
        const worldY = (obj.y - (obj.lift ?? 0)) * TILE_SIZE;

        const canvasX = engine.canvas.width / 2 + (worldX - engine.cameraX) * engine.zoom;
        const canvasY = engine.canvas.height / 2 + (worldY - engine.cameraY) * engine.zoom;

        const dpr = window.devicePixelRatio || 1;
        const cssX = canvasX / dpr;
        const cssY = canvasY / dpr;

        btn.style.left = `${Math.round(cssX)}px`;
        btn.style.top = `${Math.round(cssY)}px`;
        btn.style.transform = '';
        btn.style.visibility = 'visible';
      });
      return;
    }


    if (engine.currentScene === 'garden') {
      const gardenLabels: Record<string, { x: number; y: number; w: number; h: number; lift?: number }> = {
        gardevoir: { x: 5, y: 3, w: 1, h: 1, lift: 0.9 },
        celebi: { x: 9, y: 3, w: 1, h: 1, lift: 0.9 },
        'botanist-flora': { x: 5, y: 3, w: 1, h: 1, lift: 0.9 },
        'shaymin-npc': { x: 9, y: 3, w: 1, h: 1, lift: 0.9 },
        'plot-oran': { x: 1, y: 4, w: 3, h: 2, lift: 0.35 },
        'plot-sitrus': { x: 11, y: 4, w: 3, h: 2, lift: 0.35 },
        'plot-cheri': { x: 1, y: 8, w: 3, h: 2, lift: 0.35 },
        'watering-well': { x: 12, y: 8, w: 2, h: 2, lift: 0.35 },
        'botanical-desk': { x: 2, y: 12, w: 2, h: 2, lift: 0.35 },
        'berry-blender': { x: 10, y: 12, w: 3, h: 2, lift: 0.35 },
        'botanist-nora': { x: 4, y: 7, w: 1, h: 1, lift: 0.75 },
        'grower-hana': { x: 10, y: 7, w: 1, h: 1, lift: 0.75 },
      };

      const buttons = container.querySelectorAll<HTMLButtonElement>('.town-label');
      buttons.forEach((btn) => {
        const id = btn.getAttribute('data-id');
        if (!id || !gardenLabels[id]) {
          btn.style.visibility = 'hidden';
          btn.style.display = 'none';
          return;
        }

        btn.style.display = '';
        const obj = gardenLabels[id];
        const worldX = (obj.x + obj.w / 2) * TILE_SIZE;
        const worldY = (obj.y - (obj.lift ?? 0)) * TILE_SIZE;

        const canvasX = engine.canvas.width / 2 + (worldX - engine.cameraX) * engine.zoom;
        const canvasY = engine.canvas.height / 2 + (worldY - engine.cameraY) * engine.zoom;

        const dpr = window.devicePixelRatio || 1;
        const cssX = canvasX / dpr;
        const cssY = canvasY / dpr;

        btn.style.left = `${Math.round(cssX)}px`;
        btn.style.top = `${Math.round(cssY)}px`;
        btn.style.transform = '';
        btn.style.visibility = 'visible';
      });
      return;
    }


    if (engine.currentScene === 'contest') {
      const contestLabels: Record<string, { x: number; y: number; w: number; h: number; lift?: number }> = {
        'stage-podium': { x: 6, y: 2, w: 3, h: 2, lift: 0.75 },
        latios: { x: 4, y: 3, w: 1, h: 1, lift: 0.95 },
        latias: { x: 10, y: 3, w: 1, h: 1, lift: 0.95 },
        'judges-booth': { x: 1, y: 3, w: 2, h: 2, lift: 0.45 },
        'dressup-mirror': { x: 12, y: 3, w: 2, h: 2, lift: 0.45 },
        'ribbon-case': { x: 1, y: 11, w: 3, h: 2, lift: 0.35 },
        'sound-booth': { x: 11, y: 11, w: 3, h: 2, lift: 0.35 },
      };

      const buttons = container.querySelectorAll<HTMLButtonElement>('.town-label');
      buttons.forEach((btn) => {
        const id = btn.getAttribute('data-id');
        if (!id || !contestLabels[id]) {
          btn.style.visibility = 'hidden';
          btn.style.display = 'none';
          return;
        }

        btn.style.display = '';
        const obj = contestLabels[id];
        const worldX = (obj.x + obj.w / 2) * TILE_SIZE;
        const worldY = (obj.y - (obj.lift ?? 0)) * TILE_SIZE;

        const canvasX = engine.canvas.width / 2 + (worldX - engine.cameraX) * engine.zoom;
        const canvasY = engine.canvas.height / 2 + (worldY - engine.cameraY) * engine.zoom;

        const dpr = window.devicePixelRatio || 1;
        const cssX = canvasX / dpr;
        const cssY = canvasY / dpr;

        btn.style.left = `${Math.round(cssX)}px`;
        btn.style.top = `${Math.round(cssY)}px`;
        btn.style.transform = '';
        btn.style.visibility = 'visible';
      });
      return;
    }


    if (
      engine.currentScene === 'dark-cathedral' ||
      engine.currentScene === 'dark-forge' ||
      engine.currentScene === 'dark-manor' ||
      engine.currentScene === 'dark-vault' ||
      isKingdomInteriorScene(engine.currentScene) ||
      isHarbourInteriorScene(engine.currentScene) ||
      isSkyInteriorScene(engine.currentScene) ||
      isDigiInteriorScene(engine.currentScene)
    ) {
      const kingdomLabelsCfg = getKingdomInteriorConfig(engine.currentScene);
      const harbourLabelsCfg = getHarbourInteriorConfig(engine.currentScene);
      const skyLabelsCfg = getSkyInteriorConfig(engine.currentScene);
      const digiLabelsCfg = getDigiInteriorConfig(engine.currentScene);
      const currentDarkLabels: Record<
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
      > = kingdomLabelsCfg
        ? kingdomLabelsCfg.labels
        : harbourLabelsCfg
          ? harbourLabelsCfg.labels
          : skyLabelsCfg
            ? skyLabelsCfg.labels
            : digiLabelsCfg
              ? digiLabelsCfg.labels
              : engine.currentScene === 'dark-cathedral'
                ? CATHEDRAL_LABELS
                : engine.currentScene === 'dark-forge'
                  ? FORGE_LABELS
                  : engine.currentScene === 'dark-manor'
                    ? MANOR_LABELS
                    : VAULT_LABELS;

      const rectW = engine.canvas.width / dpr;
      const rectH = engine.canvas.height / dpr;
      const isCathedral = engine.currentScene === 'dark-cathedral';
      const isForge = engine.currentScene === 'dark-forge';
      const isManor = engine.currentScene === 'dark-manor';
      const isVault = engine.currentScene === 'dark-vault';
      const isSkySingleProx = Boolean(skyLabelsCfg?.singleProximityLabels);
      const isKingdomSingleProx = Boolean(kingdomLabelsCfg?.singleProximityLabels);
      const isSingleProx = isCathedral || isForge || isManor || isVault || isSkySingleProx || isKingdomSingleProx;
      const isScrollingDigi =
        Boolean(digiLabelsCfg?.scrolling) ||
        Boolean(skyLabelsCfg?.scrolling) ||
        Boolean(kingdomLabelsCfg?.scrolling) ||
        isSingleProx;
      const useProximity = Boolean(digiLabelsCfg?.proximityLabels) || isSingleProx;
      const proxRadius = isSingleProx ? 3.8 : (digiLabelsCfg?.labelRadiusTiles ?? 4.5);
      const pxTile = engine.playerPos.x + 0.5;
      const pyTile = engine.playerPos.y + 0.5;

      let activeSingleLabelId: string | null = null;
      if (isSingleProx) {
        const labelMap = isKingdomSingleProx
          ? kingdomLabelsCfg!.labels
          : isSkySingleProx
            ? skyLabelsCfg!.labels
            : isCathedral
              ? CATHEDRAL_LABELS
              : isForge
                ? FORGE_LABELS
                : isManor
                  ? MANOR_LABELS
                  : VAULT_LABELS;
        if (engine.pendingTarget && labelMap[engine.pendingTarget]) {
          activeSingleLabelId = engine.pendingTarget;
        } else {
          const fx = engine.playerDir === 'right' ? 1 : engine.playerDir === 'left' ? -1 : 0;
          const fy = engine.playerDir === 'down' ? 1 : engine.playerDir === 'up' ? -1 : 0;
          let bestScore = Infinity;
          for (const [lid, obj] of Object.entries(labelMap)) {
            const worldX = (obj.x + obj.w / 2) * TILE_SIZE;
            const worldY = obj.anchorBelow
              ? (obj.y + obj.h + (obj.belowOffset ?? 0.22)) * TILE_SIZE
              : (obj.y - (obj.lift ?? 0)) * TILE_SIZE;
            const cssX = (engine.canvas.width / 2 + (worldX - engine.cameraX) * engine.zoom) / dpr;
            const cssY = (engine.canvas.height / 2 + (worldY - engine.cameraY) * engine.zoom) / dpr;
            if (cssX < 18 || cssX > rectW - 18 || cssY < 14 || cssY > rectH - 14) continue;

            const nearX = Math.max(obj.x, Math.min(obj.x + obj.w, pxTile));
            const nearY = Math.max(obj.y, Math.min(obj.y + obj.h, pyTile));
            const dist = Math.hypot(pxTile - nearX, pyTile - nearY);
            if (dist > proxRadius) continue;

            const cx = obj.x + obj.w / 2;
            const cy = obj.y + obj.h / 2;
            const dx = cx - pxTile;
            const dy = cy - pyTile;
            const len = Math.hypot(dx, dy) || 1;
            const align = (dx * fx + dy * fy) / len;
            const score = dist - align * 0.65;
            if (score < bestScore) {
              bestScore = score;
              activeSingleLabelId = lid;
            }
          }
        }
      }

      const buttons = container.querySelectorAll<HTMLButtonElement>('.town-label');
      buttons.forEach((btn) => {
        const id = btn.getAttribute('data-id');
        if (!id || !currentDarkLabels[id]) {
          btn.style.visibility = 'hidden';
          btn.style.display = 'none';
          btn.style.opacity = '';
          btn.style.pointerEvents = '';
          btn.removeAttribute('data-anchor');
          return;
        }

        const obj = currentDarkLabels[id];
        const worldX = (obj.x + obj.w / 2) * TILE_SIZE;
        const worldY = obj.anchorBelow
          ? (obj.y + obj.h + (obj.belowOffset ?? 0.22)) * TILE_SIZE
          : (obj.y - (obj.lift ?? 0)) * TILE_SIZE;

        const canvasX = engine.canvas.width / 2 + (worldX - engine.cameraX) * engine.zoom;
        const canvasY = engine.canvas.height / 2 + (worldY - engine.cameraY) * engine.zoom;

        const cssX = canvasX / dpr;
        const cssY = canvasY / dpr;

        const inViewport = !(isScrollingDigi && (cssX < 18 || cssX > rectW - 18 || cssY < 14 || cssY > rectH - 14));
        const nearX = Math.max(obj.x, Math.min(obj.x + obj.w, pxTile));
        const nearY = Math.max(obj.y, Math.min(obj.y + obj.h, pyTile));
        const dist = Math.hypot(pxTile - nearX, pyTile - nearY);
        const objProx = obj.proximity ?? useProximity;
        const withinProx = isSingleProx
          ? id === activeSingleLabelId
          : !objProx || dist <= proxRadius || engine.pendingTarget === id;

        if (!inViewport || !withinProx) {
          btn.style.display = '';
          btn.style.opacity = '0';
          btn.style.pointerEvents = 'none';
          btn.style.visibility = 'hidden';
          btn.removeAttribute('data-anchor');
          return;
        }

        if (obj.anchorBelow) {
          btn.dataset.anchor = 'below';
        } else {
          btn.removeAttribute('data-anchor');
        }

        btn.style.display = '';
        btn.style.opacity = '1';
        btn.style.pointerEvents = 'auto';
        btn.style.left = String(Math.round(cssX)) + 'px';
        btn.style.top = String(Math.round(cssY)) + 'px';
        btn.style.transform = '';
        btn.style.visibility = 'visible';
      });
      return;
    }

    if (engine.currentScene === 'neighbour') {
      const neighbourLabels: Record<string, { x: number; y: number; w: number; h: number; lift?: number }> = {
        'neighbour-maya': { x: 5, y: 3, w: 1, h: 1, lift: 1.05 },
        'eevee-companion': { x: 9, y: 3, w: 1, h: 1, lift: 0.75 },
        'guestbook-board': { x: 1, y: 3, w: 3, h: 2, lift: 0.45 },
        'coop-table': { x: 11, y: 3, w: 3, h: 2, lift: 0.45 },
        'fireplace-hearth': { x: 6, y: 6, w: 1, h: 1, lift: 0.55 },
        'daycare-gardevoir': { x: 9, y: 6, w: 1, h: 1, lift: 1.35 },
        'retro-console': { x: 1, y: 7, w: 3, h: 2, lift: 0.45 },
        'mentorship-shelf': { x: 11, y: 7, w: 3, h: 2, lift: 0.45 },
      };

      const buttons = container.querySelectorAll<HTMLButtonElement>('.town-label');
      buttons.forEach((btn) => {
        const id = btn.getAttribute('data-id');
        if (!id || !neighbourLabels[id]) {
          btn.style.visibility = 'hidden';
          btn.style.display = 'none';
          return;
        }

        btn.style.display = '';
        const obj = neighbourLabels[id];
        const worldX = (obj.x + obj.w / 2) * TILE_SIZE;
        const worldY = (obj.y - (obj.lift ?? 0)) * TILE_SIZE;

        const canvasX = engine.canvas.width / 2 + (worldX - engine.cameraX) * engine.zoom;
        const canvasY = engine.canvas.height / 2 + (worldY - engine.cameraY) * engine.zoom;

        const dpr = window.devicePixelRatio || 1;
        const cssX = canvasX / dpr;
        const cssY = canvasY / dpr;

        btn.style.left = `${Math.round(cssX)}px`;
        btn.style.top = `${Math.round(cssY)}px`;
        btn.style.transform = '';
        btn.style.visibility = 'visible';
      });
      return;
    }

    if (engine.currentScene === 'lighthouse') {
      const lighthouseLabels: Record<string, { x: number; y: number; w: number; h: number; lift?: number }> = {
        'ocean-telescope': { x: 1, y: 2, w: 3, h: 2, lift: 0.45 },
        'keeper-jasmine': { x: 5, y: 3, w: 1, h: 1, lift: 1.05 },
        'beacon-core': { x: 6, y: 2, w: 3, h: 2, lift: 0.45 },
        'beacon-amphy': { x: 9, y: 3, w: 1, h: 1, lift: 0.9 },
        'aqua-sonar': { x: 11, y: 2, w: 3, h: 2, lift: 0.45 },
        'volt-generator': { x: 1, y: 7, w: 2, h: 2, lift: 0.45 },
        'coast-samurott': { x: 9, y: 7, w: 1, h: 1, lift: 1.05 },
        'maritime-logbook': { x: 12, y: 7, w: 2, h: 2, lift: 0.45 },
      };

      const buttons = container.querySelectorAll<HTMLButtonElement>('.town-label');
      buttons.forEach((btn) => {
        const id = btn.getAttribute('data-id');
        if (!id || !lighthouseLabels[id]) {
          btn.style.visibility = 'hidden';
          btn.style.display = 'none';
          return;
        }

        btn.style.display = '';
        const obj = lighthouseLabels[id];
        const worldX = (obj.x + obj.w / 2) * TILE_SIZE;
        const worldY = (obj.y - (obj.lift ?? 0)) * TILE_SIZE;

        const canvasX = engine.canvas.width / 2 + (worldX - engine.cameraX) * engine.zoom;
        const canvasY = engine.canvas.height / 2 + (worldY - engine.cameraY) * engine.zoom;

        const dpr = window.devicePixelRatio || 1;
        const cssX = canvasX / dpr;
        const cssY = canvasY / dpr;

        btn.style.left = `${Math.round(cssX)}px`;
        btn.style.top = `${Math.round(cssY)}px`;
        btn.style.transform = '';
        btn.style.visibility = 'visible';
      });
      return;
    }

    if (engine.currentScene === 'boathouse') {
      const boathouseLabels: Record<string, { x: number; y: number; w: number; h: number; lift?: number }> = {
        'sea-chart-table': { x: 1, y: 2, w: 3, h: 2, lift: 0.45 },
        'captain-briney': { x: 5, y: 3, w: 1, h: 1, lift: 1.05 },
        'charter-helm': { x: 6, y: 2, w: 3, h: 2, lift: 0.45 },
        'peeko-wingull': { x: 9, y: 3, w: 1, h: 1, lift: 0.9 },
        'fishing-rack': { x: 11, y: 2, w: 3, h: 2, lift: 0.45 },
        'salvage-bench': { x: 1, y: 7, w: 2, h: 2, lift: 0.45 },
        'sailor-empoleon': { x: 9, y: 7, w: 1, h: 1, lift: 1.05 },
        'coastal-hearth': { x: 12, y: 7, w: 2, h: 2, lift: 0.45 },
      };

      const buttons = container.querySelectorAll<HTMLButtonElement>('.town-label');
      buttons.forEach((btn) => {
        const id = btn.getAttribute('data-id');
        if (!id || !boathouseLabels[id]) {
          btn.style.visibility = 'hidden';
          btn.style.display = 'none';
          return;
        }

        btn.style.display = '';
        const obj = boathouseLabels[id];
        const worldX = (obj.x + obj.w / 2) * TILE_SIZE;
        const worldY = (obj.y - (obj.lift ?? 0)) * TILE_SIZE;

        const canvasX = engine.canvas.width / 2 + (worldX - engine.cameraX) * engine.zoom;
        const canvasY = engine.canvas.height / 2 + (worldY - engine.cameraY) * engine.zoom;

        const dpr = window.devicePixelRatio || 1;
        const cssX = canvasX / dpr;
        const cssY = canvasY / dpr;

        btn.style.left = `${Math.round(cssX)}px`;
        btn.style.top = `${Math.round(cssY)}px`;
        btn.style.transform = '';
        btn.style.visibility = 'visible';
      });
      return;
    }

    if (engine.currentScene === 'forge') {
      const emberForgeLabels: Record<string, { x: number; y: number; w: number; h: number; lift?: number }> = {
        'ore-smelter': { x: 1, y: 2, w: 3, h: 2, lift: 0.45 },
        'smith-flannery': { x: 5, y: 3, w: 1, h: 1, lift: 1.05 },
        'molten-anvil': { x: 6, y: 2, w: 3, h: 2, lift: 0.45 },
        'forge-torkoal': { x: 9, y: 3, w: 1, h: 1, lift: 0.9 },
        'relic-shelf': { x: 11, y: 2, w: 3, h: 2, lift: 0.45 },
        'mineral-onsen': { x: 1, y: 7, w: 2, h: 2, lift: 0.45 },
        'guardian-groudon': { x: 9, y: 7, w: 1, h: 1, lift: 1.05 },
        'volcanic-ledger': { x: 12, y: 7, w: 2, h: 2, lift: 0.45 },
      };

      const buttons = container.querySelectorAll<HTMLButtonElement>('.town-label');
      buttons.forEach((btn) => {
        const id = btn.getAttribute('data-id');
        if (!id || !emberForgeLabels[id]) {
          btn.style.visibility = 'hidden';
          btn.style.display = 'none';
          return;
        }

        btn.style.display = '';
        const obj = emberForgeLabels[id];
        const worldX = (obj.x + obj.w / 2) * TILE_SIZE;
        const worldY = (obj.y - (obj.lift ?? 0)) * TILE_SIZE;

        const canvasX = engine.canvas.width / 2 + (worldX - engine.cameraX) * engine.zoom;
        const canvasY = engine.canvas.height / 2 + (worldY - engine.cameraY) * engine.zoom;

        const dpr = window.devicePixelRatio || 1;
        const cssX = canvasX / dpr;
        const cssY = canvasY / dpr;

        btn.style.left = `${Math.round(cssX)}px`;
        btn.style.top = `${Math.round(cssY)}px`;
        btn.style.transform = '';
        btn.style.visibility = 'visible';
      });
      return;
    }

    if (engine.currentScene === 'shrine') {
      const shrineLabels: Record<string, { x: number; y: number; w: number; h: number; lift?: number }> = {
        'omikuji-stand': { x: 1, y: 2, w: 3, h: 2, lift: 0.45 },
        'maiden-sayo': { x: 5, y: 3, w: 1, h: 1, lift: 1.05 },
        'gs-altar': { x: 6, y: 2, w: 3, h: 2, lift: 0.45 },
        'shrine-celebi': { x: 9, y: 3, w: 1, h: 1, lift: 0.95 },
        'shrine-amulet-shop': { x: 11, y: 2, w: 3, h: 2, lift: 0.45 },
        'purification-basin': { x: 1, y: 7, w: 2, h: 2, lift: 0.45 },
        'guardian-gardevoir': { x: 9, y: 7, w: 1, h: 1, lift: 1.05 },
        'shrine-scroll': { x: 12, y: 7, w: 2, h: 2, lift: 0.45 },
      };

      const buttons = container.querySelectorAll<HTMLButtonElement>('.town-label');
      buttons.forEach((btn) => {
        const id = btn.getAttribute('data-id');
        if (!id || !shrineLabels[id]) {
          btn.style.visibility = 'hidden';
          btn.style.display = 'none';
          return;
        }

        btn.style.display = '';
        const obj = shrineLabels[id];
        const worldX = (obj.x + obj.w / 2) * TILE_SIZE;
        const worldY = (obj.y - (obj.lift ?? 0)) * TILE_SIZE;

        const canvasX = engine.canvas.width / 2 + (worldX - engine.cameraX) * engine.zoom;
        const canvasY = engine.canvas.height / 2 + (worldY - engine.cameraY) * engine.zoom;

        const dpr = window.devicePixelRatio || 1;
        const cssX = canvasX / dpr;
        const cssY = canvasY / dpr;

        btn.style.left = `${Math.round(cssX)}px`;
        btn.style.top = `${Math.round(cssY)}px`;
        btn.style.transform = '';
        btn.style.visibility = 'visible';
      });
      return;
    }

    if (engine.currentScene === 'spear-pillar') {
      const spearLabels: Record<string, { x: number; y: number; w: number; h: number; lift?: number }> = {
        'celestial-tablet': { x: 1, y: 2, w: 3, h: 2, lift: 0.45 },
        'champion-cynthia': { x: 5, y: 3, w: 1, h: 1, lift: 1.05 },
        'tri-orb-altar': { x: 6, y: 2, w: 3, h: 2, lift: 0.45 },
        'celestial-dialga': { x: 9, y: 3, w: 1, h: 1, lift: 0.95 },
        'relic-treasury': { x: 11, y: 2, w: 3, h: 2, lift: 0.45 },
        'astral-fountain': { x: 1, y: 7, w: 2, h: 2, lift: 0.45 },
        'celestial-palkia': { x: 9, y: 7, w: 1, h: 1, lift: 1.05 },
        'sinnoh-chronicle': { x: 12, y: 7, w: 2, h: 2, lift: 0.45 },
      };

      const buttons = container.querySelectorAll<HTMLButtonElement>('.town-label');
      buttons.forEach((btn) => {
        const id = btn.getAttribute('data-id');
        if (!id || !spearLabels[id]) {
          btn.style.visibility = 'hidden';
          btn.style.display = 'none';
          return;
        }

        btn.style.display = '';
        const obj = spearLabels[id];
        const worldX = (obj.x + obj.w / 2) * TILE_SIZE;
        const worldY = (obj.y - (obj.lift ?? 0)) * TILE_SIZE;

        const canvasX = engine.canvas.width / 2 + (worldX - engine.cameraX) * engine.zoom;
        const canvasY = engine.canvas.height / 2 + (worldY - engine.cameraY) * engine.zoom;

        const dpr = window.devicePixelRatio || 1;
        const cssX = canvasX / dpr;
        const cssY = canvasY / dpr;

        btn.style.left = `${Math.round(cssX)}px`;
        btn.style.top = `${Math.round(cssY)}px`;
        btn.style.transform = '';
        btn.style.visibility = 'visible';
      });
      return;
    }

    if (engine.currentScene === 'whirl-isles') {
      const whirlLabels: Record<string, { x: number; y: number; w: number; h: number; lift?: number }> = {
        'abyss-dive-chart': { x: 1, y: 2, w: 3, h: 2, lift: 0.16 },
        'kimono-kura': { x: 5, y: 3, w: 1, h: 1, lift: 0.96 },
        'tidal-bell-altar': { x: 6, y: 2, w: 3, h: 2, lift: 0.16 },
        'sanctum-lugia': { x: 9, y: 3, w: 1, h: 1, lift: 0.96 },
        'sea-relic-counter': { x: 11, y: 2, w: 3, h: 2, lift: 0.16 },
        'tidal-spring-pool': { x: 1, y: 7, w: 2, h: 2, lift: 0.32 },
        'guardian-kyogre': { x: 9, y: 7, w: 1, h: 1, lift: 1.05 },
        'voyager-ledger': { x: 12, y: 7, w: 2, h: 2, lift: 0.32 },
      };

      const buttons = container.querySelectorAll<HTMLButtonElement>('.town-label');
      buttons.forEach((btn) => {
        const id = btn.getAttribute('data-id');
        if (!id || !whirlLabels[id]) {
          btn.style.visibility = 'hidden';
          btn.style.display = 'none';
          return;
        }

        btn.style.display = '';
        const obj = whirlLabels[id];
        const worldX = (obj.x + obj.w / 2) * TILE_SIZE;
        const worldY = (obj.y - (obj.lift ?? 0)) * TILE_SIZE;

        const canvasX = engine.canvas.width / 2 + (worldX - engine.cameraX) * engine.zoom;
        const canvasY = engine.canvas.height / 2 + (worldY - engine.cameraY) * engine.zoom;

        const dpr = window.devicePixelRatio || 1;
        const cssX = canvasX / dpr;
        const cssY = canvasY / dpr;

        btn.style.left = `${Math.round(cssX)}px`;
        btn.style.top = `${Math.round(cssY)}px`;
        btn.style.transform = '';
        btn.style.visibility = 'visible';
      });
      return;
    }

    if (engine.currentScene === 'surf-shack') {
      const surfShackLabels: Record<string, { x: number; y: number; w: number; h: number; lift?: number }> = {
        'volley-gear-rack': { x: 1, y: 2, w: 3, h: 2, lift: 0.16 },
        'surf-captain-kai': { x: 5, y: 3, w: 1, h: 1, lift: 0.96 },
        'mantine-wave-board': { x: 6, y: 2, w: 3, h: 2, lift: 0.16 },
        'shack-samurott': { x: 9, y: 3, w: 1, h: 1, lift: 0.96 },
        'shell-bell-counter': { x: 11, y: 2, w: 3, h: 2, lift: 0.16 },
        'refresh-shower': { x: 1, y: 7, w: 2, h: 2, lift: 0.32 },
        'guardian-gyarados': { x: 9, y: 7, w: 1, h: 1, lift: 1.05 },
        'coast-chronicle': { x: 12, y: 7, w: 2, h: 2, lift: 0.32 },
      };

      const labelEls = container.querySelectorAll<HTMLButtonElement>('.town-label');
      labelEls.forEach((btn) => {
        const id = btn.dataset.id;
        if (!id || !surfShackLabels[id]) {
          btn.style.display = 'none';
          return;
        }

        btn.style.display = '';
        const obj = surfShackLabels[id];
        const worldX = (obj.x + obj.w / 2) * TILE_SIZE;
        const worldY = (obj.y - (obj.lift ?? 0)) * TILE_SIZE;

        const canvasX = engine.canvas.width / 2 + (worldX - engine.cameraX) * engine.zoom;
        const canvasY = engine.canvas.height / 2 + (worldY - engine.cameraY) * engine.zoom;

        const dpr = window.devicePixelRatio || 1;
        const cssX = canvasX / dpr;
        const cssY = canvasY / dpr;

        btn.style.left = `${Math.round(cssX)}px`;
        btn.style.top = `${Math.round(cssY)}px`;
        btn.style.transform = '';
        btn.style.visibility = 'visible';
      });
      return;
    }

    if (engine.currentScene === 'reception') {
      const receptionLabels: Record<string, { x: number; y: number; w: number; h: number; lift?: number }> = {
        'directory-board': { x: 2, y: 1, w: 3, h: 1, lift: -0.95 },
        mira: { x: 5, y: 3, w: 4, h: 1, lift: 0.75 },
        'healing-machine': { x: 10, y: 2, w: 3, h: 2, lift: 0.35 },
        'partner-pod': { x: 1, y: 4, w: 2, h: 1, lift: 0.45 },
        'pc-terminal': { x: 12.6, y: 5, w: 1, h: 2, lift: 0.35 },
        'warp-globe': { x: 1, y: 7, w: 2, h: 1, lift: 0.55 },
        'triage-scanner': { x: 12.6, y: 9, w: 1, h: 2, lift: 0.35 },
        'waiting-couch': { x: 1, y: 10, w: 3, h: 2, lift: 0.35 },
        'latias-medic': { x: 11.5, y: 12, w: 1, h: 1, lift: 1.15 },
      };

      const buttons = container.querySelectorAll<HTMLButtonElement>('.town-label');
      buttons.forEach((btn) => {
        const id = btn.getAttribute('data-id');
        if (!id || !receptionLabels[id]) {
          btn.style.visibility = 'hidden';
          btn.style.display = 'none';
          return;
        }

        btn.style.display = '';
        const obj = receptionLabels[id];
        const worldX = (obj.x + obj.w / 2) * TILE_SIZE;
        const worldY = (obj.y - (obj.lift ?? 0)) * TILE_SIZE;

        const canvasX = engine.canvas.width / 2 + (worldX - engine.cameraX) * engine.zoom;
        const canvasY = engine.canvas.height / 2 + (worldY - engine.cameraY) * engine.zoom;

        const dpr = window.devicePixelRatio || 1;
        const cssX = canvasX / dpr;
        const cssY = canvasY / dpr;

        btn.style.left = `${Math.round(cssX)}px`;
        btn.style.top = `${Math.round(cssY)}px`;
        btn.style.transform = '';
        btn.style.visibility = 'visible';
      });
      return;
    }


    if (engine.currentScene === 'arcade') {
      const arcadeLabels: Record<string, { x: number; y: number; w: number; h: number; lift?: number }> = {
        robot: { x: 8, y: 4, w: 3, h: 3, lift: 1.375 },
        'voltorb-flip': { x: 6, y: 2, w: 1, h: 2, lift: 0.72 },
        'prize-kiosk': { x: 16, y: 2, w: 1, h: 2, lift: 0.72 },
        claw: { x: 15, y: 8, w: 2, h: 2, lift: 0.85 },
        vending: { x: 1, y: 6, w: 1, h: 2, lift: 0.72 },
        scoreboard: { x: 13, y: 1, w: 1, h: 1, lift: 0.55 },
      };

      const buttons = container.querySelectorAll<HTMLButtonElement>('.town-label');
      buttons.forEach((btn) => {
        const id = btn.getAttribute('data-id');
        if (!id || !arcadeLabels[id]) {
          btn.style.visibility = 'hidden';
          btn.style.display = 'none';
          return;
        }

        btn.style.display = '';
        const obj = arcadeLabels[id];
        const worldX = (obj.x + obj.w / 2) * TILE_SIZE;
        const worldY = (obj.y - (obj.lift ?? 0)) * TILE_SIZE;

        const canvasX = engine.canvas.width / 2 + (worldX - engine.cameraX) * engine.zoom;
        const canvasY = engine.canvas.height / 2 + (worldY - engine.cameraY) * engine.zoom;

        const dpr = window.devicePixelRatio || 1;
        const cssX = canvasX / dpr;
        const cssY = canvasY / dpr;

        btn.style.left = `${Math.round(cssX)}px`;
        btn.style.top = `${Math.round(cssY)}px`;
        btn.style.transform = '';
        btn.style.visibility = 'visible';
      });
      return;
    }


    if (engine.currentScene === 'lab') {
      const labLabels: Record<string, { x: number; y: number; w: number; h: number; lift?: number }> = {
        'lab-posters': { x: 2, y: 1, w: 4, h: 1, lift: -1.1 },
        'lab-whiteboard': { x: 9, y: 1, w: 4, h: 1, lift: -1.1 },
        'starter-tray': { x: 2, y: 4, w: 2, h: 1, lift: -1.05 },
        'prof-zulfan': { x: 7, y: 3, w: 1, h: 1, lift: -1.1 },
        pheromosa: { x: 10, y: 4, w: 1, h: 1, lift: -1.15 },
        'jetson-rig': { x: 1, y: 7, w: 2, h: 1, lift: -1.05 },
        'lab-bench': { x: 5, y: 8, w: 5, h: 2, lift: -2.05 },
        'book-spam': { x: 2, y: 12, w: 1, h: 1, lift: -1.1 },
        vivarium: { x: 11, y: 12, w: 2, h: 1, lift: -1.05 },
      };

      const buttons = container.querySelectorAll<HTMLButtonElement>('.town-label');
      buttons.forEach((btn) => {
        const id = btn.getAttribute('data-id');
        if (!id || !labLabels[id]) {
          btn.style.visibility = 'hidden';
          btn.style.display = 'none';
          return;
        }

        btn.style.display = '';
        const obj = labLabels[id];
        const worldX = (obj.x + obj.w / 2) * TILE_SIZE;
        const worldY = (obj.y - (obj.lift ?? 0)) * TILE_SIZE;

        const canvasX = engine.canvas.width / 2 + (worldX - engine.cameraX) * engine.zoom;
        const canvasY = engine.canvas.height / 2 + (worldY - engine.cameraY) * engine.zoom;

        const dpr = window.devicePixelRatio || 1;
        const cssX = canvasX / dpr;
        const cssY = canvasY / dpr;

        btn.style.left = `${Math.round(cssX)}px`;
        btn.style.top = `${Math.round(cssY)}px`;
        btn.style.transform = '';
        btn.style.visibility = 'visible';
      });
      return;
    }


    if (engine.currentScene === 'dev') {
      const devLabels: Record<string, { x: number; y: number; w: number; h: number; lift?: number }> = {
        timeline: { x: 4, y: 1, w: 7, h: 1, lift: -1.15 },
        radar: { x: 1, y: 3, w: 2, h: 2, lift: 0.2 },
        telemetry: { x: 12, y: 3, w: 2, h: 3, lift: -0.25 },
        'console-wasm': { x: 2, y: 8, w: 3, h: 1, lift: -1.15 },
        'console-edge': { x: 6, y: 8, w: 3, h: 1, lift: -1.15 },
        'console-static': { x: 10, y: 8, w: 3, h: 1, lift: -1.15 },
        snorlax: { x: 6, y: 13, w: 3, h: 2, lift: -1.45 },
        lebronette: { x: 6, y: 13, w: 3, h: 2, lift: -1.45 },
        coffee: { x: 13, y: 14, w: 1, h: 1, lift: -1.15 },
        rack: { x: 13, y: 11, w: 1, h: 2, lift: 0.7 },
        eternatus: { x: 11, y: 11, w: 2, h: 2, lift: 0.55 },
      };

      const buttons = container.querySelectorAll<HTMLButtonElement>('.town-label');
      buttons.forEach((btn) => {
        const id = btn.getAttribute('data-id');
        if (!id || !devLabels[id]) {
          btn.style.visibility = 'hidden';
          btn.style.display = 'none';
          return;
        }

        btn.style.display = '';
        const obj = devLabels[id];
        const worldX = (obj.x + obj.w / 2) * TILE_SIZE;
        const worldY = (obj.y - (obj.lift ?? 0)) * TILE_SIZE;

        const canvasX = engine.canvas.width / 2 + (worldX - engine.cameraX) * engine.zoom;
        const canvasY = engine.canvas.height / 2 + (worldY - engine.cameraY) * engine.zoom;

        const cssX = canvasX / dpr;
        const cssY = canvasY / dpr;

        btn.style.left = `${Math.round(cssX)}px`;
        btn.style.top = `${Math.round(cssY)}px`;
        btn.style.transform = '';
        btn.style.visibility = 'visible';
      });
      return;
    }


    const isEditorOpen = Boolean(
      engine.editor && engine.editor.isEnabled() && !engine.editor.isPlaytesting()
    );
    const baseZoom = engine.getDefaultZoom() > 0 ? engine.getDefaultZoom() : dpr;
    const zoomRatio = engine.zoom / baseZoom;
    const labelScale = isEditorOpen
      ? 1
      : zoomRatio >= 0.96
        ? 1
        : Math.max(0.78, Math.min(1, 0.45 + zoomRatio * 0.58));
    const zoomTier =
      isEditorOpen || zoomRatio >= 0.82 ? 'close' : zoomRatio >= 0.56 ? 'mid' : 'overview';
    const containerEl = container as HTMLElement;
    containerEl.style.setProperty('--label-scale', labelScale.toFixed(3));
    if (containerEl.getAttribute('data-zoom-tier') !== zoomTier) {
      containerEl.setAttribute('data-zoom-tier', zoomTier);
    }

    const placeSimpleSceneMap = (
      sceneMap: Record<string, { x: number; y: number; w: number; h: number; lift?: number }>
    ) => {
      const buttons = container.querySelectorAll<HTMLButtonElement>('.town-label');
      const candidates: WorldLabelCandidate[] = [];
      buttons.forEach((btn) => {
        const id = btn.getAttribute('data-id');
        if (!id || !sceneMap[id]) {
          btn.style.visibility = 'hidden';
          btn.style.display = 'none';
          return;
        }
        btn.style.display = '';
        btn.style.opacity = '';
        btn.style.pointerEvents = '';
        const obj = sceneMap[id];
        const worldX = (obj.x + obj.w / 2) * TILE_SIZE;
        const worldY = (obj.y - (obj.lift ?? 0)) * TILE_SIZE;
        const cssX = (engine.canvas.width / 2 + (worldX - engine.cameraX) * engine.zoom) / dpr;
        const cssY = (engine.canvas.height / 2 + (worldY - engine.cameraY) * engine.zoom) / dpr;
        candidates.push({
          btn,
          id,
          rawCssX: cssX,
          rawCssY: cssY,
          priority: id.includes('return') || id.includes('gate') ? 100 : 85,
          essential: true,
        });
      });
      placeWorldLabelsSmart(candidates, rect, labelScale, isEditorOpen);
      updateTransformBubble(engine, dpr, rect);
    };

    if (engine.currentScene === 'digimon') {
      const yggLabelY =
        zoomTier === 'overview'
          ? DIGI_YGGDRASIL.y - 24.5
          : DIGI_YGGDRASIL.y - 7.8;
      const citadelLabelY =
        zoomTier === 'overview'
          ? DIGI_CELESTIA_CITADEL.y + 19.5
          : DIGI_CELESTIA_CITADEL.y + 9.4;
      const frostLabelY =
        zoomTier === 'overview'
          ? DIGI_FROST_PALACE.y + 18.5
          : DIGI_FROST_PALACE.y - 4.2;
      const infernoLabelY =
        zoomTier === 'overview'
          ? DIGI_INFERNO_CITADEL.y - 21.5
          : DIGI_INFERNO_CITADEL.y - 4.2;
      const zephyrLabelY =
        zoomTier === 'overview'
          ? DIGI_ZEPHYR_CITADEL.y - 20.5
          : DIGI_ZEPHYR_CITADEL.y - 4.2;
      const returnGateY =
        zoomTier === 'overview'
          ? 2.55
          : DIGI_RETURN_GATE.yMin - 0.55;
      const kingdomGateY =
        zoomTier === 'overview'
          ? DIGI_KINGDOM_GATE.yMin - 2.4
          : DIGI_KINGDOM_GATE.yMin - 1.7;
      const nearConsole =
        isEditorOpen ||
        Math.hypot(
          engine.playerPos.x - DIGI_PLAZA_CONSOLE.interactX,
          engine.playerPos.y - DIGI_PLAZA_CONSOLE.interactY
        ) <= 5.5;
      const digiLabels: Record<string, { x: number; y: number; w: number; h: number; lift?: number }> = {
        'digi-return': { x: DIGI_RETURN_GATE.xMin, y: returnGateY, w: 3, h: 2, lift: 0.35 },
        'yggdrasil-world-tree': { x: DIGI_YGGDRASIL.x, y: yggLabelY, w: DIGI_YGGDRASIL.w, h: DIGI_YGGDRASIL.h, lift: 0.45 },
        'celestia-citadel': { x: DIGI_CELESTIA_CITADEL.x, y: citadelLabelY, w: DIGI_CELESTIA_CITADEL.w, h: DIGI_CELESTIA_CITADEL.h, lift: 0.45 },
        'frost-citadel': { x: DIGI_FROST_PALACE.x, y: frostLabelY, w: DIGI_FROST_PALACE.w, h: DIGI_FROST_PALACE.h, lift: 0.45 },
        'inferno-citadel': { x: DIGI_INFERNO_CITADEL.x, y: infernoLabelY, w: DIGI_INFERNO_CITADEL.w, h: DIGI_INFERNO_CITADEL.h, lift: 0.45 },
        'zephyr-citadel': { x: DIGI_ZEPHYR_CITADEL.x, y: zephyrLabelY, w: DIGI_ZEPHYR_CITADEL.w, h: DIGI_ZEPHYR_CITADEL.h, lift: 0.45 },
        ...(nearConsole
          ? {
              'digidex-console': {
                x: DIGI_PLAZA_CONSOLE.x,
                y: DIGI_PLAZA_CONSOLE.y + 0.35,
                w: DIGI_PLAZA_CONSOLE.w,
                h: DIGI_PLAZA_CONSOLE.h,
                lift: 0,
              },
            }
          : {}),
        'kingdom-gate': { x: DIGI_KINGDOM_GATE.xMin, y: kingdomGateY, w: 3, h: 2, lift: 0.45 },
        'dark-castle-gate': { x: DIGI_DARK_CASTLE_GATE.xMin, y: DIGI_DARK_CASTLE_GATE.yMin, w: 3, h: 3, lift: 0.35 },
        'sky-castle-gate': { x: DIGI_SKY_CASTLE_GATE.xMin, y: DIGI_SKY_CASTLE_GATE.yMin, w: 3, h: 3, lift: 0.35 },
      };
      placeSimpleSceneMap(digiLabels);
      return;
    }

    if (engine.currentScene === 'kingdom') {
      const kingdomLifts: Record<string, number> = {
        royal_castle: 0.45,
        blacksmith_forge: 1.55,
        medieval_tavern: 0.35,
        mage_tower: 3.85,
        knights_barracks: -0.35,
        excalibur_shrine: 3.45,
        jousting_arena: -1.15,
        royal_chapel: -1.65,
      };
      const kingdomLabels: Record<string, { x: number; y: number; w: number; h: number; lift?: number }> = {
        'kingdom-return': {
          x: KINGDOM_RETURN_GATE.xMin,
          y: KINGDOM_RETURN_GATE.yMin,
          w: KINGDOM_RETURN_GATE.xMax - KINGDOM_RETURN_GATE.xMin + 1,
          h: 3,
          lift: 2.15,
        },
        'harbour-gate': {
          x: KINGDOM_HARBOUR_GATE.gatehouseXMin,
          y: KINGDOM_HARBOUR_GATE.gatehouseYMin,
          w: KINGDOM_HARBOUR_GATE.gatehouseXMax - KINGDOM_HARBOUR_GATE.gatehouseXMin + 1,
          h: 6,
          lift: 2.75,
        },
      };
      for (const lm of KINGDOM_LANDMARKS) {
        kingdomLabels[lm.id] = { x: lm.x, y: lm.y, w: lm.w, h: lm.h, lift: kingdomLifts[lm.id] ?? 1.0 };
      }
      for (const sp of KINGDOM_MICRO_SPOTS) {
        const dist = Math.hypot(engine.playerPos.x - sp.interactX, engine.playerPos.y - sp.interactY);
        if (isEditorOpen || dist <= 4.5) {
          kingdomLabels[sp.id] = { x: sp.x + ((sp.w ?? 1) - 1) / 2, y: sp.y, w: 1, h: 1, lift: 0.7 };
        }
      }
      placeSimpleSceneMap(kingdomLabels);
      return;
    }

    if (engine.currentScene === 'harbour') {
      const harbourLabels: Record<string, { x: number; y: number; w: number; h: number; lift?: number }> = {
        'harbour-return': { x: HARBOUR_RETURN_GATE.xMin, y: HARBOUR_RETURN_GATE.yMin + 1, w: 4, h: 2, lift: 0.3 },
      };
      for (const lm of HARBOUR_LANDMARKS) {
        harbourLabels[lm.id] = { x: lm.x, y: lm.y, w: lm.w, h: lm.h, lift: 0.3 };
      }
      placeSimpleSceneMap(harbourLabels);
      return;
    }

    if (engine.currentScene === 'sky-castle') {
      const plumes = getSkyPlumes();
      const skyLifts: Record<string, number> = {
        sky_citadel: 2.05,
        sky_crystal_plaza: 3.70,
        sky_windmills: 4.35,
        sky_workshop: 2.25,
        sky_tavern: 1.55,
        sky_observatory: 4.10,
        sky_chapel: 4.50,
      };
      const skyXOffsets: Record<string, number> = {
        sky_windmills: 0.25,
        sky_workshop: 0.55,
        sky_tavern: 0.05,
      };
      const plumeFlags: Record<string, boolean> = {
        sky_citadel: Boolean(plumes.sovereignty),
        sky_windmills: Boolean(plumes.gale),
        sky_workshop: Boolean(plumes.thrust),
        sky_tavern: Boolean(plumes.hearth),
        sky_observatory: Boolean(plumes.starlight),
        sky_chapel: Boolean(plumes.radiance),
        sky_crystal_plaza: hasCrystalAwakened(),
      };
      const skyLabels: Record<string, { x: number; y: number; w: number; h: number; lift?: number }> = {
        'sky-castle-return': {
          x: SKY_CASTLE_RETURN_GATE.xMin,
          y: SKY_CASTLE_RETURN_GATE.yMin - 2,
          w: SKY_CASTLE_RETURN_GATE.xMax - SKY_CASTLE_RETURN_GATE.xMin + 1,
          h: 2,
          lift: 2.75,
        },
      };
      for (const lm of SKY_CASTLE_LANDMARKS) {
        skyLabels[lm.id] = {
          x: lm.x + (skyXOffsets[lm.id] ?? 0),
          y: lm.y,
          w: lm.w,
          h: lm.h,
          lift: skyLifts[lm.id] ?? 1.4,
        };
      }
      for (const sp of [...SKY_CASTLE_MICRO_SPOTS, ...SKY_CASTLE_SATELLITE_SPOTS]) {
        const dist = Math.hypot(engine.playerPos.x - sp.interactX, engine.playerPos.y - sp.interactY);
        if (isEditorOpen || dist <= 4.5) {
          skyLabels[sp.id] = { x: sp.x + ((sp.w ?? 1) - 1) / 2, y: sp.y, w: 1, h: 1, lift: 0.7 };
        }
      }
      container.querySelectorAll<HTMLButtonElement>('.town-label').forEach((btn) => {
        const id = btn.getAttribute('data-id');
        if (id && id in plumeFlags) {
          btn.setAttribute('data-plume-unlocked', plumeFlags[id] ? '1' : '0');
        }
      });
      placeSimpleSceneMap(skyLabels);
      return;
    }

    if (engine.currentScene === 'dark-castle') {
      const seals = getAbyssalSeals();
      const darkLifts: Record<string, number> = {
        'shadow-cathedral': 1.70,
        'crimson-forge': 1.45,
        'obsidian-obelisk': 2.35,
        'blood-manor': 1.95,
        'chrono-vault': 2.00,
      };
      const sealFlags: Record<string, boolean> = {
        'shadow-cathedral': seals.echoes,
        'crimson-forge': seals.ember,
        'blood-manor': seals.valor,
        'chrono-vault': seals.eternity,
        'obsidian-obelisk': isAllSealsUnlocked(seals),
      };
      const darkLabels: Record<string, { x: number; y: number; w: number; h: number; lift?: number }> = {
        'dark-castle-return': { x: DARK_CASTLE_RETURN_GATE.xMin, y: DARK_CASTLE_RETURN_GATE.yMin - 3, w: 3, h: 3, lift: 0.55 },
      };
      for (const lm of DARK_CASTLE_LANDMARKS) {
        darkLabels[lm.id] = { x: lm.x, y: lm.y, w: lm.w, h: lm.h, lift: darkLifts[lm.id] ?? 0.6 };
      }
      for (const sp of DARK_CASTLE_MICRO_SPOTS) {
        const dist = Math.hypot(engine.playerPos.x - sp.interactX, engine.playerPos.y - sp.interactY);
        if (isEditorOpen || dist <= 4.5) {
          darkLabels[sp.id] = { x: sp.x, y: sp.y, w: 1, h: 1, lift: 0.65 };
        }
      }
      const heroBehindObelisk =
        !isEditorOpen &&
        engine.playerPos.x >= 21 &&
        engine.playerPos.x <= 27.5 &&
        engine.playerPos.y >= 15 &&
        engine.playerPos.y <= 20.5;
      container.querySelectorAll<HTMLButtonElement>('.town-label').forEach((btn) => {
        const id = btn.getAttribute('data-id');
        if (id && id in sealFlags) {
          btn.setAttribute('data-seal-unlocked', sealFlags[id] ? '1' : '0');
        }
        if (id === 'obsidian-obelisk') {
          btn.setAttribute('data-occluding-hero', heroBehindObelisk ? '1' : '0');
        } else {
          btn.removeAttribute('data-occluding-hero');
        }
      });
      placeSimpleSceneMap(darkLabels);
      return;
    }

    const ALIAS_MAP: Record<string, string[]> = {
      depop: ['shop'],
      shop: ['depop'],
      berry: ['garden'],
      garden: ['berry'],
      neighbour: ['villa'],
      villa: ['neighbour'],
      lookout: ['telescope', 'sign_lookout'],
      hobby: ['gazebo', 'sign_hobby'],
      ranger: ['ranger', 'camp'],
      contest: ['contest', 'podium'],
      kiosk: ['cafe', 'bar'],
    };

    const STATIC_LABELS = new Set([
      'linkedin',
      'resume',
      'github',
      'email',
      'social-plaza',
      'digi-gate',
      'glitter-lighthouse',
      'boathouse-cottage',
      'ember-forge',
      'ilex-torii',
      'coronet-torii',
      'whirl-sanctum',
      'surf-hut',
      'tiki-oasis',
      'bellchime-pagoda',
      'tidal-grotto',
    ]);
    const SOCIAL_PEDESTAL_IDS = new Set(['linkedin', 'resume', 'github', 'email']);
    const MINOR_SCENIC_IDS = new Set(['hobby', 'lookout', 'twin', 'statue']);
    const TOWN_PERMANENT_LANDMARKS = new Set([
      'dev',           // Cascade Dojo (North)
      'digi-gate',     // Digi-Sanctuary (South World Portal)
      'whirl-sanctum', // Whirl Isles (West Ocean)
      'coronet-torii', // Spear Torii (East Highland)
      'home',          // Home (Southeast)
    ]);
    const TOWN_MAJOR_PROXIMITY_IDS = new Set([
      'lab', 'reception', 'office', 'shop', 'depop', 'villa', 'neighbour',
      'arcade', 'arena', 'berry', 'garden', 'contest',
      'glitter-lighthouse', 'boathouse-cottage', 'ember-forge', 'ilex-torii', 'surf-hut',
    ]);

    const LABEL_PRIORITY: Record<string, number> = {
      dev: 100,
      office: 100,
      lab: 98,
      reception: 96,
      shop: 95,
      depop: 95,
      home: 96,
      villa: 95,
      neighbour: 95,
      arcade: 96,
      'digi-gate': 100,
      fountain: 92,
      kiosk: 88,
      arena: 86,
      berry: 86,
      garden: 86,
      contest: 86,
      'social-plaza': 80,
      'glitter-lighthouse': 86,
      'boathouse-cottage': 86,
      'ember-forge': 86,
      'ilex-torii': 86,
      'coronet-torii': 85,
      'whirl-sanctum': 85,
      'surf-hut': 84,
      'tiki-oasis': 78,
      'bellchime-pagoda': 78,
      'tidal-grotto': 78,
      hobby: 62,
      lookout: 60,
      twin: 58,
      statue: 55,
      linkedin: 45,
      github: 44,
      resume: 43,
      email: 42,
    };
    const POKEMON_LABEL_IDS = new Set([
      'charizard',
      'lebron',
      'reshiram',
      'zekrom',
      'giratina',
      'palkia',
      'dialga',
      'rayquaza',
      'groudon',
      'kyogre',
      'latios',
      'latias',
      'darkrai',
      'necrozma',
      'necrozma_dusk_mane',
      'lunala',
      'solgaleo',
      'samurott',
      'empoleon',
      'regigigas',
      'koraidon',
      'eternatus',
      'lugia',
      'archaludon',
      'gougingfire',
      'greattusk',
      'kyurem',
      'salamence',
      'arceus',
      'ranger',
      'tyranitar',
      'gyarados',
      'snorlax',
      'garchomp',
      'urshifu',
      'urshifu_gmax',
      'blastoise',
      'ace',
      'mewtwo',
      'twin',
    ]);

    const ox = TOWN_OFFSET_X;
    const labelDefs: Record<string, { x: number; y: number; w: number; h: number; kind: string; lift?: number }> = {
      dev: { x: 10 + ox, y: 1, w: 12, h: 11, kind: 'building', lift: -1.1 },
      lab: { x: 24 + ox, y: 1, w: 9, h: 6, kind: 'building', lift: -0.35 },
      villa: { x: 83, y: 89, w: 6, h: 5, kind: 'building', lift: 0.25 },
      neighbour: { x: 83, y: 89, w: 6, h: 5, kind: 'building', lift: 0.25 },
      home: { x: 33 + ox, y: 18, w: 10, h: 7, kind: 'building', lift: 0.35 },
      reception: { x: 35 + ox, y: 11, w: 7, h: 6, kind: 'building', lift: -0.15 },
      office: { x: 36 + ox, y: 0, w: 6, h: 8, kind: 'building', lift: -1.1 },
      arcade: { x: 23, y: 89, w: 8, h: 7, kind: 'building', lift: -0.95 },
      shop: { x: 36 + ox, y: 27, w: 6, h: 6, kind: 'building', lift: 0.25 },
      depop: { x: 36 + ox, y: 27, w: 6, h: 6, kind: 'building', lift: 0.25 },
      fountain: { x: 4 + ox, y: 52, w: 4, h: 4, kind: 'fountain', lift: 0.15 },
      statue: { x: 16 + ox, y: 16, w: 1, h: 1, kind: 'statue', lift: 0.1 },
      twin: { x: 12 + ox, y: 22, w: 1, h: 1, kind: 'npc', lift: 0.35 },
      kiosk: { x: 27 + ox, y: 28, w: 5, h: 4, kind: 'board', lift: 0.35 },
      linkedin: { x: 34.5 + ox, y: 49, w: 1, h: 1, kind: 'board', lift: 0.15 },
      resume: { x: 41.5 + ox, y: 49, w: 1, h: 1, kind: 'resume', lift: 0.15 },
      github: { x: 34.5 + ox, y: 53.5, w: 1, h: 1, kind: 'signpost', lift: -0.25 },
      email: { x: 41.5 + ox, y: 53.5, w: 1, h: 1, kind: 'mailbox', lift: -0.25 },
      'social-plaza': { x: 38.0 + ox, y: 47.6, w: 1, h: 1, kind: 'board', lift: 0.25 },
      lookout: { x: 26, y: 38, w: 5, h: 2, kind: 'statue', lift: -0.35 },
      'glitter-lighthouse': { x: 26, y: 30, w: 3, h: 2, kind: 'building', lift: 3.45 },
      'boathouse-cottage': { x: 16, y: 40, w: 4, h: 4, kind: 'building', lift: 0.1 },
      'ember-forge': { x: 8, y: 80, w: 4, h: 3, kind: 'statue', lift: 0.1 },
      'ilex-torii': { x: 66, y: 91, w: 5, h: 3, kind: 'statue', lift: 0.1 },
      'coronet-torii': { x: 85, y: 15, w: 5, h: 2, kind: 'statue', lift: 0.1 },
      'whirl-sanctum': { x: 3, y: 19, w: 4, h: 3, kind: 'statue', lift: 0.1 },
      'surf-hut': { x: 18, y: 13, w: 3, h: 2, kind: 'building', lift: 0.15 },
      'tiki-oasis': { x: 17, y: 21, w: 3, h: 2, kind: 'board', lift: 0.15 },
      'bellchime-pagoda': { x: 24, y: 7, w: 3, h: 2, kind: 'statue', lift: 0.15 },
      'tidal-grotto': { x: 26, y: 17, w: 3, h: 2, kind: 'statue', lift: 0.15 },
      arena: { x: 33 + ox, y: 35, w: 10, h: 9, kind: 'statue', lift: 0.75 },
      berry: { x: 25 + ox, y: 35, w: 7, h: 9, kind: 'statue', lift: 0.45 },
      contest: { x: 25 + ox, y: 48, w: 7, h: 8, kind: 'statue', lift: 0.25 },
      hobby: { x: 6 + ox, y: 29, w: 3, h: 3, kind: 'board', lift: 0.25 },
      'digi-gate': { x: DIGI_GATE_PORTAL.xMin, y: DIGI_GATE_PORTAL.yMin, w: 3, h: 2, kind: 'statue', lift: 2.55 },
    };

    const collapseSocialCluster = !isEditorOpen && zoomRatio < 0.88;
    const hideMinorScenic = !isEditorOpen && zoomRatio < 0.74;

    const buttons = container.querySelectorAll<HTMLButtonElement>('.town-label');
    const townCandidates: WorldLabelCandidate[] = [];

    buttons.forEach((btn) => {
      const id = btn.getAttribute('data-id');
      if (!id) return;
      if (POKEMON_LABEL_IDS.has(id)) {
        btn.style.visibility = 'hidden';
        btn.style.display = 'none';
        return;
      }
      if (!labelDefs[id]) return;

      // Zoom-aware smart cluster switching for Bistro Social Pedestals & Minor Sub-POIs!
      if (id === 'social-plaza' && !collapseSocialCluster) {
        btn.style.visibility = 'hidden';
        btn.style.display = 'none';
        return;
      }
      if (SOCIAL_PEDESTAL_IDS.has(id) && collapseSocialCluster) {
        btn.style.visibility = 'hidden';
        btn.style.display = 'none';
        return;
      }
      if (MINOR_SCENIC_IDS.has(id) && hideMinorScenic) {
        btn.style.visibility = 'hidden';
        btn.style.display = 'none';
        return;
      }

      const obj = { ...labelDefs[id] };

      // 1. Resolve dynamic building config (with alias fallback)
      let bConfig = townConfig.getBuilding(id);
      if (!bConfig && ALIAS_MAP[id]) {
        for (const alias of ALIAS_MAP[id]) {
          bConfig = townConfig.getBuilding(alias);
          if (bConfig) break;
        }
      }

      // If this is a managed town object and it has been deleted or hidden, hide its DOM tag
      if (!STATIC_LABELS.has(id)) {
        if (!bConfig || bConfig.hidden) {
          btn.style.visibility = 'hidden';
          btn.style.display = 'none';
          return;
        }
      }

      // Special check for Ace Trainer when tied to Arena
      if (id === 'ace') {
        const arenaCfg = townConfig.getBuilding('arena');
        if (bConfig && bConfig.hidden) {
          btn.style.visibility = 'hidden';
          btn.style.display = 'none';
          return;
        }
        if (arenaCfg && arenaCfg.hidden) {
          btn.style.visibility = 'hidden';
          btn.style.display = 'none';
          return;
        }
      }

      // Proximity-based visibility for non-permanent Town facilities (keeps only 5 key orientation landmarks pinned)
      const centerTileX = bConfig
        ? bConfig.x + bConfig.w / 2
        : obj.x + obj.w / 2;
      const centerTileY = bConfig
        ? bConfig.y + bConfig.h / 2
        : obj.y + obj.h / 2;
      const distToPlayer = Math.hypot(
        engine.playerPos.x - centerTileX,
        engine.playerPos.y - centerTileY
      );
      if (!isEditorOpen && !TOWN_PERMANENT_LANDMARKS.has(id)) {
        const proxRadius = TOWN_MAJOR_PROXIMITY_IDS.has(id) ? 11.5 : 8.0;
        if (distToPlayer > proxRadius && engine.pendingTarget !== id) {
          btn.style.visibility = 'hidden';
          btn.style.display = 'none';
          return;
        }
      }

      btn.style.display = '';

      // 2. Compute dynamic world coordinates (centered horizontally and anchored cleanly)
      let worldX: number;
      let worldY: number;

      const hasCustomPin =
        bConfig &&
        bConfig.labelX !== undefined &&
        bConfig.labelY !== undefined &&
        (bConfig.w <= 1 || Math.abs(bConfig.labelX - bConfig.x) > 0.1);

      if (hasCustomPin && bConfig) {
        worldX = bConfig.labelX! * TILE_SIZE;
        worldY = (bConfig.labelY! - (obj.lift ?? 0)) * TILE_SIZE;
      } else if (bConfig) {
        worldX = (bConfig.x + bConfig.w / 2) * TILE_SIZE;
        worldY = (bConfig.y - (obj.lift ?? 0)) * TILE_SIZE;
      } else {
        worldX = (obj.x + obj.w / 2) * TILE_SIZE;
        worldY = (obj.y - (obj.lift ?? 0)) * TILE_SIZE;
      }

      const canvasX = engine.canvas.width / 2 + (worldX - engine.cameraX) * engine.zoom;
      const canvasY = engine.canvas.height / 2 + (worldY - engine.cameraY) * engine.zoom;

      const cssX = canvasX / dpr;
      let cssY = canvasY / dpr;

      if (obj.kind === 'npc') {
        cssY -= 12;
      } else if (obj.kind === 'statue') {
        cssY -= 4;
      } else {
        cssY -= 2;
      }

      const priority = LABEL_PRIORITY[id] ?? 70;
      townCandidates.push({
        btn,
        id,
        rawCssX: cssX,
        rawCssY: cssY,
        priority,
        essential: priority >= 85,
      });
    });

    placeWorldLabelsSmart(townCandidates, rect, labelScale, isEditorOpen);

    // Update Floating Transform Action Bubble position in editor mode
    updateTransformBubble(engine, dpr, rect);
  }

function updateTransformBubble(engine: TownEngine, dpr: number, rect: DOMRect): void {
    const transformBubble = document.getElementById('town-transform-bubble');
    if (!transformBubble) return;

    if (
      engine.isWorldScene() &&
      engine.editor &&
      engine.editor.isEnabled() &&
      !engine.editor.isPlaytesting()
    ) {
      const selected = engine.editor.getSelectedBuilding();
      if (selected) {
        const worldX = (selected.x + selected.w / 2) * TILE_SIZE;
        const worldY = selected.y * TILE_SIZE;
        const pt = engine.worldToScreen(worldX, worldY);
        const isTopClipped = pt.y < 85;
        const topPos = isTopClipped
          ? pt.y + (selected.h * TILE_SIZE * engine.zoom) / dpr + 32
          : pt.y - 14;
        transformBubble.style.left = `${Math.round(
          Math.max(120, Math.min(rect.width - 120, pt.x))
        )}px`;
        transformBubble.style.top = `${Math.round(topPos)}px`;
        transformBubble.style.display = 'block';
        transformBubble.classList.remove('hidden');

        const titleEl = document.getElementById('transform-bubble-title');
        const badgeEl = document.getElementById(
          'transform-bubble-orient-badge'
        );
        if (titleEl) titleEl.textContent = selected.name;
        if (badgeEl) {
          const orient = selected.orientation || 'N';
          const orientLabels: Record<'N' | 'E' | 'S' | 'W', string> = {
            W: '⬅️ Face Left',
            E: '➡️ Face Right',
            S: '⬇️ Face Front',
            N: '⬆️ Face Back',
          };
          badgeEl.textContent = orientLabels[orient as 'N' | 'E' | 'S' | 'W'] || orient;
        }
      } else {
        transformBubble.style.display = 'none';
        transformBubble.classList.add('hidden');
      }
    } else {
      transformBubble.style.display = 'none';
      transformBubble.classList.add('hidden');
    }
  }
