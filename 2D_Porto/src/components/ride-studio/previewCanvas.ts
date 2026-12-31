import { getDigimonById, DIGIMON_ZONE_COLORS } from '../../engine/digimonCatalog';
import { DIGIMON_HERO_REF_HEIGHT } from '../../engine/digimonBodyScale';
import {
  drawNormalizedDigimonSprite,
  getDigimonSpritesSync,
  requestDigimonSprites,
  resolveDigimonFrameMetrics,
  selectDigimonOverworldFrame,
  type DigimonCompassDir,
} from '../../engine/digiSpriteLoader';
import { ensureHeroSpriteLoaded } from '../../engine/heroSprite';
import {
  applyRidePositionOverride,
  getDigimonMountScale,
  resolveMountRig,
} from '../../engine/mountRigConfig';
import {
  getCanonicalMountPresetSnapshot,
  getEffectiveRidePosition,
  getEffectiveRiderScale,
  getPlayerScale,
  getResolvedDirAdjustment,
  rideDirToCardinal,
  updateRideDirAdjustment,
  type RideDirKey,
  type WalkKeyOffset,
} from '../../engine/playerAppearanceConfig';
import { PokemonPMDAnimator } from '../../engine/pokemonPMDAnimator';
import { drawCharacter, drawRiderCharacter } from '../../engine/sprites';
import type { CharacterPalette, Dir } from '../../engine/types';
import { sfx } from '../../game/sfx';
import { RideSandboxController } from './sandbox';
import {
  BG_MODES,
  STEP_OPTIONS,
  ZOOM_OPTIONS,
  formatDirBadge,
  getCycleDirOrder,
  type RideStudioStore,
} from './state';
import type { ViewMode } from './types';
import { countBlockingIssues } from './validation';

const HERO_PALETTE: CharacterPalette = {
  skin: '#f6d0b1',
  hair: '#c94c19',
  shirt: '#2563eb',
  pants: '#1e293b',
  shoes: '#dc2626',
  accent: '#ef4444',
  isAsh: true,
};

const COMPASS_MAP: Record<RideDirKey, DigimonCompassDir> = {
  up: 'N',
  ne: 'NE',
  right: 'E',
  se: 'SE',
  down: 'S',
  sw: 'SW',
  left: 'W',
  nw: 'NW',
};

interface CellRect {
  dir: RideDirKey;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  zoom: number;
  footY: number;
}

export interface PreviewController {
  start(): void;
  stop(): void;
  sandbox: RideSandboxController;
}

export function mountPreviewCanvas(
  dialog: HTMLDialogElement,
  store: RideStudioStore
): PreviewController {
  const canvas = dialog.querySelector<HTMLCanvasElement>('#rs-preview-canvas');
  const ctx = canvas?.getContext('2d') || null;
  const sandbox = new RideSandboxController();

  let rafId: number | null = null;
  let tick = 0;
  let lastTurnMs = performance.now();
  let pmdAnimator: PokemonPMDAnimator | null = null;

  const getPmdAnimator = () => {
    if (!pmdAnimator) pmdAnimator = new PokemonPMDAnimator();
    return pmdAnimator;
  };

  let dragState: {
    startClientX: number;
    startClientY: number;
    baseX: number;
    baseY: number;
    editingWalkStep: number | null;
    baseWalkKeys: WalkKeyOffset[];
    cellZoom: number;
    pushed: boolean;
    preSnap: ReturnType<RideStudioStore['capturePreSnapshot']>;
  } | null = null;

  const getCellGeometry = (): CellRect[] => {
    const cw = canvas?.width ?? 480;
    const ch = canvas?.height ?? 330;

    if (store.viewMode === 'quad') {
      const hw = cw / 2;
      const hh = ch / 2;
      return [
        { dir: 'up', label: 'N', x: 0, y: 0, w: hw, h: hh, zoom: 1.9, footY: Math.round(hh * 0.8) },
        { dir: 'down', label: 'S', x: hw, y: 0, w: hw, h: hh, zoom: 1.9, footY: Math.round(hh * 0.8) },
        { dir: 'left', label: 'L', x: 0, y: hh, w: hw, h: hh, zoom: 1.9, footY: Math.round(hh * 1.8) },
        { dir: 'right', label: 'R', x: hw, y: hh, w: hw, h: hh, zoom: 1.9, footY: Math.round(hh * 1.8) },
      ];
    }

    if (store.viewMode === 'octa') {
      const cw3 = Math.floor(cw / 3);
      const ch3 = Math.floor(ch / 3);
      const slots: Array<{ dir: RideDirKey; col: number; row: number }> = [
        { dir: 'nw', col: 0, row: 0 },
        { dir: 'up', col: 1, row: 0 },
        { dir: 'ne', col: 2, row: 0 },
        { dir: 'left', col: 0, row: 1 },
        { dir: 'right', col: 2, row: 1 },
        { dir: 'sw', col: 0, row: 2 },
        { dir: 'down', col: 1, row: 2 },
        { dir: 'se', col: 2, row: 2 },
      ];
      return slots.map((s) => ({
        dir: s.dir,
        label: formatDirBadge(s.dir),
        x: s.col * cw3,
        y: s.row * ch3,
        w: cw3,
        h: ch3,
        zoom: 1.45,
        footY: Math.round(s.row * ch3 + ch3 * 0.82),
      }));
    }

    return [
      {
        dir: store.activeDir,
        label: formatDirBadge(store.activeDir),
        x: 0,
        y: 0,
        w: cw,
        h: ch,
        zoom: ZOOM_OPTIONS[store.singleZoomIdx],
        footY: Math.round(ch * 0.78),
      },
    ];
  };

  const drawTerrainBackdrop = (
    c: CanvasRenderingContext2D,
    rx: number,
    ry: number,
    rw: number,
    rh: number
  ) => {
    const bg = BG_MODES[store.bgIdx];
    if (bg === 'grass') {
      c.fillStyle = '#2d7a36';
      c.fillRect(rx, ry, rw, rh);
      c.fillStyle = '#368f40';
      for (let gy = ry; gy < ry + rh; gy += 16) {
        for (let gx = rx; gx < rx + rw; gx += 16) {
          if (((Math.floor(gx / 16) + Math.floor(gy / 16)) % 2) === 0) {
            c.fillRect(gx, gy, 16, 16);
          }
        }
      }
      return;
    }
    if (bg === 'bridge') {
      c.fillStyle = '#1e5fd6';
      c.fillRect(rx, ry, rw, rh);
      const bw = Math.min(rw * 0.54, 156);
      const bx = rx + (rw - bw) / 2;
      c.fillStyle = '#78350f';
      c.fillRect(bx, ry, bw, rh);
      c.fillStyle = '#9a4c13';
      for (let gy = ry; gy < ry + rh; gy += 12) {
        c.fillRect(bx + 4, gy + 2, bw - 8, 8);
      }
      return;
    }
    if (bg === 'lava') {
      c.fillStyle = '#241217';
      c.fillRect(rx, ry, rw, rh);
      c.fillStyle = '#361a1f';
      for (let gy = ry; gy < ry + rh; gy += 18) {
        for (let gx = rx; gx < rx + rw; gx += 18) {
          if (((Math.floor(gx / 18) + Math.floor(gy / 18)) % 2) === 0) {
            c.fillRect(gx, gy, 18, 18);
          }
        }
      }
      return;
    }
    // LAB blueprint dark slate + 16px sub-grid
    c.fillStyle = '#0b1929';
    c.fillRect(rx, ry, rw, rh);
    c.strokeStyle = 'rgba(56, 189, 248, 0.14)';
    c.lineWidth = 1;
    c.beginPath();
    for (let gx = rx + 16; gx < rx + rw; gx += 16) {
      c.moveTo(gx + 0.5, ry);
      c.lineTo(gx + 0.5, ry + rh);
    }
    for (let gy = ry + 16; gy < ry + rh; gy += 16) {
      c.moveTo(rx, gy + 0.5);
      c.lineTo(rx + rw, gy + 0.5);
    }
    c.stroke();
  };

  const drawGuideReticle = (
    c: CanvasRenderingContext2D,
    seatX: number,
    seatY: number,
    dir: RideDirKey,
    ridePos: ReturnType<typeof getEffectiveRidePosition>
  ) => {
    c.strokeStyle = '#ff6a00';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(seatX - 4, seatY);
    c.lineTo(seatX + 4, seatY);
    c.moveTo(seatX, seatY - 4);
    c.lineTo(seatX, seatY + 4);
    c.stroke();

    if (dragState && dir === store.activeDir) {
      const adj = getResolvedDirAdjustment(ridePos, dir);
      const step = store.fixedWalkFrame;
      const fx =
        step !== null && adj.walkKeys?.[step]
          ? adj.walkKeys[step].dx
          : adj.offsetX;
      const fy =
        step !== null && adj.walkKeys?.[step]
          ? adj.walkKeys[step].dy
          : adj.offsetY;
      const sfxX = fx > 0 ? `+${fx}` : String(fx);
      const sfxY = fy > 0 ? `+${fy}` : String(fy);
      const badgeText = step !== null ? `F${step + 1}:${sfxX},${sfxY}` : `${sfxX},${sfxY}`;
      c.save();
      c.font = 'bold 4.5px monospace';
      const tw = c.measureText(badgeText).width + 4;
      const bx = seatX - tw / 2;
      const by = seatY - 12;
      c.fillStyle = 'rgba(11, 25, 41, 0.94)';
      c.fillRect(bx, by, tw, 6.5);
      c.strokeStyle = '#ff6a00';
      c.lineWidth = 0.6;
      c.strokeRect(bx, by, tw, 6.5);
      c.fillStyle = '#fde047';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(badgeText, seatX, by + 3.4);
      c.restore();
    }
  };

  const drawCellSubject = (c: CanvasRenderingContext2D, cell: CellRect) => {
    const cx = Math.round(cell.x + cell.w / 2);
    const footY = cell.footY;
    const isWalking = store.animMode === 'walk' || store.fixedWalkFrame !== null;
    const walkStepIdx =
      store.fixedWalkFrame !== null
        ? store.fixedWalkFrame
        : isWalking
          ? Math.floor(tick / 10) % 4
          : undefined;
    const cardinalDir = rideDirToCardinal(cell.dir);

    c.save();
    c.translate(cx, footY);
    c.scale(cell.zoom, cell.zoom);
    c.imageSmoothingEnabled = false;

    // 1px world grid when single view zoom >= 3
    if (store.viewMode === 'single' && cell.zoom >= 3 && store.showGuide) {
      c.strokeStyle = 'rgba(125, 211, 252, 0.08)';
      c.lineWidth = 0.35;
      c.beginPath();
      for (let gx = -56; gx <= 56; gx += 4) {
        c.moveTo(gx, -72);
        c.lineTo(gx, 14);
      }
      for (let gy = -72; gy <= 14; gy += 4) {
        c.moveTo(-56, gy);
        c.lineTo(56, gy);
      }
      c.stroke();
    }

    if (store.editMode === 'hero') {
      const heroScale = getPlayerScale();
      const stepFrame = isWalking ? Math.floor(tick / 10) % 4 : 0;
      c.fillStyle = 'rgba(2, 6, 23, 0.5)';
      c.beginPath();
      c.ellipse(0, 0, Math.round(9 * heroScale), Math.round(3.5 * heroScale), 0, 0, Math.PI * 2);
      c.fill();
      if (store.showGuide) {
        c.strokeStyle = 'rgba(125, 211, 252, 0.55)';
        c.setLineDash([2, 2]);
        c.beginPath();
        c.moveTo(-26, -DIGIMON_HERO_REF_HEIGHT);
        c.lineTo(26, -DIGIMON_HERO_REF_HEIGHT);
        c.stroke();
        c.setLineDash([]);
      }
      drawCharacter(c, HERO_PALETTE, cardinalDir as Dir, stepFrame, -8, -16, heroScale);
      c.restore();
      return;
    }

    const digiMount = getDigimonById(store.selectedMountId);
    const ridePos = getEffectiveRidePosition(store.selectedMountId);
    const defaultRiderScale = getEffectiveRiderScale(store.selectedMountId);
    const wantTier = store.dirMode === '8d' || store.viewMode === 'octa' ? 'full' : 'overworld';

    if (digiMount) {
      const sprites =
        getDigimonSpritesSync(digiMount.id) ??
        requestDigimonSprites(digiMount.id, undefined, wantTier, 'high');
      if (wantTier === 'full' && sprites && sprites.tier !== 'full') {
        requestDigimonSprites(digiMount.id, undefined, 'full', 'high');
      }

      const sel = sprites
        ? selectDigimonOverworldFrame(
            digiMount,
            sprites,
            COMPASS_MAP[cell.dir],
            tick,
            false,
            isWalking,
            store.fixedWalkFrame ?? undefined
          )
        : null;
      const mountScale = getDigimonMountScale(digiMount, ridePos.mountScale);
      const metrics =
        sprites && sel?.frame
          ? resolveDigimonFrameMetrics(digiMount, sprites, sel.frame, mountScale, mountScale > 1.01)
          : null;
      if (metrics) {
        store.runtimeMetricsByDir[cell.dir] = {
          coreTopOffset: metrics.coreTopOffset,
          coreDrawW: metrics.coreDrawW,
          coreDrawH: metrics.coreDrawH,
        };
      }

      const rig = resolveMountRig(digiMount.id, digiMount, metrics);
      const placement = applyRidePositionOverride(
        rig,
        cell.dir,
        ridePos,
        digiMount,
        metrics,
        walkStepIdx
      );

      const sRx = metrics?.shadowRx ?? 15;
      const sRy = metrics?.shadowRy ?? 5.5;
      const aura = DIGIMON_ZONE_COLORS[digiMount.elementZone] || DIGIMON_ZONE_COLORS.plaza;
      c.fillStyle = aura.inner;
      c.beginPath();
      c.ellipse(0, 0, sRx + 3.5, sRy + 1.2, 0, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = aura.rim;
      c.lineWidth = 0.9;
      c.beginPath();
      c.ellipse(0, 0, sRx + 2.2, sRy + 0.5, 0, 0, Math.PI * 2);
      c.stroke();
      c.fillStyle = 'rgba(2, 6, 23, 0.55)';
      c.beginPath();
      c.ellipse(0, 0, sRx, sRy, 0, 0, Math.PI * 2);
      c.fill();

      const bob =
        store.fixedWalkFrame !== null
          ? 0
          : isWalking
            ? Math.sin(tick * 0.25) * 1.4
            : Math.sin(tick * 0.08) * 0.8;

      // Onion skin ghost (saved baseline comparison)
      if (store.showGhost && cell.dir === store.activeDir) {
        const canon = getCanonicalMountPresetSnapshot(digiMount.id);
        if (canon) {
          const gPlace = applyRidePositionOverride(rig, cell.dir, canon, digiMount, metrics, walkStepIdx);
          if (gPlace.dx !== placement.dx || gPlace.dy !== placement.dy) {
            drawRiderCharacter(
              c,
              HERO_PALETTE,
              cardinalDir as Dir,
              0,
              gPlace.dx,
              -3 + gPlace.dy + bob,
              gPlace.riderScale ?? defaultRiderScale,
              0.34,
              {
                posture: gPlace.posture,
                flipX: gPlace.flipRider,
                drawSeatShadow: false,
              }
            );
          }
        }
      }

      const drawRider = () => {
        drawRiderCharacter(
          c,
          HERO_PALETTE,
          cardinalDir as Dir,
          0,
          placement.dx,
          -3 + placement.dy + bob,
          placement.riderScale ?? defaultRiderScale,
          1,
          {
            posture: placement.posture,
            flipX: placement.flipRider,
            drawSeatShadow: !placement.drawRiderBehindMount,
            seatShadowVisible: placement.seatShadowVisible,
            seatShadowRx: placement.seatShadowRx,
            seatShadowRy: placement.seatShadowRy,
            auraColor: rig.auraColor,
            tick,
          }
        );
      };

      if (placement.drawRiderBehindMount) drawRider();
      if (sprites && sel?.frame) {
        drawNormalizedDigimonSprite(c, digiMount, sprites, sel.frame, {
          centerX: 0,
          footY: bob,
          flipX: sel.flipX,
          scaleMultiplier: mountScale,
          allowDsUpscale: mountScale > 1.01,
        });
      } else {
        c.fillStyle = '#7dd3fc';
        c.font = 'bold 6px monospace';
        c.textAlign = 'center';
        c.fillText('LOADING...', 0, -18);
      }
      if (!placement.drawRiderBehindMount) drawRider();

      if (store.showGuide) {
        if (metrics) {
          // Core bounding frame
          c.strokeStyle = 'rgba(56, 189, 248, 0.45)';
          c.lineWidth = 0.7;
          c.setLineDash([2, 2]);
          c.strokeRect(
            -Math.round(metrics.coreDrawW / 2),
            -metrics.coreTopOffset,
            metrics.coreDrawW,
            metrics.coreDrawH
          );
          c.setLineDash([]);

          // Head-danger band (top 25%) + saddle band (mid-back)
          const headH = Math.max(6, Math.round(metrics.coreDrawH * 0.25));
          c.fillStyle = 'rgba(239, 68, 68, 0.14)';
          c.fillRect(-Math.round(metrics.coreDrawW * 0.24), -metrics.coreTopOffset, Math.round(metrics.coreDrawW * 0.48), headH);

          c.fillStyle = 'rgba(34, 197, 94, 0.14)';
          c.fillRect(
            -Math.round(metrics.coreDrawW * 0.32),
            -metrics.coreTopOffset + Math.round(metrics.coreDrawH * 0.36),
            Math.round(metrics.coreDrawW * 0.64),
            Math.max(4, Math.round(metrics.coreDrawH * 0.16))
          );
        }
        drawGuideReticle(c, placement.dx, -3 + placement.dy + bob, cell.dir, ridePos);
      }
    } else {
      const anim = getPmdAnimator();
      anim.preloadPokemon(store.selectedMountId);
      const rig = resolveMountRig(store.selectedMountId);
      const placement = applyRidePositionOverride(
        rig,
        cell.dir,
        ridePos,
        undefined,
        undefined,
        walkStepIdx
      );

      c.fillStyle = 'rgba(2, 6, 23, 0.55)';
      c.beginPath();
      c.ellipse(0, 0, 15, 5.5, 0, 0, Math.PI * 2);
      c.fill();

      if (store.showGhost && cell.dir === store.activeDir) {
        const canon = getCanonicalMountPresetSnapshot(store.selectedMountId);
        if (canon) {
          const gPlace = applyRidePositionOverride(rig, cell.dir, canon, undefined, undefined, walkStepIdx);
          if (gPlace.dx !== placement.dx || gPlace.dy !== placement.dy) {
            drawRiderCharacter(
              c,
              HERO_PALETTE,
              cardinalDir as Dir,
              0,
              gPlace.dx,
              -3 + gPlace.dy,
              gPlace.riderScale ?? defaultRiderScale,
              0.34,
              { posture: gPlace.posture, flipX: gPlace.flipRider, drawSeatShadow: false }
            );
          }
        }
      }

      const drawRider = () => {
        drawRiderCharacter(
          c,
          HERO_PALETTE,
          cardinalDir as Dir,
          0,
          placement.dx,
          -3 + placement.dy,
          placement.riderScale ?? defaultRiderScale,
          1,
          {
            posture: placement.posture,
            flipX: placement.flipRider,
            drawSeatShadow: !placement.drawRiderBehindMount,
            seatShadowVisible: placement.seatShadowVisible,
            seatShadowRx: placement.seatShadowRx,
            seatShadowRy: placement.seatShadowRy,
            auraColor: rig.auraColor,
            tick,
          }
        );
      };
      if (placement.drawRiderBehindMount) drawRider();
      anim.draw(
        c,
        store.selectedMountId,
        isWalking ? 'walk' : 'idle',
        cardinalDir as Dir,
        0,
        -3,
        tick,
        1.18
      );
      if (!placement.drawRiderBehindMount) drawRider();

      if (store.showGuide) {
        drawGuideReticle(c, placement.dx, -3 + placement.dy, cell.dir, ridePos);
      }
    }

    c.restore();
  };

  const renderFrame = (now: number) => {
    if (!dialog.open || !ctx || !canvas) {
      rafId = null;
      return;
    }
    tick++;
    ensureHeroSpriteLoaded();

    const activeMountEntry =
      store.editMode === 'mount' ? getDigimonById(store.selectedMountId) : undefined;
    const desiredRendering = activeMountEntry?.renderStyle === 'smooth' ? 'auto' : 'pixelated';
    if (canvas.style.imageRendering !== desiredRendering) {
      canvas.style.imageRendering = desiredRendering;
    }

    if (store.viewMode === 'sandbox') {
      sandbox.render(ctx, canvas.width, canvas.height, tick, store, HERO_PALETTE);
      rafId = requestAnimationFrame(renderFrame);
      return;
    }

    if (store.autoTurn && now - lastTurnMs >= 1000) {
      lastTurnMs = now;
      const order = getCycleDirOrder(store.dirMode);
      const curIdx = order.indexOf(store.activeDir);
      store.activeDir = order[(curIdx + 1) % order.length];
      window.dispatchEvent(
        new CustomEvent('player:set-facing', { detail: { dir: rideDirToCardinal(store.activeDir) } })
      );
      store.emit({ rebuildRoster: false });
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const cells = getCellGeometry();
    const ridePos = getEffectiveRidePosition(store.selectedMountId);
    const savedEntries = new Set<string>(
      Object.keys(ridePos.dirOverrides ?? {})
    );
    const issues = store.getIssuesForMount(store.selectedMountId, ridePos, true);

    // Draw dark center compass dial in 8-VIEW middle tile
    if (store.viewMode === 'octa') {
      const cw3 = Math.floor(canvas.width / 3);
      const ch3 = Math.floor(canvas.height / 3);
      ctx.fillStyle = '#071220';
      ctx.fillRect(cw3, ch3, cw3, ch3);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.strokeRect(cw3 + 1, ch3 + 1, cw3 - 2, ch3 - 2);
      ctx.fillStyle = '#7dd3fc';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('8-WAY RIG', cw3 + cw3 / 2, ch3 + ch3 / 2 - 6);
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 9px monospace';
      ctx.fillText(store.getMountDisplayName(store.selectedMountId).toUpperCase().slice(0, 14), cw3 + cw3 / 2, ch3 + ch3 / 2 + 10);
    }

    for (const cell of cells) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(cell.x, cell.y, cell.w, cell.h);
      ctx.clip();

      drawTerrainBackdrop(ctx, cell.x, cell.y, cell.w, cell.h);
      drawCellSubject(ctx, cell);

      const isActive = cell.dir === store.activeDir;
      const cellBlocking = countBlockingIssues(issues.filter((i) => i.dir === cell.dir));
      const adj = getResolvedDirAdjustment(ridePos, cell.dir);

      if (store.viewMode === 'quad' || store.viewMode === 'octa') {
        ctx.strokeStyle = isActive
          ? '#ff6a00'
          : cellBlocking > 0
            ? '#f59e0b'
            : 'rgba(15, 23, 42, 0.78)';
        ctx.lineWidth = isActive ? 2.5 : 1.2;
        ctx.strokeRect(cell.x + 1, cell.y + 1, cell.w - 2, cell.h - 2);

        // Direction badge + custom dot
        ctx.fillStyle = isActive ? '#ff6a00' : '#0b1929';
        ctx.fillRect(cell.x + 5, cell.y + 5, 22, 14);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(cell.label, cell.x + 16, cell.y + 12);

        if (savedEntries.has(cell.dir)) {
          ctx.fillStyle = '#22c55e';
          ctx.beginPath();
          ctx.arc(cell.x + 32, cell.y + 12, 3, 0, Math.PI * 2);
          ctx.fill();
        }

        // Offset pill inside each quadrant/octant
        const fx = adj.offsetX > 0 ? `+${adj.offsetX}` : String(adj.offsetX);
        const fy = adj.offsetY > 0 ? `+${adj.offsetY}` : String(adj.offsetY);
        ctx.fillStyle = 'rgba(11, 25, 41, 0.86)';
        ctx.fillRect(cell.x + cell.w - 42, cell.y + 5, 37, 13);
        ctx.fillStyle = adj.isCustom ? '#86efac' : '#cbd5e1';
        ctx.font = 'bold 8px monospace';
        ctx.fillText(`${fx},${fy}`, cell.x + cell.w - 23.5, cell.y + 11.5);
      } else {
        // Rulers & Guide Brackets + Mini HUD in SINGLE view
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.lineWidth = 2;
        const b = 10;
        const pts: Array<[number, number, number, number]> = [
          [8, 8, 1, 1],
          [cell.w - 8, 8, -1, 1],
          [8, cell.h - 8, 1, -1],
          [cell.w - 8, cell.h - 8, -1, -1],
        ];
        for (const [px, py, sx, sy] of pts) {
          ctx.beginPath();
          ctx.moveTo(px, py + sy * b);
          ctx.lineTo(px, py);
          ctx.lineTo(px + sx * b, py);
          ctx.stroke();
        }

        if (store.showGuide && cell.zoom >= 3) {
          ctx.fillStyle = 'rgba(125, 211, 252, 0.35)';
          for (let rx = 32; rx < cell.w - 32; rx += 16) {
            ctx.fillRect(rx, cell.h - 6, 1, 4);
          }
          for (let ry = 28; ry < cell.h - 24; ry += 16) {
            ctx.fillRect(cell.w - 6, ry, 4, 1);
          }
        }

        // Top-right Mini HUD pill
        const stepLabel =
          store.fixedWalkFrame !== null
            ? `F${store.fixedWalkFrame + 1}/4`
            : store.animMode === 'walk'
              ? 'WALK'
              : 'IDLE';
        const postureLabel = store.getEffectivePosture(store.selectedMountId, ridePos).toUpperCase();
        const hudText = `ZOOM ${cell.zoom}× · ${stepLabel} · ${postureLabel}`;
        ctx.font = 'bold 8.5px monospace';
        const tw = ctx.measureText(hudText).width + 12;
        ctx.fillStyle = 'rgba(11, 25, 41, 0.86)';
        ctx.fillRect(cell.w - tw - 12, 10, tw, 15);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
        ctx.lineWidth = 1;
        ctx.strokeRect(cell.w - tw - 12, 10, tw, 15);
        ctx.fillStyle = '#7dd3fc';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(hudText, cell.w - tw - 6, 17.5);
      }

      ctx.restore();
    }

    // Subtle CRT scanline + corner vignette
    if (store.showCrt) {
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
      for (let sy = 0; sy < canvas.height; sy += 3) {
        ctx.fillRect(0, sy, canvas.width, 1);
      }
      ctx.strokeStyle = 'rgba(2, 6, 23, 0.45)';
      ctx.lineWidth = 10;
      ctx.strokeRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
    }

    rafId = requestAnimationFrame(renderFrame);
  };

  const resolveCanvasCellAt = (clientX: number, clientY: number): CellRect | null => {
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const cx = ((clientX - rect.left) / rect.width) * canvas.width;
    const cy = ((clientY - rect.top) / rect.height) * canvas.height;
    const cells = getCellGeometry();
    return cells.find((c) => cx >= c.x && cx <= c.x + c.w && cy >= c.y && cy <= c.y + c.h) ?? null;
  };

  canvas?.addEventListener('pointerdown', (e) => {
    if (store.viewMode === 'sandbox') return;
    const cell = resolveCanvasCellAt(e.clientX, e.clientY);
    if (!cell) return;
    if (cell.dir !== store.activeDir) {
      store.activeDir = cell.dir;
      window.dispatchEvent(
        new CustomEvent('player:set-facing', { detail: { dir: rideDirToCardinal(store.activeDir) } })
      );
      store.emit({});
    }
    if (store.editMode !== 'mount') return;

    const ridePos = getEffectiveRidePosition(store.selectedMountId);
    const cur = getResolvedDirAdjustment(ridePos, store.activeDir);
    const existingKeys = cur.walkKeys
      ? cur.walkKeys.map((k) => ({ ...k }))
      : [{ dx: 0, dy: 0 }, { dx: 0, dy: 0 }, { dx: 0, dy: 0 }, { dx: 0, dy: 0 }];

    // Click-to-place in SINGLE view if click is far (>14 world px) from current rider seat
    if (store.viewMode === 'single' && canvas) {
      const rect = canvas.getBoundingClientRect();
      const canvasX = ((e.clientX - rect.left) / rect.width) * canvas.width;
      const canvasY = ((e.clientY - rect.top) / rect.height) * canvas.height;
      const worldX = (canvasX - (cell.x + cell.w / 2)) / cell.zoom;
      const worldY = (canvasY - cell.footY) / cell.zoom;
      const digiMount = getDigimonById(store.selectedMountId);
      const rig = resolveMountRig(store.selectedMountId, digiMount);
      const sprites = digiMount ? getDigimonSpritesSync(digiMount.id) : null;
      const sel = digiMount && sprites
        ? selectDigimonOverworldFrame(digiMount, sprites, COMPASS_MAP[cell.dir], tick, false, false, store.fixedWalkFrame ?? undefined)
        : null;
      const mScale = digiMount ? getDigimonMountScale(digiMount, ridePos.mountScale) : 1;
      const metrics = digiMount && sprites && sel?.frame
        ? resolveDigimonFrameMetrics(digiMount, sprites, sel.frame, mScale, mScale > 1.01)
        : null;
      const placement = applyRidePositionOverride(
        rig,
        cell.dir,
        ridePos,
        digiMount,
        metrics,
        store.fixedWalkFrame ?? undefined
      );
      const seatWorldX = placement.dx;
      const seatWorldY = -3 + placement.dy - 8;
      const dist = Math.hypot(worldX - seatWorldX, worldY - seatWorldY);

      if (dist > 14 && dist < 52 && e.detail >= 1) {
        const step = e.altKey ? 1 : STEP_OPTIONS[store.stepIdx];
        const preSnap = store.capturePreSnapshot(store.selectedMountId);
        const rawDeltaX = Math.round((worldX - placement.dx) / step) * step;
        const rawDeltaY = Math.round((worldY - (-3 + placement.dy - 8)) / step) * step;

        if (store.fixedWalkFrame !== null) {
          const wk = existingKeys.map((k) => ({ ...k }));
          wk[store.fixedWalkFrame] = {
            dx: wk[store.fixedWalkFrame].dx + rawDeltaX,
            dy: wk[store.fixedWalkFrame].dy + rawDeltaY,
          };
          const after = updateRideDirAdjustment(store.activeDir, { walkKeys: wk }, store.selectedMountId);
          store.recordHistory(
            `${store.getMountDisplayName(store.selectedMountId)} · F${store.fixedWalkFrame + 1} place`,
            store.selectedMountId,
            preSnap,
            after,
            store.activeDir
          );
        } else {
          const after = updateRideDirAdjustment(
            store.activeDir,
            { offsetX: cur.offsetX + rawDeltaX, offsetY: cur.offsetY + rawDeltaY },
            store.selectedMountId
          );
          store.recordHistory(
            `${store.getMountDisplayName(store.selectedMountId)} · ${formatDirBadge(store.activeDir)} place`,
            store.selectedMountId,
            preSnap,
            after,
            store.activeDir
          );
        }
        sfx.select();
        store.emit({});
        return;
      }
    }

    dragState = {
      startClientX: e.clientX,
      startClientY: e.clientY,
      baseX: store.fixedWalkFrame !== null ? existingKeys[store.fixedWalkFrame].dx : cur.offsetX,
      baseY: store.fixedWalkFrame !== null ? existingKeys[store.fixedWalkFrame].dy : cur.offsetY,
      editingWalkStep: store.fixedWalkFrame,
      baseWalkKeys: existingKeys,
      cellZoom: cell.zoom,
      pushed: false,
      preSnap: store.capturePreSnapshot(store.selectedMountId),
    };
    canvas?.classList.add('is-dragging');
    canvas?.setPointerCapture(e.pointerId);
  });

  canvas?.addEventListener('pointermove', (e) => {
    if (!dragState || !canvas || store.editMode !== 'mount') return;
    const rect = canvas.getBoundingClientRect();
    const scaleToWorld = (canvas.width / rect.width) / dragState.cellZoom;
    const rawDx = (e.clientX - dragState.startClientX) * scaleToWorld;
    const rawDy = (e.clientY - dragState.startClientY) * scaleToWorld;
    if (!dragState.pushed && (Math.abs(rawDx) >= 0.5 || Math.abs(rawDy) >= 0.5)) {
      dragState.pushed = true;
    }
    const step = e.altKey ? 1 : STEP_OPTIONS[store.stepIdx];
    const nextX = dragState.baseX + Math.round(rawDx / step) * step;
    const nextY = dragState.baseY + Math.round(rawDy / step) * step;

    if (dragState.editingWalkStep !== null) {
      const nextKeys = dragState.baseWalkKeys.map((k) => ({ ...k }));
      nextKeys[dragState.editingWalkStep] = { dx: nextX, dy: nextY };
      updateRideDirAdjustment(store.activeDir, { walkKeys: nextKeys }, store.selectedMountId);
    } else {
      updateRideDirAdjustment(
        store.activeDir,
        { offsetX: nextX, offsetY: nextY },
        store.selectedMountId
      );
    }
    store.statusMessage = null;
    store.emit({});
  });

  const endDrag = () => {
    if (dragState && dragState.pushed) {
      const latest = store.capturePreSnapshot(store.selectedMountId);
      const label =
        dragState.editingWalkStep !== null
          ? `${store.getMountDisplayName(store.selectedMountId)} · F${dragState.editingWalkStep + 1}`
          : `${store.getMountDisplayName(store.selectedMountId)} · ${formatDirBadge(store.activeDir)} drag`;
      store.recordHistory(label, store.selectedMountId, dragState.preSnap, latest, store.activeDir);
      store.emit({ rebuildRoster: false });
    }
    dragState = null;
    canvas?.classList.remove('is-dragging');
  };
  canvas?.addEventListener('pointerup', endDrag);
  canvas?.addEventListener('pointercancel', endDrag);

  canvas?.addEventListener(
    'wheel',
    (e) => {
      if (store.viewMode !== 'single') return;
      e.preventDefault();
      const dirStep = e.deltaY < 0 ? 1 : -1;
      const nextIdx = Math.max(0, Math.min(ZOOM_OPTIONS.length - 1, store.singleZoomIdx + dirStep));
      if (nextIdx !== store.singleZoomIdx) {
        store.singleZoomIdx = nextIdx;
        sfx.select();
        store.emit({});
      }
    },
    { passive: false }
  );

  // Bezel View & Overlay Toggles
  dialog.querySelectorAll<HTMLButtonElement>('[data-rs-view]').forEach((b) => {
    b.addEventListener('click', () => {
      const v = b.getAttribute('data-rs-view') as ViewMode | null;
      if (!v) return;
      sfx.select();
      store.viewMode = v;
      if (v === 'octa') store.dirMode = '8d';
      if (v === 'sandbox') {
        sandbox.resetPosition();
      } else {
        sandbox.clearKeys();
      }
      store.emit({});
    });
  });

  dialog.querySelector('#rs-zoom-btn')?.addEventListener('click', () => {
    sfx.select();
    store.singleZoomIdx = (store.singleZoomIdx + 1) % ZOOM_OPTIONS.length;
    store.emit({});
  });

  dialog.querySelector('#rs-anim-toggle')?.addEventListener('click', () => {
    sfx.select();
    store.fixedWalkFrame = null;
    store.animMode = store.animMode === 'idle' ? 'walk' : 'idle';
    store.emit({});
  });

  dialog.querySelector('#rs-turn-toggle')?.addEventListener('click', () => {
    sfx.select();
    store.autoTurn = !store.autoTurn;
    lastTurnMs = performance.now();
    store.emit({});
  });

  dialog.querySelector('#rs-guide-toggle')?.addEventListener('click', () => {
    sfx.select();
    store.showGuide = !store.showGuide;
    store.emit({});
  });

  dialog.querySelector('#rs-ghost-toggle')?.addEventListener('click', () => {
    sfx.select();
    store.showGhost = !store.showGhost;
    store.emit({});
  });

  dialog.querySelector('#rs-crt-toggle')?.addEventListener('click', () => {
    sfx.select();
    store.showCrt = !store.showCrt;
    store.emit({});
  });

  dialog.querySelector('#rs-bg-btn')?.addEventListener('click', () => {
    sfx.select();
    store.bgIdx = (store.bgIdx + 1) % BG_MODES.length;
    store.emit({});
  });

  dialog.querySelector('#rs-mode-toggle')?.addEventListener('click', () => {
    sfx.select();
    store.editMode = store.editMode === 'mount' ? 'hero' : 'mount';
    store.emit({});
  });

  return {
    sandbox,
    start: () => {
      if (rafId === null && dialog.open) {
        lastTurnMs = performance.now();
        rafId = requestAnimationFrame(renderFrame);
      }
    },
    stop: () => {
      sandbox.clearKeys();
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    },
  };
}
