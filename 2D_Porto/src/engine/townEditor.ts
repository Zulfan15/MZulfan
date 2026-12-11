import { TILE_SIZE } from './sprites';
import { Tile } from './types';
import {
  townConfig,
  type TileTypeKey,
  type StairClimbDir,
  type BuildingLayout,
  type SpawnableTemplate,
  type TownHistoryApplyResult,
  type HistoryFocusTarget,
  type HistoryTxMeta,
  isCliffStairsTileKey,
  getExplicitStairsDirFromTileKey,
  stairsDirToTileKey,
  TILE_BRUSH_TYPES,
  SPAWNABLE_TEMPLATES,
} from './townConfig';
import { getCliffStairsDirection } from './world/townCliffRenderer';
import { requestDigimonSprites } from './digiSpriteLoader';
import { getDigimonById } from './digimonCatalog';
import { DIGIMON_OVERWORLD_SCALE } from './mountRigConfig';
import { drawNpcCharacterOverworld, isCharacterNpcId } from './npcCharacterSprites';
import {
  EDITOR_CLIPBOARD_STORAGE_KEY,
  parseEditorClipboard,
  serializeEditorClipboard,
  type ClipboardItemEntry,
} from './editor/clipboardCodec';
import type { TownEngine } from './TownEngine';

let cachedDrawTemplateArtwork:
  | typeof import('./townBackground').drawTemplateArtwork
  | null = null;
let loadingDrawTemplateArtwork = false;
function getLazyDrawTemplateArtwork(onLoaded: () => void) {
  if (cachedDrawTemplateArtwork) return cachedDrawTemplateArtwork;
  if (!loadingDrawTemplateArtwork) {
    loadingDrawTemplateArtwork = true;
    import('./townBackground')
      .then((m) => {
        cachedDrawTemplateArtwork = m.drawTemplateArtwork;
        onLoaded();
      })
      .catch(() => {
        loadingDrawTemplateArtwork = false;
      });
  }
  return null;
}

export type EditorTool =
  | 'move'
  | 'brush'
  | 'erase'
  | 'delete_object'
  | 'line'
  | 'rect'
  | 'bucket'
  | 'eyedropper'
  | 'collision'
  | 'stamp'
  | 'scatter';

export interface TownEditorState {
  enabled: boolean;
  tool: EditorTool;
  brushTile: TileTypeKey;
  brushSize: 1 | 2 | 3;
  selectedBuildingIds: Set<string>;
  hoverTile: { x: number; y: number } | null;
  isMouseDown: boolean;
  isDraggingBuilding: boolean;
  dragStartMouseTile: { x: number; y: number } | null;
  buildingOriginalPositions: Map<
    string,
    {
      x: number;
      y: number;
      doorX?: number;
      doorY?: number;
      labelX?: number;
      labelY?: number;
    }
  >;
  showGrid: boolean;
  showCollisionOverlay: boolean;
  showDiffOverlay: boolean;
  isPlaytesting: boolean;
  zenMode: boolean;
  shapeStartTile: { x: number; y: number } | null;
  shapeCurrentTile: { x: number; y: number } | null;
  marqueeStartTile: { x: number; y: number } | null;
  marqueeCurrentTile: { x: number; y: number } | null;
  isMarqueeDragging: boolean;
  activeAlignmentGuides: { type: 'x' | 'y'; val: number }[];
  activeDistanceRulers: {
    axis: 'x' | 'y';
    p1: { x: number; y: number };
    p2: { x: number; y: number };
    dist: number;
  }[];
  stampTemplateId: string | null;
  stampFlipped: boolean;
  scatterTemplateIds: string[];
  scatterRadius: 2 | 3 | 4;
  scatterDensity: number;
}

/** Bresenham line algorithm between two tile coordinates */
function getBresenhamLine(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  mapW = 100,
  mapH = 100
): { x: number; y: number }[] {
  const points: { x: number; y: number }[] = [];
  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;

  let currX = x0;
  let currY = y0;

  while (true) {
    if (currX >= 0 && currX < mapW && currY >= 0 && currY < mapH) {
      points.push({ x: currX, y: currY });
    }
    if (currX === x1 && currY === y1) break;
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      currX += sx;
    }
    if (e2 < dx) {
      err += dx;
      currY += sy;
    }
  }
  return points;
}

/** Rectangle bounding-box tile generator */
function getRectPoints(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  mapW = 100,
  mapH = 100
): { x: number; y: number }[] {
  const points: { x: number; y: number }[] = [];
  const minX = Math.max(0, Math.min(x0, x1));
  const maxX = Math.min(mapW - 1, Math.max(x0, x1));
  const minY = Math.max(0, Math.min(y0, y1));
  const maxY = Math.min(mapH - 1, Math.max(y0, y1));
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      points.push({ x, y });
    }
  }
  return points;
}

/** Multi-tile brush footprint centered or anchored at (cx, cy) */
function getBrushFootprint(
  cx: number,
  cy: number,
  size: 1 | 2 | 3,
  mapW = 100,
  mapH = 100
): { x: number; y: number }[] {
  const points: { x: number; y: number }[] = [];
  if (size === 1) {
    if (cx >= 0 && cx < mapW && cy >= 0 && cy < mapH) points.push({ x: cx, y: cy });
  } else if (size === 2) {
    for (let dy = 0; dy < 2; dy++) {
      for (let dx = 0; dx < 2; dx++) {
        const x = cx + dx;
        const y = cy + dy;
        if (x >= 0 && x < mapW && y >= 0 && y < mapH) points.push({ x, y });
      }
    }
  } else if (size === 3) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const x = cx + dx;
        const y = cy + dy;
        if (x >= 0 && x < mapW && y >= 0 && y < mapH) points.push({ x, y });
      }
    }
  }
  return points;
}

/** Flood Fill BFS algorithm safely capped at maxTiles */
function getFloodFillPoints(
  startX: number,
  startY: number,
  getTargetType: (x: number, y: number) => string,
  newType: string,
  maxTiles = 500,
  mapW = 100,
  mapH = 100
): { x: number; y: number }[] {
  const targetType = getTargetType(startX, startY);
  if (targetType === newType) return [];

  const visited = new Set<string>();
  const results: { x: number; y: number }[] = [];
  const queue: { x: number; y: number }[] = [{ x: startX, y: startY }];
  visited.add(`${startX},${startY}`);

  const dirs = [
    { x: 1, y: 0 },
    { x: -1, y: 0 },
    { x: 0, y: 1 },
    { x: 0, y: -1 },
  ];

  while (queue.length > 0 && results.length < maxTiles) {
    const curr = queue.shift()!;
    results.push(curr);

    for (const d of dirs) {
      const nx = curr.x + d.x;
      const ny = curr.y + d.y;
      if (nx < 0 || nx >= mapW || ny < 0 || ny >= mapH) continue;
      const key = `${nx},${ny}`;
      if (visited.has(key)) continue;
      visited.add(key);

      if (getTargetType(nx, ny) === targetType) {
        queue.push({ x: nx, y: ny });
      }
    }
  }
  return results;
}

export class TownEditor {
  private engine: TownEngine;
  private isPanning = false;
  private panButton: number | null = null;
  private panMovedDist = 0;
  private isSpaceDown = false;
  private lastScreenX = 0;
  private lastScreenY = 0;
  private primaryDragBuildingId: string | null = null;

  private state: TownEditorState = {
    enabled: false,
    tool: 'move',
    brushTile: 'cobble',
    brushSize: 1,
    selectedBuildingIds: new Set<string>(),
    hoverTile: null,
    isMouseDown: false,
    isDraggingBuilding: false,
    dragStartMouseTile: null,
    buildingOriginalPositions: new Map(),
    showGrid: true,
    showCollisionOverlay: false,
    showDiffOverlay: false,
    isPlaytesting: false,
    zenMode: false,
    shapeStartTile: null,
    shapeCurrentTile: null,
    marqueeStartTile: null,
    marqueeCurrentTile: null,
    isMarqueeDragging: false,
    activeAlignmentGuides: [],
    activeDistanceRulers: [],
    stampTemplateId: null,
    stampFlipped: false,
    scatterTemplateIds: [],
    scatterRadius: 3,
    scatterDensity: 3,
  };

  private lastScatterTile: { x: number; y: number } | null = null;

  private draggingSubPin: { id: string; type: 'label' | 'door' } | null = null;
  private clipboard: ClipboardItemEntry[] = [];
  private lastClipboardCopiedAt = 0;
  private unreachableTargets: { name: string; x: number; y: number }[] = [];
  private transformSnapshots = new Map<
    string,
    {
      id: string;
      x: number;
      y: number;
      w: number;
      h: number;
      orientation?: 'N' | 'E' | 'S' | 'W';
      doorX?: number;
      doorY?: number;
      labelX?: number;
      labelY?: number;
    }
  >();
  private listeners: (() => void)[] = [];

  constructor(engine: TownEngine) {
    this.engine = engine;
    townConfig.registerSelectionBridge({
      get: () => Array.from(this.state.selectedBuildingIds),
      set: (ids) => {
        this.state.selectedBuildingIds = new Set(ids);
        this.syncTransformSnapshots();
      },
    });
    this.setupKeyboardShortcuts();
  }

  private ensureTileFocusVisible(focus: HistoryFocusTarget) {
    const canvas = this.engine.getCanvas();
    if (!canvas.width || !canvas.height) return;
    const zoom = this.engine.getZoom();
    if (!zoom) return;
    const wx = focus.x * TILE_SIZE;
    const wy = focus.y * TILE_SIZE;
    const halfW = (canvas.width / 2 / zoom) * 0.85;
    const halfH = (canvas.height / 2 / zoom) * 0.85;
    if (
      Math.abs(wx - this.engine.getCameraX()) > halfW ||
      Math.abs(wy - this.engine.getCameraY()) > halfH
    ) {
      this.engine.setCameraPos(wx, wy);
    }
  }

  private applyHistoryOutcome(
    res: TownHistoryApplyResult | null,
    mode: 'undo' | 'redo' | 'jump'
  ): boolean {
    if (!res) return false;
    this.syncTransformSnapshots();
    if (res.entry.focus) {
      this.ensureTileFocusVisible(res.entry.focus);
    }
    this.engine.invalidateBackgroundCanvas();
    this.engine.wake();
    this.notify();

    const verb = mode === 'redo' ? '↪️ Redo' : mode === 'undo' ? '↩️ Undo' : '🕒 History';
    const detail =
      res.stepsMoved > 1
        ? `${verb}: Jumped ${res.stepsMoved} steps (${res.entry.icon} ${res.entry.label})`
        : `${verb}: ${res.entry.icon} ${res.entry.label}`;
    window.dispatchEvent(new CustomEvent('town:editor-toast', { detail }));
    return true;
  }

  public undo(): boolean {
    return this.applyHistoryOutcome(townConfig.undoStep(), 'undo');
  }

  public redo(): boolean {
    return this.applyHistoryOutcome(townConfig.redoStep(), 'redo');
  }

  public jumpToPastHistory(targetUndoIndex: number): boolean {
    return this.applyHistoryOutcome(townConfig.jumpToPastStep(targetUndoIndex), 'jump');
  }

  public jumpToFutureHistory(targetRedoIndex: number): boolean {
    return this.applyHistoryOutcome(townConfig.jumpToFutureStep(targetRedoIndex), 'jump');
  }

  public subscribe(cb: () => void) {
    this.listeners.push(cb);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== cb);
    };
  }

  private notify() {
    for (const cb of this.listeners) {
      try {
        cb();
      } catch (e) {
        console.error(e);
      }
    }
  }

  public isEnabled(): boolean {
    return this.state.enabled;
  }

  public toggleEnabled() {
    this.state.enabled = !this.state.enabled;
    if (!this.state.enabled) {
      townConfig.cancelTransaction();
      this.state.selectedBuildingIds.clear();
      this.state.isDraggingBuilding = false;
      this.state.isMouseDown = false;
      this.state.isMarqueeDragging = false;
      this.state.activeAlignmentGuides = [];
      this.state.activeDistanceRulers = [];
      this.draggingSubPin = null;
      this.unreachableTargets = [];
      this.state.isPlaytesting = false;
      this.state.zenMode = false;
      this.isPanning = false;
      this.panButton = null;
      this.panMovedDist = 0;
      this.isSpaceDown = false;
    }
    this.updateCursor();
    this.engine.invalidateBackgroundCanvas();
    this.engine.wake();
    this.notify();
  }

  public isZenMode(): boolean {
    return this.state.zenMode;
  }

  public toggleZenMode() {
    if (!this.state.enabled) return;
    this.state.zenMode = !this.state.zenMode;
    this.notify();
    window.dispatchEvent(
      new CustomEvent('town:editor-toast', {
        detail: this.state.zenMode
          ? '👁️ Zen Mode active (Press Tab to restore Studio Dock).'
          : '🛠️ Studio Dock restored.',
      })
    );
  }

  public focusBuilding(id: string | null) {
    if (!id) {
      this.selectBuilding(null);
      return;
    }
    this.setTool('move');
    this.selectBuilding(id);
    const b = townConfig.getBuilding(id);
    if (b) {
      const targetX = (b.x + b.w / 2) * TILE_SIZE;
      const targetY = (b.y + b.h / 2) * TILE_SIZE;
      this.engine.panCamera(
        targetX - this.engine.getCameraX(),
        targetY - this.engine.getCameraY()
      );
      this.engine.wake();
    }
  }

  public alignSelected(
    mode:
      | 'left'
      | 'centerX'
      | 'right'
      | 'top'
      | 'centerY'
      | 'bottom'
      | 'distributeX'
      | 'distributeY'
  ) {
    const selected = this.getSelectedBuildings().filter((b) => !b.locked);
    if (selected.length < 2) {
      window.dispatchEvent(
        new CustomEvent('town:editor-toast', {
          detail: '⚠️ Select at least 2 unlocked objects to align.',
        })
      );
      return;
    }
    const map = this.engine.getMap();
    const minX = Math.min(...selected.map((b) => b.x));
    const maxR = Math.max(...selected.map((b) => b.x + b.w));
    const midX = (minX + maxR) / 2;
    const minY = Math.min(...selected.map((b) => b.y));
    const maxB = Math.max(...selected.map((b) => b.y + b.h));
    const midY = (minY + maxB) / 2;

    const moves: {
      id: string;
      x: number;
      y: number;
      doorX?: number;
      doorY?: number;
      labelX?: number;
      labelY?: number;
    }[] = [];

    if (mode === 'distributeX') {
      const sorted = selected.slice().sort((a, b) => a.x - b.x);
      const totalObjW = sorted.reduce((acc, b) => acc + b.w, 0);
      const span = sorted[sorted.length - 1].x + sorted[sorted.length - 1].w - sorted[0].x;
      const gap = Math.max(1, Math.round((span - totalObjW) / Math.max(1, sorted.length - 1)));
      let cursorX = sorted[0].x;
      for (const b of sorted) {
        const nx = Math.max(0, Math.min(map.w - b.w, cursorX));
        const dx = nx - b.x;
        moves.push({
          id: b.id,
          x: nx,
          y: b.y,
          doorX: b.doorX !== undefined ? b.doorX + dx : undefined,
          doorY: b.doorY,
          labelX: b.labelX !== undefined ? Number((b.labelX + dx).toFixed(1)) : undefined,
          labelY: b.labelY,
        });
        cursorX = nx + b.w + gap;
      }
    } else if (mode === 'distributeY') {
      const sorted = selected.slice().sort((a, b) => a.y - b.y);
      const totalObjH = sorted.reduce((acc, b) => acc + b.h, 0);
      const span = sorted[sorted.length - 1].y + sorted[sorted.length - 1].h - sorted[0].y;
      const gap = Math.max(1, Math.round((span - totalObjH) / Math.max(1, sorted.length - 1)));
      let cursorY = sorted[0].y;
      for (const b of sorted) {
        const ny = Math.max(0, Math.min(map.h - b.h, cursorY));
        const dy = ny - b.y;
        moves.push({
          id: b.id,
          x: b.x,
          y: ny,
          doorX: b.doorX,
          doorY: b.doorY !== undefined ? b.doorY + dy : undefined,
          labelX: b.labelX,
          labelY: b.labelY !== undefined ? Number((b.labelY + dy).toFixed(1)) : undefined,
        });
        cursorY = ny + b.h + gap;
      }
    } else {
      for (const b of selected) {
        let nx = b.x;
        let ny = b.y;
        if (mode === 'left') nx = minX;
        else if (mode === 'right') nx = maxR - b.w;
        else if (mode === 'centerX') nx = Math.round(midX - b.w / 2);
        else if (mode === 'top') ny = minY;
        else if (mode === 'bottom') ny = maxB - b.h;
        else if (mode === 'centerY') ny = Math.round(midY - b.h / 2);

        nx = Math.max(0, Math.min(map.w - b.w, nx));
        ny = Math.max(0, Math.min(map.h - b.h, ny));
        const dx = nx - b.x;
        const dy = ny - b.y;
        moves.push({
          id: b.id,
          x: nx,
          y: ny,
          doorX: b.doorX !== undefined ? b.doorX + dx : undefined,
          doorY: b.doorY !== undefined ? b.doorY + dy : undefined,
          labelX: b.labelX !== undefined ? Number((b.labelX + dx).toFixed(1)) : undefined,
          labelY: b.labelY !== undefined ? Number((b.labelY + dy).toFixed(1)) : undefined,
        });
      }
    }

    if (moves.length > 0) {
      townConfig.runTransaction(
        {
          label: `Align ${moves.length} Objects (${mode})`,
          icon: '📐',
          focus: { x: moves[0].x, y: moves[0].y },
        },
        () => {
          townConfig.moveBuildingsBatch(moves, false);
        }
      );
      this.syncTransformSnapshots();
      this.engine.invalidateBackgroundCanvas();
      this.engine.wake();
      this.notify();
      window.dispatchEvent(
        new CustomEvent('town:editor-toast', {
          detail: `📐 Aligned ${moves.length} objects (${mode})!`,
        })
      );
    }
  }

  public isPlaytesting(): boolean {
    return this.state.isPlaytesting;
  }

  public togglePlaytest() {
    this.state.isPlaytesting = !this.state.isPlaytesting;
    if (this.state.isPlaytesting) {
      this.state.selectedBuildingIds.clear();
      this.state.isDraggingBuilding = false;
      this.state.isMarqueeDragging = false;
      this.state.activeAlignmentGuides = [];
      const target = this.state.hoverTile || this.engine.getPlayerPos();
      this.engine.setPlayerTile(target.x, target.y);
      window.dispatchEvent(
        new CustomEvent('town:playtest-toggle', { detail: true })
      );
      window.dispatchEvent(
        new CustomEvent('town:editor-toast', {
          detail: '🎮 Playtest Mode active! Press P or E to return to Editor.',
        })
      );
    } else {
      window.dispatchEvent(
        new CustomEvent('town:playtest-toggle', { detail: false })
      );
      window.dispatchEvent(
        new CustomEvent('town:editor-toast', {
          detail: '🛠️ Returned to Town Editor.',
        })
      );
    }
    this.updateCursor();
    this.engine.invalidateBackgroundCanvas();
    this.engine.wake();
    this.notify();
  }

  public updateCursor() {
    const canvas = this.engine.getCanvas();
    if (!this.state.enabled || this.state.isPlaytesting) {
      canvas.style.cursor = '';
      canvas.style.touchAction = '';
      return;
    }
    canvas.style.touchAction = 'none';
    if (this.isPanning) {
      canvas.style.cursor = 'grabbing';
      return;
    }
    if (this.isSpaceDown) {
      canvas.style.cursor = 'grab';
      return;
    }
    if (this.state.tool === 'brush') {
      canvas.style.cursor = 'crosshair';
      return;
    }
    if (this.state.tool === 'erase') {
      canvas.style.cursor = 'cell';
      return;
    }
    if (this.state.tool === 'delete_object') {
      canvas.style.cursor = 'not-allowed';
      return;
    }
    if (this.state.tool === 'line' || this.state.tool === 'rect') {
      canvas.style.cursor = 'crosshair';
      return;
    }
    if (this.state.tool === 'bucket') {
      canvas.style.cursor = 'copy';
      return;
    }
    if (this.state.tool === 'eyedropper') {
      canvas.style.cursor = 'help';
      return;
    }
    if (this.state.tool === 'collision') {
      canvas.style.cursor = 'pointer';
      return;
    }
    if (this.state.tool === 'stamp' || this.state.tool === 'scatter') {
      canvas.style.cursor = 'crosshair';
      return;
    }
    if (this.state.tool === 'move') {
      if (this.state.isDraggingBuilding) {
        canvas.style.cursor = 'grabbing';
        return;
      }
      if (this.state.hoverTile) {
        const buildings = townConfig.getBuildings();
        const isOverBuilding = buildings.some(
          (b) =>
            this.state.hoverTile &&
            this.state.hoverTile.x >= b.x &&
            this.state.hoverTile.x < b.x + b.w &&
            this.state.hoverTile.y >= b.y &&
            this.state.hoverTile.y < b.y + b.h
        );
        if (isOverBuilding) {
          canvas.style.cursor = 'grab';
          return;
        }
      }
      canvas.style.cursor = 'default';
    }
  }

  public setTool(tool: EditorTool) {
    this.state.tool = tool;
    if (tool !== 'move') {
      this.state.selectedBuildingIds.clear();
      this.state.activeAlignmentGuides = [];
    }
    if (tool !== 'stamp') {
      this.state.stampTemplateId = null;
    }
    if (tool !== 'scatter') {
      this.lastScatterTile = null;
    }
    if (tool === 'collision') {
      this.state.showCollisionOverlay = true;
    }
    this.updateCursor();
    this.engine.wake();
    this.notify();
  }

  public setStampTemplate(templateId: string | null) {
    this.state.stampTemplateId = templateId;
    if (templateId) {
      this.setTool('stamp');
    } else if (this.state.tool === 'stamp') {
      this.setTool('move');
    }
  }

  public getStampTemplate(): string | null {
    return this.state.stampTemplateId;
  }

  public setStampFlipped(flipped: boolean) {
    this.state.stampFlipped = flipped;
    this.engine.wake();
    this.notify();
  }

  public toggleStampFlip(): boolean {
    this.state.stampFlipped = !this.state.stampFlipped;
    this.engine.wake();
    this.notify();
    return this.state.stampFlipped;
  }

  public isStampFlipped(): boolean {
    return this.state.stampFlipped;
  }

  public setScatterTemplates(
    templateIds: string[],
    radius: 2 | 3 | 4 = 3,
    density = 3
  ) {
    this.state.scatterTemplateIds = [...new Set(templateIds)];
    this.state.scatterRadius = radius;
    this.state.scatterDensity = Math.max(1, Math.min(8, Math.round(density)));
    if (this.state.scatterTemplateIds.length > 0) {
      this.setTool('scatter');
    } else if (this.state.tool === 'scatter') {
      this.setTool('move');
    }
  }

  public getScatterTemplates(): string[] {
    return [...this.state.scatterTemplateIds];
  }

  public getTool(): EditorTool {
    return this.state.tool;
  }

  public setBrushSize(size: 1 | 2 | 3) {
    this.state.brushSize = size;
    this.notify();
    this.engine.wake();
    window.dispatchEvent(
      new CustomEvent('town:editor-toast', {
        detail: `📐 Ukuran kuas: ${size}×${size}`,
      })
    );
  }

  public getBrushSize(): 1 | 2 | 3 {
    return this.state.brushSize;
  }

  public setBrushTile(tile: TileTypeKey) {
    this.state.brushTile = tile;
    if (
      this.state.tool !== 'brush' &&
      this.state.tool !== 'line' &&
      this.state.tool !== 'rect' &&
      this.state.tool !== 'bucket'
    ) {
      this.state.tool = 'brush';
    }
    this.state.selectedBuildingIds.clear();
    this.updateCursor();
    this.notify();
  }

  public isStairsTileAt(x: number, y: number): boolean {
    const map = this.engine.getMap();
    if (x < 0 || y < 0 || x >= map.w || y >= map.h) return false;
    const ov = townConfig.getTileOverride(x, y);
    if (ov) return isCliffStairsTileKey(ov);
    return this.engine.getScene() === 'town' && map.ground[y * map.w + x] === Tile.CLIFF_STAIRS;
  }

  public cycleStairsBrushDirection(dir: 'left' | 'right' = 'right'): TileTypeKey {
    const cycle: TileTypeKey[] = [
      'cliff_stairs',
      'cliff_stairs_n',
      'cliff_stairs_e',
      'cliff_stairs_s',
      'cliff_stairs_w',
    ];
    const curIdx = cycle.indexOf(this.state.brushTile);
    const nextIdx =
      curIdx < 0 ? 0 : (curIdx + (dir === 'right' ? 1 : cycle.length - 1)) % cycle.length;
    const nextTile = cycle[nextIdx];
    this.setBrushTile(nextTile);
    const labels: Record<string, string> = {
      cliff_stairs: '🔄 Auto (Match Cliff/Elevation)',
      cliff_stairs_n: '⬆️ Climb North (Up)',
      cliff_stairs_e: '➡️ Climb East (Right)',
      cliff_stairs_s: '⬇️ Climb South (Down)',
      cliff_stairs_w: '⬅️ Climb West (Left)',
    };
    window.dispatchEvent(
      new CustomEvent('town:editor-toast', {
        detail: `🪜 Stairs Brush Direction: ${labels[nextTile] || nextTile}`,
      })
    );
    return nextTile;
  }

  public rotateHoveredOrBrushStairs(dir: 'left' | 'right' = 'right'): boolean {
    const hover = this.state.hoverTile;
    if (hover && this.isStairsTileAt(hover.x, hover.y)) {
      const map = this.engine.getMap();
      const cluster: { x: number; y: number }[] = [];
      const seen = new Set<number>();
      const q: { x: number; y: number }[] = [{ x: hover.x, y: hover.y }];
      seen.add(hover.y * map.w + hover.x);
      while (q.length > 0 && cluster.length < 64) {
        const cur = q.shift()!;
        cluster.push(cur);
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const nx = cur.x + dx;
          const ny = cur.y + dy;
          if (nx < 0 || ny < 0 || nx >= map.w || ny >= map.h) continue;
          const key = ny * map.w + nx;
          if (!seen.has(key) && this.isStairsTileAt(nx, ny)) {
            seen.add(key);
            q.push({ x: nx, y: ny });
          }
        }
      }

      const curDir: StairClimbDir =
        this.engine.getScene() === 'town'
          ? getCliffStairsDirection(map, hover.x, hover.y)
          : (getExplicitStairsDirFromTileKey(townConfig.getTileOverride(hover.x, hover.y)) ?? 'N');
      const order: StairClimbDir[] = ['N', 'E', 'S', 'W'];
      const nextDir = order[(order.indexOf(curDir) + (dir === 'right' ? 1 : 3)) % 4];
      const nextTile = stairsDirToTileKey(nextDir);

      townConfig.runTransaction(
        {
          label: `Rotate Stairs (${cluster.length} tiles)`,
          icon: '🪜',
          focus: { x: hover.x, y: hover.y },
        },
        () => {
          townConfig.setTileOverridesBatch(
            cluster.map((pt) => ({ x: pt.x, y: pt.y, tile: nextTile })),
            false
          );
        }
      );
      this.engine.invalidateBackgroundCanvas();
      this.engine.wake();
      this.notify();

      const dirNames: Record<StairClimbDir, string> = {
        N: '⬆️ Climb North (Up)',
        E: '➡️ Climb East (Right)',
        S: '⬇️ Climb South (Down)',
        W: '⬅️ Climb West (Left)',
      };
      window.dispatchEvent(
        new CustomEvent('town:editor-toast', {
          detail: `🔄 Stairs (${cluster.length} tiles) rotated: ${dirNames[nextDir]}`,
        })
      );
      return true;
    }

    const isPaintTool =
      this.state.tool === 'brush' ||
      this.state.tool === 'line' ||
      this.state.tool === 'rect' ||
      this.state.tool === 'bucket';
    if (isPaintTool && isCliffStairsTileKey(this.state.brushTile)) {
      this.cycleStairsBrushDirection(dir);
      return true;
    }

    return false;
  }

  public getBrushTile(): TileTypeKey {
    return this.state.brushTile;
  }

  public toggleGrid() {
    this.state.showGrid = !this.state.showGrid;
    this.notify();
    this.engine.wake();
  }

  public isGridVisible(): boolean {
    return this.state.showGrid;
  }

  public toggleCollisionOverlay() {
    this.state.showCollisionOverlay = !this.state.showCollisionOverlay;
    this.notify();
    this.engine.wake();
  }

  public isCollisionOverlayVisible(): boolean {
    return this.state.showCollisionOverlay;
  }

  public toggleDiffOverlay(force?: boolean) {
    this.state.showDiffOverlay =
      force !== undefined ? force : !this.state.showDiffOverlay;
    this.notify();
    this.engine.wake();
    const diff = townConfig.getDiffSummaryVsCanonical();
    window.dispatchEvent(
      new CustomEvent('town:editor-toast', {
        detail: this.state.showDiffOverlay
          ? `🗺️ Visual Diff Map ON (+${diff.added} Added, ~${diff.moved} Changed, -${diff.removed} Removed, ${diff.tileDiff} Tiles).`
          : '🗺️ Visual Diff Map hidden.',
      })
    );
  }

  public isDiffOverlayVisible(): boolean {
    return this.state.showDiffOverlay;
  }

  public getSelectedBuilding(): BuildingLayout | null {
    if (this.state.selectedBuildingIds.size === 0) return null;
    const firstId = this.state.selectedBuildingIds.values().next().value;
    return firstId ? townConfig.getBuilding(firstId) || null : null;
  }

  public getSelectedBuildings(): BuildingLayout[] {
    const list: BuildingLayout[] = [];
    for (const id of this.state.selectedBuildingIds) {
      const b = townConfig.getBuilding(id);
      if (b) list.push(b);
    }
    return list;
  }

  public syncTransformSnapshots() {
    const currentIds = this.state.selectedBuildingIds;
    for (const id of currentIds) {
      if (!this.transformSnapshots.has(id)) {
        const b = townConfig.getBuilding(id);
        if (b) {
          this.transformSnapshots.set(id, {
            id: b.id,
            x: b.x,
            y: b.y,
            w: b.w,
            h: b.h,
            orientation: b.orientation || 'N',
            doorX: b.doorX,
            doorY: b.doorY,
            labelX: b.labelX,
            labelY: b.labelY,
          });
        }
      }
    }
    for (const id of Array.from(this.transformSnapshots.keys())) {
      if (!currentIds.has(id)) {
        this.transformSnapshots.delete(id);
      }
    }
  }

  public selectBuilding(id: string | null) {
    this.state.selectedBuildingIds.clear();
    if (id) {
      this.state.selectedBuildingIds.add(id);
    }
    this.syncTransformSnapshots();
    this.notify();
    this.engine.wake();
  }

  public selectBuildings(ids: string[]) {
    this.state.selectedBuildingIds.clear();
    for (const id of ids) {
      this.state.selectedBuildingIds.add(id);
    }
    this.syncTransformSnapshots();
    this.notify();
    this.engine.wake();
  }

  public duplicateSelected(): BuildingLayout[] {
    if (this.state.selectedBuildingIds.size === 0) return [];
    const ids = Array.from(this.state.selectedBuildingIds);
    const clones = townConfig.duplicateBuildings(ids);
    this.state.selectedBuildingIds.clear();
    for (const c of clones) {
      this.state.selectedBuildingIds.add(c.id);
    }
    this.syncTransformSnapshots();
    this.engine.invalidateBackgroundCanvas();
    this.engine.wake();
    this.notify();
    window.dispatchEvent(
      new CustomEvent('town:editor-toast', {
        detail: `📑 Duplicated ${clones.length} object(s)!`,
      })
    );
    return clones;
  }

  public rotateSelected() {
    this.rotateSelectedDirection('right');
  }

  public rotateSelectedDirection(dir: 'left' | 'right') {
    if (this.state.selectedBuildingIds.size === 0) return;
    const ids = Array.from(this.state.selectedBuildingIds);
    const first = townConfig.getBuilding(ids[0]);
    townConfig.runTransaction(
      {
        label: ids.length === 1 && first ? `Rotate ${first.name}` : `Rotate ${ids.length} Objects`,
        icon: '🔄',
        ...(first ? { focus: { x: first.x, y: first.y } } : {}),
        coalesceKey: `orient:${ids.join(',')}`,
        coalesceWindowMs: 450,
      },
      () => {
        for (const id of ids) {
          townConfig.rotateBuildingDirection(id, dir, false);
        }
      }
    );
    this.engine.invalidateBackgroundCanvas();
    this.engine.wake();
    this.notify();
    const label = dir === 'left' ? '⬅️ Face Left (↶)' : '➡️ Face Right (↷)';
    window.dispatchEvent(
      new CustomEvent('town:editor-toast', {
        detail: `🔄 ${label}`,
      })
    );
  }

  public setSelectedOrientation(orient: 'N' | 'E' | 'S' | 'W') {
    if (this.state.selectedBuildingIds.size === 0) return;
    const ids = Array.from(this.state.selectedBuildingIds);
    const first = townConfig.getBuilding(ids[0]);
    townConfig.runTransaction(
      {
        label:
          ids.length === 1 && first
            ? `Face ${orient} (${first.name})`
            : `Face ${orient} (${ids.length} objects)`,
        icon: '🧭',
        ...(first ? { focus: { x: first.x, y: first.y } } : {}),
        coalesceKey: `orient:${ids.join(',')}`,
        coalesceWindowMs: 450,
      },
      () => {
        for (const id of ids) {
          townConfig.setBuildingOrientation(id, orient, false);
        }
      }
    );
    this.engine.invalidateBackgroundCanvas();
    this.engine.wake();
    this.notify();
    const orientNames: Record<'N' | 'E' | 'S' | 'W', string> = {
      W: '⬅️ Facing Left (West)',
      E: '➡️ Facing Right (East)',
      S: '⬇️ Facing Front (South)',
      N: '⬆️ Facing Back (North)',
    };
    window.dispatchEvent(
      new CustomEvent('town:editor-toast', {
        detail: `🧭 Orientation updated: ${orientNames[orient]}`,
      })
    );
  }

  public applySelectedTransform() {
    if (this.state.selectedBuildingIds.size === 0) return;
    const count = this.state.selectedBuildingIds.size;
    this.transformSnapshots.clear();
    townConfig.saveToStorage();
    this.state.selectedBuildingIds.clear();
    this.state.activeAlignmentGuides = [];
    this.engine.invalidateBackgroundCanvas();
    this.engine.wake();
    this.notify();
    window.dispatchEvent(
      new CustomEvent('town:editor-toast', {
        detail: `✓ Done! Saved settings for ${count} object(s).`,
      })
    );
  }

  public cancelSelectedTransform() {
    if (this.state.isDraggingBuilding || this.draggingSubPin) {
      townConfig.cancelTransaction();
      this.state.isDraggingBuilding = false;
      this.draggingSubPin = null;
    }
    if (this.state.selectedBuildingIds.size === 0 && this.transformSnapshots.size === 0) return;
    const count = this.transformSnapshots.size;
    townConfig.runTransaction(
      {
        label: `Cancel Transform (${count} objects)`,
        icon: '✕',
        selectionAfter: [],
      },
      () => {
        for (const [id, snap] of this.transformSnapshots.entries()) {
          const b = townConfig.getBuilding(id);
          if (b) {
            b.x = snap.x;
            b.y = snap.y;
            b.w = snap.w;
            b.h = snap.h;
            b.orientation = snap.orientation;
            b.doorX = snap.doorX;
            b.doorY = snap.doorY;
            b.labelX = snap.labelX;
            b.labelY = snap.labelY;
          }
        }
      }
    );
    this.transformSnapshots.clear();
    this.state.selectedBuildingIds.clear();
    this.state.activeAlignmentGuides = [];
    this.engine.invalidateBackgroundCanvas();
    this.engine.wake();
    this.notify();
    window.dispatchEvent(
      new CustomEvent('town:editor-toast', {
        detail: `✕ Changes to ${count} object(s) canceled (restored).`,
      })
    );
  }

  public deleteSelected() {
    if (this.state.selectedBuildingIds.size === 0) return;
    const ids = Array.from(this.state.selectedBuildingIds);
    townConfig.deleteBuildings(ids);
    this.state.selectedBuildingIds.clear();
    this.engine.invalidateBackgroundCanvas();
    this.engine.wake();
    this.notify();
    window.dispatchEvent(
      new CustomEvent('town:editor-toast', {
        detail: `🗑️ Deleted ${ids.length} object(s) (Use Undo if needed).`,
      })
    );
  }

  public isSelectedLocked(): boolean {
    if (this.state.selectedBuildingIds.size === 0) return false;
    for (const id of this.state.selectedBuildingIds) {
      const b = townConfig.getBuilding(id);
      if (b?.locked) return true;
    }
    return false;
  }

  public toggleSelectedLock(): boolean {
    if (this.state.selectedBuildingIds.size === 0) return false;
    const currentLocked = this.isSelectedLocked();
    const newLockState = !currentLocked;
    const ids = Array.from(this.state.selectedBuildingIds);

    townConfig.runTransaction(
      {
        label: newLockState
          ? `Lock ${ids.length} Objects`
          : `Unlock ${ids.length} Objects`,
        icon: newLockState ? '🔒' : '🔓',
      },
      () => {
        for (const id of ids) {
          const b = townConfig.getBuilding(id);
          if (b && !!b.locked !== newLockState) {
            townConfig.toggleBuildingLock(id, false);
          }
        }
      }
    );

    window.dispatchEvent(
      new CustomEvent('town:editor-toast', {
        detail: newLockState
          ? '🔒 Objects LOCKED (Protected from moves/deletes).'
          : '🔓 Objects UNLOCKED (Editable again).',
      })
    );
    this.notify();
    this.engine.wake();
    return newLockState;
  }

  public adjustSelectedZIndex(delta: number) {
    if (this.state.selectedBuildingIds.size === 0) return;
    const ids = Array.from(this.state.selectedBuildingIds);
    townConfig.runTransaction(
      {
        label: `Layer ${delta > 0 ? '+1' : '-1'} (${ids.length} objects)`,
        icon: '🥞',
        coalesceKey: `z:${ids.join(',')}`,
        coalesceWindowMs: 550,
      },
      () => {
        for (const id of ids) {
          townConfig.setBuildingZIndex(id, delta, false);
        }
      }
    );
    const label = delta > 0 ? 'Bring Forward (+1)' : 'Send Backward (-1)';
    window.dispatchEvent(
      new CustomEvent('town:editor-toast', {
        detail: `🥞 Layer Order updated: ${label}`,
      })
    );
    this.engine.invalidateBackgroundCanvas();
    this.engine.wake();
    this.notify();
  }

  public validateReachability(): {
    valid: boolean;
    unreachable: { name: string; x: number; y: number }[];
  } {
    const map = this.engine.getMap();
    const scene = this.engine.getScene();
    const spawn =
      scene === 'digimon'
        ? { x: 20, y: 6 }
        : scene === 'kingdom'
          ? { x: 22, y: 8 }
          : scene === 'harbour'
            ? { x: 22, y: 3 }
            : scene === 'sky-castle'
              ? { x: 22, y: 55 }
              : scene === 'dark-castle'
                ? { x: 22, y: 11 }
                : { x: 18, y: 12 };

    const visited = new Set<string>();
    const queue: { x: number; y: number }[] = [spawn];
    visited.add(`${spawn.x},${spawn.y}`);

    const dirs = [
      { x: 1, y: 0 },
      { x: -1, y: 0 },
      { x: 0, y: 1 },
      { x: 0, y: -1 },
    ];

    while (queue.length > 0) {
      const curr = queue.shift()!;
      for (const d of dirs) {
        const nx = curr.x + d.x;
        const ny = curr.y + d.y;
        if (nx < 0 || nx >= map.w || ny < 0 || ny >= map.h) continue;
        const key = `${nx},${ny}`;
        if (visited.has(key)) continue;

        if (this.engine.isWalkable(nx, ny)) {
          visited.add(key);
          queue.push({ x: nx, y: ny });
        }
      }
    }

    const unreachable: { name: string; x: number; y: number }[] = [];
    const buildings = townConfig.getBuildings();

    for (const b of buildings) {
      if (b.hidden) continue;

      if (b.kind === 'building' || b.doorX !== undefined) {
        const dX = b.doorX !== undefined ? b.doorX : b.x + Math.floor(b.w / 2);
        const dY = b.doorY !== undefined ? b.doorY : b.y + b.h;
        const reachable =
          visited.has(`${dX},${dY}`) ||
          dirs.some((d) => visited.has(`${dX + d.x},${dY + d.y}`));

        if (!reachable) {
          unreachable.push({ name: `Door: ${b.name}`, x: dX, y: dY });
        }
      } else if (b.kind === 'npc' || b.kind === 'digimon' || b.kind === 'sign') {
        let reachable = false;
        const bw = Math.max(1, b.w || 1);
        const bh = Math.max(1, b.h || 1);
        for (let dx = -1; dx <= bw && !reachable; dx++) {
          for (let dy = -1; dy <= bh && !reachable; dy++) {
            if (dx >= 0 && dx < bw && dy >= 0 && dy < bh) continue;
            if (visited.has(`${b.x + dx},${b.y + dy}`)) reachable = true;
          }
        }
        if (!reachable) {
          unreachable.push({ name: b.name, x: b.x, y: b.y });
        }
      }
    }

    this.unreachableTargets = unreachable;
    this.engine.wake();

    if (unreachable.length === 0) {
      window.dispatchEvent(
        new CustomEvent('town:editor-toast', {
          detail: '✅ All buildings & NPCs are reachable from spawn!',
        })
      );
    } else {
      const names = unreachable
        .map((u) => u.name)
        .slice(0, 3)
        .join(', ');
      const extra =
        unreachable.length > 3 ? ` (+${unreachable.length - 3} more)` : '';
      window.dispatchEvent(
        new CustomEvent('town:editor-toast', {
          detail: `⚠️ Blocked Paths: ${names}${extra} cannot be reached!`,
        })
      );
    }

    return { valid: unreachable.length === 0, unreachable };
  }

  public copySelected(): boolean {
    if (this.state.selectedBuildingIds.size === 0) return false;
    const items: BuildingLayout[] = [];
    let minX = Infinity;
    let minY = Infinity;

    for (const id of this.state.selectedBuildingIds) {
      const b = townConfig.getBuilding(id);
      if (b) {
        items.push({ ...b });
        if (b.x < minX) minX = b.x;
        if (b.y < minY) minY = b.y;
      }
    }

    if (items.length === 0) return false;

    const copiedAt = Date.now();
    this.lastClipboardCopiedAt = copiedAt;
    this.clipboard = items.map((item) => ({
      item,
      relX: item.x - minX,
      relY: item.y - minY,
    }));

    const payload = serializeEditorClipboard(
      this.clipboard,
      townConfig.getActiveWorld(),
      copiedAt
    );
    const json = JSON.stringify(payload);
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(EDITOR_CLIPBOARD_STORAGE_KEY, json);
      }
    } catch {
      // ignore storage quota failures
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(json).catch(() => { });
    }

    window.dispatchEvent(
      new CustomEvent('town:editor-toast', {
        detail: `📋 Copied ${items.length} object(s) to cross-world clipboard! (Ctrl+V here or in another world)`,
      })
    );
    return true;
  }

  public hasClipboardData(): boolean {
    if (this.clipboard.length > 0) return true;
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(EDITOR_CLIPBOARD_STORAGE_KEY);
        if (raw && parseEditorClipboard(raw)) return true;
      }
    } catch {
      // ignore storage read errors
    }
    return false;
  }

  private async resolveClipboardItems(): Promise<ClipboardItemEntry[]> {
    const candidates: { copiedAt: number; items: ClipboardItemEntry[] }[] = [];
    if (this.clipboard.length > 0) {
      candidates.push({
        copiedAt: this.lastClipboardCopiedAt,
        items: this.clipboard,
      });
    }
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(EDITOR_CLIPBOARD_STORAGE_KEY);
        if (raw) {
          const parsed = parseEditorClipboard(raw);
          if (parsed) {
            candidates.push({ copiedAt: parsed.copiedAt, items: parsed.items });
          }
        }
      }
    } catch {
      // ignore storage read errors
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard?.readText) {
      try {
        const raw = await navigator.clipboard.readText();
        const parsed = parseEditorClipboard(raw);
        if (parsed) {
          candidates.push({ copiedAt: parsed.copiedAt, items: parsed.items });
        }
      } catch {
        // clipboard read permission may be denied; fall back to localStorage/memory
      }
    }
    if (candidates.length === 0) return [];
    candidates.sort((a, b) => b.copiedAt - a.copiedAt);
    return candidates[0].items;
  }

  public async pasteClipboard(
    overrideTarget?: { x: number; y: number }
  ): Promise<boolean> {
    const clipItems = await this.resolveClipboardItems();
    if (clipItems.length === 0) return false;
    const target = overrideTarget || this.state.hoverTile || {
      x: Math.floor(this.engine.getCameraX() / TILE_SIZE),
      y: Math.floor(this.engine.getCameraY() / TILE_SIZE),
    };

    const placements = clipItems.map((clip) => ({
      item: clip.item,
      x: target.x + clip.relX,
      y: target.y + clip.relY,
    }));

    const created = townConfig.insertExternalBuildingsBatch(placements, {
      label:
        clipItems.length === 1
          ? `Paste ${clipItems[0].item.name}`
          : `Paste ${clipItems.length} Objects`,
      icon: '📋',
      focus: { x: target.x, y: target.y },
    });

    if (created.length > 0) {
      this.state.selectedBuildingIds.clear();
      for (const item of created) {
        this.state.selectedBuildingIds.add(item.id);
      }
      this.syncTransformSnapshots();
      this.notify();
      this.engine.invalidateBackgroundCanvas();
      this.engine.wake();
      window.dispatchEvent(
        new CustomEvent('town:editor-toast', {
          detail: `📋 Pasted ${created.length} object(s)!`,
        })
      );
      return true;
    }
    return false;
  }

  public centerCameraOnTile(tx: number, ty: number) {
    this.engine.setCameraPos((tx + 0.5) * TILE_SIZE, (ty + 0.5) * TILE_SIZE);
    this.engine.wake();
  }

  public playtestAtTile(tx: number, ty: number) {
    if (!this.state.enabled) return;
    this.state.hoverTile = { x: tx, y: ty };
    if (!this.state.isPlaytesting) {
      this.togglePlaytest();
    } else {
      this.engine.setPlayerTile(tx, ty);
      this.engine.wake();
    }
  }

  public openContextMenuAt(
    clientX: number,
    clientY: number,
    pointerType = 'mouse'
  ) {
    if (!this.state.enabled || this.state.isPlaytesting) return;
    const tile = this.screenToTile(clientX, clientY);
    if (!tile) return;

    const hitBuilding =
      townConfig
        .getBuildings()
        .filter((b) => !b.hidden)
        .slice()
        .sort((a, b) => a.w * a.h - b.w * b.h)
        .find(
          (b) =>
            tile.x >= b.x &&
            tile.x < b.x + b.w &&
            tile.y >= b.y &&
            tile.y < b.y + b.h
        ) || null;

    if (hitBuilding && !this.state.selectedBuildingIds.has(hitBuilding.id)) {
      this.state.selectedBuildingIds.clear();
      this.state.selectedBuildingIds.add(hitBuilding.id);
      this.syncTransformSnapshots();
      this.notify();
      this.engine.wake();
    }

    window.dispatchEvent(
      new CustomEvent('town:editor-contextmenu', {
        detail: {
          clientX,
          clientY,
          tile,
          pointerType,
          selectedCount: this.state.selectedBuildingIds.size,
          primaryBuilding: this.getSelectedBuilding(),
          hasClipboard: this.hasClipboardData(),
          tool: this.state.tool,
        },
      })
    );
  }

  public abortActivePointerGesture() {
    const cancelled = townConfig.cancelTransaction();
    this.isPanning = false;
    this.panButton = null;
    this.panMovedDist = 0;
    this.draggingSubPin = null;
    this.state.isMouseDown = false;
    this.lastScatterTile = null;
    this.state.isDraggingBuilding = false;
    this.state.dragStartMouseTile = null;
    this.state.buildingOriginalPositions.clear();
    this.state.activeAlignmentGuides = [];
    this.state.activeDistanceRulers = [];
    this.primaryDragBuildingId = null;
    this.state.isMarqueeDragging = false;
    this.state.marqueeStartTile = null;
    this.state.marqueeCurrentTile = null;
    this.state.shapeStartTile = null;
    this.state.shapeCurrentTile = null;
    if (cancelled) {
      this.engine.invalidateBackgroundCanvas();
    }
    this.syncTransformSnapshots();
    this.updateCursor();
    this.engine.wake();
    this.notify();
  }

  public renderMinimap(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const map = this.engine.getMap();
    const scale = 2; // 100x100 => 200x200 px; 45x60 => 90x120 px
    if (canvas.width !== map.w * scale || canvas.height !== map.h * scale) {
      canvas.width = map.w * scale;
      canvas.height = map.h * scale;
      const cssW = map.w >= 80 ? 120 : 90;
      const cssH = Math.round(cssW * (map.h / map.w));
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const scene = this.engine.getScene();
    const isDigi = scene === 'digimon';
    const isKingdom = scene === 'kingdom';
    const isHarbour = scene === 'harbour';
    const isSkyCastle = scene === 'sky-castle';
    const isDarkCastle = scene === 'dark-castle';
    for (let y = 0; y < map.h; y++) {
      for (let x = 0; x < map.w; x++) {
        const override = townConfig.getTileOverride(x, y);
        let color = isDigi ? '#162338' : isKingdom ? '#468737' : isHarbour ? '#0284c7' : isSkyCastle ? '#38bdf8' : isDarkCastle ? '#1e1030' : '#5aa33a';
        if (override) {
          switch (override) {
            case 'cobble':
            case 'lab_paver':
            case 'dev_paver':
              color = '#8b939c';
              break;
            case 'castle_flagstone':
              color = '#94a3b8';
              break;
            case 'royal_carpet':
              color = '#991b1b';
              break;
            case 'tudor_cobble':
              color = '#a89078';
              break;
            case 'drawbridge_wood':
              color = '#734524';
              break;
            case 'water':
              color = isDigi ? '#071428' : isKingdom ? '#0c4a6e' : '#1e6498';
              break;
            case 'shallow_water':
              color = '#38bdf8';
              break;
            case 'sand':
              color = '#ebd08d';
              break;
            case 'cliff':
              color = '#7c5836';
              break;
            case 'cliff_stairs':
            case 'cliff_stairs_n':
            case 'cliff_stairs_e':
            case 'cliff_stairs_s':
            case 'cliff_stairs_w':
              color = '#d6d0c4';
              break;
            case 'bridge_wood':
              color = '#b4692c';
              break;
            case 'ledge':
              color = '#6b4423';
              break;
            case 'hedge':
              color = '#255e2b';
              break;
            case 'fence':
              color = '#52525b';
              break;
            case 'fence_water':
              color = '#475569';
              break;
            case 'tall_grass':
              color = '#3f7c27';
              break;
            case 'cyber_grid':
              color = '#0ea5e9';
              break;
            case 'lava_rock':
              color = '#ea580c';
              break;
            case 'cryo_ice':
              color = '#7dd3fc';
              break;
            case 'holy_marble':
              color = '#fde68a';
              break;
            case 'solid_override':
              color = '#dc2626';
              break;
            case 'walkable_override':
              color = '#22c55e';
              break;
            default:
              color = '#5aa33a';
          }
        } else {
          const g = map.ground[y * map.w + x];
          if (isDigi) {
            if (g === 3) color = '#071428';
            else if (g === 4) color = '#0284c7';
            else if (g === 1) color = '#1e304d';
            else if (g === 8) color = '#1e293b';
            else if (g === 7) color = y < 20 ? '#9a3412' : '#7dd3fc';
            else if (g === 0) color = '#4d8c35';
          } else if (isKingdom) {
            if (g === 3) color = '#0c4a6e';
            else if (g === 6) color = '#64748b';
            else if (g === 1) color = '#a89078';
            else if (g === 8) color = '#94a3b8';
            else if (g === 0) color = '#468737';
          } else if (isDarkCastle) {
            if (g === 3) color = '#12071d';
            else if (g === 6) color = '#4c1d95';
            else if (g === 1) color = '#6d28d9';
            else if (g === 8) color = '#3b2458';
          } else if (isHarbour || isSkyCastle) {
            if (g === 3) color = isSkyCastle ? '#38bdf8' : '#0284c7';
            else if (g === 7) color = '#e2c48c';
            else if (g === 1) color = '#94a3b8';
            else if (g === 8) color = isSkyCastle ? '#f8fafc' : '#cbd5e1';
            else if (g === 0) color = '#468737';
          } else {
            if (g === Tile.PATH) color = '#9ca3af';
            else if (g === Tile.PLAZA) color = '#d6ccb8';
            else if (g === Tile.WATER) color = '#1e6498';
            else if (g === Tile.SHALLOW_WATER) color = '#38bdf8';
            else if (g === Tile.WATERFALL) color = '#bae6fd';
            else if (g === Tile.SAND) color = '#ebd08d';
            else if (g === Tile.DIRT_PATH) color = '#dfc184';
            else if (g === Tile.CLIFF) color = '#7c5836';
            else if (g === Tile.CLIFF_STAIRS) color = '#d6d0c4';
            else if (g === Tile.BRIDGE) color = x >= 45 && x <= 50 ? '#cbd5e1' : '#b4692c';
            else if (g === Tile.LEDGE) color = '#6b4423';
            else if (g === Tile.FLOWER) color = '#84cc16';
            else if (g === Tile.TREE) color = '#2f6e24';
            else if (g === Tile.TALL) color = '#3f7c27';
          }
        }
        ctx.fillStyle = color;
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }

    for (const b of townConfig.getBuildings()) {
      if (b.hidden) continue;
      if (b.kind === 'building') {
        ctx.fillStyle = '#b45309';
      } else if (b.kind === 'npc') {
        ctx.fillStyle = '#facc15';
      } else if (b.kind === 'digimon') {
        ctx.fillStyle = '#06b6d4';
      } else if (b.kind === 'tree' || b.kind === 'bush') {
        ctx.fillStyle = '#1e3a1f';
      } else {
        ctx.fillStyle = '#d97706';
      }
      ctx.fillRect(
        b.x * scale,
        b.y * scale,
        Math.max(1, b.w * scale),
        Math.max(1, b.h * scale)
      );
    }

    const camX = this.engine.getCameraX();
    const camY = this.engine.getCameraY();
    const zoom = this.engine.getZoom();
    const mainCanvas = this.engine.getCanvas();

    const viewWorldW = mainCanvas.width / zoom;
    const viewWorldH = mainCanvas.height / zoom;

    const vpLeft = ((camX - viewWorldW / 2) / TILE_SIZE) * scale;
    const vpTop = ((camY - viewWorldH / 2) / TILE_SIZE) * scale;
    const vpW = (viewWorldW / TILE_SIZE) * scale;
    const vpH = (viewWorldH / TILE_SIZE) * scale;

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(vpLeft, vpTop, vpW, vpH);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.fillRect(vpLeft, vpTop, vpW, vpH);

    // Destination marker on minimap
    const marker = this.engine.getMarker();
    if (marker) {
      const mx = marker.x * scale;
      const my = marker.y * scale;
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(mx - 1, my - 1, scale + 2, scale + 2);
    }

    // Player position dot on minimap
    const playerPos = this.engine.getPlayerPos();
    const px = (playerPos.x + 0.5) * scale;
    const py = (playerPos.y + 0.5) * scale;

    // Outer pulse ring
    const pulse = (Math.sin(Date.now() * 0.008) + 1) * 0.5;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(px, py, 3 + pulse * 2.5, 0, Math.PI * 2);
    ctx.stroke();

    // Red & white Pokéball dot
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(px, py, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(px, py, 1.2, 0, Math.PI * 2);
    ctx.fill();

    // Direction indicator pip
    const dir = this.engine.getPlayerDir();
    let dx = 0;
    let dy = 0;
    if (dir === 'up') dy = -4;
    else if (dir === 'down') dy = 4;
    else if (dir === 'left') dx = -4;
    else if (dir === 'right') dx = 4;

    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(px + dx, py + dy, 1, 0, Math.PI * 2);
    ctx.fill();
  }

  public panFromMinimap(
    canvasX: number,
    canvasY: number,
    minimapWidth?: number
  ) {
    const map = this.engine.getMap();
    const effectiveWidth = minimapWidth ?? map.w * 2;
    const scale = effectiveWidth / map.w;
    const tileX = Math.max(0, Math.min(map.w - 1, canvasX / scale));
    const tileY = Math.max(0, Math.min(map.h - 1, canvasY / scale));
    this.engine.setCameraPos(tileX * TILE_SIZE, tileY * TILE_SIZE);
  }

  public async save(): Promise<{
    success: boolean;
    mode: 'disk' | 'browser_only';
    message: string;
  }> {
    this.selectBuilding(null);
    const res = await townConfig.saveToDisk();
    window.dispatchEvent(
      new CustomEvent('town:editor-toast', { detail: res.message })
    );
    return res;
  }

  public getHoverTile(): { x: number; y: number } | null {
    return this.state.hoverTile;
  }

  public getEffectiveTileType(x: number, y: number): TileTypeKey {
    const override = townConfig.getTileOverride(x, y);
    if (override) return override;
    const map = this.engine.getMap();
    if (x < 0 || x >= map.w || y < 0 || y >= map.h) return 'grass';
    const baseVal = map.ground[y * map.w + x];
    if (baseVal === Tile.PATH || baseVal === Tile.PLAZA) return 'cobble';
    if (baseVal === Tile.WATER || baseVal === Tile.WATERFALL) return 'water';
    if (baseVal === Tile.SHALLOW_WATER) return 'shallow_water';
    if (baseVal === Tile.SAND || baseVal === Tile.DIRT_PATH) return 'sand';
    if (baseVal === Tile.CLIFF) return 'cliff';
    if (baseVal === Tile.CLIFF_STAIRS) return 'cliff_stairs';
    if (baseVal === Tile.BRIDGE) return 'bridge_wood';
    if (baseVal === Tile.LEDGE) return 'ledge';
    if (baseVal === Tile.FENCE) return 'fence';
    if (baseVal === Tile.TALL) return 'tall_grass';
    return 'grass';
  }

  public eraseTilesBatch(
    points: { x: number; y: number }[],
    historyOpt: boolean | HistoryTxMeta = false
  ) {
    const map = this.engine.getMap();
    const scene = this.engine.getScene();
    const isOutdoorVariant = scene === 'digimon' || scene === 'kingdom' || scene === 'harbour' || scene === 'sky-castle' || scene === 'dark-castle';
    const toSetGrass: { x: number; y: number; tile: TileTypeKey }[] = [];
    const toRemove: { x: number; y: number }[] = [];

    for (const pt of points) {
      if (pt.x < 0 || pt.x >= map.w || pt.y < 0 || pt.y >= map.h) continue;
      const baseVal = map.ground[pt.y * map.w + pt.x];
      const curOverride = townConfig.getTileOverride(pt.x, pt.y);

      if (isOutdoorVariant) {
        // On Digi-Sanctuary / Kingdom, erasing restores the underlying zone floor
        if (curOverride) {
          toRemove.push(pt);
        }
        continue;
      }

      const isSpecialDecorativeTile =
        (pt.x === 39 && pt.y === 5) ||
        (pt.x === 38 && (pt.y === 13 || pt.y === 14 || pt.y === 15)) ||
        ((pt.x === 5 || pt.x === 6) && (pt.y === 51 || pt.y === 52)) ||
        ((pt.x === 38 || pt.x === 39) && (pt.y >= 28 && pt.y <= 32));

      // If base terrain is already natural grass (Tile.GRASS):
      if (baseVal === Tile.GRASS && !isSpecialDecorativeTile) {
        if (curOverride) {
          toRemove.push(pt);
        }
      } else {
        // Base terrain is PATH, WATER, FENCE, sand, or specialized/decorative ground.
        // Erasing floor means turning it into natural meadow grass!
        toSetGrass.push({ x: pt.x, y: pt.y, tile: 'grass' });
      }
    }

    if (toRemove.length === 0 && toSetGrass.length === 0) return;

    const applyErase = () => {
      if (toRemove.length > 0) {
        townConfig.removeTileOverridesBatch(toRemove, false);
      }
      if (toSetGrass.length > 0) {
        townConfig.setTileOverridesBatch(toSetGrass, false);
      }
    };

    if (historyOpt === false) {
      applyErase();
    } else {
      const meta: HistoryTxMeta =
        typeof historyOpt === 'object'
          ? historyOpt
          : {
            label: `Erase ${toRemove.length + toSetGrass.length} Tiles`,
            icon: '🧹',
            focus: points[0],
          };
      townConfig.runTransaction(meta, applyErase);
    }
  }

  public screenToWorld(screenX: number, screenY: number): { x: number; y: number } | null {
    const canvas = this.engine.getCanvas();
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;

    const px = (screenX - rect.left) * (canvas.width / rect.width);
    const py = (screenY - rect.top) * (canvas.height / rect.height);

    const camX = this.engine.getCameraX();
    const camY = this.engine.getCameraY();
    const zoom = this.engine.getZoom();

    const worldPixelX = (px - canvas.width / 2) / zoom + camX;
    const worldPixelY = (py - canvas.height / 2) / zoom + camY;

    return { x: worldPixelX, y: worldPixelY };
  }

  public screenToTile(
    screenX: number,
    screenY: number
  ): { x: number; y: number } | null {
    const canvas = this.engine.getCanvas();
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;

    const px = (screenX - rect.left) * (canvas.width / rect.width);
    const py = (screenY - rect.top) * (canvas.height / rect.height);

    const camX = this.engine.getCameraX();
    const camY = this.engine.getCameraY();
    const zoom = this.engine.getZoom();

    const worldPixelX = (px - canvas.width / 2) / zoom + camX;
    const worldPixelY = (py - canvas.height / 2) / zoom + camY;

    const tileX = Math.floor(worldPixelX / TILE_SIZE);
    const tileY = Math.floor(worldPixelY / TILE_SIZE);

    const map = this.engine.getMap();
    if (tileX < 0 || tileX >= map.w || tileY < 0 || tileY >= map.h) {
      return null;
    }
    return { x: tileX, y: tileY };
  }

  public handlePointerDown(
    e: Pick<PointerEvent, 'button' | 'clientX' | 'clientY' | 'shiftKey' | 'altKey'>
  ) {
    if (!this.state.enabled || this.state.isPlaytesting) return;

    // Middle click, right click, Space+Left-Drag, or Shift+Click in non-move mode = Pan Camera
    if (
      e.button === 1 ||
      e.button === 2 ||
      (e.button === 0 && this.isSpaceDown) ||
      (e.button === 0 && e.shiftKey && this.state.tool !== 'move')
    ) {
      this.isPanning = true;
      this.panButton = e.button;
      this.panMovedDist = 0;
      this.lastScreenX = e.clientX;
      this.lastScreenY = e.clientY;
      this.updateCursor();
      this.engine.wake();
      return;
    }

    if (e.button !== 0) return;

    const tile = this.screenToTile(e.clientX, e.clientY);
    if (!tile) return;

    this.state.isMouseDown = true;

    // Alt + Click shortcuts Eyedropper anywhere
    if (e.altKey && this.state.tool !== 'move') {
      this.handleEyedropperSample(tile);
      return;
    }

    if (this.state.tool === 'move') {
      // Check Draggable Sub-Pins (🟣 Label Pin & 🟡 Door Pin) for single selected building
      if (this.state.selectedBuildingIds.size === 1) {
        const selectedId = this.state.selectedBuildingIds.values().next().value;
        const selB = selectedId ? townConfig.getBuilding(selectedId) : null;
        if (selB && !selB.locked) {
          const worldPos = this.screenToWorld(e.clientX, e.clientY);
          if (worldPos) {
            const hasCustomLabel =
              selB.labelX !== undefined &&
              (selB.w <= 1 || Math.abs(selB.labelX - selB.x) > 0.1);
            const labelPinX =
              (hasCustomLabel
                ? selB.labelX!
                : selB.x + selB.w / 2) * TILE_SIZE;
            const labelPinY =
              (hasCustomLabel && selB.labelY !== undefined
                ? selB.labelY
                : selB.y) * TILE_SIZE;
            const distLabel = Math.hypot(
              worldPos.x - labelPinX,
              worldPos.y - labelPinY
            );

            const doorPinX =
              (selB.doorX !== undefined
                ? selB.doorX
                : selB.x + Math.floor(selB.w / 2)) *
              TILE_SIZE +
              TILE_SIZE / 2;
            const doorPinY =
              (selB.doorY !== undefined ? selB.doorY : selB.y + selB.h) *
              TILE_SIZE +
              TILE_SIZE / 2;
            const distDoor = Math.hypot(
              worldPos.x - doorPinX,
              worldPos.y - doorPinY
            );

            const hitRadius = Math.max(10, 14 / this.engine.getZoom());
            if (distLabel <= hitRadius) {
              this.draggingSubPin = { id: selB.id, type: 'label' };
              townConfig.beginTransaction({
                label: `Move Label ${selB.name}`,
                icon: '🟣',
                focus: { x: selB.x + selB.w / 2, y: selB.y },
              });
              this.engine.wake();
              return;
            }
            if (distDoor <= hitRadius) {
              this.draggingSubPin = { id: selB.id, type: 'door' };
              townConfig.beginTransaction({
                label: `Move Door ${selB.name}`,
                icon: '🟡',
                focus: { x: selB.doorX ?? selB.x, y: selB.doorY ?? selB.y + selB.h },
              });
              this.engine.wake();
              return;
            }
          }
        }
      }

      const buildings = townConfig
        .getBuildings()
        .slice()
        .sort((a, b) => a.w * a.h - b.w * b.h);

      let clickedBuilding: BuildingLayout | null = null;
      for (const b of buildings) {
        if (
          tile.x >= b.x &&
          tile.x < b.x + b.w &&
          tile.y >= b.y &&
          tile.y < b.y + b.h
        ) {
          clickedBuilding = b;
          break;
        }
      }

      if (clickedBuilding) {
        if (clickedBuilding.locked) {
          if (!e.shiftKey) {
            this.state.selectedBuildingIds.clear();
          }
          this.state.selectedBuildingIds.add(clickedBuilding.id);
          this.state.isDraggingBuilding = false;
          this.notify();
          this.engine.wake();
          window.dispatchEvent(
            new CustomEvent('town:editor-toast', {
              detail: `🔒 "${clickedBuilding.name}" is locked! Press K or the Lock button to unlock.`,
            })
          );
          return;
        }
        // Alt + Drag: Duplicate selection immediately before moving!
        if (e.altKey) {
          if (!this.state.selectedBuildingIds.has(clickedBuilding.id)) {
            this.state.selectedBuildingIds.clear();
            this.state.selectedBuildingIds.add(clickedBuilding.id);
          }
          this.duplicateSelected();
          // Now clickedBuilding should be the newly cloned item
          clickedBuilding = this.getSelectedBuilding() || clickedBuilding;
        }

        if (e.shiftKey) {
          // Multi-selection toggle
          if (this.state.selectedBuildingIds.has(clickedBuilding.id)) {
            this.state.selectedBuildingIds.delete(clickedBuilding.id);
          } else {
            this.state.selectedBuildingIds.add(clickedBuilding.id);
          }
        } else {
          // If clicking an object that is not yet selected, clear previous and select it
          if (!this.state.selectedBuildingIds.has(clickedBuilding.id)) {
            this.state.selectedBuildingIds.clear();
            this.state.selectedBuildingIds.add(clickedBuilding.id);
          }
        }

        this.syncTransformSnapshots();
        this.primaryDragBuildingId = clickedBuilding.id;
        const dragCount = this.state.selectedBuildingIds.size;
        townConfig.beginTransaction({
          label:
            dragCount > 1
              ? `Move ${dragCount} Objects`
              : `Move ${clickedBuilding.name}`,
          icon: '🖐️',
          focus: { x: clickedBuilding.x, y: clickedBuilding.y },
        });
        this.state.isDraggingBuilding = true;
        this.state.dragStartMouseTile = { ...tile };

        // Save original positions, doors, and labels of all selected buildings for batch dragging
        this.state.buildingOriginalPositions.clear();
        for (const id of this.state.selectedBuildingIds) {
          const b = townConfig.getBuilding(id);
          if (b) {
            this.state.buildingOriginalPositions.set(id, {
              x: b.x,
              y: b.y,
              doorX:
                b.doorX !== undefined
                  ? b.doorX
                  : b.kind === 'building'
                    ? b.x + Math.floor(b.w / 2)
                    : undefined,
              doorY:
                b.doorY !== undefined
                  ? b.doorY
                  : b.kind === 'building'
                    ? b.y + b.h
                    : undefined,
              labelX: b.labelX,
              labelY: b.labelY,
            });
          }
        }
      } else {
        // Clicking on empty ground in move tool: start Marquee selection
        if (!e.shiftKey) {
          this.state.selectedBuildingIds.clear();
        }
        this.state.isMarqueeDragging = true;
        this.state.marqueeStartTile = { ...tile };
        this.state.marqueeCurrentTile = { ...tile };
        this.state.isDraggingBuilding = false;
        this.state.activeAlignmentGuides = [];
      }
      this.updateCursor();
      this.notify();
      this.engine.wake();
    } else if (this.state.tool === 'brush') {
      const map = this.engine.getMap();
      const brushName =
        TILE_BRUSH_TYPES.find((t) => t.id === this.state.brushTile)?.name || this.state.brushTile;
      townConfig.beginTransaction({
        label: `Brush ${brushName}`,
        icon: '🖌️',
        focus: { x: tile.x, y: tile.y },
      });
      const footprint = getBrushFootprint(tile.x, tile.y, this.state.brushSize, map.w, map.h);
      townConfig.setTileOverridesBatch(
        footprint.map((p) => ({ x: p.x, y: p.y, tile: this.state.brushTile })),
        false
      );
      this.engine.invalidateBackgroundCanvas();
      this.engine.wake();
    } else if (this.state.tool === 'delete_object') {
      const buildings = townConfig
        .getBuildings()
        .slice()
        .sort((a, b) => a.w * a.h - b.w * b.h);

      const clickedBuilding = buildings.find(
        (b) =>
          tile.x >= b.x &&
          tile.x < b.x + b.w &&
          tile.y >= b.y &&
          tile.y < b.y + b.h
      );

      if (clickedBuilding) {
        if (clickedBuilding.locked) {
          window.dispatchEvent(
            new CustomEvent('town:editor-toast', {
              detail: `🔒 "${clickedBuilding.name}" is locked! Unlock it first (K) before deleting.`,
            })
          );
          return;
        }
        const name = clickedBuilding.name;
        townConfig.deleteBuildings([clickedBuilding.id]);
        this.engine.invalidateBackgroundCanvas();
        this.engine.wake();
        this.notify();
        window.dispatchEvent(
          new CustomEvent('town:editor-toast', {
            detail: `🗑️ Deleted "${name}". Press Undo (Ctrl+Z) to revert.`,
          })
        );
      } else {
        // If no building is clicked, check if clicking on a fence, obstacle, road, or decorative tile!
        const curOverride = townConfig.getTileOverride(tile.x, tile.y);
        const map = this.engine.getMap();
        const baseVal =
          tile.x >= 0 && tile.x < map.w && tile.y >= 0 && tile.y < map.h
            ? map.ground[tile.y * map.w + tile.x]
            : Tile.GRASS;

        if (curOverride === 'fence' || curOverride === 'fence_water' || (!curOverride && baseVal === Tile.FENCE)) {
          this.eraseTilesBatch([{ x: tile.x, y: tile.y }], {
            label: `Delete Fence (${tile.x},${tile.y})`,
            icon: '🗑️',
            focus: { x: tile.x, y: tile.y },
          });
          this.engine.invalidateBackgroundCanvas();
          this.engine.wake();
          this.notify();
          window.dispatchEvent(
            new CustomEvent('town:editor-toast', {
              detail: `🗑️ Fence at (${tile.x}, ${tile.y}) deleted.`,
            })
          );
        }
      }
      return;
    } else if (this.state.tool === 'erase') {
      const map = this.engine.getMap();
      townConfig.beginTransaction({
        label: 'Erase Floor Tile',
        icon: '🧹',
        focus: { x: tile.x, y: tile.y },
      });
      const footprint = getBrushFootprint(tile.x, tile.y, this.state.brushSize, map.w, map.h);
      this.eraseTilesBatch(footprint, false);
      this.engine.invalidateBackgroundCanvas();
      this.engine.wake();
    } else if (this.state.tool === 'line' || this.state.tool === 'rect') {
      this.state.shapeStartTile = { ...tile };
      this.state.shapeCurrentTile = { ...tile };
      this.engine.wake();
    } else if (this.state.tool === 'bucket') {
      const map = this.engine.getMap();
      const points = getFloodFillPoints(
        tile.x,
        tile.y,
        (x, y) => this.getEffectiveTileType(x, y),
        this.state.brushTile,
        500,
        map.w,
        map.h
      );
      if (points.length > 0) {
        const brushName =
          TILE_BRUSH_TYPES.find((t) => t.id === this.state.brushTile)?.name || this.state.brushTile;
        townConfig.runTransaction(
          {
            label: `Flood Fill ${brushName} (${points.length} tiles)`,
            icon: '🪣',
            focus: { x: tile.x, y: tile.y },
          },
          () => {
            if (this.state.brushTile === 'grass') {
              this.eraseTilesBatch(points, false);
            } else {
              townConfig.setTileOverridesBatch(
                points.map((p) => ({ x: p.x, y: p.y, tile: this.state.brushTile })),
                false
              );
            }
          }
        );
        this.engine.invalidateBackgroundCanvas();
        this.engine.wake();
        window.dispatchEvent(
          new CustomEvent('town:editor-toast', {
            detail: `🪣 Flood fill painted ${points.length} tiles!`,
          })
        );
      }
    } else if (this.state.tool === 'eyedropper') {
      this.handleEyedropperSample(tile);
    } else if (this.state.tool === 'collision') {
      const currentOverride = townConfig.getTileOverride(tile.x, tile.y);
      const isBlockingOverride =
        currentOverride === 'fence' ||
        currentOverride === 'fence_water' ||
        currentOverride === 'hedge' ||
        currentOverride === 'water' ||
        currentOverride === 'solid_override';
      townConfig.runTransaction(
        {
          label: isBlockingOverride
            ? `Set Walkable (${tile.x},${tile.y})`
            : `Set Solid (${tile.x},${tile.y})`,
          icon: '🛡️',
          focus: { x: tile.x, y: tile.y },
        },
        () => {
          if (isBlockingOverride) {
            townConfig.removeTileOverride(tile.x, tile.y, false);
          } else {
            townConfig.setTileOverride(tile.x, tile.y, 'fence', false);
          }
        }
      );
      window.dispatchEvent(
        new CustomEvent('town:editor-toast', {
          detail: isBlockingOverride
            ? `🛡️ Tile (${tile.x}, ${tile.y}) set to WALKABLE.`
            : `🛡️ Tile (${tile.x}, ${tile.y}) set to SOLID (Collision).`,
        })
      );
      this.engine.invalidateBackgroundCanvas();
      this.engine.wake();
    } else if (this.state.tool === 'stamp' && this.state.stampTemplateId) {
      const tpl = SPAWNABLE_TEMPLATES.find((t) => t.id === this.state.stampTemplateId);
      if (tpl) {
        if (!this.isStampFootprintValid(tpl, tile.x, tile.y)) {
          window.dispatchEvent(
            new CustomEvent('town:editor-toast', {
              detail: `⚠️ Area blocked! Aim ${tpl.name} at green tiles so it won't collide.`,
            })
          );
          return;
        }
        const newObj = townConfig.spawnObject(
          tpl.id,
          tile.x,
          tile.y,
          this.state.stampFlipped ? 'W' : undefined
        );
        if (newObj) {
          this.engine.invalidateBackgroundCanvas();
          this.engine.wake();
          this.notify();
          window.dispatchEvent(
            new CustomEvent('town:editor-toast', {
              detail: `🎯 ${newObj.name} stamped at (${newObj.x}, ${newObj.y})! Click again to place more, or press ESC / pick another tool.`,
            })
          );
        }
      }
    } else if (this.state.tool === 'scatter' && this.state.scatterTemplateIds.length > 0) {
      this.lastScatterTile = { ...tile };
      townConfig.beginTransaction({
        label: 'Object Scatter Brush',
        icon: '🎲',
        focus: { x: tile.x, y: tile.y },
      });
      const placedCount = this.performScatterAt(tile, false);
      window.dispatchEvent(
        new CustomEvent('town:editor-toast', {
          detail:
            placedCount > 0
              ? `🎲 Scatter Brush placed ${placedCount} objects! Drag to keep scattering, ESC to finish.`
              : '⚠️ No open space within scatter radius.',
        })
      );
    }
  }

  private performScatterAt(center: { x: number; y: number }, recordSnapshot: boolean): number {
    const templates = this.state.scatterTemplateIds
      .map((id) => SPAWNABLE_TEMPLATES.find((t) => t.id === id))
      .filter((t): t is SpawnableTemplate => Boolean(t));
    if (templates.length === 0) return 0;

    const r = this.state.scatterRadius;
    const candidates: { x: number; y: number }[] = [];
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r * r + 1) {
          candidates.push({ x: center.x + dx, y: center.y + dy });
        }
      }
    }
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = candidates[i];
      candidates[i] = candidates[j];
      candidates[j] = tmp;
    }

    const chosen: { templateId: string; x: number; y: number; w: number; h: number }[] = [];
    const targetCount = this.state.scatterDensity;

    for (const pos of candidates) {
      if (chosen.length >= targetCount) break;
      const tpl = templates[Math.floor(Math.random() * templates.length)];
      if (!this.isStampFootprintValid(tpl, pos.x, pos.y)) continue;
      const overlapsChosen = chosen.some(
        (c) => pos.x < c.x + c.w && pos.x + tpl.w > c.x && pos.y < c.y + c.h && pos.y + tpl.h > c.y
      );
      if (overlapsChosen) continue;
      chosen.push({ templateId: tpl.id, x: pos.x, y: pos.y, w: tpl.w, h: tpl.h });
    }

    if (chosen.length > 0) {
      townConfig.spawnObjectsBatch(
        chosen.map(({ templateId, x, y }) => ({ templateId, x, y })),
        recordSnapshot
      );
      this.engine.invalidateBackgroundCanvas();
      this.engine.wake();
      this.notify();
    }
    return chosen.length;
  }

  private isStampFootprintValid(tpl: SpawnableTemplate, tileX: number, tileY: number): boolean {
    const map = this.engine.getMap();
    if (tileX < 0 || tileY < 0 || tileX + tpl.w > map.w || tileY + tpl.h > map.h) {
      return false;
    }

    for (const b of townConfig.getBuildings()) {
      if (b.hidden || b.id === 'arena' || b.id === 'garden' || b.id === 'contest') continue;
      if (tileX < b.x + b.w && tileX + tpl.w > b.x && tileY < b.y + b.h && tileY + tpl.h > b.y) {
        return false;
      }
    }

    const allowWater =
      tpl.subType === 'fence_water' ||
      tpl.subType === 'lily_pond' ||
      tpl.subType === 'reeds_clump';
    if (!allowWater) {
      const walkableOverrides = new Set<TileTypeKey>([
        'grass',
        'cobble',
        'sand',
        'cliff_stairs',
        'cliff_stairs_n',
        'cliff_stairs_e',
        'cliff_stairs_s',
        'cliff_stairs_w',
        'bridge_wood',
        'lab_paver',
        'dev_paver',
        'tall_grass',
        'cyber_grid',
        'lava_rock',
        'cryo_ice',
        'holy_marble',
        'castle_flagstone',
        'royal_carpet',
        'tudor_cobble',
        'drawbridge_wood',
        'walkable_override',
      ]);
      for (let dy = 0; dy < tpl.h; dy++) {
        for (let dx = 0; dx < tpl.w; dx++) {
          const tx = tileX + dx;
          const ty = tileY + dy;
          const override = townConfig.getTileOverride(tx, ty);
          if (override && walkableOverrides.has(override)) continue;
          if (
            override === 'solid_override' ||
            override === 'fence' ||
            override === 'hedge' ||
            override === 'water' ||
            override === 'shallow_water' ||
            override === 'cliff' ||
            override === 'ledge'
          ) {
            return false;
          }
          if (map.collision[ty * map.w + tx] !== 0) {
            return false;
          }
        }
      }
    }

    return true;
  }

  private handleEyedropperSample(tile: { x: number; y: number }) {
    // 1. Check if clicking on an object/building
    const buildings = townConfig
      .getBuildings()
      .slice()
      .sort((a, b) => a.w * a.h - b.w * b.h);
    const clickedBuilding = buildings.find(
      (b) =>
        tile.x >= b.x &&
        tile.x < b.x + b.w &&
        tile.y >= b.y &&
        tile.y < b.y + b.h
    );

    if (clickedBuilding) {
      this.setTool('move');
      this.selectBuilding(clickedBuilding.id);
      window.dispatchEvent(
        new CustomEvent('town:editor-toast', {
          detail: `💧 Eyedropper selected object: ${clickedBuilding.name}`,
        })
      );
    } else {
      const tileType = this.getEffectiveTileType(tile.x, tile.y);
      this.setBrushTile(tileType);
      this.setTool('brush');
      const tileName =
        TILE_BRUSH_TYPES.find((t) => t.id === tileType)?.name || tileType;
      window.dispatchEvent(
        new CustomEvent('town:editor-toast', {
          detail: `💧 Eyedropper sampled brush: ${tileName}`,
        })
      );
    }
  }

  public handlePointerMove(
    e: Pick<PointerEvent, 'clientX' | 'clientY' | 'shiftKey'>
  ) {
    if (!this.state.enabled || this.state.isPlaytesting) return;

    if (this.isPanning) {
      const canvas = this.engine.getCanvas();
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const zoom = this.engine.getZoom();
      this.panMovedDist += Math.hypot(
        e.clientX - this.lastScreenX,
        e.clientY - this.lastScreenY
      );
      const dx = ((e.clientX - this.lastScreenX) * scaleX) / zoom;
      const dy = ((e.clientY - this.lastScreenY) * scaleY) / zoom;
      this.lastScreenX = e.clientX;
      this.lastScreenY = e.clientY;
      this.engine.panCamera(-dx, -dy);
      this.engine.wake();
      return;
    }

    const prevHover = this.state.hoverTile;
    const tile = this.screenToTile(e.clientX, e.clientY);
    this.state.hoverTile = tile;
    if (tile && (!prevHover || prevHover.x !== tile.x || prevHover.y !== tile.y)) {
      window.dispatchEvent(
        new CustomEvent('town:editor-telemetry', {
          detail: { x: tile.x, y: tile.y, tool: this.state.tool, brushSize: this.state.brushSize },
        })
      );
    }

    // Handle Sub-Pin Dragging (🟣 Label Pin & 🟡 Door Pin)
    if (this.draggingSubPin) {
      const worldPos = this.screenToWorld(e.clientX, e.clientY);
      if (worldPos) {
        const b = townConfig.getBuilding(this.draggingSubPin.id);
        if (b && !b.locked) {
          if (this.draggingSubPin.type === 'label') {
            const lx = Number((worldPos.x / TILE_SIZE).toFixed(1));
            const ly = Number((worldPos.y / TILE_SIZE).toFixed(1));
            townConfig.setBuildingLabelPos(b.id, lx, ly, false);
          } else if (this.draggingSubPin.type === 'door') {
            const map = this.engine.getMap();
            const dx = Math.max(
              0,
              Math.min(map.w - 1, Math.floor(worldPos.x / TILE_SIZE))
            );
            const dy = Math.max(
              0,
              Math.min(map.h - 1, Math.floor(worldPos.y / TILE_SIZE))
            );
            townConfig.setBuildingDoorPos(b.id, dx, dy, false);
          }
          this.engine.wake();
        }
      }
      return;
    }

    if (this.state.isMouseDown && tile) {
      if (
        this.state.tool === 'move' &&
        this.state.isDraggingBuilding &&
        this.state.dragStartMouseTile
      ) {
        const map = this.engine.getMap();
        const dx = tile.x - this.state.dragStartMouseTile.x;
        const dy = tile.y - this.state.dragStartMouseTile.y;

        const moves: {
          id: string;
          x: number;
          y: number;
          doorX?: number;
          doorY?: number;
          labelX?: number;
          labelY?: number;
        }[] = [];
        for (const [id, orig] of this.state.buildingOriginalPositions) {
          const b = townConfig.getBuilding(id);
          const maxW = b ? b.w : 1;
          const maxH = b ? b.h : 1;
          const nx = Math.max(0, Math.min(map.w - maxW, orig.x + dx));
          const ny = Math.max(0, Math.min(map.h - maxH, orig.y + dy));
          const actualDx = nx - orig.x;
          const actualDy = ny - orig.y;

          moves.push({
            id,
            x: nx,
            y: ny,
            doorX:
              orig.doorX !== undefined ? orig.doorX + actualDx : undefined,
            doorY:
              orig.doorY !== undefined ? orig.doorY + actualDy : undefined,
            labelX:
              orig.labelX !== undefined
                ? Number((orig.labelX + actualDx).toFixed(1))
                : undefined,
            labelY:
              orig.labelY !== undefined
                ? Number((orig.labelY + actualDy).toFixed(1))
                : undefined,
          });
        }

        if (moves.length > 0) {
          townConfig.moveBuildingsBatch(moves, false);
          this.calculateSmartAlignmentGuides();
          this.engine.invalidateBackgroundCanvas();
        }
      } else if (this.state.tool === 'move' && this.state.isMarqueeDragging) {
        this.state.marqueeCurrentTile = { ...tile };
      } else if (this.state.tool === 'brush') {
        const map = this.engine.getMap();
        const footprint = getBrushFootprint(
          tile.x,
          tile.y,
          this.state.brushSize,
          map.w,
          map.h
        );
        townConfig.setTileOverridesBatch(
          footprint.map((p) => ({ x: p.x, y: p.y, tile: this.state.brushTile })),
          false
        );
        this.engine.invalidateBackgroundCanvas();
      } else if (this.state.tool === 'erase') {
        const map = this.engine.getMap();
        const footprint = getBrushFootprint(
          tile.x,
          tile.y,
          this.state.brushSize,
          map.w,
          map.h
        );
        this.eraseTilesBatch(footprint, false);
        this.engine.invalidateBackgroundCanvas();
      } else if (this.state.tool === 'line' || this.state.tool === 'rect') {
        this.state.shapeCurrentTile = { ...tile };
      } else if (this.state.tool === 'scatter' && this.state.scatterTemplateIds.length > 0) {
        if (
          !this.lastScatterTile ||
          Math.hypot(tile.x - this.lastScatterTile.x, tile.y - this.lastScatterTile.y) >= 2
        ) {
          this.lastScatterTile = { ...tile };
          this.performScatterAt(tile, false);
        }
      }
    }

    this.updateCursor();
    this.engine.wake();
  }

  private calculateSmartAlignmentGuides() {
    this.state.activeAlignmentGuides = [];
    if (!this.primaryDragBuildingId) return;
    const primary = townConfig.getBuilding(this.primaryDragBuildingId);
    if (!primary) return;

    const otherBuildings = townConfig
      .getBuildings()
      .filter((b) => !this.state.selectedBuildingIds.has(b.id));

    const pLeft = primary.x;
    const pRight = primary.x + primary.w;
    const pCenterX = primary.x + primary.w / 2;
    const pTop = primary.y;
    const pBottom = primary.y + primary.h;
    const pCenterY = primary.y + primary.h / 2;

    const guidesX = new Set<number>();
    const guidesY = new Set<number>();

    for (const other of otherBuildings) {
      const oLeft = other.x;
      const oRight = other.x + other.w;
      const oCenterX = other.x + other.w / 2;
      const oTop = other.y;
      const oBottom = other.y + other.h;
      const oCenterY = other.y + other.h / 2;

      // X alignment checks (Edges and Centers)
      if (Math.abs(pLeft - oLeft) < 0.1) guidesX.add(pLeft);
      if (Math.abs(pRight - oRight) < 0.1) guidesX.add(pRight);
      if (Math.abs(pCenterX - oCenterX) < 0.1) guidesX.add(pCenterX);
      if (Math.abs(pLeft - oRight) < 0.1) guidesX.add(pLeft);
      if (Math.abs(pRight - oLeft) < 0.1) guidesX.add(pRight);

      // Y alignment checks (Edges and Centers)
      if (Math.abs(pTop - oTop) < 0.1) guidesY.add(pTop);
      if (Math.abs(pBottom - oBottom) < 0.1) guidesY.add(pBottom);
      if (Math.abs(pCenterY - oCenterY) < 0.1) guidesY.add(pCenterY);
      if (Math.abs(pTop - oBottom) < 0.1) guidesY.add(pTop);
      if (Math.abs(pBottom - oTop) < 0.1) guidesY.add(pBottom);
    }

    for (const gx of guidesX) {
      this.state.activeAlignmentGuides.push({ type: 'x', val: gx });
    }
    for (const gy of guidesY) {
      this.state.activeAlignmentGuides.push({ type: 'y', val: gy });
    }

    // Smart Distance Ruler calculation
    this.state.activeDistanceRulers = [];
    let closestRight: { dist: number; other: BuildingLayout } | null = null;
    let closestLeft: { dist: number; other: BuildingLayout } | null = null;
    let closestBottom: { dist: number; other: BuildingLayout } | null = null;
    let closestTop: { dist: number; other: BuildingLayout } | null = null;

    for (const other of otherBuildings) {
      const yOverlap =
        Math.max(pTop, other.y) < Math.min(pBottom, other.y + other.h);
      if (yOverlap) {
        if (other.x >= pRight) {
          const dist = other.x - pRight;
          if (!closestRight || dist < closestRight.dist) {
            closestRight = { dist, other };
          }
        } else if (pLeft >= other.x + other.w) {
          const dist = pLeft - (other.x + other.w);
          if (!closestLeft || dist < closestLeft.dist) {
            closestLeft = { dist, other };
          }
        }
      }

      const xOverlap =
        Math.max(pLeft, other.x) < Math.min(pRight, other.x + other.w);
      if (xOverlap) {
        if (other.y >= pBottom) {
          const dist = other.y - pBottom;
          if (!closestBottom || dist < closestBottom.dist) {
            closestBottom = { dist, other };
          }
        } else if (pTop >= other.y + other.h) {
          const dist = pTop - (other.y + other.h);
          if (!closestTop || dist < closestTop.dist) {
            closestTop = { dist, other };
          }
        }
      }
    }

    if (closestRight && closestRight.dist > 0 && closestRight.dist <= 20) {
      const midY =
        (Math.max(pTop, closestRight.other.y) +
          Math.min(pBottom, closestRight.other.y + closestRight.other.h)) /
        2;
      this.state.activeDistanceRulers.push({
        axis: 'x',
        p1: { x: pRight, y: midY },
        p2: { x: closestRight.other.x, y: midY },
        dist: closestRight.dist,
      });
    }
    if (closestLeft && closestLeft.dist > 0 && closestLeft.dist <= 20) {
      const midY =
        (Math.max(pTop, closestLeft.other.y) +
          Math.min(pBottom, closestLeft.other.y + closestLeft.other.h)) /
        2;
      this.state.activeDistanceRulers.push({
        axis: 'x',
        p1: { x: closestLeft.other.x + closestLeft.other.w, y: midY },
        p2: { x: pLeft, y: midY },
        dist: closestLeft.dist,
      });
    }
    if (closestBottom && closestBottom.dist > 0 && closestBottom.dist <= 20) {
      const midX =
        (Math.max(pLeft, closestBottom.other.x) +
          Math.min(pRight, closestBottom.other.x + closestBottom.other.w)) /
        2;
      this.state.activeDistanceRulers.push({
        axis: 'y',
        p1: { x: midX, y: pBottom },
        p2: { x: midX, y: closestBottom.other.y },
        dist: closestBottom.dist,
      });
    }
    if (closestTop && closestTop.dist > 0 && closestTop.dist <= 20) {
      const midX =
        (Math.max(pLeft, closestTop.other.x) +
          Math.min(pRight, closestTop.other.x + closestTop.other.w)) /
        2;
      this.state.activeDistanceRulers.push({
        axis: 'y',
        p1: { x: midX, y: closestTop.other.y + closestTop.other.h },
        p2: { x: midX, y: pTop },
        dist: closestTop.dist,
      });
    }
  }

  public handlePointerUp(
    e?: Pick<PointerEvent, 'button' | 'clientX' | 'clientY'> & { pointerType?: string }
  ) {
    if (!this.state.enabled || this.state.isPlaytesting) return;
    if (this.draggingSubPin) {
      this.draggingSubPin = null;
      townConfig.commitTransaction();
      this.engine.wake();
      return;
    }
    const wasRightPan = this.isPanning && this.panButton === 2;
    const panMoved = this.panMovedDist;
    this.isPanning = false;
    this.panButton = null;
    this.panMovedDist = 0;

    if (wasRightPan && panMoved < 5 && e) {
      this.state.isMouseDown = false;
      this.updateCursor();
      this.engine.wake();
      this.openContextMenuAt(e.clientX, e.clientY, e.pointerType || 'mouse');
      return;
    }

    this.state.isMouseDown = false;
    this.lastScatterTile = null;
    this.state.isDraggingBuilding = false;
    this.state.dragStartMouseTile = null;
    this.state.buildingOriginalPositions.clear();
    this.state.activeAlignmentGuides = [];
    this.state.activeDistanceRulers = [];
    this.primaryDragBuildingId = null;

    // Finish marquee selection
    if (
      this.state.isMarqueeDragging &&
      this.state.marqueeStartTile &&
      this.state.marqueeCurrentTile
    ) {
      const minX = Math.min(
        this.state.marqueeStartTile.x,
        this.state.marqueeCurrentTile.x
      );
      const maxX = Math.max(
        this.state.marqueeStartTile.x,
        this.state.marqueeCurrentTile.x
      );
      const minY = Math.min(
        this.state.marqueeStartTile.y,
        this.state.marqueeCurrentTile.y
      );
      const maxY = Math.max(
        this.state.marqueeStartTile.y,
        this.state.marqueeCurrentTile.y
      );

      const buildings = townConfig.getBuildings();
      for (const b of buildings) {
        if (b.locked) continue;
        // Intersects check
        if (
          b.x + b.w > minX &&
          b.x <= maxX &&
          b.y + b.h > minY &&
          b.y <= maxY
        ) {
          this.state.selectedBuildingIds.add(b.id);
        }
      }
      this.state.isMarqueeDragging = false;
      this.state.marqueeStartTile = null;
      this.state.marqueeCurrentTile = null;
      this.syncTransformSnapshots();
      this.notify();
    }

    // Finish shape line / rect tools
    if (this.state.shapeStartTile && this.state.shapeCurrentTile) {
      const map = this.engine.getMap();
      let points: { x: number; y: number }[] = [];
      if (this.state.tool === 'line') {
        points = getBresenhamLine(
          this.state.shapeStartTile.x,
          this.state.shapeStartTile.y,
          this.state.shapeCurrentTile.x,
          this.state.shapeCurrentTile.y,
          map.w,
          map.h
        );
      } else if (this.state.tool === 'rect') {
        points = getRectPoints(
          this.state.shapeStartTile.x,
          this.state.shapeStartTile.y,
          this.state.shapeCurrentTile.x,
          this.state.shapeCurrentTile.y,
          map.w,
          map.h
        );
      }

      if (points.length > 0) {
        const brushName =
          TILE_BRUSH_TYPES.find((t) => t.id === this.state.brushTile)?.name || this.state.brushTile;
        townConfig.runTransaction(
          {
            label: `${this.state.tool === 'line' ? 'Line' : 'Box'} ${brushName} (${points.length} tiles)`,
            icon: this.state.tool === 'line' ? '📏' : '⬛',
            focus: { x: points[0].x, y: points[0].y },
          },
          () => {
            if (this.state.brushTile === 'grass') {
              this.eraseTilesBatch(points, false);
            } else {
              townConfig.setTileOverridesBatch(
                points.map((p) => ({ x: p.x, y: p.y, tile: this.state.brushTile })),
                false
              );
            }
          }
        );
        this.engine.invalidateBackgroundCanvas();
      }
      this.state.shapeStartTile = null;
      this.state.shapeCurrentTile = null;
    }

    townConfig.commitTransaction();

    this.updateCursor();
    this.engine.wake();
  }

  public handleMouseDown(e: MouseEvent) {
    this.handlePointerDown(e);
  }

  public handleMouseMove(e: MouseEvent) {
    this.handlePointerMove(e);
  }

  public handleMouseUp(e?: MouseEvent) {
    this.handlePointerUp(e);
  }

  public handleWheel(e: WheelEvent) {
    if (!this.state.enabled || this.state.isPlaytesting) return;
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.15 : 0.87;
    this.engine.setZoom(this.engine.getZoom() * factor);
  }

  private setupKeyboardShortcuts() {
    if (typeof window === 'undefined') return;
    window.addEventListener('keyup', (e) => {
      if (e.code === 'Space' && this.isSpaceDown) {
        this.isSpaceDown = false;
        this.isPanning = false;
        this.updateCursor();
        this.engine.wake();
      }
    });
    window.addEventListener('blur', () => {
      if (this.isSpaceDown || this.isPanning) {
        this.isSpaceDown = false;
        this.isPanning = false;
        this.updateCursor();
      }
    });
    window.addEventListener('keydown', (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      // Hotkey to toggle / exit playtest mode (block editor shortcuts while walking in Playtest)
      if (this.state.isPlaytesting) {
        if (
          e.key === 'p' ||
          e.key === 'P' ||
          e.key === 'e' ||
          e.key === 'E' ||
          e.key === 'Escape'
        ) {
          e.preventDefault();
          this.togglePlaytest();
        }
        return;
      }

      if (!this.state.enabled) return;

      // Spacebar Hold = Hand Pan Cursor
      if (e.code === 'Space') {
        e.preventDefault();
        if (!this.isSpaceDown) {
          this.isSpaceDown = true;
          this.updateCursor();
          this.engine.wake();
        }
        return;
      }

      // Tab = Zen Canvas Mode
      if (e.key === 'Tab') {
        e.preventDefault();
        this.toggleZenMode();
        return;
      }

      // Save to disk with Ctrl+S / Cmd+S
      if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')) {
        e.preventDefault();
        this.save();
        return;
      }

      // Quick duplicate with Ctrl+D / Cmd+D
      if ((e.ctrlKey || e.metaKey) && (e.key === 'd' || e.key === 'D')) {
        e.preventDefault();
        this.duplicateSelected();
        return;
      }

      // Clipboard Copy with Ctrl+C / Cmd+C
      if ((e.ctrlKey || e.metaKey) && (e.key === 'c' || e.key === 'C')) {
        if (this.state.selectedBuildingIds.size > 0) {
          e.preventDefault();
          this.copySelected();
          return;
        }
      }

      // Clipboard Paste with Ctrl+V / Cmd+V (supports cross-world JSON & memory clipboard)
      if ((e.ctrlKey || e.metaKey) && (e.key === 'v' || e.key === 'V')) {
        e.preventDefault();
        void this.pasteClipboard();
        return;
      }

      // Lock / Unlock toggle with K
      if (e.key === 'k' || e.key === 'K') {
        if (this.state.selectedBuildingIds.size > 0) {
          e.preventDefault();
          this.toggleSelectedLock();
          return;
        }
      }

      // Layer ordering with [ (Send Backward) and ] (Bring Forward)
      if (e.key === '[') {
        if (this.state.selectedBuildingIds.size > 0) {
          e.preventDefault();
          this.adjustSelectedZIndex(-1);
          return;
        }
      }
      if (e.key === ']') {
        if (this.state.selectedBuildingIds.size > 0) {
          e.preventDefault();
          this.adjustSelectedZIndex(1);
          return;
        }
      }

      // Undo with Ctrl+Z / Cmd+Z
      if (
        (e.ctrlKey || e.metaKey) &&
        (e.key === 'z' || e.key === 'Z') &&
        !e.shiftKey
      ) {
        e.preventDefault();
        this.undo();
        return;
      }

      // Redo with Ctrl+Y / Cmd+Y or Ctrl+Shift+Z / Cmd+Shift+Z
      if (
        ((e.ctrlKey || e.metaKey) && (e.key === 'y' || e.key === 'Y')) ||
        ((e.ctrlKey || e.metaKey) &&
          e.shiftKey &&
          (e.key === 'z' || e.key === 'Z'))
      ) {
        e.preventDefault();
        this.redo();
        return;
      }

      // Brush sizes 1, 2, 3
      if (e.key === '1') {
        this.setBrushSize(1);
        return;
      }
      if (e.key === '2') {
        this.setBrushSize(2);
        return;
      }
      if (e.key === '3') {
        this.setBrushSize(3);
        return;
      }

      // Rotate selected props or hovered/active stairs with R (or flip stamp preview, else Rect tool)
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        if (this.state.selectedBuildingIds.size > 0) {
          this.rotateSelected();
        } else if (this.state.tool === 'stamp' && this.state.stampTemplateId) {
          const flipped = this.toggleStampFlip();
          window.dispatchEvent(
            new CustomEvent('town:editor-toast', {
              detail: flipped
                ? '⇄ Stamp direction flipped (Left / W).'
                : '⇄ Stamp direction normal (Right / Default).',
            })
          );
        } else if (this.rotateHoveredOrBrushStairs('right')) {
          // Rotated hovered staircase cluster or cycled active cliff_stairs brush direction!
        } else {
          this.setTool('rect');
          window.dispatchEvent(
            new CustomEvent('town:editor-toast', {
              detail: '⬛ Rectangle Fill Tool active (Click & Drag bounding box).',
            })
          );
        }
        return;
      }

      // Line Tool with L
      if (e.key === 'l' || e.key === 'L') {
        e.preventDefault();
        this.setTool('line');
        window.dispatchEvent(
          new CustomEvent('town:editor-toast', {
            detail: '📏 Straight Line Tool active (Click & Drag from A to B).',
          })
        );
        return;
      }

      // Delete Object Tool with X
      if (e.key === 'x' || e.key === 'X') {
        e.preventDefault();
        this.setTool('delete_object');
        window.dispatchEvent(
          new CustomEvent('town:editor-toast', {
            detail: '🗑️ Delete Object Tool (X) active: Click any object on map to remove it.',
          })
        );
        return;
      }

      // Paint Bucket Flood Fill with B
      if (e.key === 'b' || e.key === 'B') {
        e.preventDefault();
        this.setTool('bucket');
        window.dispatchEvent(
          new CustomEvent('town:editor-toast', {
            detail: '🪣 Paint Bucket Tool (Flood Fill) active.',
          })
        );
        return;
      }

      // Eyedropper with I
      if (e.key === 'i' || e.key === 'I') {
        e.preventDefault();
        this.setTool('eyedropper');
        window.dispatchEvent(
          new CustomEvent('town:editor-toast', {
            detail: '💧 Eyedropper active: Click any object or tile to sample.',
          })
        );
        return;
      }

      // Collision Overlay Toggle with C
      if (e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        this.toggleCollisionOverlay();
        return;
      }

      // Visual Diff Map Overlay Toggle with plain D
      if (!e.ctrlKey && !e.metaKey && !e.altKey && (e.key === 'd' || e.key === 'D')) {
        e.preventDefault();
        this.toggleDiffOverlay();
        return;
      }

      // Playtest Toggle with P
      if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        this.togglePlaytest();
        return;
      }

      // Move tool with V or M
      if (
        e.key === 'v' ||
        e.key === 'V' ||
        e.key === 'm' ||
        e.key === 'M'
      ) {
        this.setTool('move');
        return;
      }

      // Nudge selected buildings with Arrow Keys
      if (
        this.state.selectedBuildingIds.size > 0 &&
        this.state.tool === 'move'
      ) {
        let dx = 0;
        let dy = 0;
        if (e.key === 'ArrowUp') dy = -1;
        else if (e.key === 'ArrowDown') dy = 1;
        else if (e.key === 'ArrowLeft') dx = -1;
        else if (e.key === 'ArrowRight') dx = 1;

        if (dx !== 0 || dy !== 0) {
          e.preventDefault();
          const ids = Array.from(this.state.selectedBuildingIds);
          const first = townConfig.getBuilding(ids[0]);
          const moves = ids
            .map((id) => {
              const b = townConfig.getBuilding(id);
              if (!b) return null;
              return {
                id,
                x: b.x + dx,
                y: b.y + dy,
                doorX: b.doorX !== undefined ? b.doorX + dx : undefined,
                doorY: b.doorY !== undefined ? b.doorY + dy : undefined,
                labelX:
                  b.labelX !== undefined
                    ? Number((b.labelX + dx).toFixed(1))
                    : undefined,
                labelY:
                  b.labelY !== undefined
                    ? Number((b.labelY + dy).toFixed(1))
                    : undefined,
              };
            })
            .filter((m): m is NonNullable<typeof m> => Boolean(m));
          if (moves.length > 0) {
            townConfig.runTransaction(
              {
                label:
                  moves.length === 1 && first
                    ? `Nudge ${first.name}`
                    : `Nudge ${moves.length} Objects`,
                icon: '↕️',
                focus: { x: moves[0].x, y: moves[0].y },
                coalesceKey: `nudge:${ids.join(',')}`,
                coalesceWindowMs: 550,
              },
              () => {
                townConfig.moveBuildingsBatch(moves, false);
              }
            );
            this.engine.invalidateBackgroundCanvas();
            this.notify();
          }
          return;
        }
      }

      // Toggle Grid with G
      if (e.key === 'g' || e.key === 'G') {
        this.toggleGrid();
        return;
      }

      // Delete or Backspace to delete selected buildings/props
      if (
        (e.key === 'Delete' || e.key === 'Backspace') &&
        this.state.selectedBuildingIds.size > 0
      ) {
        e.preventDefault();
        this.deleteSelected();
        return;
      }

      // Enter commits / selesai
      if (e.key === 'Enter' && this.state.selectedBuildingIds.size > 0) {
        e.preventDefault();
        this.applySelectedTransform();
        return;
      }

      // Q to Rotate Left (Hadap Kiri) on selected props or hovered/active stairs
      if (e.key === 'q' || e.key === 'Q') {
        if (this.state.selectedBuildingIds.size > 0) {
          e.preventDefault();
          this.rotateSelectedDirection('left');
          return;
        }
        if (this.rotateHoveredOrBrushStairs('left')) {
          e.preventDefault();
          return;
        }
      }

      // Open Shortcuts Cheat Sheet with ?
      if (e.key === '?' || (e.shiftKey && e.key === '/')) {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('town:editor-open-shortcuts'));
        return;
      }

      // Escape cancels changes (if any active selection) or deselects
      if (e.key === 'Escape') {
        if (this.state.selectedBuildingIds.size > 0) {
          e.preventDefault();
          this.cancelSelectedTransform();
          return;
        }
        this.state.selectedBuildingIds.clear();
        this.state.activeAlignmentGuides = [];
        this.notify();
      }
    });
  }

  // Render Editor Overlays on top of the town canvas
  public renderOverlay(ctx: CanvasRenderingContext2D) {
    if (!this.state.enabled || this.state.isPlaytesting) return;

    const map = this.engine.getMap();
    ctx.save();

    // 1. Collision Overlay
    if (this.state.showCollisionOverlay) {
      for (let y = 0; y < map.h; y++) {
        for (let x = 0; x < map.w; x++) {
          const isWalk = this.engine.isWalkable(x, y);
          ctx.fillStyle = isWalk
            ? 'rgba(34, 197, 94, 0.22)'
            : 'rgba(239, 68, 68, 0.35)';
          ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
        }
      }

      // Landmark door markers (Yellow) - synchronized dynamically with all buildings
      for (const b of townConfig.getBuildings()) {
        if (b.hidden || b.kind !== 'building') continue;
        const dTileX =
          b.doorX !== undefined ? b.doorX : b.x + Math.floor(b.w / 2);
        const dTileY = b.doorY !== undefined ? b.doorY : b.y + b.h;
        const dx = dTileX * TILE_SIZE;
        const dy = dTileY * TILE_SIZE;
        ctx.fillStyle = 'rgba(234, 179, 8, 0.85)';
        ctx.fillRect(dx + 2, dy + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        ctx.strokeStyle = '#ca8a04';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(dx + 2, dy + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        if (b.w >= 6) {
          // Double doors (left door tile)
          const d2x = (dTileX - 1) * TILE_SIZE;
          ctx.fillStyle = 'rgba(234, 179, 8, 0.85)';
          ctx.fillRect(d2x + 2, dy + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          ctx.strokeRect(d2x + 2, dy + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        }
      }

      // NPC Interaction Markers (Blue)
      if (map && map.npcs) {
        for (const npc of map.npcs) {
          const nx = npc.x * TILE_SIZE;
          const ny = npc.y * TILE_SIZE;
          ctx.fillStyle = 'rgba(59, 130, 246, 0.85)';
          ctx.fillRect(nx + 3, ny + 3, TILE_SIZE - 6, TILE_SIZE - 6);
        }
      }

      // Custom Collision Overrides (🛑 SOLID vs 🟢 WALKABLE)
      for (const [coord, override] of townConfig.getAllTileOverrides().entries()) {
        const [xs, ys] = coord.split(',');
        const ox = parseInt(xs, 10) * TILE_SIZE;
        const oy = parseInt(ys, 10) * TILE_SIZE;
        if (override === 'solid_override') {
          ctx.fillStyle = 'rgba(239, 68, 68, 0.55)';
          ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(ox + 1, oy + 1, TILE_SIZE - 2, TILE_SIZE - 2);
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 7px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🛑', ox + TILE_SIZE / 2, oy + TILE_SIZE / 2);
        } else if (override === 'walkable_override') {
          ctx.fillStyle = 'rgba(34, 197, 94, 0.55)';
          ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = '#22c55e';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(ox + 1, oy + 1, TILE_SIZE - 2, TILE_SIZE - 2);
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 7px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🟢', ox + TILE_SIZE / 2, oy + TILE_SIZE / 2);
        }
      }
    }

    // 1b. Visual Diff Map Overlay (Compared vs Canonical JSON)
    if (this.state.showDiffOverlay) {
      this.renderVisualDiffOverlay(ctx);
    }

    // 2. Grid Lines
    if (this.state.showGrid) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 4]);

      // Vertical lines
      for (let x = 0; x <= map.w; x++) {
        ctx.beginPath();
        ctx.moveTo(x * TILE_SIZE, 0);
        ctx.lineTo(x * TILE_SIZE, map.h * TILE_SIZE);
        ctx.stroke();
      }

      // Horizontal lines
      for (let y = 0; y <= map.h; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * TILE_SIZE);
        ctx.lineTo(map.w * TILE_SIZE, y * TILE_SIZE);
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }

    // 3. Smart Alignment Guidelines (Cyan Dashed Lines)
    if (this.state.activeAlignmentGuides.length > 0) {
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 4]);

      for (const guide of this.state.activeAlignmentGuides) {
        ctx.beginPath();
        if (guide.type === 'x') {
          const px = guide.val * TILE_SIZE;
          ctx.moveTo(px, 0);
          ctx.lineTo(px, map.h * TILE_SIZE);
        } else {
          const py = guide.val * TILE_SIZE;
          ctx.moveTo(0, py);
          ctx.lineTo(map.w * TILE_SIZE, py);
        }
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }

    // 3b. Smart Distance Ruler (Pill Badges with tile gap measurement)
    if (
      this.state.activeDistanceRulers &&
      this.state.activeDistanceRulers.length > 0
    ) {
      for (const ruler of this.state.activeDistanceRulers) {
        const x1 = ruler.p1.x * TILE_SIZE;
        const y1 = ruler.p1.y * TILE_SIZE;
        const x2 = ruler.p2.x * TILE_SIZE;
        const y2 = ruler.p2.y * TILE_SIZE;

        ctx.strokeStyle = '#06b6d4';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        if (ruler.axis === 'x') {
          ctx.moveTo(x1, y1 - 4);
          ctx.lineTo(x1, y1 + 4);
          ctx.moveTo(x2, y2 - 4);
          ctx.lineTo(x2, y2 + 4);
        } else {
          ctx.moveTo(x1 - 4, y1);
          ctx.lineTo(x1 + 4, y1);
          ctx.moveTo(x2 - 4, y2);
          ctx.lineTo(x2 + 4, y2);
        }
        ctx.stroke();

        const midX = (x1 + x2) / 2;
        const midY = (y1 + y2) / 2;
        const text =
          ruler.axis === 'x'
            ? `↔ ${ruler.dist} tiles`
            : `↕ ${ruler.dist} tiles`;
        ctx.font = 'bold 8px monospace';
        const tw = ctx.measureText(text).width + 8;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.beginPath();
        ctx.roundRect(midX - tw / 2, midY - 7, tw, 14, 3);
        ctx.fill();
        ctx.strokeStyle = '#06b6d4';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, midX, midY);
      }
    }

    // 4. Marquee Drag Box
    if (
      this.state.isMarqueeDragging &&
      this.state.marqueeStartTile &&
      this.state.marqueeCurrentTile
    ) {
      const minX = Math.min(
        this.state.marqueeStartTile.x,
        this.state.marqueeCurrentTile.x
      );
      const maxX = Math.max(
        this.state.marqueeStartTile.x,
        this.state.marqueeCurrentTile.x
      );
      const minY = Math.min(
        this.state.marqueeStartTile.y,
        this.state.marqueeCurrentTile.y
      );
      const maxY = Math.max(
        this.state.marqueeStartTile.y,
        this.state.marqueeCurrentTile.y
      );

      const mx = minX * TILE_SIZE;
      const my = minY * TILE_SIZE;
      const mw = (maxX - minX + 1) * TILE_SIZE;
      const mh = (maxY - minY + 1) * TILE_SIZE;

      ctx.fillStyle = 'rgba(6, 182, 212, 0.15)';
      ctx.fillRect(mx, my, mw, mh);
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.strokeRect(mx, my, mw, mh);
      ctx.setLineDash([]);
    }

    // 5. Live Shape Ghost Preview (Line or Rect)
    if (this.state.shapeStartTile && this.state.shapeCurrentTile) {
      let previewPoints: { x: number; y: number }[] = [];
      if (this.state.tool === 'line') {
        previewPoints = getBresenhamLine(
          this.state.shapeStartTile.x,
          this.state.shapeStartTile.y,
          this.state.shapeCurrentTile.x,
          this.state.shapeCurrentTile.y,
          map.w,
          map.h
        );
      } else if (this.state.tool === 'rect') {
        previewPoints = getRectPoints(
          this.state.shapeStartTile.x,
          this.state.shapeStartTile.y,
          this.state.shapeCurrentTile.x,
          this.state.shapeCurrentTile.y,
          map.w,
          map.h
        );
      }

      ctx.fillStyle = 'rgba(56, 189, 248, 0.4)';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1;
      for (const p of previewPoints) {
        ctx.fillRect(p.x * TILE_SIZE, p.y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
        ctx.strokeRect(p.x * TILE_SIZE, p.y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      }

      // On-Canvas Shape Dimension Telemetry Badge
      const wTiles = Math.abs(this.state.shapeCurrentTile.x - this.state.shapeStartTile.x) + 1;
      const hTiles = Math.abs(this.state.shapeCurrentTile.y - this.state.shapeStartTile.y) + 1;
      const dimLabel =
        this.state.tool === 'line'
          ? `📏 Length: ${previewPoints.length} tiles`
          : `⬛ ${wTiles} × ${hTiles} (${previewPoints.length} tiles)`;
      const cx = (this.state.shapeCurrentTile.x + 1) * TILE_SIZE + 4;
      const cy = Math.max(12, this.state.shapeCurrentTile.y * TILE_SIZE - 8);
      ctx.font = 'bold 8px monospace';
      const dtw = ctx.measureText(dimLabel).width + 10;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.beginPath();
      ctx.roundRect(cx, cy - 7, dtw, 15, 3);
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#e0f2fe';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(dimLabel, cx + 5, cy + 0.5);
    }

    // 6. Hover Tile / Multi-Tile Brush Footprint Highlight
    if (
      this.state.hoverTile &&
      !this.state.isDraggingBuilding &&
      !this.state.shapeStartTile
    ) {
      const isBrushLike =
        this.state.tool === 'brush' || this.state.tool === 'erase';
      const footprint = isBrushLike
        ? getBrushFootprint(
          this.state.hoverTile.x,
          this.state.hoverTile.y,
          this.state.brushSize,
          map.w,
          map.h
        )
        : [this.state.hoverTile];

      const isErase = this.state.tool === 'erase';
      const fillColor = isErase
        ? 'rgba(239, 68, 68, 0.35)'
        : 'rgba(56, 189, 248, 0.35)';
      const strokeColor = isErase ? '#ef4444' : '#38bdf8';

      for (const fp of footprint) {
        const hx = fp.x * TILE_SIZE;
        const hy = fp.y * TILE_SIZE;
        ctx.fillStyle = fillColor;
        ctx.fillRect(hx, hy, TILE_SIZE, TILE_SIZE);
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 1.2;
        ctx.strokeRect(hx, hy, TILE_SIZE, TILE_SIZE);
      }
    }

    // 6b. Delete Object Tool Hover Highlight
    if (this.state.tool === 'delete_object' && this.state.hoverTile) {
      const hTile = this.state.hoverTile;
      const hoveredBuilding = townConfig.getBuildings().find(
        (b) =>
          hTile.x >= b.x &&
          hTile.x < b.x + b.w &&
          hTile.y >= b.y &&
          hTile.y < b.y + b.h
      );
      if (hoveredBuilding) {
        const bx = hoveredBuilding.x * TILE_SIZE;
        const by = hoveredBuilding.y * TILE_SIZE;
        const bw = hoveredBuilding.w * TILE_SIZE;
        const bh = hoveredBuilding.h * TILE_SIZE;

        ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 3]);
        ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
        ctx.setLineDash([]);

        const badgeW = Math.max(70, hoveredBuilding.name.length * 6 + 18);
        const badgeH = 15;
        const badgeX = bx + bw / 2 - badgeW / 2;
        const badgeY = by - 18;
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 3);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`🗑️ Delete: ${hoveredBuilding.name}`, bx + bw / 2, badgeY + badgeH / 2);
      } else {
        const curOverride = townConfig.getTileOverride(hTile.x, hTile.y);
        const map = this.engine.getMap();
        const baseVal =
          hTile.x >= 0 && hTile.x < map.w && hTile.y >= 0 && hTile.y < map.h
            ? map.ground[hTile.y * map.w + hTile.x]
            : Tile.GRASS;

        if (curOverride === 'fence' || curOverride === 'fence_water' || (!curOverride && baseVal === Tile.FENCE)) {
          const bx = hTile.x * TILE_SIZE;
          const by = hTile.y * TILE_SIZE;
          ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
          ctx.fillRect(bx, by, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(bx + 0.5, by + 0.5, TILE_SIZE - 1, TILE_SIZE - 1);

          const badgeW = 66;
          const badgeH = 14;
          const badgeX = bx + TILE_SIZE / 2 - badgeW / 2;
          const badgeY = by - 16;
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 3);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 8px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🗑️ Del Fence', bx + TILE_SIZE / 2, badgeY + badgeH / 2);
        }
      }
    }

    // 7. Highlight All Buildings with subtle borders & Golden selection outline
    const buildings = townConfig.getBuildings();
    for (const b of buildings) {
      const isSelected = this.state.selectedBuildingIds.has(b.id);
      const bx = b.x * TILE_SIZE;
      const by = b.y * TILE_SIZE;
      const bw = b.w * TILE_SIZE;
      const bh = b.h * TILE_SIZE;

      if (isSelected) {
        // Glowing gold dashed selection outline
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([4, 3]);
        ctx.strokeRect(bx - 2, by - 2, bw + 4, bh + 4);
        ctx.setLineDash([]);

        // Corner handles
        ctx.fillStyle = '#f59e0b';
        const hs = 4;
        ctx.fillRect(bx - 2 - hs / 2, by - 2 - hs / 2, hs, hs);
        ctx.fillRect(bx + bw + 2 - hs / 2, by - 2 - hs / 2, hs, hs);
        ctx.fillRect(bx - 2 - hs / 2, by + bh + 2 - hs / 2, hs, hs);
        ctx.fillRect(bx + bw + 2 - hs / 2, by + bh + 2 - hs / 2, hs, hs);

        // Building Info Badge
        ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
        ctx.beginPath();
        const badgeWidth = Math.max(bw, 130);
        ctx.roundRect(bx, by - 16, badgeWidth, 14, 3);
        ctx.fill();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        const orientLabel =
          b.orientation === 'W'
            ? ' ⬅️ Left'
            : b.orientation === 'E'
              ? ' ➡️ Right'
              : b.orientation === 'S'
                ? ' ⬇️ Front'
                : b.orientation === 'N'
                  ? ' ⬆️ Back'
                  : '';
        const orientStr = b.orientation ? ` [${b.orientation}${orientLabel}]` : '';
        const zStr = b.zIndex ? ` (Z:${b.zIndex})` : '';
        ctx.fillText(
          `📍 ${b.name}: (${b.x}, ${b.y})${orientStr}${zStr}`,
          bx + 4,
          by - 9
        );

        // Direction facing pointer on selection box
        const orient = b.orientation || 'N';
        ctx.fillStyle = '#38bdf8';
        if (orient === 'W') {
          ctx.beginPath();
          ctx.moveTo(bx - 3, by + bh / 2);
          ctx.lineTo(bx + 4, by + bh / 2 - 4);
          ctx.lineTo(bx + 4, by + bh / 2 + 4);
          ctx.closePath();
          ctx.fill();
        } else if (orient === 'E') {
          ctx.beginPath();
          ctx.moveTo(bx + bw + 3, by + bh / 2);
          ctx.lineTo(bx + bw - 4, by + bh / 2 - 4);
          ctx.lineTo(bx + bw - 4, by + bh / 2 + 4);
          ctx.closePath();
          ctx.fill();
        } else if (orient === 'N') {
          ctx.beginPath();
          ctx.moveTo(bx + bw / 2, by - 3);
          ctx.lineTo(bx + bw / 2 - 4, by + 4);
          ctx.lineTo(bx + bw / 2 + 4, by + 4);
          ctx.closePath();
          ctx.fill();
        } else if (orient === 'S') {
          ctx.beginPath();
          ctx.moveTo(bx + bw / 2, by + bh + 3);
          ctx.lineTo(bx + bw / 2 - 4, by + bh - 4);
          ctx.lineTo(bx + bw / 2 + 4, by + bh - 4);
          ctx.closePath();
          ctx.fill();
        }
      } else {
        const isHovered =
          this.state.hoverTile &&
          this.state.hoverTile.x >= b.x &&
          this.state.hoverTile.x < b.x + b.w &&
          this.state.hoverTile.y >= b.y &&
          this.state.hoverTile.y < b.y + b.h;

        if (b.kind === 'building' || isHovered) {
          ctx.strokeStyle = isHovered
            ? 'rgba(56, 189, 248, 0.75)'
            : 'rgba(148, 163, 184, 0.45)';
          ctx.lineWidth = isHovered ? 1.5 : 1;
          ctx.strokeRect(bx, by, bw, bh);
        } else {
          ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
          ctx.fillRect(bx, by, 2, 2);
          ctx.fillRect(bx + bw - 2, by, 2, 2);
          ctx.fillRect(bx, by + bh - 2, 2, 2);
          ctx.fillRect(bx + bw - 2, by + bh - 2, 2, 2);
        }
      }

      // Lock Badge (🔒) on locked objects
      if (b.locked) {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.9)';
        ctx.beginPath();
        ctx.roundRect(bx + bw - 16, by - 4, 14, 14, 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = '8px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🔒', bx + bw - 9, by + 3);
      }
    }

    // 7b. Draggable Sub-Pins (🟣 Label Pin & 🟡 Door Pin) for selected building
    if (this.state.selectedBuildingIds.size === 1) {
      const selId = this.state.selectedBuildingIds.values().next().value;
      const selB = selId ? townConfig.getBuilding(selId) : null;
      if (selB && !selB.locked) {
        const bx = selB.x * TILE_SIZE;
        const by = selB.y * TILE_SIZE;
        const bw = selB.w * TILE_SIZE;
        const bh = selB.h * TILE_SIZE;

        // 🟣 Label Pin
        const hasCustomLabel =
          selB.labelX !== undefined &&
          (selB.w <= 1 || Math.abs(selB.labelX - selB.x) > 0.1);
        const lX =
          (hasCustomLabel
            ? selB.labelX!
            : selB.x + selB.w / 2) * TILE_SIZE;
        const lY =
          (hasCustomLabel && selB.labelY !== undefined
            ? selB.labelY
            : selB.y) * TILE_SIZE;

        ctx.strokeStyle = '#a855f7';
        ctx.lineWidth = 1.4;
        ctx.setLineDash([3, 2]);
        ctx.beginPath();
        ctx.moveTo(bx + bw / 2, by);
        ctx.lineTo(lX, lY);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#a855f7';
        ctx.beginPath();
        ctx.arc(lX, lY, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.beginPath();
        ctx.roundRect(lX - 22, lY - 18, 44, 12, 2);
        ctx.fill();
        ctx.strokeStyle = '#a855f7';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = '#f3e8ff';
        ctx.font = 'bold 7px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🟣 Label', lX, lY - 12);

        // 🟡 Door Pin
        const dTileX =
          selB.doorX !== undefined
            ? selB.doorX
            : selB.x + Math.floor(selB.w / 2);
        const dTileY = selB.doorY !== undefined ? selB.doorY : selB.y + selB.h;
        const dX = dTileX * TILE_SIZE + TILE_SIZE / 2;
        const dY = dTileY * TILE_SIZE + TILE_SIZE / 2;

        ctx.strokeStyle = '#eab308';
        ctx.lineWidth = 1.4;
        ctx.setLineDash([3, 2]);
        ctx.beginPath();
        ctx.moveTo(bx + bw / 2, by + bh);
        ctx.lineTo(dX, dY);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#eab308';
        ctx.beginPath();
        ctx.arc(dX, dY, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.beginPath();
        ctx.roundRect(dX - 22, dY + 8, 44, 12, 2);
        ctx.fill();
        ctx.strokeStyle = '#eab308';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.font = 'bold 7px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🟡 Door', dX, dY + 14);
      }
    }

    // 7c. Reachability Validation Warnings (Pulsing Red Rings)
    if (this.unreachableTargets && this.unreachableTargets.length > 0) {
      const pulse = 9 + Math.sin(Date.now() * 0.007) * 3;
      for (const target of this.unreachableTargets) {
        const tx = target.x * TILE_SIZE + TILE_SIZE / 2;
        const ty = target.y * TILE_SIZE + TILE_SIZE / 2;

        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(tx, ty, pulse, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = 'rgba(239, 68, 68, 0.92)';
        const text = `⚠️ ${target.name}`;
        ctx.font = 'bold 7.5px monospace';
        const tw = ctx.measureText(text).width + 8;
        ctx.beginPath();
        ctx.roundRect(tx - tw / 2, ty - 20, tw, 13, 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, tx, ty - 13);
      }
    }

    // 7d. Continuous Stamp Preview Ghost (transparent sprite + green/red collision indicator)
    if (this.state.tool === 'stamp' && this.state.stampTemplateId && this.state.hoverTile) {
      const tpl = SPAWNABLE_TEMPLATES.find((t) => t.id === this.state.stampTemplateId);
      if (tpl) {
        const sx = this.state.hoverTile.x * TILE_SIZE;
        const sy = this.state.hoverTile.y * TILE_SIZE;
        const sw = tpl.w * TILE_SIZE;
        const sh = tpl.h * TILE_SIZE;
        const isValid = this.isStampFootprintValid(tpl, this.state.hoverTile.x, this.state.hoverTile.y);

        ctx.save();
        ctx.globalAlpha = isValid ? 0.72 : 0.45;
        if (this.state.stampFlipped) {
          ctx.translate(sx + sw / 2, 0);
          ctx.scale(-1, 1);
          ctx.translate(-(sx + sw / 2), 0);
        }
        let drewArt = false;
        if (tpl.kind === 'digimon' && tpl.subType) {
          const sprites = requestDigimonSprites(tpl.subType, () => this.engine.wake(), 'overworld');
          const frame = sprites?.overworld?.[0];
          if (frame) {
            const entry = getDigimonById(tpl.subType);
            const targetH = Math.round((entry?.overworldTargetHeight || 35) * DIGIMON_OVERWORLD_SCALE);
            const scale = targetH / frame.height;
            const dw = Math.round(frame.width * scale);
            const dh = Math.round(frame.height * scale);
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(frame.canvas, sx + Math.round((sw - dw) / 2), sy + sh - dh, dw, dh);
            drewArt = true;
          }
        } else if (tpl.kind === 'npc' && isCharacterNpcId(tpl.subType)) {
          drewArt = drawNpcCharacterOverworld(
            ctx,
            tpl.subType,
            this.state.stampFlipped ? 'right' : 'down',
            0,
            sx,
            sy,
            1,
            false,
            () => this.engine.wake()
          );
        } else {
          const drawFn = getLazyDrawTemplateArtwork(() => this.engine.wake());
          if (drawFn) {
            drewArt = drawFn(ctx, tpl, sx, sy);
          }
        }
        ctx.restore();

        ctx.fillStyle = isValid ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.28)';
        ctx.fillRect(sx, sy, sw, sh);

        ctx.strokeStyle = isValid ? '#22c55e' : '#ef4444';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 3]);
        ctx.strokeRect(sx, sy, sw, sh);
        ctx.setLineDash([]);

        if (!drewArt) {
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 10px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(tpl.icon, sx + sw / 2, sy + sh / 2);
        }

        const pillText = isValid
          ? this.state.stampFlipped
            ? '✓ Stamp ⇄ W (R: Flip)'
            : '✓ Stamp (R: Flip)'
          : '⚠ Blocked';
        ctx.font = 'bold 6.5px monospace';
        const pillW = ctx.measureText(pillText).width + 8;
        const pillX = sx + sw / 2 - pillW / 2;
        const pillY = sy - 11;
        ctx.fillStyle = isValid ? 'rgba(20, 83, 45, 0.9)' : 'rgba(127, 29, 29, 0.92)';
        ctx.beginPath();
        ctx.roundRect(pillX, pillY, pillW, 10, 2);
        ctx.fill();
        ctx.fillStyle = isValid ? '#bbf7d0' : '#fecaca';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(pillText, sx + sw / 2, pillY + 5);
      }
    }

    // 7e. Scatter Brush Radius Preview
    if (this.state.tool === 'scatter' && this.state.scatterTemplateIds.length > 0 && this.state.hoverTile) {
      const cx = (this.state.hoverTile.x + 0.5) * TILE_SIZE;
      const cy = (this.state.hoverTile.y + 0.5) * TILE_SIZE;
      const radPx = (this.state.scatterRadius + 0.5) * TILE_SIZE;

      ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
      ctx.beginPath();
      ctx.arc(cx, cy, radPx, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(cx, cy, radPx, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      const pillText = `🎲 Scatter Brush (${this.state.scatterTemplateIds.length} types · R${this.state.scatterRadius})`;
      ctx.font = 'bold 6.5px monospace';
      const pillW = ctx.measureText(pillText).width + 8;
      const pillX = cx - pillW / 2;
      const pillY = cy - radPx - 12;
      ctx.fillStyle = 'rgba(6, 78, 59, 0.92)';
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, pillW, 10, 2);
      ctx.fill();
      ctx.fillStyle = '#a7f3d0';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pillText, cx, pillY + 5);
    }

    // 8. Cursor Tile Coordinate Tooltip
    if (this.state.hoverTile) {
      const hx = this.state.hoverTile.x * TILE_SIZE;
      const hy = this.state.hoverTile.y * TILE_SIZE;

      ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
      ctx.beginPath();
      ctx.roundRect(hx + TILE_SIZE + 4, hy - 8, 48, 13, 2);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 7px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        `${this.state.hoverTile.x}, ${this.state.hoverTile.y}`,
        hx + TILE_SIZE + 28,
        hy - 1
      );
    }

    ctx.restore();
  }

  private drawDiffPill(
    ctx: CanvasRenderingContext2D,
    cx: number,
    y: number,
    text: string,
    bg: string,
    fg: string
  ) {
    ctx.font = 'bold 6.5px monospace';
    const w = ctx.measureText(text).width + 6;
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(cx - w / 2, y, w, 10, 2);
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, y + 5);
  }

  private renderVisualDiffOverlay(ctx: CanvasRenderingContext2D) {
    const diff = townConfig.getVisualDiffDetails();

    // Changed custom tiles
    for (const t of diff.changedTiles) {
      const tx = t.x * TILE_SIZE;
      const ty = t.y * TILE_SIZE;
      const stroke = t.kind === 'added' ? '#a855f7' : t.kind === 'removed' ? '#f43f5e' : '#2dd4bf';
      const fill =
        t.kind === 'added'
          ? 'rgba(168, 85, 247, 0.28)'
          : t.kind === 'removed'
            ? 'rgba(244, 63, 94, 0.25)'
            : 'rgba(45, 212, 191, 0.28)';
      ctx.fillStyle = fill;
      ctx.fillRect(tx + 1, ty + 1, TILE_SIZE - 2, TILE_SIZE - 2);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(tx + 1, ty + 1, TILE_SIZE - 2, TILE_SIZE - 2);
    }

    // Removed canonical objects (translucent red ghost box)
    for (const rem of diff.removedBuildings) {
      const rx = rem.x * TILE_SIZE;
      const ry = rem.y * TILE_SIZE;
      const rw = (rem.w || 1) * TILE_SIZE;
      const rh = (rem.h || 1) * TILE_SIZE;
      ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
      ctx.fillRect(rx, ry, rw, rh);
      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(rx + 0.5, ry + 0.5, rw - 1, rh - 1);
      ctx.restore();
      this.drawDiffPill(ctx, rx + rw / 2, ry - 11, `-DEL ${rem.name}`, 'rgba(127, 29, 29, 0.92)', '#fecaca');
    }

    // Modified / moved objects (amber highlight + dashed origin connector)
    for (const mod of diff.modifiedBuildings) {
      const b = mod.current;
      const bx = b.x * TILE_SIZE;
      const by = b.y * TILE_SIZE;
      const bw = (b.w || 1) * TILE_SIZE;
      const bh = (b.h || 1) * TILE_SIZE;

      if (mod.origX !== b.x || mod.origY !== b.y) {
        const ox = mod.origX * TILE_SIZE;
        const oy = mod.origY * TILE_SIZE;
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(ox + 1, oy + 1, bw - 2, bh - 2);
        ctx.beginPath();
        ctx.moveTo(ox + bw / 2, oy + bh / 2);
        ctx.lineTo(bx + bw / 2, by + bh / 2);
        ctx.stroke();
        ctx.restore();
      }

      ctx.fillStyle = 'rgba(245, 158, 11, 0.22)';
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
      this.drawDiffPill(ctx, bx + bw / 2, by - 11, '~EDIT', 'rgba(120, 53, 15, 0.92)', '#fde68a');
    }

    // Newly added objects (emerald glow)
    for (const add of diff.addedBuildings) {
      const ax = add.x * TILE_SIZE;
      const ay = add.y * TILE_SIZE;
      const aw = (add.w || 1) * TILE_SIZE;
      const ah = (add.h || 1) * TILE_SIZE;
      ctx.fillStyle = 'rgba(16, 185, 129, 0.24)';
      ctx.fillRect(ax, ay, aw, ah);
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(ax + 0.5, ay + 0.5, aw - 1, ah - 1);
      this.drawDiffPill(ctx, ax + aw / 2, ay - 11, '+NEW', 'rgba(6, 78, 59, 0.92)', '#a7f3d0');
    }
  }
}
