import type { TownEngine } from '../TownEngine';
import { TILE_SIZE, drawCharacter } from '../sprites';
import {
  HOME_COLS,
  HOME_ROWS,
  HOME2F_COLS,
  HOME2F_ROWS,
  renderHomeFloor,
  renderHomeWalls,
  renderHomeProps,
  renderHome2FFloor,
  renderHome2FWalls,
  renderHome2FProps,
  renderHomeAnimations,
} from '../homeScene';
import { DEV_COLS, DEV_ROWS, createDevBackgroundCanvas, renderDevAnimations } from '../devScene';
import { LAB_COLS, LAB_ROWS, LAB_FRAME_BG, createLabBackgroundCanvas, renderLabAnimations } from '../labScene';
import { ARCADE_COLS, ARCADE_ROWS, createArcadeBackgroundCanvas, renderArcadeAnimations } from '../arcadeScene';
import { RECEPTION_COLS, RECEPTION_ROWS, RECEPTION_FRAME_BG, createReceptionBackgroundCanvas, renderReceptionAnimations } from '../receptionScene';
import { MART_COLS, MART_ROWS, MART_FRAME_BG, createMartBackgroundCanvas, renderMartAnimations } from '../martScene';
import { TOWER_COLS, TOWER_ROWS, TOWER_FRAME_BG, createTowerBackgroundCanvas, renderTowerAnimations } from '../towerScene';
import {
  TOWER_LOUNGE_COLS,
  TOWER_LOUNGE_ROWS,
  TOWER_LOUNGE_FRAME_BG,
  createTowerLoungeBackgroundCanvas,
  renderTowerLoungeAnimations,
} from '../towerLoungeScene';
import { CAFE_COLS, CAFE_ROWS, CAFE_FRAME_BG, createCafeBackgroundCanvas, renderCafeAnimations } from '../cafeScene';
import { ARENA_COLS, ARENA_ROWS, createArenaBackgroundCanvas, renderArenaAnimations } from '../arenaScene';
import { GARDEN_COLS, GARDEN_ROWS, GARDEN_FRAME_BG, createGardenBackgroundCanvas, renderGardenAnimations } from '../gardenScene';
import { CONTEST_COLS, CONTEST_ROWS, CONTEST_FRAME_BG, createContestBackgroundCanvas, renderContestAnimations } from '../contestScene';
import { NEIGHBOUR_COLS, NEIGHBOUR_ROWS, createNeighbourBackgroundCanvas, renderNeighbourAnimations } from '../neighbourScene';
import { LIGHTHOUSE_COLS, LIGHTHOUSE_ROWS, LIGHTHOUSE_FRAME_BG, createLighthouseBackgroundCanvas, renderLighthouseAnimations } from '../lighthouseScene';
import { BOATHOUSE_COLS, BOATHOUSE_ROWS, BOATHOUSE_FRAME_BG, createBoathouseBackgroundCanvas, renderBoathouseAnimations } from '../boathouseScene';
import { EMBER_FORGE_COLS, EMBER_FORGE_ROWS, EMBER_FORGE_FRAME_BG, createEmberForgeBackgroundCanvas, drawEmberForgeDynamic } from '../emberForgeScene';
import { SHRINE_COLS, SHRINE_ROWS, SHRINE_FRAME_BG, createShrineBackgroundCanvas, drawShrineDynamic } from '../shrineScene';
import { SPEAR_PILLAR_COLS, SPEAR_PILLAR_ROWS, SPEAR_PILLAR_FRAME_BG, createSpearPillarBackgroundCanvas, drawSpearPillarDynamic } from '../spearPillarScene';
import { WHIRL_ISLES_COLS, WHIRL_ISLES_ROWS, WHIRL_ISLES_FRAME_BG, createWhirlIslesBackgroundCanvas, drawWhirlIslesDynamic } from '../whirlIslesScene';
import { SURF_SHACK_COLS, SURF_SHACK_ROWS, SURF_SHACK_FRAME_BG, createSurfShackBackgroundCanvas, drawSurfShackDynamic } from '../surfShackScene';
import {
  CATHEDRAL_COLS,
  CATHEDRAL_ROWS,
  CATHEDRAL_FRAME_BG,
  renderCathedralScene,
  renderCathedralOverhead,
} from '../cathedralScene';
import {
  FORGE_COLS,
  FORGE_ROWS,
  FORGE_FRAME_BG,
  renderForgeScene,
  renderForgeOverhead,
} from '../forgeScene';
import {
  MANOR_COLS,
  MANOR_ROWS,
  MANOR_FRAME_BG,
  renderManorScene,
  renderManorOverhead,
} from '../manorScene';
import {
  VAULT_COLS,
  VAULT_ROWS,
  VAULT_FRAME_BG,
  renderVaultScene,
  renderVaultOverhead,
} from '../vaultScene';
import { getKingdomInteriorConfig, isKingdomInteriorScene } from '../kingdom/kingdomInteriorsRegistry';
import { getHarbourInteriorConfig, isHarbourInteriorScene } from '../harbour/harbourInteriorsRegistry';
import { getSkyInteriorConfig, isSkyInteriorScene } from '../sky/skyInteriorsRegistry';
import { getDigiInteriorConfig, isDigiInteriorScene } from '../digi/digiInteriorsRegistry';

const ROOM_DIMENSIONS: Record<string, { cols: number; rows: number }> = {
  home: { cols: HOME_COLS, rows: HOME_ROWS },
  dev: { cols: DEV_COLS, rows: DEV_ROWS },
  lab: { cols: LAB_COLS, rows: LAB_ROWS },
  arcade: { cols: ARCADE_COLS, rows: ARCADE_ROWS },
  reception: { cols: RECEPTION_COLS, rows: RECEPTION_ROWS },
  mart: { cols: MART_COLS, rows: MART_ROWS },
  tower: { cols: TOWER_COLS, rows: TOWER_ROWS },
  cafe: { cols: CAFE_COLS, rows: CAFE_ROWS },
  arena: { cols: ARENA_COLS, rows: ARENA_ROWS },
  garden: { cols: GARDEN_COLS, rows: GARDEN_ROWS },
  contest: { cols: CONTEST_COLS, rows: CONTEST_ROWS },
  neighbour: { cols: NEIGHBOUR_COLS, rows: NEIGHBOUR_ROWS },
  lighthouse: { cols: LIGHTHOUSE_COLS, rows: LIGHTHOUSE_ROWS },
  boathouse: { cols: BOATHOUSE_COLS, rows: BOATHOUSE_ROWS },
  forge: { cols: EMBER_FORGE_COLS, rows: EMBER_FORGE_ROWS },
  shrine: { cols: SHRINE_COLS, rows: SHRINE_ROWS },
  'spear-pillar': { cols: SPEAR_PILLAR_COLS, rows: SPEAR_PILLAR_ROWS },
  'whirl-isles': { cols: WHIRL_ISLES_COLS, rows: WHIRL_ISLES_ROWS },
  'surf-shack': { cols: SURF_SHACK_COLS, rows: SURF_SHACK_ROWS },
};

function isCastleStyleInterior(scene: string): boolean {
  return (
    isKingdomInteriorScene(scene) ||
    isHarbourInteriorScene(scene) ||
    isSkyInteriorScene(scene) ||
    isDigiInteriorScene(scene)
  );
}

function applyScrollingZoom(
  engine: TownEngine,
  dpr: number,
  cols: number,
  rows: number,
  targetTilesWide: number,
  minDprMult: number,
): boolean {
  const targetW = targetTilesWide * TILE_SIZE;
  const zoomW = engine.canvas.width / targetW;
  engine.defaultZoom = Math.max(zoomW, minDprMult * dpr);
  const viewW = engine.canvas.width / engine.defaultZoom;
  const viewH = engine.canvas.height / engine.defaultZoom;
  const mapW = cols * TILE_SIZE;
  const mapH = rows * TILE_SIZE;
  const px = (engine.playerPos.x + 0.5) * TILE_SIZE;
  const py = (engine.playerPos.y + 0.5) * TILE_SIZE;
  engine.cameraX = mapW <= viewW ? mapW / 2 : Math.max(viewW / 2, Math.min(mapW - viewW / 2, px));
  engine.cameraY = mapH <= viewH ? mapH / 2 : Math.max(viewH / 2, Math.min(mapH - viewH / 2, py));
  return true;
}

/**
 * Computes defaultZoom and centered camera position for any interior room during resize.
 * Returns true if `engine.currentScene` is an interior scene.
 */
export function applyInteriorResizeZoom(engine: TownEngine, dpr: number): boolean {
  const scene = engine.currentScene;
  const std =
    scene === 'tower' && engine.towerRoom === 'lounge'
      ? { cols: TOWER_LOUNGE_COLS, rows: TOWER_LOUNGE_ROWS }
      : ROOM_DIMENSIONS[scene];
  if (std) {
    const targetW = std.cols * TILE_SIZE * 1.05;
    const targetH = std.rows * TILE_SIZE * 1.05;
    const zoomW = engine.canvas.width / targetW;
    const zoomH = engine.canvas.height / targetH;
    engine.defaultZoom = Math.max(Math.min(zoomW, zoomH), 1.8 * dpr);
    engine.cameraX = (std.cols * TILE_SIZE) / 2;
    engine.cameraY = (std.rows * TILE_SIZE) / 2;
    return true;
  }

  const digiCfg = isDigiInteriorScene(scene) ? getDigiInteriorConfig(scene) : undefined;
  if (digiCfg) {
    if (digiCfg.scrolling) {
      const targetW = 17 * TILE_SIZE;
      const zoomW = engine.canvas.width / targetW;
      engine.defaultZoom = Math.max(zoomW, 2.1 * dpr);
      const viewW = engine.canvas.width / engine.defaultZoom;
      const viewH = engine.canvas.height / engine.defaultZoom;
      const mapW = digiCfg.cols * TILE_SIZE;
      const mapH = digiCfg.rows * TILE_SIZE;
      const px = (engine.playerPos.x + 0.5) * TILE_SIZE;
      const py = (engine.playerPos.y + 0.5) * TILE_SIZE;
      engine.cameraX = mapW <= viewW ? mapW / 2 : Math.max(viewW / 2, Math.min(mapW - viewW / 2, px));
      engine.cameraY = mapH <= viewH ? mapH / 2 : Math.max(viewH / 2, Math.min(mapH - viewH / 2, py));
      return true;
    }
    const targetW = digiCfg.cols * TILE_SIZE * 1.07;
    const targetH = digiCfg.rows * TILE_SIZE * 1.07;
    const zoomW = engine.canvas.width / targetW;
    const zoomH = engine.canvas.height / targetH;
    engine.defaultZoom = Math.max(Math.min(zoomW, zoomH), 1.8 * dpr);
    engine.cameraX = (digiCfg.cols * TILE_SIZE) / 2;
    engine.cameraY = (digiCfg.rows * TILE_SIZE) / 2;
    return true;
  }

  const skyZoomCfg = isSkyInteriorScene(scene) ? getSkyInteriorConfig(scene) : undefined;
  if (skyZoomCfg?.scrolling) {
    return applyScrollingZoom(engine, dpr, skyZoomCfg.cols, skyZoomCfg.rows, 18, 2.0);
  }

  const kingdomZoomCfg = isKingdomInteriorScene(scene) ? getKingdomInteriorConfig(scene) : undefined;
  if (kingdomZoomCfg?.scrolling) {
    return applyScrollingZoom(engine, dpr, kingdomZoomCfg.cols, kingdomZoomCfg.rows, 19, 1.9);
  }

  if (scene === 'dark-cathedral') {
    const targetW = 18 * TILE_SIZE;
    const zoomW = engine.canvas.width / targetW;
    engine.defaultZoom = Math.max(zoomW, 2.0 * dpr);
    const viewW = engine.canvas.width / engine.defaultZoom;
    const viewH = engine.canvas.height / engine.defaultZoom;
    const mapW = CATHEDRAL_COLS * TILE_SIZE;
    const mapH = CATHEDRAL_ROWS * TILE_SIZE;
    const px = (engine.playerPos.x + 0.5) * TILE_SIZE;
    const py = (engine.playerPos.y + 0.5) * TILE_SIZE;
    engine.cameraX = mapW <= viewW ? mapW / 2 : Math.max(viewW / 2, Math.min(mapW - viewW / 2, px));
    engine.cameraY = mapH <= viewH ? mapH / 2 : Math.max(viewH / 2, Math.min(mapH - viewH / 2, py));
    return true;
  }

  if (scene === 'dark-manor') {
    const targetW = 18 * TILE_SIZE;
    const zoomW = engine.canvas.width / targetW;
    engine.defaultZoom = Math.max(zoomW, 2.0 * dpr);
    const viewW = engine.canvas.width / engine.defaultZoom;
    const viewH = engine.canvas.height / engine.defaultZoom;
    const mapW = MANOR_COLS * TILE_SIZE;
    const mapH = MANOR_ROWS * TILE_SIZE;
    const px = (engine.playerPos.x + 0.5) * TILE_SIZE;
    const py = (engine.playerPos.y + 0.5) * TILE_SIZE;
    engine.cameraX = mapW <= viewW ? mapW / 2 : Math.max(viewW / 2, Math.min(mapW - viewW / 2, px));
    engine.cameraY = mapH <= viewH ? mapH / 2 : Math.max(viewH / 2, Math.min(mapH - viewH / 2, py));
    return true;
  }

  if (scene === 'dark-vault') {
    const targetW = 18 * TILE_SIZE;
    const zoomW = engine.canvas.width / targetW;
    engine.defaultZoom = Math.max(zoomW, 2.0 * dpr);
    const viewW = engine.canvas.width / engine.defaultZoom;
    const viewH = engine.canvas.height / engine.defaultZoom;
    const mapW = VAULT_COLS * TILE_SIZE;
    const mapH = VAULT_ROWS * TILE_SIZE;
    const px = (engine.playerPos.x + 0.5) * TILE_SIZE;
    const py = (engine.playerPos.y + 0.5) * TILE_SIZE;
    engine.cameraX = mapW <= viewW ? mapW / 2 : Math.max(viewW / 2, Math.min(mapW - viewW / 2, px));
    engine.cameraY = mapH <= viewH ? mapH / 2 : Math.max(viewH / 2, Math.min(mapH - viewH / 2, py));
    return true;
  }

  if (scene === 'dark-forge') {
    const targetW = 18 * TILE_SIZE;
    const zoomW = engine.canvas.width / targetW;
    engine.defaultZoom = Math.max(zoomW, 2.0 * dpr);
    const viewW = engine.canvas.width / engine.defaultZoom;
    const viewH = engine.canvas.height / engine.defaultZoom;
    const mapW = FORGE_COLS * TILE_SIZE;
    const mapH = FORGE_ROWS * TILE_SIZE;
    const px = (engine.playerPos.x + 0.5) * TILE_SIZE;
    const py = (engine.playerPos.y + 0.5) * TILE_SIZE;
    engine.cameraX = mapW <= viewW ? mapW / 2 : Math.max(viewW / 2, Math.min(mapW - viewW / 2, px));
    engine.cameraY = mapH <= viewH ? mapH / 2 : Math.max(viewH / 2, Math.min(mapH - viewH / 2, py));
    return true;
  }

  if (isCastleStyleInterior(scene)) {
    const targetW = 17.5 * TILE_SIZE;
    const targetH = 14 * TILE_SIZE;
    const zoomW = engine.canvas.width / targetW;
    const zoomH = engine.canvas.height / targetH;
    engine.defaultZoom = Math.max(Math.min(zoomW, zoomH), 1.6 * dpr);
    engine.cameraX = (15 * TILE_SIZE) / 2;
    engine.cameraY = (12 * TILE_SIZE) / 2;
    return true;
  }

  return false;
}

function renderFramedInterior(
  engine: TownEngine,
  ctx: CanvasRenderingContext2D,
  cols: number,
  rows: number,
  backdropFill: string,
  drawRoom: () => void,
  compactPlayerScale = false,
  scrollWithPlayer = false,
  drawOverhead?: () => void
): void {
  const drawX =
    (engine.playerPos.x + (engine.playerTarget.x - engine.playerPos.x) * engine.moveProgress) * TILE_SIZE;
  const drawY =
    (engine.playerPos.y + (engine.playerTarget.y - engine.playerPos.y) * engine.moveProgress) * TILE_SIZE;

  if (scrollWithPlayer) {
    const viewW = engine.canvas.width / engine.zoom;
    const viewH = engine.canvas.height / engine.zoom;
    const mapW = cols * TILE_SIZE;
    const mapH = rows * TILE_SIZE;
    const targetX = drawX + 8;
    const targetY = drawY + 8;
    engine.cameraX = mapW <= viewW ? mapW / 2 : Math.max(viewW / 2, Math.min(mapW - viewW / 2, targetX));
    engine.cameraY = mapH <= viewH ? mapH / 2 : Math.max(viewH / 2, Math.min(mapH - viewH / 2, targetY));
  } else {
    engine.cameraX = (cols * TILE_SIZE) / 2;
    engine.cameraY = (rows * TILE_SIZE) / 2;
  }

  ctx.save();
  ctx.clearRect(0, 0, engine.canvas.width, engine.canvas.height);
  ctx.fillStyle = backdropFill;
  ctx.fillRect(0, 0, engine.canvas.width, engine.canvas.height);

  ctx.translate(engine.canvas.width / 2, engine.canvas.height / 2);
  ctx.scale(engine.zoom, engine.zoom);
  ctx.translate(-engine.cameraX, -engine.cameraY);

  if (engine.cameraShakeTime > 0) {
    const shakeX = (Math.random() - 0.5) * engine.cameraShakeIntensity;
    const shakeY = (Math.random() - 0.5) * engine.cameraShakeIntensity;
    ctx.translate(shakeX, shakeY);
  }

  drawRoom();

  engine.renderPathAndMarker(ctx);

  const stepFrame = engine.isMoving ? Math.floor(engine.moveProgress * 4) : 0;

  const finalScale = compactPlayerScale
    ? Number((0.68 * engine.playerScale).toFixed(2))
    : engine.playerScale;
  drawCharacter(ctx, engine.playerPalette, engine.playerDir, stepFrame, drawX, drawY, finalScale);

  drawOverhead?.();

  ctx.restore();
  engine.updateDomLabels();
}

/**
 * Renders any interior room scene cleanly without duplicating camera/player framing boilerplate.
 * Returns true if the current scene was handled as an interior room.
 */
export function renderInteriorScene(engine: TownEngine, ctx: CanvasRenderingContext2D): boolean {
  const scene = engine.currentScene;

  if (scene === 'home') {
    const is2F = engine.homeFloor === '2F';
    const cols = is2F ? HOME2F_COLS : HOME_COLS;
    const rows = is2F ? HOME2F_ROWS : HOME_ROWS;
    renderFramedInterior(engine, ctx, cols, rows, '#1d1414', () => {
      if (is2F) {
        renderHome2FFloor(ctx);
        renderHome2FWalls(ctx, engine.tick);
        renderHome2FProps(ctx, engine.tick, engine.pmdAnimator);
        renderHomeAnimations(ctx, engine.tick, '2F');
      } else {
        renderHomeFloor(ctx);
        renderHomeWalls(ctx, engine.tick);
        renderHomeProps(ctx, engine.tick);
        renderHomeAnimations(ctx, engine.tick, '1F');
      }
    });
    return true;
  }

  if (scene === 'dev') {
    renderFramedInterior(engine, ctx, DEV_COLS, DEV_ROWS, '#1a2236', () => {
      if (!engine.devBackgroundCanvas) {
        engine.devBackgroundCanvas = createDevBackgroundCanvas();
      }
      ctx.drawImage(engine.devBackgroundCanvas, 0, 0);
      renderDevAnimations(ctx, performance.now());
    });
    return true;
  }

  if (scene === 'tower') {
    if (engine.towerRoom === 'lounge') {
      renderFramedInterior(engine, ctx, TOWER_LOUNGE_COLS, TOWER_LOUNGE_ROWS, TOWER_LOUNGE_FRAME_BG, () => {
        if (!engine.towerLoungeBackgroundCanvas) {
          engine.towerLoungeBackgroundCanvas = createTowerLoungeBackgroundCanvas();
        }
        ctx.drawImage(engine.towerLoungeBackgroundCanvas, 0, 0);
        renderTowerLoungeAnimations(ctx, engine.tick, engine.pmdAnimator);
      });
      return true;
    }
    renderFramedInterior(engine, ctx, TOWER_COLS, TOWER_ROWS, TOWER_FRAME_BG, () => {
      if (!engine.towerBackgroundCanvas) {
        engine.towerBackgroundCanvas = createTowerBackgroundCanvas();
      }
      ctx.drawImage(engine.towerBackgroundCanvas, 0, 0);
      renderTowerAnimations(ctx, engine.tick, engine.activeTowerFloor, engine.pmdAnimator);
    });
    return true;
  }

  if (scene === 'mart') {
    renderFramedInterior(engine, ctx, MART_COLS, MART_ROWS, MART_FRAME_BG, () => {
      if (!engine.martBackgroundCanvas) {
        engine.martBackgroundCanvas = createMartBackgroundCanvas();
      }
      ctx.drawImage(engine.martBackgroundCanvas, 0, 0);
      renderMartAnimations(ctx, engine.tick);
    });
    return true;
  }

  if (scene === 'cafe') {
    renderFramedInterior(engine, ctx, CAFE_COLS, CAFE_ROWS, CAFE_FRAME_BG, () => {
      if (!engine.cafeBackgroundCanvas) {
        engine.cafeBackgroundCanvas = createCafeBackgroundCanvas();
      }
      ctx.drawImage(engine.cafeBackgroundCanvas, 0, 0);
      renderCafeAnimations(ctx, engine.tick);
    });
    return true;
  }

  if (scene === 'arena') {
    renderFramedInterior(engine, ctx, ARENA_COLS, ARENA_ROWS, '#271609', () => {
      if (!engine.arenaBackgroundCanvas) {
        engine.arenaBackgroundCanvas = createArenaBackgroundCanvas();
      }
      ctx.drawImage(engine.arenaBackgroundCanvas, 0, 0);
      renderArenaAnimations(ctx, engine.tick, engine.pmdAnimator);
    });
    return true;
  }

  if (scene === 'garden') {
    renderFramedInterior(engine, ctx, GARDEN_COLS, GARDEN_ROWS, GARDEN_FRAME_BG, () => {
      if (!engine.gardenBackgroundCanvas) {
        engine.gardenBackgroundCanvas = createGardenBackgroundCanvas();
      }
      ctx.drawImage(engine.gardenBackgroundCanvas, 0, 0);
      renderGardenAnimations(ctx, engine.tick, engine.pmdAnimator);
    });
    return true;
  }

  if (scene === 'contest') {
    renderFramedInterior(engine, ctx, CONTEST_COLS, CONTEST_ROWS, CONTEST_FRAME_BG, () => {
      if (!engine.contestBackgroundCanvas) {
        engine.contestBackgroundCanvas = createContestBackgroundCanvas();
      }
      ctx.drawImage(engine.contestBackgroundCanvas, 0, 0);
      renderContestAnimations(ctx, engine.tick, engine.pmdAnimator);
    });
    return true;
  }

  const digiCfg = isDigiInteriorScene(scene) ? getDigiInteriorConfig(scene) : undefined;
  if (digiCfg) {
    renderFramedInterior(
      engine,
      ctx,
      digiCfg.cols,
      digiCfg.rows,
      digiCfg.frameBg ?? '#0b1d1a',
      () => digiCfg.render(ctx, engine.tick),
      false,
      Boolean(digiCfg.scrolling),
      digiCfg.renderOverhead ? () => digiCfg.renderOverhead!(ctx, engine.tick) : undefined
    );
    return true;
  }

  if (scene === 'dark-manor') {
    const pTileX = engine.playerPos.x + (engine.playerTarget.x - engine.playerPos.x) * engine.moveProgress;
    const pTileY = engine.playerPos.y + (engine.playerTarget.y - engine.playerPos.y) * engine.moveProgress;
    renderFramedInterior(
      engine,
      ctx,
      MANOR_COLS,
      MANOR_ROWS,
      MANOR_FRAME_BG,
      () => renderManorScene(ctx, engine.tick, engine.pmdAnimator, pTileY),
      true,
      true,
      () => renderManorOverhead(ctx, engine.tick, pTileY, engine.pmdAnimator, pTileX)
    );
    return true;
  }

  if (scene === 'dark-vault') {
    const pTileX = engine.playerPos.x + (engine.playerTarget.x - engine.playerPos.x) * engine.moveProgress;
    const pTileY = engine.playerPos.y + (engine.playerTarget.y - engine.playerPos.y) * engine.moveProgress;
    renderFramedInterior(
      engine,
      ctx,
      VAULT_COLS,
      VAULT_ROWS,
      VAULT_FRAME_BG,
      () => renderVaultScene(ctx, engine.tick, engine.pmdAnimator, pTileY),
      true,
      true,
      () => renderVaultOverhead(ctx, engine.tick, pTileY, engine.pmdAnimator, pTileX)
    );
    return true;
  }

  if (scene === 'dark-cathedral') {
    const pTileX = engine.playerPos.x + (engine.playerTarget.x - engine.playerPos.x) * engine.moveProgress;
    const pTileY = engine.playerPos.y + (engine.playerTarget.y - engine.playerPos.y) * engine.moveProgress;
    renderFramedInterior(
      engine,
      ctx,
      CATHEDRAL_COLS,
      CATHEDRAL_ROWS,
      CATHEDRAL_FRAME_BG,
      () => renderCathedralScene(ctx, engine.tick, engine.pmdAnimator, pTileY),
      true,
      true,
      () => renderCathedralOverhead(ctx, engine.tick, pTileY, engine.pmdAnimator, pTileX)
    );
    return true;
  }

  if (scene === 'dark-forge') {
    const pTileX = engine.playerPos.x + (engine.playerTarget.x - engine.playerPos.x) * engine.moveProgress;
    const pTileY = engine.playerPos.y + (engine.playerTarget.y - engine.playerPos.y) * engine.moveProgress;
    renderFramedInterior(
      engine,
      ctx,
      FORGE_COLS,
      FORGE_ROWS,
      FORGE_FRAME_BG,
      () => renderForgeScene(ctx, engine.tick, engine.pmdAnimator, pTileY),
      true,
      true,
      () => renderForgeOverhead(ctx, engine.tick, pTileY, engine.pmdAnimator, pTileX)
    );
    return true;
  }

  if (isSkyInteriorScene(scene)) {
    const skyCfg = getSkyInteriorConfig(scene);
    if (skyCfg) {
      const pTileY = engine.playerPos.y + (engine.playerTarget.y - engine.playerPos.y) * engine.moveProgress;
      renderFramedInterior(
        engine,
        ctx,
        skyCfg.cols,
        skyCfg.rows,
        skyCfg.frameBg ?? '#000000',
        () => skyCfg.render(ctx, engine.tick, engine.pmdAnimator, pTileY),
        true,
        Boolean(skyCfg.scrolling),
        skyCfg.renderOverhead ? () => skyCfg.renderOverhead!(ctx, engine.tick, pTileY) : undefined
      );
      return true;
    }
  }

  if (isKingdomInteriorScene(scene)) {
    const kCfg = getKingdomInteriorConfig(scene);
    if (kCfg) {
      const pTileY = engine.playerPos.y + (engine.playerTarget.y - engine.playerPos.y) * engine.moveProgress;
      renderFramedInterior(
        engine,
        ctx,
        kCfg.cols,
        kCfg.rows,
        kCfg.frameBg ?? '#000000',
        () => kCfg.render(ctx, engine.tick, engine.pmdAnimator, pTileY),
        true,
        Boolean(kCfg.scrolling),
        kCfg.renderOverhead ? () => kCfg.renderOverhead!(ctx, engine.tick, pTileY) : undefined
      );
      return true;
    }
  }

  if (isCastleStyleInterior(scene)) {
    renderFramedInterior(
      engine,
      ctx,
      15,
      12,
      '#000000',
      () => {
        if (isHarbourInteriorScene(scene)) {
          getHarbourInteriorConfig(scene)?.render(ctx, engine.tick, engine.pmdAnimator);
        }
      },
      true
    );
    return true;
  }

  if (scene === 'neighbour') {
    renderFramedInterior(engine, ctx, NEIGHBOUR_COLS, NEIGHBOUR_ROWS, '#26170e', () => {
      if (!engine.neighbourBackgroundCanvas) {
        engine.neighbourBackgroundCanvas = createNeighbourBackgroundCanvas();
      }
      ctx.drawImage(engine.neighbourBackgroundCanvas, 0, 0);
      renderNeighbourAnimations(ctx, engine.tick, engine.pmdAnimator);
    });
    return true;
  }

  if (scene === 'lighthouse') {
    renderFramedInterior(engine, ctx, LIGHTHOUSE_COLS, LIGHTHOUSE_ROWS, LIGHTHOUSE_FRAME_BG, () => {
      if (!engine.lighthouseBackgroundCanvas) {
        engine.lighthouseBackgroundCanvas = createLighthouseBackgroundCanvas();
      }
      ctx.drawImage(engine.lighthouseBackgroundCanvas, 0, 0);
      renderLighthouseAnimations(ctx, engine.tick, engine.pmdAnimator);
    });
    return true;
  }

  if (scene === 'boathouse') {
    renderFramedInterior(engine, ctx, BOATHOUSE_COLS, BOATHOUSE_ROWS, BOATHOUSE_FRAME_BG, () => {
      if (!engine.boathouseBackgroundCanvas) {
        engine.boathouseBackgroundCanvas = createBoathouseBackgroundCanvas();
      }
      ctx.drawImage(engine.boathouseBackgroundCanvas, 0, 0);
      renderBoathouseAnimations(ctx, engine.tick, engine.pmdAnimator);
    });
    return true;
  }

  if (scene === 'forge') {
    renderFramedInterior(engine, ctx, EMBER_FORGE_COLS, EMBER_FORGE_ROWS, EMBER_FORGE_FRAME_BG, () => {
      if (!engine.emberForgeBackgroundCanvas) {
        engine.emberForgeBackgroundCanvas = createEmberForgeBackgroundCanvas();
      }
      ctx.drawImage(engine.emberForgeBackgroundCanvas, 0, 0);
      drawEmberForgeDynamic(ctx, engine.tick, engine.pmdAnimator);
    });
    return true;
  }

  if (scene === 'shrine') {
    renderFramedInterior(engine, ctx, SHRINE_COLS, SHRINE_ROWS, SHRINE_FRAME_BG, () => {
      if (!engine.shrineBackgroundCanvas) {
        engine.shrineBackgroundCanvas = createShrineBackgroundCanvas();
      }
      ctx.drawImage(engine.shrineBackgroundCanvas, 0, 0);
      drawShrineDynamic(ctx, engine.tick, engine.pmdAnimator);
    });
    return true;
  }

  if (scene === 'spear-pillar') {
    renderFramedInterior(engine, ctx, SPEAR_PILLAR_COLS, SPEAR_PILLAR_ROWS, SPEAR_PILLAR_FRAME_BG, () => {
      if (!engine.spearPillarBackgroundCanvas) {
        engine.spearPillarBackgroundCanvas = createSpearPillarBackgroundCanvas();
      }
      ctx.drawImage(engine.spearPillarBackgroundCanvas, 0, 0);
      drawSpearPillarDynamic(ctx, engine.tick, engine.pmdAnimator);
    });
    return true;
  }

  if (scene === 'whirl-isles') {
    renderFramedInterior(engine, ctx, WHIRL_ISLES_COLS, WHIRL_ISLES_ROWS, WHIRL_ISLES_FRAME_BG, () => {
      if (!engine.whirlIslesBackgroundCanvas) {
        engine.whirlIslesBackgroundCanvas = createWhirlIslesBackgroundCanvas();
      }
      ctx.drawImage(engine.whirlIslesBackgroundCanvas, 0, 0);
      drawWhirlIslesDynamic(ctx, engine.tick, engine.pmdAnimator);
    });
    return true;
  }

  if (scene === 'surf-shack') {
    renderFramedInterior(engine, ctx, SURF_SHACK_COLS, SURF_SHACK_ROWS, SURF_SHACK_FRAME_BG, () => {
      if (!engine.surfShackBackgroundCanvas) {
        engine.surfShackBackgroundCanvas = createSurfShackBackgroundCanvas();
      }
      ctx.drawImage(engine.surfShackBackgroundCanvas, 0, 0);
      drawSurfShackDynamic(ctx, engine.tick, engine.pmdAnimator);
    });
    return true;
  }

  if (scene === 'reception') {
    renderFramedInterior(engine, ctx, RECEPTION_COLS, RECEPTION_ROWS, RECEPTION_FRAME_BG, () => {
      if (!engine.receptionBackgroundCanvas) {
        engine.receptionBackgroundCanvas = createReceptionBackgroundCanvas();
      }
      ctx.drawImage(engine.receptionBackgroundCanvas, 0, 0);
      renderReceptionAnimations(ctx, engine.tick, engine.pmdAnimator);
    });
    return true;
  }

  if (scene === 'arcade') {
    renderFramedInterior(engine, ctx, ARCADE_COLS, ARCADE_ROWS, '#151026', () => {
      if (!engine.arcadeBackgroundCanvas) {
        engine.arcadeBackgroundCanvas = createArcadeBackgroundCanvas();
      }
      ctx.drawImage(engine.arcadeBackgroundCanvas, 0, 0);
      renderArcadeAnimations(ctx, engine.tick, engine.pmdAnimator);
    });
    return true;
  }

  if (scene === 'lab') {
    renderFramedInterior(engine, ctx, LAB_COLS, LAB_ROWS, LAB_FRAME_BG, () => {
      if (!engine.labBackgroundCanvas) {
        engine.labBackgroundCanvas = createLabBackgroundCanvas();
      }
      ctx.drawImage(engine.labBackgroundCanvas, 0, 0);
      renderLabAnimations(ctx, performance.now(), engine.pmdAnimator, engine.tick);
    });
    return true;
  }

  return false;
}
