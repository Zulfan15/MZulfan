import {
  classifyDigiLandAt,
  DIGI_CELESTIA_CITADEL,
  DIGI_FROST_PALACE,
  DIGI_INFERNO_CITADEL,
  DIGI_MONUMENTS,
  DIGI_PLAZA_CONSOLE,
  DIGI_SECRET_WARP_CIRCLES,
  DIGI_YGGDRASIL,
  DIGI_ZEPHYR_CITADEL,
  type DigiMonumentSpec,
} from '../digiMap';
import { TILE_SIZE } from '../sprites';
import {
  drawBambooGrove,
  drawFlowerBed,
  drawLilyPond,
  drawPalmTree,
  drawPokemonForestCanopyTree,
  drawRockBoulder,
  drawWillowTree,
} from '../townBackground';
import { Tile, type TownMap } from '../types';
import {
  drawPortalAvenueArchOverheads,
  PORTAL_GATEHOUSE_REPLACED_PIER_IDS,
} from './digiPortalGatehouses';

export { drawPortalAvenueArchOverheads };

function pxRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  col: string
): void {
  ctx.fillStyle = col;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawGroundShadow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  y: number,
  rx: number,
  ry: number
): void {
  const x0 = Math.round(cx - rx);
  const y0 = Math.round(y - ry);
  const w = Math.round(rx * 2);
  const h = Math.round(ry * 2);
  pxRect(ctx, x0 + 4, y0, w - 8, h, 'rgba(15, 23, 42, 0.24)');
  pxRect(ctx, x0 + 1, y0 + 2, w - 2, h - 4, 'rgba(15, 23, 42, 0.24)');
}

function drawVolcanoPeak(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE;
  const h = m.h * TILE_SIZE;

  drawGroundShadow(ctx, x + w / 2, y + h - 4, w * 0.48, 11);

  pxRect(ctx, x + 2, y + h - 46, w - 4, 42, '#24120d');
  pxRect(ctx, x + 6, y + h - 48, w - 12, 40, '#3e2018');
  pxRect(ctx, x + 10, y + h - 38, 22, 26, '#5c3226');
  pxRect(ctx, x + w - 32, y + h - 34, 20, 22, '#4a261d');
  pxRect(ctx, x + 8, y + h - 56, 18, 24, '#2d1610');
  pxRect(ctx, x + 10, y + h - 54, 12, 18, '#6e3d2f');
  pxRect(ctx, x + w - 24, y + h - 52, 16, 20, '#2d1610');
  pxRect(ctx, x + w - 22, y + h - 50, 10, 14, '#542d22');

  pxRect(ctx, x + 16, y + 26, w - 32, 48, '#2b1510');
  pxRect(ctx, x + 20, y + 28, w - 40, 44, '#593125');
  pxRect(ctx, x + 24, y + 32, 18, 34, '#7d4839');
  pxRect(ctx, x + w - 42, y + 34, 16, 30, '#3d1f17');

  pxRect(ctx, x + 26, y + 10, w - 52, 24, '#361b14');
  pxRect(ctx, x + 30, y + 7, 16, 8, '#693b2e');
  pxRect(ctx, x + w - 46, y + 8, 14, 7, '#573025');
  pxRect(ctx, x + 24, y + 14, w - 48, 16, '#6e3e31');
  pxRect(ctx, x + 30, y + 12, 16, 4, '#9e5d4b');

  pxRect(ctx, x + 36, y + 14, w - 72, 12, '#c2410c');
  pxRect(ctx, x + 40, y + 16, w - 80, 8, '#f97316');
  pxRect(ctx, x + 46, y + 18, w - 92, 4, '#fef08a');

  pxRect(ctx, x + 36, y + 26, 6, 38, '#9a3412');
  pxRect(ctx, x + 37, y + 27, 4, 36, '#f97316');
  pxRect(ctx, x + 38, y + 28, 2, 34, '#fde047');

  pxRect(ctx, x + w - 42, y + 26, 6, 40, '#9a3412');
  pxRect(ctx, x + w - 41, y + 27, 4, 38, '#f97316');
  pxRect(ctx, x + w - 40, y + 28, 2, 36, '#fde047');
}

function drawObsidianForge(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE;
  const h = m.h * TILE_SIZE;

  drawGroundShadow(ctx, x + w / 2, y + h - 2, w * 0.46, 6);
  // Volcanic Blacksmith Foundry chassis & dark basalt masonry wall
  pxRect(ctx, x + 2, y + 10, w - 4, h - 12, '#120806');
  pxRect(ctx, x + 4, y + 12, w - 8, h - 16, '#38231e');
  pxRect(ctx, x + 6, y + 13, 12, h - 19, '#57362e');
  // Stepped dark slate-iron roof & blazing blast-chimney
  pxRect(ctx, x, y + 5, w, 9, '#0f172a');
  pxRect(ctx, x + 3, y + 2, w - 6, 8, '#334155');
  pxRect(ctx, x + 5, y + 3, w - 10, 3, '#64748b');
  pxRect(ctx, x + 5, y + 12, w - 10, 2, '#d97706');
  pxRect(ctx, x + w - 16, y - 6, 10, 15, '#0f172a');
  pxRect(ctx, x + w - 14, y - 5, 6, 12, '#334155');
  pxRect(ctx, x + w - 14, y - 6, 6, 3, '#f97316');
  // Roaring arched smelter mouth + magma hearth glow
  pxRect(ctx, x + 10, y + h - 21, 20, 18, '#120806');
  pxRect(ctx, x + 12, y + h - 18, 16, 14, '#c2410c');
  pxRect(ctx, x + 14, y + h - 15, 12, 11, '#f97316');
  pxRect(ctx, x + 16, y + h - 12, 8, 8, '#fef08a');
  // Exterior anvil, quenched cooling bucket & forged greatsword rack
  pxRect(ctx, x + 34, y + h - 13, 14, 5, '#475569');
  pxRect(ctx, x + 36, y + h - 8, 10, 5, '#1e293b');
  pxRect(ctx, x + 39, y + h - 15, 5, 2, '#f97316');
  pxRect(ctx, x + 49, y + h - 17, 7, 12, '#451a03');
  pxRect(ctx, x + 50, y + h - 19, 2, 10, '#cbd5e1');
  pxRect(ctx, x + 53, y + h - 18, 2, 9, '#fbbf24');
  pxRect(ctx, x + 5, y + h - 17, 4, 12, '#94a3b8');
  pxRect(ctx, x + 4, y + h - 8, 6, 2, '#eab308');
}

function drawDragonFangArch(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE;
  drawGroundShadow(ctx, x + w / 2, y + 29, 13, 4);
  // Dark basalt pedestal & blazing crimson rune threshold
  pxRect(ctx, x + 2, y + 20, 28, 10, '#120806');
  pxRect(ctx, x + 4, y + 18, 24, 6, '#38231e');
  pxRect(ctx, x + 10, y + 19, 12, 5, '#ea580c');
  pxRect(ctx, x + 13, y + 20, 6, 3, '#fef08a');
  // Twin curved ancient ivory dragon tusks with bone ridges
  pxRect(ctx, x + 3, y + 8, 8, 16, '#78716c');
  pxRect(ctx, x + 4, y + 4, 7, 17, '#d6d3d1');
  pxRect(ctx, x + 6, y + 1, 5, 11, '#f5f5f4');
  pxRect(ctx, x + 21, y + 8, 8, 16, '#78716c');
  pxRect(ctx, x + 21, y + 4, 7, 17, '#d6d3d1');
  pxRect(ctx, x + 21, y + 1, 5, 11, '#f5f5f4');
  // Crimson dragon banner bar linking tusks
  pxRect(ctx, x + 11, y + 9, 10, 3, '#92400e');
  pxRect(ctx, x + 13, y + 11, 6, 6, '#dc2626');
  pxRect(ctx, x + 15, y + 12, 2, 4, '#fde047');
}

function drawBasaltCrag(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  drawGroundShadow(ctx, x + 16, y + 29, 12, 4);
  // Stepped hexagonal obsidian basalt spire cluster with glowing base ember crack
  pxRect(ctx, x + 2, y + 20, 28, 10, '#120806');
  pxRect(ctx, x + 4, y + 7, 10, 19, '#271a18');
  pxRect(ctx, x + 6, y + 5, 6, 17, '#4a2e26');
  pxRect(ctx, x + 7, y + 5, 2, 14, '#78716c');
  pxRect(ctx, x + 12, y + 1, 10, 24, '#1c100d');
  pxRect(ctx, x + 14, y + 2, 6, 20, '#38231e');
  pxRect(ctx, x + 15, y + 3, 2, 16, '#92400e');
  pxRect(ctx, x + 21, y + 10, 8, 16, '#2d1712');
  pxRect(ctx, x + 12, y + 16, 4, 7, '#ea580c');
  pxRect(ctx, x + 13, y + 17, 2, 4, '#fef08a');
}

function drawLavaVent(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  pxRect(ctx, x + 2, y + 7, 12, 7, '#27140f');
  pxRect(ctx, x + 4, y + 5, 8, 6, '#4a2b20');
  pxRect(ctx, x + 5, y + 6, 6, 3, '#ea580c');
  pxRect(ctx, x + 6, y + 6, 4, 2, '#fde047');
}

function drawOrbitalRelayCore(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE;
  const h = m.h * TILE_SIZE;

  drawGroundShadow(ctx, x + w / 2, y + h - 3, w * 0.48, 8);

  pxRect(ctx, x + 3, y + 18, w - 6, h - 21, '#1e293b');
  pxRect(ctx, x + 6, y + 20, w - 12, h - 25, '#334155');
  pxRect(ctx, x + 4, y + 20, 6, h - 25, '#b45309');
  pxRect(ctx, x + w - 10, y + 20, 6, h - 25, '#b45309');
  pxRect(ctx, x + 10, y + 16, w - 20, 5, '#64748b');

  pxRect(ctx, x + 12, y + 22, 20, 34, '#0f172a');
  pxRect(ctx, x + 14, y + 20, 16, 6, '#d97706');
  pxRect(ctx, x + w - 32, y + 22, 20, 34, '#0f172a');
  pxRect(ctx, x + w - 30, y + 20, 16, 6, '#d97706');

  for (let row = 0; row < 4; row++) {
    pxRect(ctx, x + 16, y + 29 + row * 6, 12, 2, row % 2 === 0 ? '#38bdf8' : '#22d3ee');
    pxRect(ctx, x + w - 28, y + 29 + row * 6, 12, 2, row % 2 === 0 ? '#22d3ee' : '#fbbf24');
  }

  pxRect(ctx, x + w / 2 - 14, y + 9, 28, h - 16, '#475569');
  pxRect(ctx, x + w / 2 - 11, y + 12, 22, 4, '#94a3b8');
  pxRect(ctx, x + w / 2 - 10, y + 16, 20, 36, '#082f49');
  pxRect(ctx, x + w / 2 - 7, y + 21, 14, 20, '#0284c7');
  pxRect(ctx, x + w / 2 - 4, y + 24, 8, 12, '#67e8f9');
  pxRect(ctx, x + w / 2 - 2, y + 26, 4, 8, '#ffffff');
  pxRect(ctx, x + w / 2 - 2, y - 5, 4, 16, '#cbd5e1');
  pxRect(ctx, x + w / 2 - 1, y - 7, 2, 4, '#38bdf8');
}

function drawGiantGearWorks(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE;
  const h = m.h * TILE_SIZE;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const rOuter = Math.min(w, h) * 0.44;
  const rInner = rOuter * 0.72;

  pxRect(ctx, x + 2, y + 2, w - 4, h - 4, '#182232');
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(cx, cy, rOuter + 5, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI * 2) / 10;
    const tx = cx + Math.cos(a) * (rOuter - 1);
    const ty = cy + Math.sin(a) * (rOuter - 1);
    pxRect(ctx, tx - 3, ty - 3, 6, 6, '#d97706');
  }
  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.arc(cx, cy, rOuter - 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(cx, cy, rOuter - 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.arc(cx, cy, rInner * 0.55, 0, Math.PI * 2);
  ctx.fill();
  pxRect(ctx, cx - rInner + 3, cy - 2, (rInner - 3) * 2, 4, '#92400e');
  pxRect(ctx, cx - 2, cy - rInner + 3, 4, (rInner - 3) * 2, '#92400e');
  pxRect(ctx, cx - 4, cy - 4, 8, 8, '#cbd5e1');
  pxRect(ctx, cx - 2, cy - 2, 4, 4, '#38bdf8');
}

function drawSteelTurbine(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  drawGroundShadow(ctx, x + 16, y + 27, 13, 4);
  pxRect(ctx, x + 4, y + 6, 24, 22, '#1e293b');
  pxRect(ctx, x + 6, y + 8, 20, 18, '#475569');
  pxRect(ctx, x + 7, y + 8, 4, 18, '#b45309');
  pxRect(ctx, x + 21, y + 8, 4, 18, '#b45309');
  pxRect(ctx, x + 12, y + 11, 8, 12, '#0f172a');
  pxRect(ctx, x + 13, y + 13, 6, 2, '#38bdf8');
  pxRect(ctx, x + 13, y + 18, 6, 2, '#38bdf8');
}

function drawGantryCrane(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE;
  const h = m.h * TILE_SIZE;

  drawGroundShadow(ctx, x + w / 2, y + h - 3, w * 0.44, 6);
  pxRect(ctx, x + 5, y + 6, 6, h - 9, '#92400e');
  pxRect(ctx, x + 6, y + 6, 3, h - 9, '#d97706');
  pxRect(ctx, x + w - 11, y + 6, 6, h - 9, '#92400e');
  pxRect(ctx, x + w - 10, y + 6, 3, h - 9, '#d97706');
  pxRect(ctx, x + 2, y + 3, w - 4, 7, '#eab308');
  pxRect(ctx, x + 8, y + 3, 5, 7, '#1e293b');
  pxRect(ctx, x + 20, y + 3, 5, 7, '#1e293b');
  pxRect(ctx, x + 32, y + 3, 5, 7, '#1e293b');
  pxRect(ctx, x + w / 2 - 5, y + 1, 10, 10, '#475569');
  pxRect(ctx, x + w / 2 - 4, y + 11, 1, 9, '#cbd5e1');
  pxRect(ctx, x + w / 2 + 3, y + 11, 1, 9, '#cbd5e1');
  pxRect(ctx, x + w / 2 - 9, y + 20, 18, 16, '#1e293b');
  pxRect(ctx, x + w / 2 - 7, y + 22, 14, 12, '#0284c7');
  pxRect(ctx, x + w / 2 - 3, y + 26, 6, 4, '#fde047');
}

function drawHangarBeaconOrRadar(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  drawGroundShadow(ctx, x + 16, y + 28, 13, 5);
  pxRect(ctx, x + 4, y + 14, 24, 14, '#1e293b');
  pxRect(ctx, x + 6, y + 16, 20, 10, '#334155');
  pxRect(ctx, x + 8, y + 22, 16, 2, '#d97706');
  if (m.kind === 'radar_dish') {
    pxRect(ctx, x + 8, y + 4, 16, 11, '#cbd5e1');
    pxRect(ctx, x + 10, y + 6, 12, 7, '#0284c7');
    pxRect(ctx, x + 13, y + 8, 6, 3, '#67e8f9');
    pxRect(ctx, x + 15, y + 1, 2, 7, '#38bdf8');
  } else {
    pxRect(ctx, x + 10, y + 5, 12, 12, '#0284c7');
    pxRect(ctx, x + 13, y + 2, 6, 10, '#67e8f9');
  }
}

function drawGlacierPeak(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE;
  const h = m.h * TILE_SIZE;

  drawGroundShadow(ctx, x + w / 2, y + h - 3, w * 0.45, 7);
  pxRect(ctx, x + 8, y + 18, 22, h - 22, '#0369a1');
  pxRect(ctx, x + 10, y + 11, 16, h - 16, '#0ea5e9');
  pxRect(ctx, x + 13, y + 9, 8, h - 16, '#bae6fd');
  pxRect(ctx, x + 14, y + 10, 3, h - 20, '#ffffff');

  pxRect(ctx, x + 26, y + 5, 26, h - 9, '#0369a1');
  pxRect(ctx, x + 29, y + 7, 19, h - 13, '#38bdf8');
  pxRect(ctx, x + 32, y + 4, 11, h - 12, '#e0f2fe');
  pxRect(ctx, x + 34, y + 5, 4, h - 15, '#ffffff');

  pxRect(ctx, x + 48, y + 15, 22, h - 19, '#0284c7');
  pxRect(ctx, x + 51, y + 17, 14, h - 23, '#7dd3fc');
  pxRect(ctx, x + 53, y + 18, 5, h - 26, '#f0f9ff');
}

function drawAuroraLighthouse(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE;
  const h = m.h * TILE_SIZE;
  const cx = x + w / 2;

  drawGroundShadow(ctx, cx, y + h - 3, 24, 8);
  // Frosted sapphire-granite octagonal base plinth & snowdrift collar
  pxRect(ctx, x + 10, y + h - 18, w - 20, 14, '#0c2a4a');
  pxRect(ctx, x + 12, y + h - 17, w - 24, 11, '#475569');
  pxRect(ctx, x + 14, y + h - 16, w - 28, 7, '#e2e8f0');
  pxRect(ctx, cx - 5, y + h - 14, 10, 10, '#451a03');
  pxRect(ctx, cx - 3, y + h - 12, 6, 8, '#f59e0b');
  // Tapered alternating ivory & cobalt sea-tower shaft
  pxRect(ctx, x + 17, y + 15, w - 34, h - 32, '#082f49');
  pxRect(ctx, x + 19, y + 16, w - 38, h - 34, '#f1f5f9');
  pxRect(ctx, x + 19, y + 22, w - 38, 6, '#0284c7');
  pxRect(ctx, x + 19, y + 34, w - 38, 6, '#0284c7');
  pxRect(ctx, x + 21, y + 17, 6, h - 36, '#ffffff');
  // Snow-rimmed watch gallery & wrought-iron railing
  pxRect(ctx, x + 13, y + 12, w - 26, 5, '#0f172a');
  pxRect(ctx, x + 14, y + 11, w - 28, 3, '#e0f2fe');
  for (let rx = x + 15; rx <= x + w - 16; rx += 5) {
    pxRect(ctx, rx, y + 9, 1, 3, '#cbd5e1');
  }
  // Glowing golden-cyan Fresnel beacon lantern room & snowy dome
  pxRect(ctx, x + 18, y + 3, w - 36, 9, '#0c2a4a');
  pxRect(ctx, x + 20, y + 4, w - 40, 7, '#f59e0b');
  pxRect(ctx, x + 22, y + 5, w - 44, 5, '#fef08a');
  pxRect(ctx, x + 16, y, w - 32, 4, '#0369a1');
  pxRect(ctx, x + 19, y - 2, w - 38, 3, '#ffffff');
  pxRect(ctx, cx - 1, y - 5, 2, 4, '#fde047');
}

function drawFrostCabin(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE;
  const h = m.h * TILE_SIZE;

  drawGroundShadow(ctx, x + w / 2, y + h - 2, w * 0.46, 7);
  // Stone hearth foundation & cozy winter timber logs
  pxRect(ctx, x + 4, y + h - 7, w - 8, 5, '#475569');
  pxRect(ctx, x + 5, y + 16, w - 10, h - 20, '#451a03');
  pxRect(ctx, x + 7, y + 17, w - 14, h - 22, '#78350f');
  for (let ly = y + 19; ly < y + h - 7; ly += 4) {
    pxRect(ctx, x + 6, ly, w - 12, 2, '#92400e');
  }
  // Timber entry door with festive evergreen wreath & stacked firewood logs
  pxRect(ctx, x + 12, y + h - 19, 12, 14, '#291509');
  pxRect(ctx, x + 14, y + h - 17, 8, 12, '#854d0e');
  pxRect(ctx, x + 16, y + h - 15, 4, 4, '#15803d');
  pxRect(ctx, x + 17, y + h - 14, 2, 2, '#ef4444');
  pxRect(ctx, x + 20, y + h - 11, 2, 2, '#fbbf24');
  // Warm mulled-amber multi-pane window with snow-heaped sill
  pxRect(ctx, x + 31, y + h - 19, 16, 11, '#451a03');
  pxRect(ctx, x + 33, y + h - 17, 12, 7, '#f59e0b');
  pxRect(ctx, x + 35, y + h - 16, 8, 5, '#fef08a');
  pxRect(ctx, x + 38, y + h - 17, 2, 7, '#78350f');
  pxRect(ctx, x + 30, y + h - 9, 18, 2, '#ffffff');
  // Stacked firewood bundle along right wall
  pxRect(ctx, x + w - 13, y + h - 11, 7, 6, '#78350f');
  pxRect(ctx, x + w - 12, y + h - 10, 2, 2, '#fde68a');
  pxRect(ctx, x + w - 9, y + h - 10, 2, 2, '#fde68a');
  pxRect(ctx, x + w - 11, y + h - 8, 2, 2, '#fed7aa');
  // Stone fireplace chimney & thick snow-draped gabled roof + icicles
  pxRect(ctx, x + w - 19, y - 1, 9, 16, '#334155');
  pxRect(ctx, x + w - 17, y + 1, 5, 11, '#94a3b8');
  pxRect(ctx, x + w - 20, y - 2, 11, 3, '#ffffff');
  pxRect(ctx, x + 1, y + 7, w - 2, 12, '#0c4a6e');
  pxRect(ctx, x + 3, y + 4, w - 6, 9, '#bae6fd');
  pxRect(ctx, x + 6, y + 1, w - 12, 7, '#ffffff');
  for (let ix = x + 5; ix < x + w - 6; ix += 7) {
    pxRect(ctx, ix, y + 18, 2, ix % 2 === 0 ? 4 : 3, '#e0f2fe');
  }
}

function drawSnowPineAt(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  drawGroundShadow(ctx, x + 16, y + 29, 12, 4);
  pxRect(ctx, x + 13, y + 22, 6, 8, '#3f1d0b');
  pxRect(ctx, x + 14, y + 22, 3, 7, '#78350f');

  // Rich layered Nordic evergreen conifer boughs draped with scalloped fresh snowdrifts
  pxRect(ctx, x + 3, y + 16, 26, 7, '#064e3b');
  pxRect(ctx, x + 5, y + 15, 22, 6, '#0f766e');
  pxRect(ctx, x + 4, y + 16, 6, 3, '#e0f2fe');
  pxRect(ctx, x + 12, y + 15, 8, 3, '#ffffff');
  pxRect(ctx, x + 22, y + 16, 6, 3, '#e0f2fe');

  pxRect(ctx, x + 6, y + 9, 20, 8, '#064e3b');
  pxRect(ctx, x + 8, y + 8, 16, 7, '#0d9488');
  pxRect(ctx, x + 7, y + 9, 7, 3, '#f0f9ff');
  pxRect(ctx, x + 16, y + 8, 8, 3, '#ffffff');

  pxRect(ctx, x + 9, y + 3, 14, 7, '#0f766e');
  pxRect(ctx, x + 10, y + 2, 12, 5, '#e0f2fe');
  pxRect(ctx, x + 12, y, 8, 5, '#ffffff');
  pxRect(ctx, x + 14, y - 2, 4, 3, '#ffffff');
}

function drawCrystalGrottoOrIceberg(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE;
  const h = m.h * TILE_SIZE;
  drawGroundShadow(ctx, x + w / 2, y + h - 3, w * 0.44, 6);

  if (m.kind === 'crystal_grotto') {
    // Jagged dramatic alpine glacier rock & multifaceted amethyst-sapphire crystal cavern
    pxRect(ctx, x + 3, y + 14, w - 6, h - 16, '#0c2a4a');
    pxRect(ctx, x + 6, y + 8, w - 12, h - 12, '#0369a1');
    pxRect(ctx, x + 10, y + 4, w - 20, h - 10, '#38bdf8');
    pxRect(ctx, x + 5, y + 6, 8, 18, '#0284c7');
    pxRect(ctx, x + 7, y + 2, 4, 16, '#bae6fd');
    pxRect(ctx, x + w - 13, y + 7, 8, 17, '#7e22ce');
    pxRect(ctx, x + w - 11, y + 3, 4, 14, '#e879f9');
    // Deep sapphire cavern arch + hanging icicles & glowing singing crystals inside
    pxRect(ctx, x + w / 2 - 12, y + h - 24, 24, 21, '#081c36');
    pxRect(ctx, x + w / 2 - 9, y + h - 27, 18, 6, '#0f172a');
    pxRect(ctx, x + w / 2 - 9, y + h - 21, 18, 18, '#0c2a4a');
    pxRect(ctx, x + w / 2 - 6, y + h - 14, 5, 11, '#ec4899');
    pxRect(ctx, x + w / 2 - 5, y + h - 13, 2, 8, '#fbcfe8');
    pxRect(ctx, x + w / 2 + 1, y + h - 16, 6, 13, '#06b6d4');
    pxRect(ctx, x + w / 2 + 3, y + h - 15, 2, 10, '#cffafe');
    // Thick drifted snow cap & entrance icicles
    pxRect(ctx, x + 12, y + 3, w - 24, 5, '#e0f2fe');
    pxRect(ctx, x + 16, y + 1, w - 32, 3, '#ffffff');
    pxRect(ctx, x + w / 2 - 6, y + h - 22, 2, 4, '#bae6fd');
    pxRect(ctx, x + w / 2 + 4, y + h - 22, 2, 5, '#ffffff');
    return;
  }

  // Faceted translucent sea-iceberg spire cluster
  pxRect(ctx, x + 3, y + 14, w - 6, h - 16, '#0c4a6e');
  pxRect(ctx, x + 5, y + 9, 10, h - 12, '#0284c7');
  pxRect(ctx, x + 7, y + 6, 5, h - 12, '#bae6fd');
  pxRect(ctx, x + 11, y + 3, 12, h - 6, '#38bdf8');
  pxRect(ctx, x + 13, y + 1, 7, h - 7, '#e0f2fe');
  pxRect(ctx, x + 15, y + 2, 3, h - 10, '#ffffff');
  pxRect(ctx, x + 21, y + 10, 8, h - 13, '#7dd3fc');
}

function drawSylvanGuardianTree(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE;
  const h = m.h * TILE_SIZE;
  const cx = x + w / 2;

  drawGroundShadow(ctx, cx, y + h - 2, w * 0.52, 10);

  // Ancient ivory marble terrace dais
  pxRect(ctx, x + 8, y + h - 20, w - 16, 17, '#78716c');
  pxRect(ctx, x + 10, y + h - 22, w - 20, 14, '#f5f5f4');
  pxRect(ctx, x + 16, y + h - 19, w - 32, 3, '#f472b6');

  // Silver-white sacred birch bark trunk
  pxRect(ctx, cx - 12, y + 28, 24, h - 42, '#64748b');
  pxRect(ctx, cx - 9, y + 28, 18, h - 42, '#e2e8f0');
  pxRect(ctx, cx - 6, y + 30, 8, h - 44, '#ffffff');
  pxRect(ctx, cx - 17, y + h - 24, 8, 7, '#cbd5e1');
  pxRect(ctx, cx + 9, y + h - 24, 8, 7, '#cbd5e1');

  // Eternal Sakura & Sunlit Emerald Blossom Canopy
  drawPokemonForestCanopyTree(ctx, x - 2, y + 8, false, 4);
  drawPokemonForestCanopyTree(ctx, x + 44, y + 8, false, 4);
  drawPokemonForestCanopyTree(ctx, x + 21, y - 4, false, 4);
  drawPokemonForestCanopyTree(ctx, x + 12, y + 8, false, 3);
  drawPokemonForestCanopyTree(ctx, x + 30, y + 8, false, 4);
}

function seededHash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

/**
 * Evaluates the shared S-curve horizontal spine of Yggdrasil at any world-space Y (`798 -> 460`)
 * so the ground-layer base collar (`baseY - 36` splice), 2.5D overhead trunk, occlusion check,
 * and living sap/mote FX align at 1:1 pixel accuracy.
 */
export function evalYggdrasilTrunkSpineX(worldY: number): number {
  const cx = (DIGI_YGGDRASIL.x + DIGI_YGGDRASIL.w / 2) * TILE_SIZE; // 808px
  const u = clamp01((798 - worldY) / 338);
  return cx + Math.sin(u * Math.PI * 1.92) * 26;
}

const BRAID_GOLD_PALETTE = [
  '#2c1406',
  '#4f270c',
  '#7c4316',
  '#b06a24',
  '#db9938',
  '#f4cb66',
  '#fff0ae',
] as const;

function shadeBraidGoldPixel(
  lum: number,
  z: number,
  nx: number,
  u: number,
  wy: number,
  x: number,
  sIdx: number
): string {
  if (z < -0.15 && lum < 0.22 && seededHash(Math.round(wy * 2.1 + x * 1.9 + sIdx * 13)) < 0.18) {
    return seededHash(wy * 3 + x) > 0.5 ? '#4da63b' : '#2f7a2d';
  }
  // Luminous cyan-gold Digital World data veins threading helically up from DigiDex roots
  if (z > 0.18 && Math.abs(nx + 0.14) < 0.11) {
    const pulse = Math.sin(u * 20 + sIdx * 1.65);
    if (pulse > 0.58) {
      return pulse > 0.8 ? '#a5f3fc' : '#67e8f9';
    }
    if (pulse < -0.58 && lum >= 0.34 && lum < 0.55) {
      return '#fde047';
    }
  }
  if (lum < 0.12) return BRAID_GOLD_PALETTE[0];
  if (lum < 0.28) return BRAID_GOLD_PALETTE[1];
  if (lum < 0.45) return BRAID_GOLD_PALETTE[2];
  if (lum < 0.62) return BRAID_GOLD_PALETTE[3];
  if (lum < 0.78) return BRAID_GOLD_PALETTE[4];
  if (lum < 0.92) return BRAID_GOLD_PALETTE[5];
  return BRAID_GOLD_PALETTE[6];
}

/**
 * Draws the braided golden-bronze helical wood cables along Yggdrasil's S-curved trunk using
 * 1px-tall horizontal scanline runs sorted back-to-front per row — eliminating all square-stamp
 * overdraw so the golden helical bark shines cleanly across the entire splice seam.
 */
function drawYggdrasilBraidedTrunkRange(
  ctx: CanvasRenderingContext2D,
  originX: number,
  originY: number,
  worldYStart: number,
  worldYEnd: number
): void {
  const yTop = Math.min(worldYStart, worldYEnd);
  const yBot = Math.max(worldYStart, worldYEnd);
  const strandCount = 5;

  interface BraidStrandRow {
    sx: number;
    r: number;
    z: number;
    sIdx: number;
  }

  for (let wy = Math.round(yBot); wy >= Math.round(yTop); wy--) {
    const ry = Math.round(wy - originY);
    const u = clamp01((798 - wy) / 338);
    const spineX = evalYggdrasilTrunkSpineX(wy);
    const baseFlare = 1 + Math.pow(Math.max(0, 1 - u * 2.5), 2.0) * 0.78;
    const spread = 17.5 * baseFlare * (1 - u * 0.26);
    const baseR = 8.9 * (0.92 + baseFlare * 0.16) * (1 - u * 0.26);

    const strands: BraidStrandRow[] = [];
    for (let s = 0; s < strandCount; s++) {
      const twistPhase = u * Math.PI * 3.35 + (s / strandCount) * Math.PI * 2;
      const sx = spineX + Math.sin(twistPhase) * spread + Math.sin(u * 13 + s * 1.9) * 1.4;
      const z = Math.cos(twistPhase);
      const r = baseR * (0.82 + (z + 1) * 0.16);
      strands.push({ sx, r, z, sIdx: s });
    }

    // Painter's order from rear strands (`z < 0`) to foreground strands (`z > 0`)
    strands.sort((a, b) => a.z - b.z);

    for (const st of strands) {
      const cxLocal = st.sx - originX;
      const xL = Math.round(cxLocal - st.r);
      const xR = Math.round(cxLocal + st.r);
      const borderCol = st.z >= 0 ? '#140802' : '#1e0d04';

      pxRect(ctx, xL - 1, ry, 1, 1, borderCol);
      pxRect(ctx, xR + 1, ry, 1, 1, borderCol);

      let runStart = xL;
      let runCol = '';
      for (let x = xL; x <= xR; x++) {
        const nx = (x - cxLocal) / Math.max(1, st.r);
        const light = nx * 0.55 + (st.z + 1) * 0.34;
        const grain =
          Math.sin(nx * 6.5 + u * 22 + st.sIdx * 1.7) * 0.08 +
          (seededHash(Math.round(wy * 1.3 + x * 0.7 + st.sIdx * 31)) - 0.5) * 0.07;
        const col = shadeBraidGoldPixel(light + grain, st.z, nx, u, wy, x, st.sIdx);
        if (col !== runCol) {
          if (runCol) {
            ctx.fillStyle = runCol;
            ctx.fillRect(runStart, ry, x - runStart, 1);
          }
          runStart = x;
          runCol = col;
        }
      }
      if (runCol) {
        ctx.fillStyle = runCol;
        ctx.fillRect(runStart, ry, xR - runStart + 1, 1);
      }
    }
  }
}

function stampPixelDisk(ctx: CanvasRenderingContext2D, bx: number, by: number, r: number, col: string): void {
  const ir = Math.max(1, Math.round(r));
  const cx = Math.round(bx);
  const cy = Math.round(by);
  ctx.fillStyle = col;
  if (ir <= 1) {
    ctx.fillRect(cx, cy, Math.max(1, Math.round(r * 2)), Math.max(1, Math.round(r * 2)));
    return;
  }
  const rSq = (r + 0.25) * (r + 0.25);
  for (let dy = -ir; dy <= ir; dy++) {
    const rem = rSq - dy * dy;
    if (rem < 0) continue;
    const dx = Math.floor(Math.sqrt(rem));
    ctx.fillRect(cx - dx, cy + dy, dx * 2 + 1, 1);
  }
}

/**
 * Draws a cubic Bezier serpentine limb or root coil using 6 global shading passes (outline ->
 * deep umber -> rich bronze -> burnished ochre -> sunlit gold ridge -> intertwined twist) so
 * earlier dark outline stamps never overwrite later golden highlights.
 */
function drawSerpentineWoodCurve(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  cx1: number,
  cy1: number,
  cx2: number,
  cy2: number,
  x1: number,
  y1: number,
  rStart: number,
  rEnd: number,
  braided = false,
  mossRatio = 0.16,
  drawOutline = true
): void {
  const approxLen =
    Math.hypot(cx1 - x0, cy1 - y0) + Math.hypot(cx2 - cx1, cy2 - cy1) + Math.hypot(x1 - cx2, y1 - cy2);
  const steps = Math.max(14, Math.ceil(approxLen * 1.35));
  const pts: Array<{
    bx: number;
    by: number;
    r: number;
    nx: number;
    ny: number;
    t: number;
    idx: number;
  }> = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const inv = 1 - t;
    const bx =
      inv * inv * inv * x0 + 3 * inv * inv * t * cx1 + 3 * inv * t * t * cx2 + t * t * t * x1;
    const by =
      inv * inv * inv * y0 + 3 * inv * inv * t * cy1 + 3 * inv * t * t * cy2 + t * t * t * y1;
    const tx = 3 * inv * inv * (cx1 - x0) + 6 * inv * t * (cx2 - cx1) + 3 * t * t * (x1 - cx2);
    const ty = 3 * inv * inv * (cy1 - y0) + 6 * inv * t * (cy2 - cy1) + 3 * t * t * (y1 - cy2);
    const tLen = Math.max(0.001, Math.hypot(tx, ty));
    // Orient normal upward toward sky light (`ny <= 0`) regardless of left/right limb direction
    let nx = -ty / tLen;
    let ny = tx / tLen;
    if (ny > 0) {
      nx = -nx;
      ny = -ny;
    }
    const r = rStart + (rEnd - rStart) * t;
    pts.push({ bx, by, r, nx, ny, t, idx: i });
  }

  // Pass 1: Continuous dark silhouette outline (optional so bark collar joins blend cleanly)
  if (drawOutline) {
    for (const p of pts) {
      stampPixelDisk(ctx, p.bx, p.by, p.r + 1.1, '#140802');
    }
  }

  // Pass 2: Deep umber shadow wood base
  for (const p of pts) {
    stampPixelDisk(ctx, p.bx, p.by, p.r, '#47220a');
  }

  // Pass 3: Rich warm bronze body shifted toward sunlit upper rim
  for (const p of pts) {
    if (p.r >= 1.1) {
      stampPixelDisk(ctx, p.bx + p.nx * p.r * 0.12 + 0.5, p.by + p.ny * p.r * 0.18, p.r * 0.84, '#8c4e1a');
    }
  }

  // Pass 4: Burnished ochre-gold midtone core
  for (const p of pts) {
    if (p.r >= 1.4) {
      stampPixelDisk(ctx, p.bx + p.nx * p.r * 0.25 + 0.8, p.by + p.ny * p.r * 0.34, p.r * 0.62, '#cc882e');
    }
  }

  // Pass 5: Sunlit bright gold ridge + pale cream specular flecks + subtle moss underside
  for (const p of pts) {
    const ridgeX = Math.round(p.bx + p.nx * p.r * 0.4 + 1.0);
    const ridgeY = Math.round(p.by + p.ny * p.r * 0.48);
    const rw = Math.max(1, Math.round(p.r * 0.36));
    pxRect(ctx, ridgeX, ridgeY, rw, 1, '#f3c760');

    const h = seededHash(p.idx * 19 + Math.round(x0 + y0));
    if (h > 0.45 && p.r >= 1.8) {
      pxRect(ctx, ridgeX, ridgeY, Math.max(1, Math.floor(rw * 0.65)), 1, '#fff0ae');
    }
    if (mossRatio > 0 && p.r >= 2.2 && h < mossRatio * 0.28) {
      pxRect(
        ctx,
        Math.round(p.bx - p.nx * p.r * 0.5),
        Math.round(p.by - p.ny * p.r * 0.5),
        2,
        2,
        '#3a822d'
      );
    }
  }

  // Pass 6: Smooth golden helical sheen weaving naturally along main boughs & coiled roots
  if (braided) {
    const braidPts: Array<{ sx: number; sy: number; sr: number; depthZ: number; idx: number }> = [];
    for (const p of pts) {
      if (p.r < 2.6 || p.t < 0.08 || p.t > 0.94) continue;
      const phase = p.t * Math.PI * 4.5 + (x0 + y0) * 0.04;
      const depthZ = Math.cos(phase);
      if (depthZ <= -0.1) continue;
      const offset = Math.sin(phase) * p.r * 0.48;
      braidPts.push({
        sx: p.bx + p.nx * offset,
        sy: p.by + p.ny * offset,
        sr: p.r * 0.28 * Math.min(1, (depthZ + 0.1) * 1.4),
        depthZ,
        idx: p.idx,
      });
    }
    for (const bp of braidPts) {
      stampPixelDisk(ctx, bp.sx, bp.sy, bp.sr + 0.7, '#63330f');
    }
    for (const bp of braidPts) {
      stampPixelDisk(ctx, bp.sx, bp.sy, bp.sr, '#c9842c');
    }
    for (const bp of braidPts) {
      stampPixelDisk(ctx, bp.sx + 0.4, bp.sy - 0.3, Math.max(0.7, bp.sr * 0.68), '#f6d26c');
      if (bp.depthZ > 0.55 && bp.idx % 11 === 0) {
        pxRect(ctx, Math.round(bp.sx), Math.round(bp.sy - 1), 2, 1, bp.idx % 22 === 0 ? '#67e8f9' : '#fef08a');
      } else if (bp.depthZ > 0.42) {
        pxRect(ctx, Math.round(bp.sx), Math.round(bp.sy - 1), 2, 1, '#fff0ae');
      }
    }
  }
}

/**
 * Draws Yggdrasil's swirling golden-bronze root coils spreading across File City Plaza.
 * The braided lower trunk (`worldY 798 -> 740`) is drawn FIRST so the shaft rises cleanly ABOVE
 * the roots, while overlapping golden S-roots frame the DigiDex Console alcove.
 */
export function drawCentralYggdrasilBase(ctx: CanvasRenderingContext2D): void {
  const cx = (DIGI_YGGDRASIL.x + DIGI_YGGDRASIL.w / 2) * TILE_SIZE; // 808px
  const baseY = (DIGI_YGGDRASIL.y + DIGI_YGGDRASIL.h) * TILE_SIZE; // 816px

  // 1. Organic Scalloped Root-Base Shadow + Warm Sanctuary Root Glow
  fillScallopedEllipseRows(ctx, cx, baseY - 2, 198, 64, 41, 'rgba(8, 28, 18, 0.16)', 1.15);
  fillScallopedEllipseRows(ctx, cx - 76, baseY + 6, 86, 36, 73, 'rgba(8, 28, 18, 0.15)', 1.2);
  fillScallopedEllipseRows(ctx, cx + 76, baseY + 6, 86, 36, 97, 'rgba(8, 28, 18, 0.15)', 1.2);
  ctx.fillStyle = 'rgba(250, 204, 21, 0.09)';
  ctx.beginPath();
  ctx.ellipse(cx, baseY - 6, 185, 56, 0, 0, Math.PI * 2);
  ctx.fill();

  // Soft sanctuary moss cushions nestled along the plaza border
  for (let i = 0; i < 44; i++) {
    const h = seededHash(i * 19 + 7);
    const rx = cx - 146 + h * 292;
    const ry = baseY - 22 + seededHash(i * 31) * 38;
    pxRect(ctx, rx, ry, 10, 5, '#123815');
    pxRect(ctx, rx + 1, ry, 7, 3, '#216634');
    if (i % 3 === 0) pxRect(ctx, rx + 2, ry, 4, 2, '#5cb83d');
  }

  // 2. Subtle North rear anchor roots behind the braided collar (`baseY - 30 -> baseY - 13`)
  drawSerpentineWoodCurve(ctx, cx - 22, baseY - 30, cx - 44, baseY - 26, cx - 64, baseY - 14, cx - 90, baseY - 13, 6.5, 1.8, false, 0.3);
  drawSerpentineWoodCurve(ctx, cx + 22, baseY - 30, cx + 44, baseY - 26, cx + 66, baseY - 13, cx + 92, baseY - 12, 6.5, 1.8, false, 0.3);

  // 3. Lower Braided Golden Trunk Collar (`worldY 798 -> 740`) DRAWN FIRST so roots coil forward over base
  drawYggdrasilBraidedTrunkRange(ctx, 0, 0, 798, 740);

  // 4. Swirling Golden-Bronze S-Curved Roots (~316px wide) cascading outward & forward from lower collar
  // Outer sweeping Western root + coiling fork tendrils
  drawSerpentineWoodCurve(ctx, cx - 22, baseY - 32, cx - 60, baseY - 24, cx - 90, baseY + 12, cx - 156, baseY + 5, 11.8, 1.8, true, 0.22);
  drawSerpentineWoodCurve(ctx, cx - 76, baseY - 3, cx - 102, baseY + 14, cx - 124, baseY + 4, cx - 142, baseY + 17, 6.5, 1.4, false, 0.25);
  drawSerpentineWoodCurve(ctx, cx - 108, baseY + 5, cx - 126, baseY + 16, cx - 140, baseY + 10, cx - 152, baseY + 13, 4.0, 1.2, false, 0.25);

  // Outer sweeping Eastern root + coiling fork tendrils
  drawSerpentineWoodCurve(ctx, cx + 24, baseY - 32, cx + 62, baseY - 22, cx + 94, baseY + 12, cx + 158, baseY + 6, 11.8, 1.8, true, 0.22);
  drawSerpentineWoodCurve(ctx, cx + 78, baseY - 2, cx + 104, baseY + 15, cx + 126, baseY + 5, cx + 144, baseY + 18, 6.5, 1.4, false, 0.25);
  drawSerpentineWoodCurve(ctx, cx + 110, baseY + 6, cx + 128, baseY + 16, cx + 142, baseY + 10, cx + 154, baseY + 14, 4.0, 1.2, false, 0.25);

  // Swirling Mid-Foreground Helical Roots embracing left & right flanks of the DigiDex Console alcove
  drawSerpentineWoodCurve(ctx, cx - 14, baseY - 28, cx - 42, baseY - 12, cx - 34, baseY + 12, cx - 96, baseY + 20, 9.6, 1.8, true, 0.18);
  drawSerpentineWoodCurve(ctx, cx - 48, baseY + 4, cx - 64, baseY + 18, cx - 72, baseY + 14, cx - 80, baseY + 24, 5.2, 1.4, false, 0.2);
  drawSerpentineWoodCurve(ctx, cx + 16, baseY - 28, cx + 44, baseY - 12, cx + 36, baseY + 12, cx + 98, baseY + 21, 9.6, 1.8, true, 0.18);
  drawSerpentineWoodCurve(ctx, cx + 50, baseY + 5, cx + 66, baseY + 18, cx + 74, baseY + 15, cx + 82, baseY + 24, 5.2, 1.4, false, 0.2);

  // 3b. Flanking 3D Forward Buttress Spurs anchoring widened lower shaft
  drawSerpentineWoodCurve(ctx, cx - 18, baseY - 36, cx - 42, baseY - 12, cx - 58, baseY + 14, cx - 118, baseY + 16, 9.2, 2.2, true, 0.2);
  drawSerpentineWoodCurve(ctx, cx + 18, baseY - 36, cx + 44, baseY - 12, cx + 60, baseY + 14, cx + 120, baseY + 17, 9.2, 2.2, true, 0.2);

  // Inner Swirled Gold Arch cradling DigiDex Console cleanly (`cx ± 28`)
  drawSerpentineWoodCurve(ctx, cx - 22, baseY - 26, cx - 32, baseY - 14, cx - 36, baseY - 4, cx - 44, baseY + 6, 8.2, 2.2, false, 0.18);
  drawSerpentineWoodCurve(ctx, cx + 22, baseY - 26, cx + 32, baseY - 14, cx + 36, baseY - 4, cx + 44, baseY + 6, 8.2, 2.2, false, 0.18);
  drawSerpentineWoodCurve(ctx, cx - 24, baseY - 26, cx - 10, baseY - 17, cx + 10, baseY - 17, cx + 24, baseY - 26, 6.4, 6.4, false, 0.2);
  // Carved cyan-gold DigiDex root rune keystone embedded at the arch crest
  pxRect(ctx, cx - 5, baseY - 25, 10, 6, '#1e293b');
  pxRect(ctx, cx - 4, baseY - 24, 8, 4, '#0284c7');
  pxRect(ctx, cx - 2, baseY - 23, 4, 2, '#67e8f9');
  pxRect(ctx, cx - 1, baseY - 24, 2, 4, '#fef08a');

  // 5. Lush emerald moss fern beds & sparse golden/cyan sanctuary blossoms tucked in root pockets
  for (const [fx, fy, blossom] of [
    [cx - 128, baseY + 5, '#fde047'],
    [cx - 92, baseY + 14, '#7dd3fc'],
    [cx - 56, baseY + 6, '#fde047'],
    [cx + 50, baseY + 6, '#7dd3fc'],
    [cx + 88, baseY + 15, '#fde047'],
    [cx + 122, baseY + 6, '#7dd3fc'],
    [cx - 144, baseY + 1, ''],
    [cx + 140, baseY + 2, ''],
  ] as const) {
    pxRect(ctx, fx, fy, 11, 5, '#0d3020');
    pxRect(ctx, fx + 1, fy - 1, 9, 3, '#216634');
    pxRect(ctx, fx + 2, fy - 2, 6, 2, '#50a843');
    pxRect(ctx, fx + 4, fy - 2, 3, 1, '#aee864');
    if (blossom) {
      pxRect(ctx, fx + 5, fy - 3, 2, 2, blossom);
    }
  }
}

const CANOPY_W = 688;
const CANOPY_H = 564;
let cachedYggdrasilCanopyCanvas: HTMLCanvasElement | null = null;

interface CanopyLobe {
  readonly dx: number;
  readonly dy: number;
  readonly rx: number;
  readonly ry: number;
}

interface CanopyClusterSpec {
  readonly cx: number;
  readonly cy: number;
  readonly sunBias: number;
  readonly lobes: readonly CanopyLobe[];
  readonly vines?: number;
  readonly skipAutoTwigs?: boolean;
}

/**
 * Deep pine-emerald inner canopy billows tucked BEHIND the main golden limbs so the
 * crown feels lush, layered, and unified rather than flat detached leaf plates.
 */
const YGGDRASIL_INNER_CANOPY_CLUSTERS: readonly CanopyClusterSpec[] = [
  {
    cx: 266,
    cy: 230,
    sunBias: 0.4,
    lobes: [
      { dx: -24, dy: 4, rx: 38, ry: 22 },
      { dx: 12, dy: -4, rx: 44, ry: 26 },
      { dx: 34, dy: 8, rx: 34, ry: 20 },
    ],
  },
  {
    cx: 422,
    cy: 224,
    sunBias: 0.38,
    lobes: [
      { dx: -32, dy: 6, rx: 36, ry: 21 },
      { dx: 4, dy: -4, rx: 44, ry: 26 },
      { dx: 32, dy: 6, rx: 36, ry: 21 },
    ],
  },
  {
    cx: 348,
    cy: 184,
    sunBias: 0.44,
    lobes: [
      { dx: -34, dy: 6, rx: 38, ry: 22 },
      { dx: 0, dy: -6, rx: 46, ry: 27 },
      { dx: 34, dy: 6, rx: 38, ry: 22 },
    ],
  },
  {
    cx: 192,
    cy: 186,
    sunBias: 0.45,
    lobes: [
      { dx: -26, dy: 4, rx: 36, ry: 21 },
      { dx: 10, dy: -4, rx: 40, ry: 24 },
      { dx: 32, dy: 8, rx: 30, ry: 18 },
    ],
  },
  {
    cx: 494,
    cy: 188,
    sunBias: 0.4,
    lobes: [
      { dx: -28, dy: 6, rx: 34, ry: 20 },
      { dx: 6, dy: -4, rx: 42, ry: 24 },
      { dx: 32, dy: 6, rx: 34, ry: 20 },
    ],
  },
  {
    cx: 292,
    cy: 118,
    sunBias: 0.48,
    lobes: [
      { dx: -24, dy: 4, rx: 36, ry: 21 },
      { dx: 10, dy: -4, rx: 42, ry: 25 },
    ],
  },
  {
    cx: 404,
    cy: 118,
    sunBias: 0.44,
    lobes: [
      { dx: -16, dy: 4, rx: 40, ry: 23 },
      { dx: 22, dy: -2, rx: 36, ry: 21 },
    ],
  },
  {
    cx: 338,
    cy: 256,
    sunBias: 0.36,
    lobes: [
      { dx: -28, dy: 4, rx: 36, ry: 22 },
      { dx: 10, dy: -2, rx: 40, ry: 24 },
      { dx: 36, dy: 8, rx: 30, ry: 18 },
    ],
  },
];

/**
 * 17 overlapping asymmetric multi-lobed emerald-viridian foliage clusters arranged into a lush
 * World Tree Yggdrasil crown (strictly within local x ∈ [52, 636] clear of adjacent Citadels),
 * lit from top-left with sacred golden dew blossoms & digital crystal buds.
 */
const YGGDRASIL_CANOPY_CLUSTERS: readonly CanopyClusterSpec[] = [
  // Far-West & Mid-West cascading sanctuary wings
  {
    cx: 112,
    cy: 304,
    sunBias: 0.56,
    vines: 4,
    lobes: [
      { dx: -28, dy: 4, rx: 32, ry: 19 },
      { dx: 0, dy: -4, rx: 40, ry: 23 },
      { dx: 28, dy: 2, rx: 30, ry: 17 },
      { dx: -6, dy: -14, rx: 26, ry: 15 },
    ],
  },
  {
    cx: 212,
    cy: 256,
    sunBias: 0.64,
    vines: 3,
    lobes: [
      { dx: -22, dy: 4, rx: 29, ry: 18 },
      { dx: 2, dy: -4, rx: 35, ry: 22 },
      { dx: 24, dy: 3, rx: 27, ry: 17 },
    ],
  },
  {
    cx: 242,
    cy: 290,
    sunBias: 0.56,
    vines: 3,
    lobes: [
      { dx: -22, dy: 4, rx: 28, ry: 17 },
      { dx: 4, dy: -4, rx: 34, ry: 20 },
      { dx: 26, dy: 4, rx: 26, ry: 16 },
    ],
  },
  {
    cx: 126,
    cy: 208,
    sunBias: 0.68,
    vines: 4,
    lobes: [
      { dx: -30, dy: 5, rx: 34, ry: 20 },
      { dx: -2, dy: -6, rx: 42, ry: 25 },
      { dx: 28, dy: 3, rx: 32, ry: 19 },
      { dx: 8, dy: -16, rx: 26, ry: 16 },
    ],
  },
  {
    cx: 268,
    cy: 184,
    sunBias: 0.64,
    vines: 2,
    lobes: [
      { dx: -18, dy: 3, rx: 27, ry: 17 },
      { dx: 4, dy: -4, rx: 32, ry: 20 },
      { dx: 22, dy: 4, rx: 24, ry: 16 },
    ],
  },
  {
    cx: 198,
    cy: 140,
    sunBias: 0.78,
    vines: 4,
    lobes: [
      { dx: -34, dy: 6, rx: 36, ry: 21 },
      { dx: -4, dy: -5, rx: 44, ry: 27 },
      { dx: 32, dy: 4, rx: 36, ry: 21 },
      { dx: 6, dy: -18, rx: 30, ry: 17 },
    ],
  },
  {
    cx: 286,
    cy: 138,
    sunBias: 0.78,
    vines: 2,
    lobes: [
      { dx: -24, dy: 4, rx: 29, ry: 18 },
      { dx: 4, dy: -5, rx: 35, ry: 21 },
      { dx: 28, dy: 4, rx: 27, ry: 17 },
    ],
  },
  {
    cx: 244,
    cy: 84,
    sunBias: 0.84,
    vines: 3,
    lobes: [
      { dx: -28, dy: 5, rx: 33, ry: 20 },
      { dx: 2, dy: -5, rx: 40, ry: 25 },
      { dx: 28, dy: 4, rx: 31, ry: 18 },
      { dx: -4, dy: -16, rx: 26, ry: 15 },
    ],
  },
  // Central Soaring Heart, Trunk-Fork Seam Cover & Grand Apex Crown Dome
  {
    cx: 332,
    cy: 268,
    sunBias: 0.62,
    vines: 3,
    skipAutoTwigs: true,
    lobes: [
      { dx: -30, dy: 6, rx: 32, ry: 21 },
      { dx: 0, dy: -4, rx: 38, ry: 24 },
      { dx: 30, dy: 5, rx: 32, ry: 21 },
      { dx: 4, dy: -16, rx: 28, ry: 17 },
    ],
  },
  {
    cx: 352,
    cy: 128,
    sunBias: 0.74,
    vines: 3,
    lobes: [
      { dx: -30, dy: 5, rx: 35, ry: 21 },
      { dx: 2, dy: -4, rx: 43, ry: 25 },
      { dx: 32, dy: 5, rx: 33, ry: 20 },
      { dx: 6, dy: -15, rx: 27, ry: 16 },
    ],
  },
  {
    cx: 350,
    cy: 52,
    sunBias: 0.9,
    vines: 4,
    lobes: [
      { dx: -54, dy: 10, rx: 38, ry: 21 },
      { dx: -22, dy: -2, rx: 46, ry: 26 },
      { dx: 14, dy: -8, rx: 48, ry: 27 },
      { dx: 48, dy: 6, rx: 38, ry: 21 },
      { dx: 0, dy: -20, rx: 36, ry: 18 },
    ],
  },
  // Sunlit Eastern & Far-East cascading sanctuary terraces
  {
    cx: 414,
    cy: 136,
    sunBias: 0.72,
    vines: 2,
    lobes: [
      { dx: -26, dy: 4, rx: 29, ry: 18 },
      { dx: 4, dy: -4, rx: 35, ry: 21 },
      { dx: 26, dy: 5, rx: 27, ry: 17 },
    ],
  },
  {
    cx: 454,
    cy: 86,
    sunBias: 0.78,
    vines: 3,
    lobes: [
      { dx: -28, dy: 4, rx: 33, ry: 19 },
      { dx: 4, dy: -5, rx: 41, ry: 25 },
      { dx: 30, dy: 6, rx: 30, ry: 19 },
      { dx: 8, dy: -16, rx: 24, ry: 15 },
    ],
  },
  {
    cx: 508,
    cy: 144,
    sunBias: 0.72,
    vines: 5,
    lobes: [
      { dx: -34, dy: 5, rx: 36, ry: 21 },
      { dx: 2, dy: -5, rx: 44, ry: 26 },
      { dx: 34, dy: 5, rx: 34, ry: 20 },
      { dx: 10, dy: -18, rx: 28, ry: 16 },
    ],
  },
  {
    cx: 454,
    cy: 224,
    sunBias: 0.58,
    vines: 2,
    lobes: [
      { dx: -20, dy: 4, rx: 27, ry: 17 },
      { dx: 4, dy: -4, rx: 33, ry: 21 },
      { dx: 26, dy: 4, rx: 25, ry: 16 },
    ],
  },
  {
    cx: 448,
    cy: 290,
    sunBias: 0.52,
    vines: 3,
    skipAutoTwigs: true,
    lobes: [
      { dx: -20, dy: 13, rx: 32, ry: 18 },
      { dx: -24, dy: 4, rx: 28, ry: 17 },
      { dx: 4, dy: -4, rx: 34, ry: 20 },
      { dx: 26, dy: 4, rx: 26, ry: 16 },
    ],
  },
  {
    cx: 572,
    cy: 212,
    sunBias: 0.62,
    vines: 5,
    lobes: [
      { dx: -28, dy: 5, rx: 32, ry: 19 },
      { dx: 2, dy: -5, rx: 39, ry: 23 },
      { dx: 26, dy: 6, rx: 27, ry: 17 },
      { dx: 4, dy: -14, rx: 24, ry: 15 },
    ],
  },
  {
    cx: 576,
    cy: 286,
    sunBias: 0.5,
    vines: 4,
    lobes: [
      { dx: -26, dy: 4, rx: 30, ry: 18 },
      { dx: 2, dy: -4, rx: 36, ry: 21 },
      { dx: 26, dy: 5, rx: 26, ry: 16 },
    ],
  },
];

function fillScallopedEllipseRows(
  ctx: CanvasRenderingContext2D,
  ex: number,
  ey: number,
  rx: number,
  ry: number,
  seed: number,
  col: string,
  bottomFlatten = 1.25
): void {
  ctx.fillStyle = col;
  const yTop = Math.round(ey - ry);
  const yBot = Math.round(ey + ry * (1 / bottomFlatten));
  for (let y = yTop; y <= yBot; y += 2) {
    const rawNy = (y - ey) / Math.max(1, ry);
    const ny = rawNy < 0 ? rawNy : rawNy * bottomFlatten;
    if (Math.abs(ny) > 1) continue;
    const spanRatio = Math.sqrt(Math.max(0, 1 - ny * ny));
    const noise = (seededHash(seed + y * 13) - 0.5) * 3.6;
    const half = Math.max(1, Math.round(rx * spanRatio + noise));
    ctx.fillRect(Math.round(ex - half), y, half * 2, 2);
  }
}

/**
 * Stamps a coherent multi-lobed 16-bit emerald-viridian foliage cloud with dark pine-teal
 * underside depth, smooth layered green puff billows, sparse upper-right sunlit leaf crests,
 * warm golden spirit buds, and optional draping hanging moss vines.
 */
function stampLushBonsaiCluster(
  ctx: CanvasRenderingContext2D,
  cluster: CanopyClusterSpec,
  seed: number,
  mode: 'back-shadow' | 'inner-canopy' | 'foliage'
): void {
  if (mode === 'back-shadow') {
    for (let li = 0; li < cluster.lobes.length; li++) {
      const l = cluster.lobes[li];
      fillScallopedEllipseRows(
        ctx,
        cluster.cx + l.dx,
        cluster.cy + l.dy + 6,
        l.rx * 0.98,
        l.ry * 0.96,
        seed + li * 41,
        '#071c14',
        1.15
      );
    }
    return;
  }

  if (mode === 'inner-canopy') {
    for (let li = 0; li < cluster.lobes.length; li++) {
      const l = cluster.lobes[li];
      const lx = cluster.cx + l.dx;
      const ly = cluster.cy + l.dy;
      const lobeSeed = seed + li * 79;
      fillScallopedEllipseRows(ctx, lx, ly + 2, l.rx + 2, l.ry + 2, lobeSeed, '#072219', 1.2);
      fillScallopedEllipseRows(ctx, lx, ly, l.rx * 0.94, l.ry * 0.9, lobeSeed + 13, '#0e3a28', 1.18);
      fillScallopedEllipseRows(ctx, lx - 2, ly - 3, l.rx * 0.72, l.ry * 0.68, lobeSeed + 29, '#165236', 1.14);
      fillScallopedEllipseRows(ctx, lx - 3, ly - 5, l.rx * 0.44, l.ry * 0.4, lobeSeed + 47, '#246f42', 1.1);
    }
    return;
  }

  // Pass 1: Deep cool pine-teal silhouette outline & shadowed underside cradling limbs
  for (let li = 0; li < cluster.lobes.length; li++) {
    const l = cluster.lobes[li];
    const lx = cluster.cx + l.dx;
    const ly = cluster.cy + l.dy;
    fillScallopedEllipseRows(ctx, lx, ly + 2, l.rx + 2, l.ry + 2, seed + li * 37, '#0b2e22', 1.3);
    fillScallopedEllipseRows(ctx, lx, ly + 1, l.rx, l.ry, seed + li * 53, '#134d35', 1.3);
  }

  // Pass 2: Directional top-left sunlight sub-puffs stepping warm chartreuse up & left
  for (let li = 0; li < cluster.lobes.length; li++) {
    const l = cluster.lobes[li];
    const lx = cluster.cx + l.dx;
    const ly = cluster.cy + l.dy;
    const lobeSeed = seed + li * 101;

    // Cool deep viridian lower belly
    fillScallopedEllipseRows(ctx, lx + 1, ly, l.rx * 0.92, l.ry * 0.84, lobeSeed + 7, '#1f6a3f', 1.26);

    const puffOffsets: ReadonlyArray<[number, number, number, number, number]> = [
      [-l.rx * 0.34, -l.ry * 0.1, l.rx * 0.54, l.ry * 0.62, 0],
      [l.rx * 0.28, -l.ry * 0.06, l.rx * 0.52, l.ry * 0.62, 1],
      [-l.rx * 0.1, -l.ry * 0.28, l.rx * 0.58, l.ry * 0.64, 2],
      [l.rx * 0.16, -l.ry * 0.34, l.rx * 0.48, l.ry * 0.54, 3],
      [0, -l.ry * 0.16, l.rx * 0.64, l.ry * 0.58, 2],
    ];

    for (const [pxOff, pyOff, pRx, pRy, tier] of puffOffsets) {
      const px = lx + pxOff;
      const py = ly + pyOff;
      // Global top-left sunlight bias
      const shade = cluster.sunBias - (pxOff / Math.max(1, l.rx)) * 0.14 - (pyOff / Math.max(1, l.ry)) * 0.16;
      fillScallopedEllipseRows(ctx, px, py, pRx, pRy, lobeSeed + tier * 17, '#277a3c', 1.18);
      fillScallopedEllipseRows(
        ctx,
        px - 2,
        py - 2,
        pRx * 0.82,
        pRy * 0.74,
        lobeSeed + tier * 29,
        shade > 0.64 ? '#50a843' : '#33853a',
        1.14
      );
      if (shade > 0.54) {
        fillScallopedEllipseRows(
          ctx,
          px - 3,
          py - 4,
          pRx * 0.58,
          pRy * 0.5,
          lobeSeed + tier * 43,
          shade > 0.74 ? '#7bd050' : '#50a843',
          1.1
        );
      }
      if (shade > 0.7) {
        fillScallopedEllipseRows(
          ctx,
          px - 4,
          py - 5,
          pRx * 0.36,
          pRy * 0.32,
          lobeSeed + tier * 59,
          shade > 0.84 ? '#ddf994' : '#aee864',
          1.05
        );
      }
    }

    // Pass 3: Crisp top-left sunlit leaf-crest scallops, 2px foliage stipples & golden/cyan dew blossoms
    if (cluster.sunBias >= 0.52) {
      const rimCount = Math.round(l.rx * 0.28);
      for (let r = 0; r < rimCount; r++) {
        const h1 = seededHash(lobeSeed + r * 23);
        const h2 = seededHash(lobeSeed + r * 37 + 5);
        const ang = -Math.PI * 0.95 + h1 * Math.PI * 0.76; // Warm top-left arc
        const cxRim = Math.round(lx + Math.cos(ang) * l.rx * (0.52 + h2 * 0.32));
        const cyRim = Math.round(ly + Math.sin(ang) * l.ry * (0.62 + h2 * 0.24));
        pxRect(ctx, cxRim - 1, cyRim - 1, h2 > 0.5 ? 4 : 3, 2, h1 > 0.55 ? '#fef9c3' : '#ddf994');
      }
    }
    // Crisp leaf dither stipples & Digital World Tree dew blossoms
    for (let s = 0; s < 3; s++) {
      const hS = seededHash(lobeSeed + s * 61);
      if (hS > 0.42) {
        const dx = Math.round(lx + (hS - 0.7) * l.rx * 0.9);
        const dy = Math.round(ly - 2 + (seededHash(lobeSeed + s * 83) - 0.5) * l.ry * 0.7);
        const isCyanBud = s === 2 && seededHash(seed + li * 47) > 0.55;
        pxRect(ctx, dx, dy, 2, 2, isCyanBud ? '#67e8f9' : '#fcd34d');
        pxRect(ctx, dx, dy - 1, 1, 1, isCyanBud ? '#e0f2fe' : '#fef08a');
      }
    }
  }

  // Pass 4: Varied tapering emerald-moss hanging tendrils tipped with golden dew motes
  const vineCount = cluster.vines ?? 0;
  for (let v = 0; v < vineCount; v++) {
    const vxBase = Math.round(
      cluster.cx + ((v / Math.max(1, vineCount - 1)) - 0.5) * 86 + (seededHash(seed + v * 17) - 0.5) * 14
    );
    const vyTop = Math.round(cluster.cy + 12 + seededHash(seed + v * 31) * 8);
    const vLen = 10 + Math.round(seededHash(seed + v * 43) * 18);
    for (let dy = 0; dy < vLen; dy += 2) {
      const sway = Math.round(Math.sin(dy * 0.22 + v) * 1.3);
      const col = dy < vLen * 0.45 ? '#134d35' : dy < vLen * 0.8 ? '#2f8039' : '#7bd050';
      pxRect(ctx, vxBase + sway, vyTop + dy, dy < vLen * 0.55 ? 2 : 1, 2, col);
    }
    if (seededHash(seed + v * 59) > 0.35) {
      pxRect(ctx, vxBase, vyTop + vLen, 2, 2, v % 3 === 0 ? '#67e8f9' : '#fef08a');
    }
  }
}

/**
 * Returns a cached 688x564px (43 x 35.25 tiles) upgraded Yggdrasil World Tree:
 * 2-layer emerald sanctuary canopy, buttressed golden braided S-trunk with luminous Digital
 * Data veins, seamlessly blended bark branch collars, forked cradling twigs, and golden dew blossoms.
 */
export function getCentralYggdrasilCanopyCanvas(): HTMLCanvasElement {
  if (cachedYggdrasilCanopyCanvas) return cachedYggdrasilCanopyCanvas;

  const c = document.createElement('canvas');
  c.width = CANOPY_W;
  c.height = CANOPY_H;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const originX = (DIGI_YGGDRASIL.x + DIGI_YGGDRASIL.w / 2) * TILE_SIZE - CANOPY_W / 2; // 464px
  const originY = (DIGI_YGGDRASIL.y + DIGI_YGGDRASIL.h) * TILE_SIZE - 36 - CANOPY_H; // 216px

  const trunkAnchor = (wy: number): { x: number; y: number } => ({
    x: Math.round(evalYggdrasilTrunkSpineX(wy) - originX),
    y: Math.round(wy - originY),
  });

  // 1. Deep pine-emerald INNER background canopy volume behind main boughs (adds lush depth!)
  for (let i = 0; i < YGGDRASIL_INNER_CANOPY_CLUSTERS.length; i++) {
    stampLushBonsaiCluster(ctx, YGGDRASIL_INNER_CANOPY_CLUSTERS[i], 500 + i * 53, 'inner-canopy');
  }

  // 2. Deep pine-teal back shadow silhouettes behind foreground foliage tiers
  for (let i = 0; i < YGGDRASIL_CANOPY_CLUSTERS.length; i++) {
    stampLushBonsaiCluster(ctx, YGGDRASIL_CANOPY_CLUSTERS[i], 900 + i * 67, 'back-shadow');
  }

  // 3. Staggered Peeling Golden Serpentine S-Limbs tapering organically from S-trunk (`wy = 564..468`)
  const pLowW = trunkAnchor(562);
  const pLowE = trunkAnchor(546);
  const pMidW = trunkAnchor(526);
  const pMidE = trunkAnchor(512);
  const pUpW = trunkAnchor(496);
  const pUpE = trunkAnchor(482);
  const pApex = trunkAnchor(468);

  // Stagger 1: Sweeping Lower-West S-Bough + forked bridge branch
  drawSerpentineWoodCurve(ctx, pLowW.x, pLowW.y + 4, pLowW.x - 42, 340, 178, 348, 112, 308, 11.4, 3.2, true);
  drawSerpentineWoodCurve(ctx, 212, 334, 198, 314, 198, 284, 212, 260, 5.2, 2.0, false);
  drawSerpentineWoodCurve(ctx, 224, 336, 232, 316, 238, 304, 242, 294, 4.2, 1.8, false);
  drawSerpentineWoodCurve(ctx, 148, 326, 124, 316, 102, 312, 82, 308, 3.4, 1.3, false);

  // Stagger 2: Sweeping Lower-East Serpentine S-Bough + forked bridge branch
  drawSerpentineWoodCurve(ctx, pLowE.x + 2, pLowE.y + 2, pLowE.x + 56, 322, 476, 332, 576, 290, 11.0, 3.0, true);
  drawSerpentineWoodCurve(ctx, 434, 320, 452, 296, 464, 268, 454, 228, 5.4, 2.0, false);
  drawSerpentineWoodCurve(ctx, 424, 318, 438, 300, 448, 290, 454, 282, 4.2, 1.8, false);
  drawSerpentineWoodCurve(ctx, 518, 308, 544, 300, 566, 296, 594, 292, 3.4, 1.3, false);

  // Stagger 3: Mid-West Braided Cathedral Arm (`worldY = 526`)
  drawSerpentineWoodCurve(ctx, pMidW.x, pMidW.y + 2, 266, 296, 186, 268, 126, 214, 10.4, 3.0, true);
  drawSerpentineWoodCurve(ctx, 212, 268, 198, 232, 194, 192, 198, 150, 6.2, 2.2, false);
  drawSerpentineWoodCurve(ctx, 248, 276, 260, 242, 266, 214, 268, 190, 4.6, 1.8, false);

  // Stagger 4: Mid-East Braided Cathedral Arm (`worldY = 512`)
  drawSerpentineWoodCurve(ctx, pMidE.x + 2, pMidE.y + 2, 376, 280, 488, 250, 572, 218, 10.4, 3.0, true);
  drawSerpentineWoodCurve(ctx, 412, 260, 456, 218, 488, 184, 508, 152, 6.4, 2.3, false);

  // 4. Upper Twin Crown Forks + Central Apex drawn BEHIND top braided collar (`worldY 502 -> 472`)
  drawSerpentineWoodCurve(ctx, pUpW.x - 1, pUpW.y + 8, 294, 236, 260, 174, 244, 92, 8.6, 2.8, true);
  drawSerpentineWoodCurve(ctx, 278, 196, 246, 174, 220, 162, 198, 148, 4.4, 1.7, false);
  drawSerpentineWoodCurve(ctx, 298, 200, 292, 176, 288, 158, 286, 142, 4.2, 1.7, false);

  drawSerpentineWoodCurve(ctx, pUpE.x + 2, pUpE.y + 12, 370, 224, 414, 162, 454, 94, 8.6, 2.8, true);
  drawSerpentineWoodCurve(ctx, 396, 186, 404, 164, 410, 150, 414, 140, 4.2, 1.7, false);
  drawSerpentineWoodCurve(ctx, pApex.x - 4, pApex.y + 22, 324, 196, 356, 140, 350, 66, 9.2, 3.0, true);
  drawSerpentineWoodCurve(ctx, 342, 156, 324, 118, 314, 88, 310, 66, 4.0, 1.5, false);
  drawSerpentineWoodCurve(ctx, 346, 146, 372, 110, 388, 86, 396, 66, 4.0, 1.5, false);

  // 5. Luminous Braided Golden-Bronze S-Trunk (`worldY 804 -> 492`) cleanly weaving OVER lower/mid/upper limb sockets
  drawYggdrasilBraidedTrunkRange(ctx, originX, originY, 804, 492);

  // Forked cradling golden twigs fanned naturally beneath every foreground foliage cluster
  for (let i = 0; i < YGGDRASIL_CANOPY_CLUSTERS.length; i++) {
    const cl = YGGDRASIL_CANOPY_CLUSTERS[i];
    if (cl.skipAutoTwigs) continue;
    const dir = cl.cx < 344 ? -1 : 1;
    drawSerpentineWoodCurve(
      ctx,
      cl.cx - dir * 18,
      cl.cy + 14,
      cl.cx - dir * 6,
      cl.cy + 9,
      cl.cx + dir * 10,
      cl.cy + 8,
      cl.cx + dir * 24,
      cl.cy + 5,
      2.4,
      1.2,
      false,
      0.06
    );
    drawSerpentineWoodCurve(
      ctx,
      cl.cx - dir * 6,
      cl.cy + 12,
      cl.cx,
      cl.cy + 7,
      cl.cx - dir * 12,
      cl.cy + 5,
      cl.cx - dir * 26,
      cl.cy + 3,
      1.8,
      1.0,
      false,
      0.04
    );
  }

  // 5. Foreground Sculpted Emerald-Viridian Billow Clusters (ordered bottom-to-top)
  const ordered = [...YGGDRASIL_CANOPY_CLUSTERS].sort((a, b) => b.cy - a.cy);
  for (let i = 0; i < ordered.length; i++) {
    stampLushBonsaiCluster(ctx, ordered[i], 3001 + i * 131, 'foliage');
  }

  cachedYggdrasilCanopyCanvas = c;
  return c;
}

export const DIGI_YGGDRASIL_CANOPY_WORLD_POS = {
  x: (DIGI_YGGDRASIL.x + DIGI_YGGDRASIL.w / 2) * TILE_SIZE - CANOPY_W / 2,
  y: (DIGI_YGGDRASIL.y + DIGI_YGGDRASIL.h) * TILE_SIZE - 36 - CANOPY_H,
  w: CANOPY_W,
  h: CANOPY_H,
} as const;

/**
 * Pure analytical hit-test (zero `getImageData` canvas readback) checking whether an entity
 * standing behind Yggdrasil's trunk splice (`worldY <= pos.y + pos.h`) is occluded by the braided
 * S-curved trunk, main golden limbs, or any lobe of the 13 multi-lobed foliage clusters.
 */
export function isPointOccludedByYggdrasilCanopy(
  worldX: number,
  worldY: number,
  boxHalfW = 12,
  boxH = 34
): boolean {
  const pos = DIGI_YGGDRASIL_CANOPY_WORLD_POS;
  if (worldY > pos.y + pos.h) return false;
  if (
    worldX + boxHalfW < pos.x ||
    worldX - boxHalfW > pos.x + pos.w ||
    worldY < pos.y ||
    worldY - boxH > pos.y + pos.h
  ) {
    return false;
  }

  const sampleXs = [worldX - boxHalfW, worldX, worldX + boxHalfW];
  const sampleYs = [worldY - 4, worldY - Math.round(boxH * 0.52), worldY - boxH];

  for (const sy of sampleYs) {
    const localY = sy - pos.y;
    for (const sx of sampleXs) {
      const localX = sx - pos.x;

      // 1. Braided golden S-curved trunk corridor (`worldY = 464..780`)
      if (sy >= 464 && sy <= pos.y + pos.h) {
        const spineX = evalYggdrasilTrunkSpineX(sy);
        if (Math.abs(sx - spineX) <= 36) {
          return true;
        }
      }

      // 1b. Guaranteed North Pier walkway fade under Yggdrasil crown (`x = 48..52` corridor)
      if (Math.abs(sx - 808) <= 44 && sy >= pos.y + 18 && sy <= pos.y + pos.h) {
        return true;
      }

      // 2. Staggered sweeping golden S-limb corridor (`localY = 225..355`)
      if (localY >= 225 && localY <= 355 && Math.abs(localX - 344) <= 210) {
        if (Math.hypot((localX - 344) / 210, (localY - 290) / 56) <= 0.88) {
          return true;
        }
      }

      // 3. Any puff lobe of outer or inner sculpted foliage layers (preserving smooth auto-fade!)
      for (const layer of [YGGDRASIL_CANOPY_CLUSTERS, YGGDRASIL_INNER_CANOPY_CLUSTERS] as const) {
        for (let i = 0; i < layer.length; i++) {
          const cl = layer[i];
          for (let li = 0; li < cl.lobes.length; li++) {
            const l = cl.lobes[li];
            if (Math.hypot((localX - (cl.cx + l.dx)) / (l.rx + 4), (localY - (cl.cy + l.dy)) / (l.ry + 5)) <= 1.0) {
              return true;
            }
          }
        }
      }
    }
  }
  return false;
}

function drawAncientObelisk(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  drawGroundShadow(ctx, x + 16, y + 28, 11, 4);
  pxRect(ctx, x + 5, y + 20, 22, 8, '#78716c');
  pxRect(ctx, x + 7, y + 21, 18, 5, '#a8a29e');
  pxRect(ctx, x + 10, y + 4, 12, 19, '#d6d3d1');
  pxRect(ctx, x + 12, y + 2, 8, 4, '#f5f5f4');
  pxRect(ctx, x + 14, y + 7, 4, 4, '#fbbf24');
  pxRect(ctx, x + 15, y + 12, 2, 3, '#38bdf8');
  pxRect(ctx, x + 10, y + 16, 8, 3, '#16a34a');
  pxRect(ctx, x + 15, y + 14, 7, 3, '#22c55e');
}

function drawToriiArch(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  drawGroundShadow(ctx, x + 16, y + 29, 14, 4);
  // Twin crimson vermilion pillars & mossy granite bases
  pxRect(ctx, x + 4, y + 5, 4, 24, '#7f1d1d');
  pxRect(ctx, x + 5, y + 5, 3, 23, '#dc2626');
  pxRect(ctx, x + 24, y + 5, 4, 24, '#7f1d1d');
  pxRect(ctx, x + 25, y + 5, 3, 23, '#dc2626');
  pxRect(ctx, x + 3, y + 25, 6, 4, '#1c1917');
  pxRect(ctx, x + 4, y + 25, 4, 2, '#4ade80');
  pxRect(ctx, x + 23, y + 25, 6, 4, '#1c1917');
  pxRect(ctx, x + 24, y + 25, 4, 2, '#4ade80');
  // Lower beam (nuki) with wedges + golden crest tablet (gakuzuka)
  pxRect(ctx, x + 2, y + 9, 28, 3, '#b91c1c');
  pxRect(ctx, x + 3, y + 9, 26, 2, '#ef4444');
  // Braided golden shimenawa rope + 3 crisp white shide paper streamers
  pxRect(ctx, x + 7, y + 12, 18, 2, '#ca8a04');
  pxRect(ctx, x + 10, y + 13, 12, 2, '#fde047');
  pxRect(ctx, x + 9, y + 14, 2, 3, '#f8fafc');
  pxRect(ctx, x + 15, y + 15, 2, 3, '#f8fafc');
  pxRect(ctx, x + 21, y + 14, 2, 3, '#f8fafc');
  // Upturned curved kasagi lintel roof + gold center crest
  pxRect(ctx, x + 1, y + 3, 30, 4, '#991b1b');
  pxRect(ctx, x - 2, y + 0, 5, 3, '#0f172a');
  pxRect(ctx, x + 29, y + 0, 5, 3, '#0f172a');
  pxRect(ctx, x, y + 1, 32, 3, '#1e293b');
  pxRect(ctx, x + 14, y + 4, 4, 6, '#fbbf24');
  pxRect(ctx, x + 15, y + 5, 2, 4, '#fef08a');
}

function drawStoneLantern(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  drawGroundShadow(ctx, x + 8, y + 14, 6, 2);
  // Mossy stepped granite base & post
  pxRect(ctx, x + 4, y + 12, 8, 3, '#334155');
  pxRect(ctx, x + 5, y + 11, 6, 2, '#64748b');
  pxRect(ctx, x + 6, y + 6, 4, 6, '#94a3b8');
  pxRect(ctx, x + 5, y + 5, 6, 2, '#cbd5e1');
  // Hollowed glowing firebox
  pxRect(ctx, x + 4, y + 0, 8, 6, '#334155');
  pxRect(ctx, x + 5, y + 1, 6, 4, '#f59e0b');
  pxRect(ctx, x + 6, y + 2, 4, 2, '#fef08a');
  // Flared mossy pagoda stone cap & lotus finial
  pxRect(ctx, x + 2, y - 2, 12, 3, '#475569');
  pxRect(ctx, x + 4, y - 4, 8, 2, '#cbd5e1');
  pxRect(ctx, x + 3, y - 2, 4, 1, '#4ade80');
  pxRect(ctx, x + 7, y - 6, 2, 2, '#fbbf24');
}

function drawCelestialPagoda(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE; // 80
  const h = m.h * TILE_SIZE; // 80
  const cx = x + w / 2;

  drawGroundShadow(ctx, cx, y + h - 2, w * 0.52, 11);

  // Sakura boughs peeking gracefully behind left/right eaves of the sacred sanctuary
  drawPokemonForestCanopyTree(ctx, x - 12, y + 2, false, 4);
  drawPokemonForestCanopyTree(ctx, x + w - 20, y + 2, false, 4);

  // Stepped mossy granite & ivory marble foundation terrace + red balustrade steps
  pxRect(ctx, x + 4, y + h - 22, w - 8, 20, '#334155');
  pxRect(ctx, x + 6, y + h - 24, w - 12, 18, '#64748b');
  pxRect(ctx, x + 8, y + h - 25, w - 16, 15, '#e2e8f0');
  pxRect(ctx, x + 10, y + h - 24, w - 20, 4, '#f8fafc');
  // Mossy base corners & stone steps
  pxRect(ctx, x + 6, y + h - 24, 9, 4, '#22c55e');
  pxRect(ctx, x + w - 15, y + h - 24, 9, 4, '#22c55e');
  pxRect(ctx, cx - 12, y + h - 13, 24, 11, '#94a3b8');
  pxRect(ctx, cx - 10, y + h - 11, 20, 3, '#f8fafc');
  pxRect(ctx, cx - 10, y + h - 6, 20, 3, '#cbd5e1');
  // Crimson terrace handrail pillars with gold caps
  pxRect(ctx, x + 10, y + h - 27, 4, 8, '#991b1b');
  pxRect(ctx, x + w - 14, y + h - 27, 4, 8, '#991b1b');
  pxRect(ctx, x + 10, y + h - 28, 4, 2, '#fde047');
  pxRect(ctx, x + w - 14, y + h - 28, 4, 2, '#fde047');

  // Ground Pavilion Hall (`y + 28..56`): Vermilion pillars, ivory walls, warm shoji lattice & glowing Crest Arch
  pxRect(ctx, x + 12, y + 28, w - 24, 30, '#e2e8f0');
  pxRect(ctx, x + 14, y + 30, w - 28, 26, '#f8fafc');
  pxRect(ctx, x + 11, y + 28, 5, 30, '#991b1b');
  pxRect(ctx, x + 12, y + 28, 3, 30, '#ef4444');
  pxRect(ctx, x + w - 16, y + 28, 5, 30, '#991b1b');
  pxRect(ctx, x + w - 15, y + 28, 3, 30, '#ef4444');
  // Warm amber shoji lattice windows on flanks
  pxRect(ctx, x + 18, y + 35, 9, 14, '#78350f');
  pxRect(ctx, x + 19, y + 36, 7, 12, '#f59e0b');
  pxRect(ctx, x + 21, y + 38, 3, 8, '#fef08a');
  pxRect(ctx, x + w - 27, y + 35, 9, 14, '#78350f');
  pxRect(ctx, x + w - 26, y + 36, 7, 12, '#f59e0b');
  pxRect(ctx, x + w - 24, y + 38, 3, 8, '#fef08a');
  // Central Sanctum Archway with floating Digi-Egg / Crest Pedestal
  pxRect(ctx, cx - 11, y + 31, 22, 26, '#082f49');
  pxRect(ctx, cx - 9, y + 33, 18, 24, '#0f172a');
  pxRect(ctx, cx - 6, y + 50, 12, 6, '#b45309');
  pxRect(ctx, cx - 4, y + 48, 8, 3, '#fde047');
  pxRect(ctx, cx - 4, y + 38, 8, 9, '#0284c7');
  pxRect(ctx, cx - 3, y + 39, 6, 7, '#67e8f9');
  pxRect(ctx, cx - 1, y + 40, 3, 4, '#ffffff');

  // Tier 1 Sweeping Upturned Jade Roof (`y + 18..34`)
  pxRect(ctx, x + 2, y + 21, w - 4, 11, '#064e3b');
  pxRect(ctx, x + 6, y + 18, w - 12, 11, '#0f766e');
  pxRect(ctx, x + 11, y + 15, w - 22, 9, '#14b8a6');
  pxRect(ctx, x + 16, y + 14, w - 32, 4, '#5eead4');
  // Upturned roof wings + gilded edge trim + wind chimes
  pxRect(ctx, x - 2, y + 20, 6, 4, '#14b8a6');
  pxRect(ctx, x - 3, y + 18, 4, 3, '#fde047');
  pxRect(ctx, x + w - 4, y + 20, 6, 4, '#14b8a6');
  pxRect(ctx, x + w - 1, y + 18, 4, 3, '#fde047');
  pxRect(ctx, x + 6, y + 29, w - 12, 2, '#d97706');
  pxRect(ctx, x + 3, y + 26, 2, 5, '#fde047');
  pxRect(ctx, x + 3, y + 31, 2, 3, '#ef4444');
  pxRect(ctx, x + w - 5, y + 26, 2, 5, '#fde047');
  pxRect(ctx, x + w - 5, y + 31, 2, 3, '#ef4444');

  // Tier 2 Upper Sanctuary Chamber (`y + 2..18`)
  pxRect(ctx, x + 19, y + 4, w - 38, 13, '#991b1b');
  pxRect(ctx, x + 21, y + 4, w - 42, 12, '#f8fafc');
  pxRect(ctx, x + 21, y + 4, 3, 12, '#dc2626');
  pxRect(ctx, x + w - 24, y + 4, 3, 12, '#dc2626');
  pxRect(ctx, cx - 5, y + 5, 10, 9, '#082f49');
  pxRect(ctx, cx - 3, y + 7, 6, 5, '#38bdf8');
  pxRect(ctx, cx - 2, y + 8, 4, 3, '#fef08a');

  // Tier 2 Sweeping Upturned Jade Roof (`y - 8..6`)
  pxRect(ctx, x + 10, y - 2, w - 20, 8, '#064e3b');
  pxRect(ctx, x + 14, y - 6, w - 28, 9, '#0f766e');
  pxRect(ctx, x + 18, y - 9, w - 36, 7, '#14b8a6');
  pxRect(ctx, x + 22, y - 10, w - 44, 3, '#5eead4');
  pxRect(ctx, x + 7, y - 4, 5, 3, '#14b8a6');
  pxRect(ctx, x + 6, y - 6, 3, 3, '#fde047');
  pxRect(ctx, x + w - 12, y - 4, 5, 3, '#14b8a6');
  pxRect(ctx, x + w - 9, y - 6, 3, 3, '#fde047');
  pxRect(ctx, x + 14, y + 4, w - 28, 2, '#f59e0b');

  // Tier 3 Jade Crown Cupola & Soaring Golden Crest Spire (`y - 28..-9`)
  pxRect(ctx, cx - 13, y - 14, 26, 6, '#0f766e');
  pxRect(ctx, cx - 9, y - 18, 18, 5, '#14b8a6');
  pxRect(ctx, cx - 5, y - 21, 10, 4, '#5eead4');
  pxRect(ctx, cx - 3, y - 24, 6, 5, '#b45309');
  pxRect(ctx, cx - 2, y - 27, 4, 7, '#f59e0b');
  pxRect(ctx, cx - 1, y - 30, 2, 7, '#fef08a');
  pxRect(ctx, cx - 3, y - 22, 6, 2, '#fef08a');
}

function drawSpiritBellBelfry(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const cx = x + 16;

  drawGroundShadow(ctx, cx, y + 29, 14, 5);
  // Mossy stone plinth base
  pxRect(ctx, x + 2, y + 22, 28, 8, '#334155');
  pxRect(ctx, x + 4, y + 20, 24, 7, '#64748b');
  pxRect(ctx, x + 6, y + 20, 20, 3, '#cbd5e1');
  pxRect(ctx, x + 4, y + 23, 6, 3, '#22c55e');
  pxRect(ctx, x + 22, y + 23, 6, 3, '#22c55e');
  // Four warm cedar pillars + crossbeam
  pxRect(ctx, x + 5, y + 4, 3, 18, '#78350f');
  pxRect(ctx, x + 6, y + 4, 2, 17, '#b45309');
  pxRect(ctx, x + 24, y + 4, 3, 18, '#78350f');
  pxRect(ctx, x + 25, y + 4, 2, 17, '#b45309');
  pxRect(ctx, x + 6, y + 5, 20, 3, '#92400e');
  // Suspended patinated bronze bonsho bell + gold crest band
  pxRect(ctx, cx - 1, y + 7, 2, 3, '#d97706');
  pxRect(ctx, cx - 5, y + 10, 10, 10, '#0f766e');
  pxRect(ctx, cx - 4, y + 11, 8, 8, '#14b8a6');
  pxRect(ctx, cx - 2, y + 12, 3, 6, '#5eead4');
  pxRect(ctx, cx - 5, y + 18, 10, 2, '#f59e0b');
  pxRect(ctx, cx - 2, y + 14, 3, 3, '#fde047');
  // Hanging timber striker pole
  pxRect(ctx, x + 2, y + 13, 8, 2, '#d97706');
  // Upturned jade-moss pagoda roof
  pxRect(ctx, x, y + 1, 32, 6, '#064e3b');
  pxRect(ctx, x + 3, y - 3, 26, 6, '#0f766e');
  pxRect(ctx, x + 7, y - 6, 18, 5, '#14b8a6');
  pxRect(ctx, x + 10, y - 7, 12, 2, '#5eead4');
  pxRect(ctx, x - 2, y, 4, 3, '#fde047');
  pxRect(ctx, x + 30, y, 4, 3, '#fde047');
  pxRect(ctx, cx - 2, y - 9, 4, 3, '#f59e0b');
}

function drawDigiEggCradle(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE; // 64
  const h = m.h * TILE_SIZE; // 48
  const cx = x + w / 2;

  drawGroundShadow(ctx, cx, y + h - 2, w * 0.48, 8);
  // Mossy stone blossom ring & woven golden cedar nursery nest (`y + 20..44`)
  pxRect(ctx, x + 4, y + 22, w - 8, 22, '#3f2e18');
  pxRect(ctx, x + 6, y + 20, w - 12, 21, '#92400e');
  pxRect(ctx, x + 8, y + 21, w - 16, 18, '#b45309');
  // Woven golden straw bed
  pxRect(ctx, x + 11, y + 23, w - 22, 13, '#ca8a04');
  pxRect(ctx, x + 13, y + 24, w - 26, 10, '#eab308');
  pxRect(ctx, x + 16, y + 25, w - 32, 6, '#fef08a');
  // Petal & moss accents hugging rim
  pxRect(ctx, x + 7, y + 36, 8, 4, '#22c55e');
  pxRect(ctx, x + w - 15, y + 36, 8, 4, '#22c55e');
  pxRect(ctx, x + 10, y + 35, 3, 2, '#f472b6');
  pxRect(ctx, x + w - 13, y + 35, 3, 2, '#38bdf8');

  // 5 Distinctive Striped & Spotted Iconic Digi-Eggs nestled inside the cradle!
  const eggs: ReadonlyArray<[number, number, string, string]> = [
    [x + 13, y + 20, '#fef3c7', '#ea580c'], // Cream & flame-orange
    [x + 22, y + 18, '#bae6fd', '#0284c7'], // Sky-blue & sapphire
    [cx - 4, y + 21, '#fef08a', '#d97706'], // Golden-amber Crest egg
    [x + 36, y + 18, '#fbcfe8', '#db2777'], // Sakura pink swirl
    [x + 44, y + 20, '#bbf7d0', '#16a34a'], // Mint-emerald leaf dot
  ];
  for (const [ex, ey, baseCol, markCol] of eggs) {
    pxRect(ctx, ex, ey + 1, 8, 9, '#1e1b4b');
    pxRect(ctx, ex + 1, ey, 6, 10, '#1e1b4b');
    pxRect(ctx, ex + 1, ey + 1, 6, 8, baseCol);
    pxRect(ctx, ex + 2, ey, 4, 9, baseCol);
    pxRect(ctx, ex + 2, ey + 4, 4, 2, markCol);
    pxRect(ctx, ex + 4, ey + 2, 2, 2, markCol);
    pxRect(ctx, ex + 2, ey + 2, 1, 2, '#ffffff');
  }

  // Harmonized Japanese festival cloth pennants under slim jade-tile canopy crossbeam
  pxRect(ctx, x + 6, y + 4, 4, 24, '#78350f');
  pxRect(ctx, x + 7, y + 4, 2, 23, '#d97706');
  pxRect(ctx, x + w - 10, y + 4, 4, 24, '#78350f');
  pxRect(ctx, x + w - 9, y + 4, 2, 23, '#d97706');
  pxRect(ctx, x + 4, y + 2, w - 8, 4, '#064e3b');
  pxRect(ctx, x + 6, y + 1, w - 12, 2, '#14b8a6');
  pxRect(ctx, x + 9, y + 1, w - 18, 1, '#99f6e4');
  const flagCols = ['#f9a8d4', '#fde68a', '#99f6e4', '#fed7aa', '#bbf7d0'];
  for (let i = 0; i < 5; i++) {
    pxRect(ctx, x + 13 + i * 8, y + 6, 5, 4, '#78350f');
    pxRect(ctx, x + 14 + i * 8, y + 6, 3, 4, flagCols[i]);
    pxRect(ctx, x + 14 + i * 8, y + 10, 3, 1, flagCols[i]);
  }
  pxRect(ctx, cx - 1, y + 6, 2, 6, '#fde047');
  // Cozy front nursery Crest plaque
  pxRect(ctx, cx - 7, y + 36, 14, 7, '#451a03');
  pxRect(ctx, cx - 5, y + 38, 10, 3, '#38bdf8');
  pxRect(ctx, cx - 2, y + 38, 4, 3, '#fef08a');
}

function drawBambooWaterwheel(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE; // 64
  const h = m.h * TILE_SIZE; // 48

  drawGroundShadow(ctx, x + w / 2 - 2, y + h - 2, w * 0.48, 7);
  // Timber veranda foundation deck (`x + 2..46, y + 32..45`)
  pxRect(ctx, x + 3, y + 34, 42, 11, '#3f1d0b');
  pxRect(ctx, x + 5, y + 32, 38, 10, '#78350f');
  pxRect(ctx, x + 7, y + 33, 34, 5, '#b45309');
  // Bamboo front railing + corner posts
  pxRect(ctx, x + 6, y + 31, 12, 3, '#ca8a04');
  pxRect(ctx, x + 30, y + 31, 12, 3, '#ca8a04');

  // Cream plaster & bamboo tea pavilion walls (`x + 5..43, y + 12..34`)
  pxRect(ctx, x + 5, y + 12, 38, 22, '#451a03');
  pxRect(ctx, x + 7, y + 14, 34, 18, '#fef3c7');
  pxRect(ctx, x + 7, y + 14, 3, 18, '#92400e');
  pxRect(ctx, x + 40, y + 14, 3, 18, '#92400e');
  // Warm amber shoji doorway & lattice window + emerald noren cloth curtain
  pxRect(ctx, x + 13, y + 19, 12, 13, '#78350f');
  pxRect(ctx, x + 15, y + 21, 8, 11, '#f59e0b');
  pxRect(ctx, x + 16, y + 22, 6, 8, '#fef08a');
  pxRect(ctx, x + 13, y + 17, 12, 5, '#15803d');
  pxRect(ctx, x + 14, y + 18, 4, 3, '#4ade80');
  pxRect(ctx, x + 20, y + 18, 4, 3, '#4ade80');
  pxRect(ctx, x + 28, y + 20, 10, 9, '#78350f');
  pxRect(ctx, x + 29, y + 21, 8, 7, '#fbbf24');

  // Mossy reed-thatch gable tea roof + jade crest beam + chimney vent
  pxRect(ctx, x + 10, y - 9, 6, 12, '#475569');
  pxRect(ctx, x + 11, y - 8, 4, 9, '#94a3b8');
  pxRect(ctx, x + 1, y + 4, 46, 12, '#3f2e18');
  pxRect(ctx, x + 3, y + 1, 42, 11, '#785c30');
  pxRect(ctx, x + 6, y - 3, 36, 9, '#a17c42');
  pxRect(ctx, x + 9, y - 5, 30, 5, '#ca8a04');
  pxRect(ctx, x + 10, y - 6, 28, 3, '#15803d');
  pxRect(ctx, x + 14, y - 6, 18, 2, '#4ade80');
  // Scattered mossy patches across thatch eaves
  pxRect(ctx, x + 6, y + 6, 8, 4, '#22c55e');
  pxRect(ctx, x + 32, y + 4, 9, 4, '#16a34a');

  // East Bamboo Aqueduct Trough & Stone Splash Catch Basin (`x + 44..62, y + 22..45`)
  pxRect(ctx, x + 42, y + 16, 14, 4, '#ca8a04');
  pxRect(ctx, x + 44, y + 17, 11, 2, '#38bdf8');
  pxRect(ctx, x + 45, y + 32, 16, 12, '#334155');
  pxRect(ctx, x + 47, y + 34, 12, 8, '#0284c7');
  pxRect(ctx, x + 49, y + 35, 8, 5, '#7dd3fc');
  // Timber axle housing (animated wheel paddles drawn in digiLiveFx.ts)
  pxRect(ctx, x + 43, y + 20, 4, 16, '#78350f');
  pxRect(ctx, x + 52, y + 26, 4, 4, '#451a03');
}

function drawCoralShellShrine(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE; // 64
  const h = m.h * TILE_SIZE; // 48
  const cx = x + w / 2;

  drawGroundShadow(ctx, cx, y + h - 2, w * 0.48, 7);
  // 1. Weathered cedar coastal veranda deck & woven turquoise-gold reed mat (`y + 27..46`)
  pxRect(ctx, x + 6, y + 27, w - 12, 19, '#3f1d0b');
  pxRect(ctx, x + 8, y + 28, w - 16, 15, '#92400e');
  pxRect(ctx, x + 10, y + 29, w - 20, 11, '#b45309');
  pxRect(ctx, x + 11, y + 39, w - 22, 3, '#78350f');
  pxRect(ctx, cx - 10, y + 35, 20, 11, '#0284c7');
  pxRect(ctx, cx - 8, y + 36, 16, 9, '#38bdf8');
  pxRect(ctx, cx - 6, y + 38, 12, 4, '#fde047');

  // 2. Warm dark-timber sanctuary alcove + flanking cedar columns housing Tidal Pearl clam shrine
  pxRect(ctx, x + 11, y + 16, w - 22, 17, '#451a03');
  pxRect(ctx, x + 13, y + 17, w - 26, 15, '#fef3c7');
  pxRect(ctx, x + 14, y + 16, 3, 17, '#78350f');
  pxRect(ctx, x + w - 17, y + 16, 3, 17, '#78350f');
  pxRect(ctx, cx - 11, y + 18, 22, 15, '#0f172a');
  pxRect(ctx, cx - 9, y + 19, 18, 13, '#082f49');
  // Carved giant clam shell & luminous Aqua Tidal Pearl
  pxRect(ctx, cx - 8, y + 26, 16, 5, '#0284c7');
  pxRect(ctx, cx - 6, y + 25, 12, 5, '#e2e8f0');
  pxRect(ctx, cx - 5, y + 26, 10, 3, '#f9a8d4');
  pxRect(ctx, cx - 4, y + 20, 8, 7, '#67e8f9');
  pxRect(ctx, cx - 3, y + 21, 6, 5, '#e0f2fe');
  pxRect(ctx, cx - 1, y + 22, 3, 3, '#ffffff');

  // 3. Sweeping Jade-Teal Pagoda Pavilion Eaves (matching Celestia's roofs) + Coral Conch Finial
  pxRect(ctx, x + 8, y + 13, w - 16, 5, '#042f2e');
  pxRect(ctx, x + 10, y + 9, w - 20, 6, '#0f766e');
  pxRect(ctx, x + 14, y + 6, w - 28, 5, '#14b8a6');
  pxRect(ctx, x + 18, y + 4, w - 36, 3, '#5eead4');
  // Upturned gold corner tips
  pxRect(ctx, x + 7, y + 11, 4, 3, '#d97706');
  pxRect(ctx, x + 8, y + 10, 2, 2, '#fde047');
  pxRect(ctx, x + w - 11, y + 11, 4, 3, '#d97706');
  pxRect(ctx, x + w - 10, y + 10, 2, 2, '#fde047');
  // Crimson-gold noren valance & sculpted pearlescent coral conch finial overhead
  pxRect(ctx, cx - 9, y + 16, 18, 3, '#991b1b');
  pxRect(ctx, cx - 7, y + 17, 14, 1, '#fde047');
  pxRect(ctx, cx - 8, y + 0, 16, 5, '#9d174d');
  pxRect(ctx, cx - 6, y - 2, 12, 5, '#f472b6');
  pxRect(ctx, cx - 4, y - 3, 8, 3, '#fbcfe8');
  pxRect(ctx, cx - 1, y - 4, 3, 2, '#fef08a');

  // 4. Flanking Carved Driftwood Tiki Torches (`x + 4, y + 16` & `x + w - 9, y + 16`)
  pxRect(ctx, x + 4, y + 22, 5, 19, '#78350f');
  pxRect(ctx, x + 5, y + 22, 3, 18, '#b45309');
  pxRect(ctx, x + 3, y + 20, 7, 4, '#451a03');
  pxRect(ctx, x + 4, y + 16, 5, 5, '#ea580c');
  pxRect(ctx, x + 5, y + 17, 3, 3, '#fef08a');

  pxRect(ctx, x + w - 9, y + 22, 5, 19, '#78350f');
  pxRect(ctx, x + w - 8, y + 22, 3, 18, '#b45309');
  pxRect(ctx, x + w - 10, y + 20, 7, 4, '#451a03');
  pxRect(ctx, x + w - 9, y + 16, 5, 5, '#ea580c');
  pxRect(ctx, x + w - 8, y + 17, 3, 3, '#fef08a');

  // Tropical starfish & sea shell gems on sand beside pavilion
  pxRect(ctx, x + 12, y + h - 5, 4, 3, '#f97316');
  pxRect(ctx, x + w - 15, y + h - 5, 3, 3, '#fbcfe8');
}

function drawParkBench(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  drawGroundShadow(ctx, x + 16, y + 13, 13, 3);
  pxRect(ctx, x + 3, y + 2, 26, 4, '#78350f');
  pxRect(ctx, x + 4, y + 3, 24, 2, '#d97706');
  pxRect(ctx, x + 3, y + 7, 26, 5, '#451a03');
  pxRect(ctx, x + 4, y + 8, 24, 3, '#b45309');
  pxRect(ctx, x + 6, y + 12, 3, 3, '#1e293b');
  pxRect(ctx, x + 23, y + 12, 3, 3, '#1e293b');
}

function drawCampfireNook(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  pxRect(ctx, x + 2, y + 9, 12, 5, '#475569');
  pxRect(ctx, x + 4, y + 8, 8, 5, '#78350f');
  pxRect(ctx, x + 5, y + 5, 6, 5, '#ea580c');
  pxRect(ctx, x + 6, y + 4, 4, 4, '#fde047');
}

function drawTrainingRing(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE;
  const h = m.h * TILE_SIZE;
  const cx = Math.round(x + w / 2);
  const cy = Math.round(y + h / 2);

  // Yggdrasil Aether Holo-Sparring Dais (stepped alabaster & gilded bronze 3x3 sanctuary ring)
  drawGroundShadow(ctx, cx, y + h - 1, 22, 6);
  pxRect(ctx, x + 2, y + 3, w - 4, h - 4, '#1e293b');
  pxRect(ctx, x + 3, y + 2, w - 6, h - 6, '#d97706');
  pxRect(ctx, x + 5, y + 4, w - 10, h - 10, '#f8fafc');
  // Inlaid Midnight-Sapphire Holo-Court & Glowing Cyan Concentric Ring
  pxRect(ctx, x + 8, y + 7, w - 16, h - 16, '#082f49');
  pxRect(ctx, x + 9, y + 8, w - 18, h - 18, '#0c4a6e');
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy - 1, Math.round(w * 0.27), 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#bae6fd';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy - 1, Math.round(w * 0.16), 0, Math.PI * 2);
  ctx.stroke();
  // Central Golden Star Medallion
  pxRect(ctx, cx - 3, cy - 4, 6, 6, '#b45309');
  pxRect(ctx, cx - 2, cy - 3, 4, 4, '#fde047');
  pxRect(ctx, cx - 1, cy - 2, 2, 2, '#ffffff');
  // 4 Elemental Crystal Corner Bollards (NW Obsidian, NE Skywind, SW Frostspire, SE Celestia)
  const cornerCols: ReadonlyArray<[number, number, string]> = [
    [x + 4, y + 3, '#f97316'],
    [x + w - 9, y + 3, '#14b8a6'],
    [x + 4, y + h - 10, '#38bdf8'],
    [x + w - 9, y + h - 10, '#f472b6'],
  ];
  for (const [bx, by, col] of cornerCols) {
    pxRect(ctx, bx, by, 5, 6, '#1e293b');
    pxRect(ctx, bx + 1, by + 1, 3, 4, '#d97706');
    pxRect(ctx, bx + 1, by + 1, 3, 2, col);
  }
}

function drawDigiFarmPlot(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE;
  const h = m.h * TILE_SIZE;

  // Yggdrasil Sacred Digi-Orchard Conservatory (3x3 gilded-oak & carved sandstone terrace)
  drawGroundShadow(ctx, x + w / 2, y + h - 1, 22, 6);
  pxRect(ctx, x + 2, y + 2, w - 4, h - 4, '#451a03');
  pxRect(ctx, x + 3, y + 3, w - 6, h - 6, '#f5efe2');
  pxRect(ctx, x + 5, y + 5, w - 10, h - 10, '#d97706');
  pxRect(ctx, x + 6, y + 6, w - 12, h - 12, '#4a2e16');

  // Symmetrical Raised Loam Soil Beds + Central Luminous Root-Water Irrigation Trench
  pxRect(ctx, x + 8, y + 8, 12, h - 16, '#2d1a0d');
  pxRect(ctx, x + 28, y + 8, 12, h - 16, '#2d1a0d');
  pxRect(ctx, x + 21, y + 7, 6, h - 14, '#0369a1');
  pxRect(ctx, x + 22, y + 8, 4, h - 16, '#38bdf8');
  pxRect(ctx, x + 23, y + 10, 2, h - 20, '#bae6fd');

  // Golden Digi-Apples, Ruby Digi-Meat Vines & Cyan Data-Berries in Orchard Beds
  for (let row = 0; row < 3; row++) {
    const py = y + 10 + row * 10;
    // West Bed Crops
    pxRect(ctx, x + 9, py + 2, 10, 5, '#15803d');
    pxRect(ctx, x + 10, py + 1, 8, 3, '#22c55e');
    pxRect(ctx, x + 11, py + 1, 3, 3, row === 1 ? '#e11d48' : '#fde047');
    pxRect(ctx, x + 15, py + 2, 3, 3, row === 1 ? '#fb7185' : '#38bdf8');
    // East Bed Crops (bottom half leaves space for Root-Water Cistern at top-right)
    if (row > 0) {
      pxRect(ctx, x + 29, py + 2, 10, 5, '#15803d');
      pxRect(ctx, x + 30, py + 1, 8, 3, '#4ade80');
      pxRect(ctx, x + 31, py + 1, 3, 3, '#fde047');
      pxRect(ctx, x + 35, py + 2, 3, 3, '#f472b6');
    }
  }
  // Alabaster-and-Gold Root Water Cistern at NE Corner of Orchard
  pxRect(ctx, x + 29, y + 7, 11, 11, '#0f172a');
  pxRect(ctx, x + 30, y + 8, 9, 9, '#f8fafc');
  pxRect(ctx, x + 31, y + 9, 7, 7, '#0284c7');
  pxRect(ctx, x + 32, y + 10, 5, 3, '#7dd3fc');
}

function drawMarbleColumn(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  pxRect(ctx, x + 3, y + 11, 10, 4, '#78716c');
  pxRect(ctx, x + 5, y + 2, 6, 10, '#f8fafc');
  pxRect(ctx, x + 3, y + 1, 10, 3, '#cbd5e1');
  pxRect(ctx, x + 6, y + 4, 2, 7, '#d6d3d1');
}

function drawPlazaPylon(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const acc = m.accent || '#fbbf24';
  // Sculpted Yggdrasil Elemental Seal Resonance Obelisk
  drawGroundShadow(ctx, x + 8, y + 14, 6, 2);
  pxRect(ctx, x + 3, y + 10, 10, 5, '#0f172a');
  pxRect(ctx, x + 4, y + 11, 8, 3, '#d97706');
  pxRect(ctx, x + 4, y + 2, 8, 9, '#1e293b');
  pxRect(ctx, x + 5, y + 3, 6, 8, '#f8fafc');
  // Golden cyber-root filigree collar & tall glowing elemental crystal prism
  pxRect(ctx, x + 4, y + 7, 8, 2, '#d97706');
  pxRect(ctx, x + 5, y - 3, 6, 9, '#0f172a');
  pxRect(ctx, x + 6, y - 2, 4, 7, acc);
  pxRect(ctx, x + 7, y - 4, 2, 2, '#fef08a');
}

/** Crisp 1px-stepped pixel-art ellipse for 3/4-perspective stone basins, crowns & contact shadows. */
function fillFinePixelEllipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  col: string
): void {
  const iry = Math.max(1, Math.ceil(ry));
  const rcx = Math.round(cx);
  const rcy = Math.round(cy);
  const invRySq = 1 / Math.max(0.25, ry * ry);
  ctx.fillStyle = col;
  for (let dy = -iry; dy <= iry; dy++) {
    const t = 1 - dy * dy * invRySq;
    if (t <= 0) continue;
    const dx = Math.max(0, Math.round(rx * Math.sqrt(t)));
    ctx.fillRect(rcx - dx, rcy + dy, dx * 2 + 1, 1);
  }
}

/** 1px-stepped scalloped leaf cluster adding subtle organic foliage notches without geometric circles. */
function fillFineScallopedLeafLobe(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  seed: number,
  col: string,
  bottomFlatten = 1.18
): void {
  const yTop = Math.round(cy - ry);
  const yBot = Math.round(cy + ry / bottomFlatten);
  ctx.fillStyle = col;
  for (let y = yTop; y <= yBot; y++) {
    const rawNy = (y - cy) / Math.max(0.5, ry);
    const ny = rawNy < 0 ? rawNy : rawNy * bottomFlatten;
    if (Math.abs(ny) >= 1) continue;
    const span = Math.sqrt(1 - ny * ny);
    const jitter = (seededHash(seed + y * 17) - 0.5) * 2.2;
    const half = Math.max(1, Math.round(rx * span + jitter));
    ctx.fillRect(Math.round(cx - half), y, half * 2, 1);
  }
}

/** Shared 3/4-perspective carved sandstone & burnished-gold sanctuary basin pedestal. */
function drawSanctuarySandstoneBasin(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  wallH = 4
): void {
  const rcx = Math.round(cx);
  const rcy = Math.round(cy);

  // Soft elliptical contact shadow
  fillFinePixelEllipse(ctx, rcx, rcy + wallH, rx + 2, ry + 0.5, 'rgba(10, 30, 16, 0.28)');

  // Outer warm umber-bronze outline stacked downward to form sculpted curved front wall
  for (let dy = wallH; dy >= 0; dy--) {
    fillFinePixelEllipse(ctx, rcx, rcy + dy, rx + 1, ry + 0.6, '#3b2514');
  }

  // Shaded curved front masonry wall (sunlit warm sandstone on left -> mid -> cool shadow on right)
  for (let dy = wallH - 1; dy >= 1; dy--) {
    fillFinePixelEllipse(ctx, rcx, rcy + dy, rx, ry, '#a89376');
    const wallSpan = Math.round(rx * 0.45);
    pxRect(ctx, rcx - rx + 2, rcy + ry + dy - 2, wallSpan, 1, '#cbbba0');
    pxRect(ctx, rcx + 3, rcy + ry + dy - 2, Math.max(2, wallSpan - 2), 1, '#7d684f');
  }
  // Vertical masonry mortar seams & burnished-gold inlay keystone + glowing cyan crest gem
  const wallY = Math.round(rcy + ry);
  pxRect(ctx, rcx - 6, wallY, 1, Math.max(1, wallH - 1), '#7d684f');
  pxRect(ctx, rcx + 6, wallY, 1, Math.max(1, wallH - 1), '#634f3b');
  pxRect(ctx, rcx - 7, wallY + 1, 2, 2, '#b45309');
  pxRect(ctx, rcx + 5, wallY + 1, 2, 2, '#b45309');
  pxRect(ctx, rcx - 2, wallY, 4, 3, '#b45309');
  pxRect(ctx, rcx - 1, wallY + 1, 2, 1, '#eab308');
  pxRect(ctx, rcx - 1, wallY, 2, 1, '#67e8f9');
  pxRect(ctx, rcx, wallY, 1, 1, '#fef08a');

  // Beveled upper elliptical sandstone coping rim + gilded inner lip
  fillFinePixelEllipse(ctx, rcx, rcy, rx, ry, '#dfd2ba');
  fillFinePixelEllipse(ctx, rcx - 1, rcy - 0.6, rx - 1, ry - 0.6, '#f8f2e4');
  fillFinePixelEllipse(ctx, rcx, rcy + 0.3, rx - 2.2, ry - 1.3, '#d97706');
  fillFinePixelEllipse(ctx, rcx - 0.5, rcy - 0.2, rx - 2.6, ry - 1.6, '#f59e0b');
}

function drawYggdrasilSapling(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const cx = x + 16;
  const by = y + 26;
  const seed = m.x * 37 + m.y * 53;

  // 1. Soft wildflower/clover tucking around the lower corners of the planter
  pxRect(ctx, cx - 14, by + 2, 3, 2, '#2e6f27');
  pxRect(ctx, cx - 13, by + 1, 2, 1, '#4ade80');
  pxRect(ctx, cx + 11, by + 2, 3, 2, '#2e6f27');
  pxRect(ctx, cx + 12, by + 1, 1, 1, '#fde047');

  // 2. 3/4-Perspective Carved Sandstone & Burnished-Gold Elliptical Planter Basin
  drawSanctuarySandstoneBasin(ctx, cx, by - 2, 14, 6.2, 4);

  // Recessed mossy loam soil bed + subtle glowing sap root vein
  fillFinePixelEllipse(ctx, cx, by - 2.5, 10.5, 4.2, '#17301b');
  fillFinePixelEllipse(ctx, cx - 0.5, by - 2.8, 9.2, 3.4, '#234c24');
  fillFinePixelEllipse(ctx, cx - 1.5, by - 3.2, 6.4, 2.2, '#386e2e');
  pxRect(ctx, cx - 7, by - 4, 3, 1, '#65a30d');
  pxRect(ctx, cx + 4, by - 3, 3, 1, '#65a30d');
  pxRect(ctx, cx - 4, by - 2, 2, 1, '#67e8f9');
  pxRect(ctx, cx + 2, by - 2, 2, 1, '#fde047');

  // 3. Flared Gripping Roots + Miniature Braided Golden-Bronze Yggdrasil Trunk
  // Shadowed gripping root spread across soil + 2 root tips curling over front sandstone lip
  pxRect(ctx, cx - 8, by - 4, 16, 2, '#3b1c08');
  pxRect(ctx, cx - 7, by - 5, 14, 2, '#7c3f14');
  pxRect(ctx, cx - 6, by - 4, 4, 2, '#b86b20');
  pxRect(ctx, cx + 2, by - 4, 4, 2, '#b86b20');
  pxRect(ctx, cx - 5, by - 5, 3, 1, '#e5a93c');
  pxRect(ctx, cx - 4, by - 2, 2, 3, '#7c3f14');
  pxRect(ctx, cx - 4, by - 2, 1, 2, '#e5a93c');
  pxRect(ctx, cx + 3, by - 2, 2, 3, '#7c3f14');
  pxRect(ctx, cx + 3, by - 2, 1, 2, '#b86b20');

  // Tapered twin-braided trunk (`by - 5` -> `by - 19`) + 3 cradling upper boughs
  pxRect(ctx, cx - 4, by - 11, 8, 7, '#3b1c08');
  pxRect(ctx, cx - 3, by - 18, 6, 13, '#7c3f14');
  pxRect(ctx, cx - 2, by - 18, 4, 13, '#b86b20');
  // Alternating diagonal helical gold weave & central sunlit sap glint
  pxRect(ctx, cx - 2, by - 16, 2, 3, '#e5a93c');
  pxRect(ctx, cx, by - 13, 2, 3, '#e5a93c');
  pxRect(ctx, cx - 2, by - 10, 2, 3, '#e5a93c');
  pxRect(ctx, cx, by - 7, 2, 3, '#e5a93c');
  pxRect(ctx, cx - 2, by - 15, 1, 2, '#fef08a');
  pxRect(ctx, cx, by - 11, 1, 2, '#67e8f9');
  pxRect(ctx, cx - 1, by - 8, 1, 2, '#fef08a');
  // Cradling boughs extending into canopy underside
  pxRect(ctx, cx - 8, by - 19, 6, 2, '#3b1c08');
  pxRect(ctx, cx - 7, by - 19, 5, 1, '#b86b20');
  pxRect(ctx, cx + 2, by - 19, 6, 2, '#3b1c08');
  pxRect(ctx, cx + 2, by - 19, 5, 1, '#7c3f14');

  // 4. Multi-Tiered Scalloped Emerald Bonsai Crown (World Tree Yggdrasil palette)
  // Deep cool pine-teal rear silhouette & underside foliage cradles
  fillFineScallopedLeafLobe(ctx, cx - 9, by - 18, 8.5, 5.5, seed + 11, '#0b2e22');
  fillFineScallopedLeafLobe(ctx, cx + 9, by - 18, 8.5, 5.5, seed + 23, '#0b2e22');
  fillFineScallopedLeafLobe(ctx, cx, by - 21, 12.5, 7, seed + 31, '#0b2e22');
  fillFineScallopedLeafLobe(ctx, cx - 5, by - 25, 9, 6, seed + 43, '#0b2e22');
  fillFineScallopedLeafLobe(ctx, cx + 5, by - 24, 8.5, 5.5, seed + 59, '#0b2e22');
  fillFineScallopedLeafLobe(ctx, cx, by - 29, 10, 6.5, seed + 71, '#0b2e22');

  // Layered directional top-left lit sub-puffs
  const puffs: ReadonlyArray<{ ox: number; oy: number; rx: number; ry: number; sd: number; hi: boolean }> = [
    { ox: -9, oy: -19, rx: 7.5, ry: 4.8, sd: 101, hi: true },
    { ox: 9, oy: -19, rx: 7.5, ry: 4.8, sd: 131, hi: false },
    { ox: -5, oy: -25, rx: 8, ry: 5.2, sd: 167, hi: true },
    { ox: 5, oy: -24, rx: 7.5, ry: 4.8, sd: 193, hi: false },
    { ox: 0, oy: -29, rx: 9, ry: 5.8, sd: 223, hi: true },
  ];
  for (const p of puffs) {
    const px0 = cx + p.ox;
    const py0 = by + p.oy;
    fillFineScallopedLeafLobe(ctx, px0, py0 + 1, p.rx, p.ry, seed + p.sd, '#134d35');
    fillFineScallopedLeafLobe(ctx, px0 - 0.5, py0, p.rx * 0.88, p.ry * 0.84, seed + p.sd + 5, '#1f6a3f');
    fillFineScallopedLeafLobe(ctx, px0 - 1, py0 - 0.8, p.rx * 0.72, p.ry * 0.68, seed + p.sd + 9, '#33853a');
    if (p.hi) {
      fillFineScallopedLeafLobe(ctx, px0 - 1.5, py0 - 1.6, p.rx * 0.54, p.ry * 0.5, seed + p.sd + 13, '#50a843');
      fillFineScallopedLeafLobe(ctx, px0 - 2, py0 - 2.3, p.rx * 0.34, p.ry * 0.32, seed + p.sd + 17, '#7bd050');
    } else {
      fillFineScallopedLeafLobe(ctx, px0 - 1, py0 - 1.4, p.rx * 0.42, p.ry * 0.4, seed + p.sd + 13, '#50a843');
    }
  }

  // Crisp top-left leaf crests & sunlit chartreuse clusters
  for (const [lx, ly, col] of [
    [-2, -33, '#aee864'],
    [-5, -31, '#ddf994'],
    [1, -31, '#7bd050'],
    [-9, -27, '#aee864'],
    [-7, -23, '#ddf994'],
    [-12, -21, '#aee864'],
    [4, -27, '#7bd050'],
    [8, -21, '#aee864'],
  ] as const) {
    pxRect(ctx, cx + lx, by + ly, 2, 1, col);
  }
  pxRect(ctx, cx - 3, by - 34, 3, 1, '#fef9c3');

  // Delicate hanging spirit-dew moss tendrils beneath outer boughs (1px crisp)
  pxRect(ctx, cx - 12, by - 15, 1, 4, '#1f6a3f');
  pxRect(ctx, cx - 12, by - 11, 1, 1, '#fef08a');
  pxRect(ctx, cx + 4, by - 16, 1, 3, '#1f6a3f');
  pxRect(ctx, cx + 4, by - 13, 1, 1, '#67e8f9');
  pxRect(ctx, cx + 12, by - 15, 1, 4, '#1f6a3f');
  pxRect(ctx, cx + 12, by - 11, 1, 1, '#fef08a');

  // Fine 1-2px golden & crystal-cyan spirit blossoms nestled in canopy
  pxRect(ctx, cx - 10, by - 21, 2, 1, '#fde047');
  pxRect(ctx, cx - 10, by - 22, 1, 1, '#fef08a');
  pxRect(ctx, cx - 2, by - 27, 2, 2, '#67e8f9');
  pxRect(ctx, cx - 1, by - 27, 1, 1, '#ffffff');
  pxRect(ctx, cx + 6, by - 23, 2, 1, '#fde047');
  pxRect(ctx, cx + 10, by - 19, 2, 1, '#67e8f9');
}

function drawYggdrasilLanternPlanter(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE;
  drawGroundShadow(ctx, x + w / 2, y + 14, 13, 3);
  // Ivory-and-gold sandstone planter trough
  pxRect(ctx, x + 2, y + 5, w - 4, 10, '#1e293b');
  pxRect(ctx, x + 3, y + 6, w - 6, 8, '#f5efe2');
  pxRect(ctx, x + 4, y + 11, w - 8, 2, '#d97706');
  pxRect(ctx, x + 5, y + 4, w - 10, 6, '#15803d');
  pxRect(ctx, x + 6, y + 5, w - 12, 4, '#22c55e');
  // Radiant cyan, gold & sakura blossoms
  pxRect(ctx, x + 8, y + 4, 3, 3, '#fde047');
  pxRect(ctx, x + 15, y + 5, 3, 3, '#67e8f9');
  pxRect(ctx, x + 21, y + 4, 3, 3, '#f472b6');
  // Twin flanking miniature brass root lanterns
  for (const lx of [x + 2, x + w - 6] as const) {
    pxRect(ctx, lx, y + 1, 4, 9, '#0f172a');
    pxRect(ctx, lx + 1, y + 2, 2, 6, '#b45309');
    pxRect(ctx, lx + 1, y + 2, 2, 3, '#fef08a');
  }
}

function drawSanctuaryLotusPool(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const cx = x + 16;
  const cy = y + 18;

  // 3/4-Perspective Carved Sandstone-and-Gold Sanctuary Pool Basin
  drawSanctuarySandstoneBasin(ctx, cx, cy, 14, 7.6, 4);

  // Layered Mirror Lake spring water with inner upper-rim shadow
  fillFinePixelEllipse(ctx, cx, cy - 0.2, 10.6, 5.2, '#075985');
  fillFinePixelEllipse(ctx, cx, cy + 0.3, 10.2, 4.7, '#0284c7');
  fillFinePixelEllipse(ctx, cx - 0.5, cy + 0.4, 7.8, 3.4, '#0ea5e9');
  fillFinePixelEllipse(ctx, cx - 1, cy + 0.5, 4.6, 2.0, '#38bdf8');
  pxRect(ctx, cx - 6, cy + 3, 5, 1, '#bae6fd');
  pxRect(ctx, cx - 4, cy - 3, 3, 1, '#7dd3fc');

  // Notched emerald lily pads + multi-petal sakura-gold crystal lotus
  fillFinePixelEllipse(ctx, cx - 5, cy - 1, 2.8, 1.5, '#15803d');
  pxRect(ctx, cx - 7, cy - 2, 3, 1, '#4ade80');
  fillFinePixelEllipse(ctx, cx + 4, cy + 1, 3.2, 1.7, '#15803d');
  pxRect(ctx, cx + 2, cy + 1, 4, 1, '#22c55e');

  // Crystal lotus flower
  pxRect(ctx, cx + 3, cy - 1, 4, 3, '#db2777');
  pxRect(ctx, cx + 2, cy, 6, 1, '#f472b6');
  pxRect(ctx, cx + 3, cy - 2, 4, 1, '#fbcfe8');
  pxRect(ctx, cx + 4, cy - 1, 2, 2, '#fef08a');
}

/**
 * Draws the dense Perimeter Honeycomb Boundary Forests (`Tile.TREE`) using Pokémon HGSS
 * packed overlapping trees in woodland biomes, snow pines in Freezeland, and basalt spires in Flame.
 */
function renderDigiPerimeterForests(ctx: CanvasRenderingContext2D, map: TownMap): void {
  const isTreeTile = (tx: number, ty: number) =>
    tx >= 0 && ty >= 0 && tx < map.w && ty < map.h && map.ground[ty * map.w + tx] === Tile.TREE;

  for (let y = 0; y < map.h; y++) {
    for (let x = y & 1; x < map.w; x += 2) {
      if (!isTreeTile(x, y) && !isTreeTile(x + 1, y)) continue;
      const sampleX = isTreeTile(x, y) ? x : x + 1;
      const reg = classifyDigiLandAt(sampleX, y)?.region ?? 'holy';
      const showTrunk = !isTreeTile(sampleX, y + 1) && !isTreeTile(sampleX + 1, y + 1);
      const jx = ((x * 7 + y * 13) % 5) - 2;
      const jy = ((x * 13 + y * 7) % 5) - 2;

      if (reg === 'flame') {
        // Volcanic obsidian rock crags along north rim
        const px0 = sampleX * TILE_SIZE;
        const py0 = y * TILE_SIZE;
        pxRect(ctx, px0 + 1, py0 + 2, 24, 15, '#24120c');
        pxRect(ctx, px0 + 3, py0 + 3, 12, 11, '#573126');
        pxRect(ctx, px0 + 13, py0 + 5, 9, 10, '#3e2018');
        pxRect(ctx, px0 + 6, py0 + 4, 4, 4, '#ea580c');
      } else if (reg === 'aqua') {
        drawSnowPineAt(ctx, sampleX * TILE_SIZE - 4 + jx, y * TILE_SIZE - 12 + jy);
      } else {
        const hsh = Math.abs(sampleX * 17 + y * 31);
        const variant = hsh % 7 === 0 ? 4 : hsh % 5 === 0 ? 3 : (sampleX + y) % 3;
        drawPokemonForestCanopyTree(
          ctx,
          sampleX * TILE_SIZE - 11 + jx,
          y * TILE_SIZE - 16 + jy,
          showTrunk,
          variant
        );
      }
    }
  }
}

/** Draws all perimeter honeycomb forests and Y-sorted multi-tile landmarks cleanly back-to-front. */
export function drawDigiLandmarks(ctx: CanvasRenderingContext2D, map: TownMap): void {
  renderDigiPerimeterForests(ctx, map);

  const sorted = [...DIGI_MONUMENTS].sort((a, b) => a.y + a.h - (b.y + b.h));
  for (const m of sorted) {
    if (PORTAL_GATEHOUSE_REPLACED_PIER_IDS.has(m.id)) continue;
    switch (m.kind) {
      case 'volcano_caldera':
        drawVolcanoPeak(ctx, m);
        break;
      case 'obsidian_forge':
        drawObsidianForge(ctx, m);
        break;
      case 'dragon_fang_arch':
        drawDragonFangArch(ctx, m);
        break;
      case 'basalt_crag':
        drawBasaltCrag(ctx, m);
        break;
      case 'lava_vent':
        drawLavaVent(ctx, m);
        break;
      case 'magma_brazier':
        drawMagmaBrazier(ctx, m);
        break;
      case 'obsidian_obelisk':
        drawObsidianObelisk(ctx, m);
        break;
      case 'iron_chain_pillar':
        drawIronChainPillar(ctx, m);
        break;
      case 'magma_caldera_pool':
        drawMagmaCalderaPool(ctx, m);
        break;
      case 'dragon_skull_altar':
        drawDragonSkullAltar(ctx, m);
        break;
      case 'flame_trial_crucible':
        drawFlameTrialCrucible(ctx, m);
        break;
      case 'ember_deadwood':
        drawEmberDeadwood(ctx, m);
        break;
      case 'mega_server_core':
        drawOrbitalRelayCore(ctx, m);
        break;
      case 'giant_gear':
        drawGiantGearWorks(ctx, m);
        break;
      case 'steel_turbine':
        drawSteelTurbine(ctx, m);
        break;
      case 'gantry_crane':
        drawGantryCrane(ctx, m);
        break;
      case 'hangar_beacon':
      case 'radar_dish':
      case 'cyber_gate_pylon':
        drawHangarBeaconOrRadar(ctx, m);
        break;
      case 'zephyr_windmill':
        drawZephyrWindmill(ctx, m);
        break;
      case 'wind_chime_pavilion':
        drawWindChimePavilion(ctx, m);
        break;
      case 'zephyr_obelisk':
        drawZephyrObelisk(ctx, m);
        break;
      case 'wind_brazier':
        drawWindBrazier(ctx, m);
        break;
      case 'breeze_cypress':
        drawBreezeCypress(ctx, m);
        break;
      case 'sky_banner_pole':
        drawSkyBannerPole(ctx, m);
        break;
      case 'sky_observatory':
        drawSkyObservatory(ctx, m);
        break;
      case 'aeolian_harp_arch':
        drawAeolianHarpArch(ctx, m);
        break;
      case 'wind_compass_pad':
        drawWindCompassPad(ctx, m);
        break;
      case 'wind_picnic_terrace':
        drawWindPicnicTerrace(ctx, m);
        break;
      case 'wind_fountain':
        drawWindFountain(ctx, m);
        break;
      case 'glacier_peak':
        drawGlacierPeak(ctx, m);
        break;
      case 'aurora_lighthouse':
        drawAuroraLighthouse(ctx, m);
        break;
      case 'frost_cabin':
        drawFrostCabin(ctx, m);
        break;
      case 'snow_pine':
        drawSnowPineAt(ctx, m.x * TILE_SIZE, m.y * TILE_SIZE);
        break;
      case 'crystal_grotto':
      case 'iceberg_cluster':
        drawCrystalGrottoOrIceberg(ctx, m);
        break;
      case 'frozen_boulder':
        drawRockBoulder(ctx, m.x * TILE_SIZE, m.y * TILE_SIZE);
        pxRect(ctx, m.x * TILE_SIZE + 4, m.y * TILE_SIZE + 2, 7, 3, '#e0f2fe');
        break;
      case 'frost_brazier':
        drawFrostBrazier(ctx, m);
        break;
      case 'ice_obelisk':
        drawIceObelisk(ctx, m);
        break;
      case 'warm_frost_lantern':
        drawWarmFrostLantern(ctx, m);
        break;
      case 'glacial_hotspring':
        drawGlacialHotspring(ctx, m);
        break;
      case 'polar_igloo':
        drawPolarIgloo(ctx, m);
        break;
      case 'aurora_sundial':
        drawAuroraSundial(ctx, m);
        break;
      case 'frost_snowman':
        drawFrostSnowman(ctx, m);
        break;
      case 'yggdrasil_tree':
      case 'sylvan_guardian_tree':
        drawSylvanGuardianTree(ctx, m);
        break;
      case 'celestial_pagoda':
        drawCelestialPagoda(ctx, m);
        break;
      case 'spirit_bell_belfry':
        drawSpiritBellBelfry(ctx, m);
        break;
      case 'digi_egg_cradle':
        drawDigiEggCradle(ctx, m);
        break;
      case 'bamboo_waterwheel':
        drawBambooWaterwheel(ctx, m);
        break;
      case 'coral_shell_shrine':
        drawCoralShellShrine(ctx, m);
        break;
      case 'stone_lantern':
        drawStoneLantern(ctx, m);
        break;
      case 'ancient_obelisk':
        drawAncientObelisk(ctx, m);
        break;
      case 'koi_pond':
        drawKoiPond(ctx, m);
        break;
      case 'sakura_onsen':
        drawSakuraOnsen(ctx, m);
        break;
      case 'chozuya_basin':
        drawChozuyaBasin(ctx, m);
        break;
      case 'ema_board':
        drawEmaBoard(ctx, m);
        break;
      case 'zen_rock_garden':
        drawZenRockGarden(ctx, m);
        break;
      case 'honeycomb_oak':
        drawPokemonForestCanopyTree(
          ctx,
          m.x * TILE_SIZE - 3,
          m.y * TILE_SIZE - 8,
          true,
          (m.x + m.y) % 4 === 3 ? 3 : (m.x + m.y) % 3
        );
        break;
      case 'honeycomb_sakura':
        drawCelestiaSakuraTree(ctx, m.x * TILE_SIZE, m.y * TILE_SIZE, m.x * 41 + m.y * 67);
        break;
      case 'tropical_palm':
        drawPalmTree(ctx, m.x * TILE_SIZE - 2, m.y * TILE_SIZE - 4, (m.x + m.y) % 3);
        break;
      case 'willow_grove':
        drawWillowTree(ctx, m.x * TILE_SIZE, m.y * TILE_SIZE - 2);
        break;
      case 'bamboo_clump':
        drawBambooGrove(ctx, m.x * TILE_SIZE, m.y * TILE_SIZE - 2);
        break;
      case 'lily_pond':
        drawLilyPond(ctx, m.x * TILE_SIZE, m.y * TILE_SIZE);
        break;
      case 'mossy_boulder':
        drawRockBoulder(ctx, m.x * TILE_SIZE, m.y * TILE_SIZE);
        pxRect(ctx, m.x * TILE_SIZE + 4, m.y * TILE_SIZE + 3, 6, 3, '#4ade80');
        break;
      case 'torii_arch':
        drawToriiArch(ctx, m);
        break;
      case 'flower_planter':
        drawFlowerBed(ctx, m.x * TILE_SIZE, m.y * TILE_SIZE, m.w * TILE_SIZE, m.h * TILE_SIZE);
        break;
      case 'park_bench':
        drawParkBench(ctx, m);
        break;
      case 'campfire_nook':
        drawCampfireNook(ctx, m);
        break;
      case 'training_ring':
        drawTrainingRing(ctx, m);
        break;
      case 'digi_farm_plot':
        drawDigiFarmPlot(ctx, m);
        break;
      case 'marble_column':
        drawMarbleColumn(ctx, m);
        break;
      case 'plaza_pylon':
        drawPlazaPylon(ctx, m);
        break;
      case 'royal_causeway_pillar':
        drawRoyalCausewayPillar(ctx, m);
        break;
      case 'royal_crest_arch_post':
        drawRoyalCrestArchPost(ctx, m);
        break;
      case 'data_pier_beacon':
        drawDataPierBeacon(ctx, m);
        break;
      case 'sanctuary_fountain':
        drawSanctuaryFountain(ctx, m);
        break;
      case 'quest_waystone_board':
        drawQuestWaystoneBoard(ctx, m);
        break;
      case 'royal_guardian_statue':
        drawRoyalGuardianStatue(ctx, m);
        break;
      case 'yggdrasil_sapling':
        drawYggdrasilSapling(ctx, m);
        break;
      case 'yggdrasil_lantern_planter':
        drawYggdrasilLanternPlanter(ctx, m);
        break;
      case 'sanctuary_lotus_pool':
        drawSanctuaryLotusPool(ctx, m);
        break;
      default:
        break;
    }
  }
}

/** Draws the 3x2 Yggdrasil Sovereign Root Core Terminal docked inside Yggdrasil's southern root shrine. */
export function drawFileCityConsole(ctx: CanvasRenderingContext2D): void {
  const x = DIGI_PLAZA_CONSOLE.x * TILE_SIZE;
  const y = DIGI_PLAZA_CONSOLE.y * TILE_SIZE;
  const w = DIGI_PLAZA_CONSOLE.w * TILE_SIZE;
  const h = DIGI_PLAZA_CONSOLE.h * TILE_SIZE;

  drawGroundShadow(ctx, x + w / 2, y + h - 2, 26, 6);
  // Carved Gilded-Bronze & Sandstone Cyber-Root Shrine Housing
  pxRect(ctx, x + 2, y + 3, w - 4, h - 5, '#451a03');
  pxRect(ctx, x + 3, y + 4, w - 6, h - 7, '#d97706');
  pxRect(ctx, x + 5, y + 6, w - 10, h - 10, '#f5efe2');
  pxRect(ctx, x + 7, y + 8, w - 14, h - 13, '#082f49');
  // Dual Curved Holographic DigiDex Screen Panels
  pxRect(ctx, x + 10, y + 9, w - 20, 12, '#0284c7');
  pxRect(ctx, x + 12, y + 11, 10, 7, '#67e8f9');
  pxRect(ctx, x + w - 22, y + 11, 10, 7, '#38bdf8');
  pxRect(ctx, x + Math.round(w / 2) - 3, y + 12, 6, 5, '#fef08a');
  // 4-Citadel Telemetry LED Deck
  pxRect(ctx, x + 10, y + h - 9, w - 20, 4, '#0f172a');
  pxRect(ctx, x + 13, y + h - 8, 3, 2, '#f97316');
  pxRect(ctx, x + 19, y + h - 8, 3, 2, '#14b8a6');
  pxRect(ctx, x + 25, y + h - 8, 3, 2, '#38bdf8');
  pxRect(ctx, x + 31, y + h - 8, 3, 2, '#f472b6');
  // Twin Golden Yggdrasil Root-Lantern Finials
  pxRect(ctx, x + 2, y, 5, 19, '#78350f');
  pxRect(ctx, x + w - 7, y, 5, 19, '#78350f');
  pxRect(ctx, x + 3, y + 1, 3, 17, '#d97706');
  pxRect(ctx, x + w - 6, y + 1, 3, 17, '#d97706');
  pxRect(ctx, x + 3, y + 2, 3, 4, '#67e8f9');
  pxRect(ctx, x + w - 6, y + 2, 3, 4, '#fef08a');
}

/** Draws a regional stone-and-holo Waystone sign. */
export function drawWaystoneSign(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  signId: string
): void {
  const accent = signId.includes('flame')
    ? '#f97316'
    : signId.includes('cyber')
      ? '#38bdf8'
      : signId.includes('aqua')
        ? '#22d3ee'
        : '#4ade80';
  pxRect(ctx, px + 3, py + 11, 10, 4, '#5c3a21');
  pxRect(ctx, px + 2, py + 3, 12, 9, '#334155');
  pxRect(ctx, px + 3, py + 4, 10, 7, '#0f172a');
  pxRect(ctx, px + 5, py + 6, 6, 3, accent);
}

export function drawDarkCastlePortalArch(
  ctx: CanvasRenderingContext2D,
  tileX: number,
  tileY: number
): void {
  const x = tileX * TILE_SIZE;
  const y = tileY * TILE_SIZE;
  const w = 3 * TILE_SIZE; // 48
  const h = 3 * TILE_SIZE; // 48
  const cx = x + w / 2;

  // Deep obsidian threshold, gothic stepped apron & directional SE grounding shadow
  ctx.fillStyle = 'rgba(8, 4, 16, 0.34)';
  ctx.fillRect(x - 1, y + h, w + 7, 7);
  ctx.fillRect(x + w + 2, y + 6, 5, h - 5);
  drawGroundShadow(ctx, cx, y + h - 1, 25, 6);
  pxRect(ctx, x - 3, y + 1, w + 6, h - 1, '#09060d');
  pxRect(ctx, x - 1, y + 3, w + 2, h - 4, '#1b1128');

  // Heavy fluted obsidian gate piers + hammered iron clasps
  for (const px0 of [x - 2, x + w - 9] as const) {
    pxRect(ctx, px0, y - 4, 11, h + 4, '#09060d');
    pxRect(ctx, px0 + 1, y - 3, 9, h + 2, '#332940');
    pxRect(ctx, px0 + 3, y - 2, 5, h, '#4c3e61');
    pxRect(ctx, px0 + 1, y + 10, 9, 2, '#64748b');
    pxRect(ctx, px0 + 1, y + 26, 9, 2, '#64748b');
    // Flanking iron brazier sconce
    pxRect(ctx, px0 + 2, y + 15, 7, 5, '#1e1b2e');
    pxRect(ctx, px0 + 3, y + 13, 5, 3, '#c026d3');
    pxRect(ctx, px0 + 4, y + 12, 3, 2, '#fef08a');
  }

  // Twin jagged curving Demon-Horn Spires rising from piers
  pxRect(ctx, x - 1, y - 10, 7, 7, '#09060d');
  pxRect(ctx, x, y - 9, 5, 6, '#3b2c4d');
  pxRect(ctx, x - 3, y - 15, 5, 6, '#09060d');
  pxRect(ctx, x - 2, y - 14, 3, 5, '#9333ea');
  pxRect(ctx, x - 4, y - 18, 3, 4, '#d8b4fe');

  pxRect(ctx, x + w - 6, y - 10, 7, 7, '#09060d');
  pxRect(ctx, x + w - 5, y - 9, 5, 6, '#3b2c4d');
  pxRect(ctx, x + w - 2, y - 15, 5, 6, '#09060d');
  pxRect(ctx, x + w - 1, y - 14, 3, 5, '#9333ea');
  pxRect(ctx, x + w + 1, y - 18, 3, 4, '#d8b4fe');

  // Gothic lintel arch + glowing crimson-amethyst keystone crest
  pxRect(ctx, x + 5, y - 5, w - 10, 11, '#09060d');
  pxRect(ctx, x + 7, y - 4, w - 14, 9, '#2e1065');
  pxRect(ctx, x + 9, y - 2, w - 18, 5, '#6b21a8');
  pxRect(ctx, cx - 5, y - 7, 10, 10, '#09060d');
  pxRect(ctx, cx - 4, y - 6, 8, 8, '#7e22ce');
  pxRect(ctx, cx - 2, y - 4, 4, 4, '#f43f5e');
  pxRect(ctx, cx - 1, y - 3, 2, 2, '#fef08a');

  // Deep swirling abyssal portal interior
  pxRect(ctx, x + 9, y + 6, w - 18, h - 9, '#0f051d');
  pxRect(ctx, x + 12, y + 9, w - 24, h - 15, '#4c1d95');
  pxRect(ctx, x + 15, y + 13, w - 30, h - 23, '#9333ea');
  pxRect(ctx, cx - 5, y + 18, 10, 14, '#e879f9');
  pxRect(ctx, cx - 3, y + 21, 6, 8, '#f43f5e');
}

export function drawSkyCastleCloudPortal(
  ctx: CanvasRenderingContext2D,
  tileX: number,
  tileY: number
): void {
  const x = tileX * TILE_SIZE;
  const y = tileY * TILE_SIZE;
  const w = 3 * TILE_SIZE; // 48
  const h = 3 * TILE_SIZE; // 48
  const cx = x + w / 2;

  // Grounding directional SE shadow beneath white Sky Castle Cloud Portal over pale marble
  ctx.fillStyle = 'rgba(12, 26, 46, 0.30)';
  ctx.fillRect(x + 2, y + h - 1, w + 6, 7);
  ctx.fillRect(x + w + 1, y + 4, 6, h - 4);
  drawGroundShadow(ctx, cx, y + h - 1, 25, 6);
  // Twin outward-sweeping Seraphic Feathered Wings (left & right flank)
  for (const dir of [-1, 1] as const) {
    const wx = dir === -1 ? x - 11 : x + w + 1;
    pxRect(ctx, dir === -1 ? x - 7 : x + w - 2, y + 8, 9, 16, '#0369a1');
    pxRect(ctx, dir === -1 ? x - 6 : x + w - 1, y + 9, 7, 14, '#f8fafc');
    pxRect(ctx, wx, y + 4, 10, 6, '#0369a1');
    pxRect(ctx, wx + 1, y + 5, 8, 4, '#e0f2fe');
    pxRect(ctx, dir === -1 ? wx - 2 : wx + 2, y + 11, 10, 5, '#fbbf24');
    pxRect(ctx, dir === -1 ? wx - 1 : wx + 3, y + 12, 8, 3, '#fef08a');
  }

  // Sculpted ivory-marble temple piers + gilded capitals
  for (const px0 of [x - 1, x + w - 9] as const) {
    pxRect(ctx, px0, y - 3, 10, h + 1, '#0369a1');
    pxRect(ctx, px0 + 1, y - 2, 8, h - 1, '#f8fafc');
    pxRect(ctx, px0 + 3, y, 4, h - 5, '#e0f2fe');
    pxRect(ctx, px0, y - 4, 10, 3, '#b45309');
    pxRect(ctx, px0 + 1, y - 3, 8, 2, '#fbbf24');
  }

  // Arched marble entablature + Golden Sun-Halo Apex Crest
  pxRect(ctx, x + 5, y - 5, w - 10, 10, '#0369a1');
  pxRect(ctx, x + 7, y - 4, w - 14, 8, '#f8fafc');
  pxRect(ctx, x + 9, y - 2, w - 18, 4, '#38bdf8');
  pxRect(ctx, cx - 6, y - 12, 12, 9, '#0369a1');
  pxRect(ctx, cx - 5, y - 11, 10, 7, '#fbbf24');
  pxRect(ctx, cx - 3, y - 14, 6, 4, '#fef08a');
  pxRect(ctx, cx - 2, y - 9, 4, 4, '#38bdf8');
  pxRect(ctx, cx - 1, y - 8, 2, 2, '#ffffff');

  // Luminous cerulean-and-gold levitation portal interior
  pxRect(ctx, x + 9, y + 5, w - 18, h - 10, '#0284c7');
  pxRect(ctx, x + 12, y + 8, w - 24, h - 16, '#38bdf8');
  pxRect(ctx, x + 15, y + 12, w - 30, h - 24, '#e0f2fe');
  pxRect(ctx, cx - 4, y + 18, 8, 12, '#fef08a');
  pxRect(ctx, cx - 2, y + 21, 4, 6, '#ffffff');

  // Fluffy layered cumulus cloud banks along portal base
  stampPixelDisk(ctx, x + 5, y + h - 5, 7, '#bae6fd');
  stampPixelDisk(ctx, x + 6, y + h - 6, 5, '#ffffff');
  stampPixelDisk(ctx, x + w - 5, y + h - 5, 7, '#bae6fd');
  stampPixelDisk(ctx, x + w - 6, y + h - 6, 5, '#ffffff');
  pxRect(ctx, x + 10, y + h - 6, w - 20, 5, '#e0f2fe');
  pxRect(ctx, x + 13, y + h - 5, w - 26, 3, '#ffffff');
}

// ── Colossal Yggdrasil-Scale SE Landmark: Celestia Imperial Sanctuary Citadel ──────────────────
const CITADEL_W = 560;
const CITADEL_H = 448;
let cachedCelestiaCitadelCanvas: HTMLCanvasElement | null = null;

/**
 * Draws gnarled dark cherry-wood trunk & boughs peeking from behind Celestia Citadel wings.
 */
function drawSakuraBough(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  thickness: number
): void {
  const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const bx = Math.round(x0 + (x1 - x0) * t);
    const by = Math.round(y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * 6);
    const r = Math.max(2, Math.round(thickness * (1 - t * 0.45)));
    pxRect(ctx, bx - Math.floor(r / 2), by - Math.floor(r / 2), r, r, '#431407');
    if (r >= 3) {
      pxRect(ctx, bx - Math.floor(r / 2) + 1, by - Math.floor(r / 2), Math.max(1, r - 2), 1, '#78350f');
    }
  }
}

/**
 * Renders soft pastel multi-lobed sakura blossom clouds framing the upper shoulders of Celestia Citadel.
 */
function stampGiantSakuraCloud(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  sunBias: number,
  seed: number
): void {
  const darkSakura = ['#831843', '#9d174d', '#be185d'];
  const midSakura = ['#ec4899', '#f472b6', '#f9a8d4'];
  const litSakura = ['#f9a8d4', '#fbcfe8', '#fce7f3', '#fff1f2'];

  for (let p = 0; p < 5; p++) {
    const a = p === 0 ? 0 : (p / 4) * Math.PI * 2;
    const pr = p === 0 ? 0 : 0.42;
    const lx = cx + Math.cos(a) * rx * pr;
    const ly = cy + Math.sin(a) * ry * pr * 0.72;
    const lRx = rx * (p === 0 ? 0.8 : 0.46);
    const lRy = ry * (p === 0 ? 0.76 : 0.5);
    const shade = sunBias + (lx - cx) / Math.max(1, rx) * 0.14 - (ly - cy) / Math.max(1, ry) * 0.2;
    ctx.fillStyle = shade < 0.45 ? '#9d174d' : shade < 0.65 ? '#db2777' : '#ec4899';
    const y0 = Math.round(ly - lRy);
    const y1 = Math.round(ly + lRy);
    for (let y = y0; y <= y1; y += 2) {
      const ny = (y - ly) / Math.max(1, lRy);
      if (Math.abs(ny) > 1) continue;
      const half = Math.max(2, Math.round(lRx * Math.sqrt(Math.max(0, 1 - ny * ny)) + (seededHash(seed + y * 11 + p) - 0.5) * 4));
      ctx.fillRect(Math.round(lx - half), y, half * 2, 2);
    }
  }

  const tufts = Math.round(rx * 3.1);
  for (let i = 0; i < tufts; i++) {
    const h1 = seededHash(seed + i * 17);
    const h2 = seededHash(seed + i * 31 + 5);
    const h3 = seededHash(seed + i * 47 + 9);
    const ang = h1 * Math.PI * 2;
    const dist = Math.pow(h2, 0.56);
    const px = Math.round(cx + Math.cos(ang) * rx * dist);
    const py = Math.round(cy + Math.sin(ang) * ry * dist);
    const l = sunBias + ((px - cx) / Math.max(1, rx)) * 0.16 - ((py - cy) / Math.max(1, ry)) * 0.36 + (h3 - 0.5) * 0.2;
    const col =
      l < 0.32
        ? darkSakura[Math.floor(h3 * darkSakura.length) % darkSakura.length]
        : l < 0.54
          ? midSakura[Math.floor(h3 * midSakura.length) % midSakura.length]
          : litSakura[Math.min(litSakura.length - 1, Math.floor((l - 0.54) * 8))];
    pxRect(ctx, px - 1, py - 1, h3 > 0.45 ? 4 : 3, 2, col);
  }
}

/**
 * Draws a sweeping concave upturned jade-emerald pagoda roof scanline-by-scanline with golden corner
 * dragon-horns (*shachihoko*), eave rafters (*dougong*), ceramic tile ribs, and hanging wind chimes.
 */
function drawCurvedPagodaRoof(
  ctx: CanvasRenderingContext2D,
  cx: number,
  yBase: number,
  halfW: number,
  roofH: number,
  lift: number,
  withBellChimes = true
): void {
  // Cast underside shadow + carved dark wood eave brackets
  for (let xOff = -halfW; xOff <= halfW; xOff += 1) {
    const ax = Math.abs(xOff) / Math.max(1, halfW);
    // Concave pagoda flare curves smoothly outward & hooks upward (`lift`) near outer wing tips
    const roofSlope = Math.pow(1 - ax * 0.88, 1.35);
    const tipCurl = Math.pow(Math.max(0, (ax - 0.66) / 0.34), 1.8) * lift;
    const topY = Math.round(yBase - roofH * roofSlope - tipCurl);
    const botY = Math.round(yBase + 4 * (1 - ax * 0.65) - tipCurl * 0.88);
    const px = Math.round(cx + xOff);
    const colH = Math.max(4, botY - topY);

    // Top outline + underside dark eave lip
    pxRect(ctx, px, topY - 1, 1, 1, '#041514');
    pxRect(ctx, px, botY - 1, 1, 2, '#041f1e');

    // Stepped ceramic jade-tile ribs + warm sunlit right slope (`xOff > 0`)
    const isRib = Math.abs(xOff) % 6 === 0;
    const sunRight = xOff > 0 ? 0.14 : -0.05;
    for (let ry = topY; ry < botY - 1; ry++) {
      const vt = (ry - topY) / Math.max(1, colH);
      const bright = (1 - vt) * 0.68 + sunRight - (isRib ? 0.16 : 0);
      const tileCol =
        bright < 0.2
          ? '#064e3b'
          : bright < 0.42
            ? '#0f766e'
            : bright < 0.64
              ? '#14b8a6'
              : bright < 0.8
                ? '#2dd4bf'
                : '#99f6e4';
      ctx.fillStyle = tileCol;
      ctx.fillRect(px, ry, 1, 1);
    }

    // Wooden bracket rafters spaced cleanly along underside
    if (ax < 0.9 && Math.abs(xOff) % 10 === 0) {
      pxRect(ctx, px - 1, botY, 2, 3, '#78350f');
      pxRect(ctx, px - 1, botY + 1, 2, 1, '#d97706');
    }
  }

  // Sweeping upturned Golden Shachihoko Dragon Finials on left & right roof horns
  for (const dir of [-1, 1] as const) {
    const tx = Math.round(cx + dir * halfW);
    const ty = Math.round(yBase - lift);
    pxRect(ctx, tx - (dir > 0 ? 7 : 3), ty - 2, 10, 4, '#92400e');
    pxRect(ctx, tx + dir * 1 - (dir > 0 ? 4 : 2), ty - 5, 6, 4, '#f59e0b');
    pxRect(ctx, tx + dir * 2 - (dir > 0 ? 2 : 1), ty - 7, 3, 4, '#fef08a');
    if (withBellChimes) {
      const bx = Math.round(cx + dir * (halfW - 6));
      const by = Math.round(yBase - lift * 0.45 + 3);
      pxRect(ctx, bx, by, 2, 4, '#ca8a04');
      pxRect(ctx, bx - 1, by + 3, 4, 4, '#fde047');
      pxRect(ctx, bx, by + 7, 2, 4, '#dc2626');
    }
  }

  // Gilded roof ridge beam & warm gold lower eave trim accent
  const ridgeHalf = Math.round(halfW * 0.28);
  pxRect(ctx, cx - ridgeHalf, yBase - roofH - 3, ridgeHalf * 2, 4, '#92400e');
  pxRect(ctx, cx - ridgeHalf + 2, yBase - roofH - 2, ridgeHalf * 2 - 4, 2, '#f59e0b');
  pxRect(ctx, cx - Math.round(halfW * 0.72), yBase + 1, Math.round(halfW * 1.44), 2, '#d97706');
}

function drawPagodaStoryWall(
  ctx: CanvasRenderingContext2D,
  cx: number,
  yTop: number,
  halfW: number,
  storyH: number,
  opts: {
    hasCrestMedallion?: boolean;
    windowCount?: number;
    visibleH?: number;
    hangingLanterns?: boolean;
  } = {}
): void {
  const xL = Math.round(cx - halfW);
  const wTotal = Math.round(halfW * 2);
  const visH = opts.visibleH ?? storyH;

  // Outer crimson-dark cedar timber chassis + warm Kyoto shikkui ivory-cream plaster + deep eave shadow
  pxRect(ctx, xL - 1, yTop, wTotal + 2, storyH, '#450a0a');
  pxRect(ctx, xL + 3, yTop + 1, wTotal - 6, storyH - 2, '#e2d2b5');
  pxRect(ctx, xL + 5, yTop + 5, wTotal - 10, Math.max(6, storyH - 8), '#f5ead3');
  pxRect(ctx, xL + 7, yTop + 8, wTotal - 14, Math.max(4, visH - 12), '#fbf5e6');
  // Deep cedar eave occlusion shadow + carved timber dougong bracket frieze
  pxRect(ctx, xL, yTop, wTotal, 6, '#291509');
  pxRect(ctx, xL + 2, yTop + 5, wTotal - 4, 2, '#7c2d12');
  for (let bx = xL + 6; bx < xL + wTotal - 6; bx += 8) {
    pxRect(ctx, bx, yTop + 2, 4, 4, '#5c2d16');
    pxRect(ctx, bx + 1, yTop + 4, 2, 2, '#b45309');
  }

  // Carved cedar wainscoting & horizontal crimson nageshi tie-beam with gilded kugikakushi nails
  if (visH >= 48) {
    pxRect(ctx, xL + 4, yTop + Math.floor(visH * 0.43), wTotal - 8, 3, '#7f1d1d');
    pxRect(ctx, xL + 4, yTop + Math.floor(visH * 0.65), wTotal - 8, Math.floor(visH * 0.28), '#5c2d16');
    pxRect(ctx, xL + 6, yTop + Math.floor(visH * 0.68), wTotal - 12, Math.floor(visH * 0.2), '#92400e');
  } else {
    pxRect(ctx, xL + 4, yTop + visH - 6, wTotal - 8, 2, '#7f1d1d');
  }
  pxRect(ctx, xL + 2, yTop + storyH - 5, wTotal - 4, 5, '#7f1d1d');

  // Vermilion lacquered corner pillars & structural timber bay dividers + gilded stud caps
  pxRect(ctx, xL, yTop + 2, 6, storyH - 3, '#7f1d1d');
  pxRect(ctx, xL + 1, yTop + 2, 3, storyH - 3, '#dc2626');
  pxRect(ctx, xL + wTotal - 6, yTop + 2, 6, storyH - 3, '#7f1d1d');
  pxRect(ctx, xL + wTotal - 4, yTop + 2, 3, storyH - 3, '#dc2626');
  pxRect(ctx, xL + 2, yTop + 7, 2, 2, '#fbbf24');
  pxRect(ctx, xL + wTotal - 4, yTop + 7, 2, 2, '#fbbf24');
  if (wTotal >= 140) {
    for (const bx of [cx - Math.floor(wTotal * 0.28), cx + Math.floor(wTotal * 0.28)]) {
      pxRect(ctx, Math.round(bx - 2), yTop + 3, 4, storyH - 5, '#7f1d1d');
      pxRect(ctx, Math.round(bx - 1), yTop + 3, 2, storyH - 5, '#b91c1c');
      pxRect(ctx, Math.round(bx - 1), yTop + Math.floor(visH * 0.43), 2, 2, '#fde047');
    }
  }

  // Warm amber multi-pane shoji lattice windows across visible story height
  const wins = opts.windowCount ?? 2;
  const usableW = Math.max(12, wTotal - 26);
  const winW = visH >= 48 ? 16 : 10;
  for (let i = 0; i < wins; i++) {
    const frac = wins === 1 ? 0.5 : i / (wins - 1);
    const wx = Math.round(xL + 13 + frac * usableW - Math.floor(winW / 2));
    const wy = yTop + 8;
    const wh = visH >= 48 ? Math.floor(visH * 0.48) : Math.max(7, visH - 13);
    pxRect(ctx, wx - 1, wy - 1, winW + 2, wh + 2, '#451a03');
    pxRect(ctx, wx, wy, winW, wh, '#d97706');
    pxRect(ctx, wx + 2, wy + 2, winW - 4, Math.max(3, wh - 4), '#fde68a');
    pxRect(ctx, wx + 4, wy + 3, Math.max(1, winW - 8), Math.max(2, wh - 7), '#fffbeb');
    pxRect(ctx, wx, wy + Math.floor(wh / 2), winW, 1, '#78350f');
    pxRect(ctx, wx + Math.floor(winW / 2) - 1, wy, 2, wh, '#78350f');
    if (winW >= 14) {
      pxRect(ctx, wx + 3, wy, 1, wh, '#92400e');
      pxRect(ctx, wx + winW - 4, wy, 1, wh, '#92400e');
    }
  }

  // Optional ornate central circular Digi-Crest Sanctuary Medallion
  if (opts.hasCrestMedallion) {
    const mr = 7;
    const my = yTop + Math.max(13, Math.floor(visH * 0.52));
    pxRect(ctx, cx - mr, my - mr, mr * 2, mr * 2, '#92400e');
    pxRect(ctx, cx - mr + 2, my - mr + 2, mr * 2 - 4, mr * 2 - 4, '#082f49');
    pxRect(ctx, cx - 3, my - 3, 6, 6, '#38bdf8');
    pxRect(ctx, cx - 1, my - 1, 2, 2, '#fef08a');
  }

  // Optional glowing crimson-amber paper chochin lanterns tucked beneath upper eave corners
  if (opts.hangingLanterns) {
    for (const dir of [-1, 1] as const) {
      const lx = Math.round(cx + dir * (halfW - 10));
      const ly = yTop + 7;
      pxRect(ctx, lx - 1, ly - 1, 2, 2, '#1f2937');
      pxRect(ctx, lx - 3, ly + 1, 6, 7, '#991b1b');
      pxRect(ctx, lx - 2, ly + 2, 4, 5, '#f97316');
      pxRect(ctx, lx - 1, ly + 3, 2, 3, '#fef08a');
      pxRect(ctx, lx - 2, ly + 8, 4, 1, '#fbbf24');
    }
  }
}

/**
 * Renders a continuous vermilion-and-gold koran veranda deck & bronze giboshi finials
 * directly atop a pagoda roof ridge so upper tiers feel firmly anchored with zero floating gaps.
 */
function drawPagodaBalcony(
  ctx: CanvasRenderingContext2D,
  cx: number,
  yDeck: number,
  halfW: number
): void {
  const xL = Math.round(cx - halfW);
  const wTotal = Math.round(halfW * 2);
  pxRect(ctx, xL - 4, yDeck, wTotal + 8, 3, '#450a0a');
  pxRect(ctx, xL - 3, yDeck - 2, wTotal + 6, 3, '#991b1b');
  pxRect(ctx, xL - 3, yDeck - 4, wTotal + 6, 2, '#fbbf24');
  for (let px = xL - 2; px <= xL + wTotal + 2; px += 8) {
    pxRect(ctx, px, yDeck - 6, 2, 6, '#92400e');
    pxRect(ctx, px, yDeck - 7, 2, 1, '#fef08a');
  }
}

/**
 * Floor-layer base of the Colossal 5-Story Celestia Imperial Citadel (`worldY 1170..1326`):
 * warm Kyoto mossy temple granite plinth (`356x94px`), inlaid left/right Koi Reflecting Basins,
 * sweeping `96px` Grand Imperial Stone Staircase, Twin Komainu Guardian Lion-Dog Statues,
 * and warm shikkui Sanctum Hall wall spliced 1:1 at `1248px`.
 */
export function drawColossalCelestiaCitadelBase(ctx: CanvasRenderingContext2D): void {
  const cx = (DIGI_CELESTIA_CITADEL.x + DIGI_CELESTIA_CITADEL.w / 2) * TILE_SIZE; // 1216px
  const baseY = (DIGI_CELESTIA_CITADEL.y + DIGI_CELESTIA_CITADEL.h) * TILE_SIZE; // 1280px

  // 1. Directional SE Monumental Ground Shadow & Golden Sanctuary Aura
  const pxL = cx - 178;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
  ctx.fillRect(pxL + 8, baseY + 10, 366, 14);
  ctx.fillRect(pxL + 356, baseY - 68, 12, 84);
  ctx.fillRect(cx - 42, baseY + 46, 106, 10);
  ctx.fillRect(cx + 50, baseY - 4, 8, 54);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
  ctx.beginPath();
  ctx.ellipse(cx + 4, baseY + 2, 206, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
  ctx.beginPath();
  ctx.ellipse(cx, baseY + 2, 168, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(253, 224, 71, 0.09)';
  ctx.beginPath();
  ctx.ellipse(cx, baseY, 186, 36, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Warm Kyoto Weathered Mossy Granite & Sandstone-Ivory Citadel Terrace Plinth (`356 x 94px`)
  pxRect(ctx, pxL - 4, baseY - 76, 364, 92, '#292524');
  pxRect(ctx, pxL, baseY - 74, 356, 86, '#57534e');
  pxRect(ctx, pxL + 4, baseY - 72, 348, 74, '#d6d3d1');
  pxRect(ctx, pxL + 8, baseY - 69, 340, 62, '#e7e5e4');
  pxRect(ctx, pxL + 12, baseY - 66, 332, 48, '#f5f0e6');
  // Carved front temple masonry riser blocks with mossy crevices along southern retaining face
  for (let bx = pxL + 6; bx < pxL + 346; bx += 16) {
    pxRect(ctx, bx, baseY - 8, 13, 14, '#78716c');
    pxRect(ctx, bx + 1, baseY - 7, 11, 10, '#a8a29e');
    if (bx % 32 === 0) {
      pxRect(ctx, bx + 2, baseY - 6, 7, 3, '#4ade80');
      pxRect(ctx, bx + 3, baseY - 5, 4, 2, '#15803d');
    }
  }
  // Crimson-and-gold balustrades flanking top rim of the great terrace
  pxRect(ctx, pxL + 4, baseY - 12, 118, 4, '#991b1b');
  pxRect(ctx, pxL + 5, baseY - 13, 116, 2, '#fbbf24');
  pxRect(ctx, cx + 56, baseY - 12, 118, 4, '#991b1b');
  pxRect(ctx, cx + 57, baseY - 13, 116, 2, '#fbbf24');

  // 3. Inlaid Palace Koi Reflecting Basins inside left & right courtyard wings
  for (const dir of [-1, 1] as const) {
    const kx = cx + dir * 126;
    const ky = baseY - 12;
    pxRect(ctx, kx - 26, ky - 8, 52, 18, '#44403c');
    pxRect(ctx, kx - 24, ky - 6, 48, 14, '#e7e5e4');
    pxRect(ctx, kx - 21, ky - 4, 42, 10, '#0284c7');
    pxRect(ctx, kx - 18, ky - 3, 36, 7, '#38bdf8');
    pxRect(ctx, kx - 10, ky - 1, 5, 2, '#f97316');
    pxRect(ctx, kx + 6, ky + 1, 5, 2, '#fef08a');
    pxRect(ctx, kx - 16, ky + 1, 4, 3, '#22c55e');
    pxRect(ctx, kx + 12, ky - 2, 4, 3, '#4ade80');
  }

  // 4. Sweeping 96px-Wide Grand Imperial Stone Staircase descending south (`baseY - 6 .. baseY + 46`)
  pxRect(ctx, cx - 50, baseY - 8, 100, 56, '#44403c');
  for (let s = 0; s < 6; s++) {
    const sy = baseY - 4 + s * 8;
    const sw = 92 + s * 2;
    pxRect(ctx, cx - sw / 2, sy, sw, 6, s % 2 === 0 ? '#d6d3d1' : '#e7e5e4');
    pxRect(ctx, cx - sw / 2, sy, sw, 2, '#fafaf9');
    pxRect(ctx, cx - sw / 2, sy + 6, sw, 2, '#78716c');
  }
  // Crimson stair side-rails & bronze giboshi caps
  for (const dir of [-1, 1] as const) {
    const rx = dir < 0 ? cx - 49 : cx + 45;
    pxRect(ctx, rx, baseY - 8, 4, 52, '#7f1d1d');
    pxRect(ctx, rx + 1, baseY - 8, 2, 51, '#dc2626');
    pxRect(ctx, rx, baseY + 41, 4, 4, '#d97706');
    pxRect(ctx, rx + 1, baseY + 40, 2, 2, '#fef08a');
  }
  // Royal crimson & jade-gold ceremonial carpet runner down center of stairs
  pxRect(ctx, cx - 15, baseY - 6, 30, 52, '#7f1d1d');
  pxRect(ctx, cx - 12, baseY - 6, 24, 51, '#dc2626');
  pxRect(ctx, cx - 4, baseY - 6, 8, 50, '#fbbf24');

  // Twin Sculpted Komainu Guardian Lion-Dog Statues flanking stair mouth
  for (const dir of [-1, 1] as const) {
    const gx = cx + dir * 56;
    const gy = baseY + 38;
    // Mossy carved granite plinth
    pxRect(ctx, gx - 8, gy, 16, 8, '#44403c');
    pxRect(ctx, gx - 7, gy + 1, 14, 5, '#a8a29e');
    pxRect(ctx, gx - 6, gy + 4, 5, 2, '#4ade80');
    // Seated Komainu silhouette + sculpted curly mane & red bib
    pxRect(ctx, gx - 5, gy - 11, 10, 12, '#d6d3d1');
    pxRect(ctx, gx - 4, gy - 14, 8, 5, '#e7e5e4');
    pxRect(ctx, gx + (dir < 0 ? 1 : -5), gy - 16, 4, 3, '#cbd5e1');
    pxRect(ctx, gx - 3, gy - 5, 6, 2, '#dc2626');
    pxRect(ctx, gx + (dir < 0 ? 1 : -3), gy - 12, 2, 2, '#0ea5e9');
    pxRect(ctx, gx - 6, gy - 10, 3, 4, '#f5f5f4');
  }

  // 5. Lower Pavilion Colonnades extending from splice `worldY = 1248` (`baseY - 32`) down to plaza deck (`1278`)
  drawPagodaStoryWall(ctx, cx, baseY - 44, 94, 42, { windowCount: 4, visibleH: 40 });
  pxRect(ctx, cx - 26, baseY - 40, 52, 38, '#082f49');
  pxRect(ctx, cx - 22, baseY - 36, 44, 34, '#0f172a');
  pxRect(ctx, cx - 14, baseY - 12, 28, 12, '#b45309');
  pxRect(ctx, cx - 10, baseY - 14, 20, 4, '#fde047');
  drawPagodaStoryWall(ctx, cx - 152, baseY - 40, 46, 38, { windowCount: 2, visibleH: 36 });
  drawPagodaStoryWall(ctx, cx + 152, baseY - 40, 46, 38, { windowCount: 2, visibleH: 36 });
}

/**
 * Cached 560x448px (35 x 28 tiles) Colossal 5-Story Celestia Imperial Citadel overhead canvas,
 * featuring Twin Phoenix Wing Pavilions, arched sky-galleries, soft pastel sakura blossom clouds
 * with gnarled cherry boughs, sacred Shimenawa threshold, 5 zero-gap curved jade pagoda tiers with
 * gilded koran verandas, and a balanced Nine-Ring Sovereign Spire crowned with a Lotus Jewel.
 */
export function getColossalCelestiaCitadelCanvas(): HTMLCanvasElement {
  if (cachedCelestiaCitadelCanvas) return cachedCelestiaCitadelCanvas;

  const c = document.createElement('canvas');
  c.width = CITADEL_W;
  c.height = CITADEL_H;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const cx = CITADEL_W / 2; // 280px (= worldX 1216)
  const spliceY = CITADEL_H; // 448px (= worldY 1248, overlapping down past +16 for zero seam!)

  // Layer 1: Gnarled Sakura Boughs & Pastel Cherry-Blossom Canopy Wings behind Citadel shoulders
  drawSakuraBough(ctx, 168, 360, 128, 294, 9);
  drawSakuraBough(ctx, 134, 344, 96, 314, 6);
  drawSakuraBough(ctx, 392, 360, 432, 294, 9);
  drawSakuraBough(ctx, 426, 344, 464, 314, 6);
  stampGiantSakuraCloud(ctx, 146, 296, 62, 38, 0.56, 1101);
  stampGiantSakuraCloud(ctx, 112, 322, 46, 28, 0.48, 2203);
  stampGiantSakuraCloud(ctx, 414, 296, 62, 38, 0.78, 3307);
  stampGiantSakuraCloud(ctx, 448, 322, 46, 28, 0.72, 4409);

  // Layer 2: Connected Crimson Arched Sky-Galleries linking Central Citadel to Phoenix Wing Towers
  for (const dir of [-1, 1] as const) {
    const gx0 = dir < 0 ? 156 : 332;
    pxRect(ctx, gx0, 388, 72, 26, '#450a0a');
    pxRect(ctx, gx0 + 2, 392, 68, 18, '#991b1b');
    pxRect(ctx, gx0 + 6, 395, 60, 10, '#fde68a');
    for (let px = gx0 + 10; px < gx0 + 66; px += 12) {
      pxRect(ctx, px, 394, 3, 12, '#7f1d1d');
    }
    drawCurvedPagodaRoof(ctx, gx0 + 36, 388, 42, 16, 4, false);
  }

  // West & East Twin Phoenix Wing 2-Story Pavilions (`cx ± 152` -> `128` & `432`, wall-first for zero gap)
  for (const wingCx of [cx - 152, cx + 152]) {
    drawPagodaStoryWall(ctx, wingCx, 400, 46, 56, { windowCount: 2, visibleH: 48, hangingLanterns: true });
    drawPagodaStoryWall(ctx, wingCx, 352, 34, 46, { hasCrestMedallion: true, windowCount: 2, visibleH: 26 });
    drawCurvedPagodaRoof(ctx, wingCx, 404, 68, 26, 9, true);
    drawPagodaBalcony(ctx, wingCx, 379, 36);
    drawCurvedPagodaRoof(ctx, wingCx, 356, 54, 24, 8, true);
    pxRect(ctx, wingCx - 5, 326, 10, 6, '#92400e');
    pxRect(ctx, wingCx - 3, 321, 6, 7, '#f59e0b');
    pxRect(ctx, wingCx - 1, 316, 2, 6, '#fef08a');
  }

  // Layer 3: Colossal Central 5-Story Sovereign Sanctuary Pagoda (`cx = 280`, ZERO floating gaps!)
  // Draw ALL 5 story walls FIRST so every upper story's lower skirt tucks cleanly behind the concave roof below.
  drawPagodaStoryWall(ctx, cx, 166, 30, 44, { windowCount: 1, visibleH: 24 });
  drawPagodaStoryWall(ctx, cx, 212, 44, 48, { hasCrestMedallion: true, windowCount: 2, visibleH: 26 });
  drawPagodaStoryWall(ctx, cx, 262, 58, 52, { windowCount: 2, visibleH: 28, hangingLanterns: true });
  drawPagodaStoryWall(ctx, cx, 316, 74, 58, { hasCrestMedallion: true, windowCount: 2, visibleH: 30, hangingLanterns: true });
  drawPagodaStoryWall(ctx, cx, 376, 94, 78, { windowCount: 4, visibleH: 72, hangingLanterns: true });

  // Grand Story 1 Sanctuary Threshold: Shimenawa rope, white Shide talismans, gilded Hengaku plaque & noren curtains
  pxRect(ctx, cx - 26, 380, 52, 74, '#082f49');
  pxRect(ctx, cx - 22, 384, 44, 70, '#0f172a');
  // Crimson side noren drapes inside sanctuary mouth
  pxRect(ctx, cx - 22, 386, 8, 16, '#991b1b');
  pxRect(ctx, cx + 14, 386, 8, 16, '#991b1b');
  // Gilded Imperial Hengaku calligraphy plaque above portal
  pxRect(ctx, cx - 14, 375, 28, 9, '#78350f');
  pxRect(ctx, cx - 12, 376, 24, 7, '#f59e0b');
  pxRect(ctx, cx - 9, 378, 18, 3, '#fef08a');
  // Braided golden-straw Shimenawa sacred rope + 5 hanging white zigzag Shide paper lightning-bolts
  pxRect(ctx, cx - 24, 386, 48, 3, '#b45309');
  pxRect(ctx, cx - 22, 387, 44, 2, '#fde047');
  for (const sx of [cx - 18, cx - 9, cx, cx + 9, cx + 18]) {
    pxRect(ctx, sx - 1, 389, 2, 4, '#ffffff');
    pxRect(ctx, sx, 392, 2, 4, '#f8fafc');
    pxRect(ctx, sx - 1, 395, 2, 3, '#e2e8f0');
  }
  // Golden Digi-Crest Altar Pedestal & glowing cyan doorway halo
  pxRect(ctx, cx - 14, 434, 28, 16, '#b45309');
  pxRect(ctx, cx - 10, 430, 20, 5, '#fde047');
  pxRect(ctx, cx - 9, 405, 18, 22, '#0284c7');
  pxRect(ctx, cx - 6, 408, 12, 16, '#67e8f9');
  pxRect(ctx, cx - 3, 411, 6, 9, '#ffffff');

  // Now sweep all 5 curved jade roofs + crimson-gold koran verandas upward over the anchored wall skirts
  drawCurvedPagodaRoof(ctx, cx, 380, 136, 32, 11, true);
  drawPagodaBalcony(ctx, cx, 349, 76);

  drawCurvedPagodaRoof(ctx, cx, 320, 112, 28, 10, true);
  drawPagodaBalcony(ctx, cx, 293, 60);

  drawCurvedPagodaRoof(ctx, cx, 266, 90, 26, 9, true);
  drawPagodaBalcony(ctx, cx, 241, 46);

  drawCurvedPagodaRoof(ctx, cx, 216, 70, 24, 8, true);
  drawPagodaBalcony(ctx, cx, 193, 32);

  drawCurvedPagodaRoof(ctx, cx, 170, 52, 28, 7, true);

  // Balanced Golden Nine-Ring Sorin Spire (`y = 82..144`, framed cleanly inside SE skyline!)
  pxRect(ctx, cx - 11, 136, 22, 8, '#78350f');
  pxRect(ctx, cx - 9, 132, 18, 6, '#d97706');
  pxRect(ctx, cx - 4, 92, 8, 44, '#b45309');
  pxRect(ctx, cx - 2, 92, 4, 44, '#f59e0b');
  pxRect(ctx, cx - 1, 88, 2, 46, '#fef08a');
  for (let r = 0; r < 6; r++) {
    const ry = 128 - r * 6;
    const rw = 15 - r * 1.4;
    pxRect(ctx, Math.round(cx - rw / 2), ry, Math.round(rw), 2, '#f59e0b');
    pxRect(ctx, Math.round(cx - rw / 2 + 1), ry, Math.round(rw - 2), 1, '#fef08a');
  }
  // Sculpted Golden Hoju Lotus Jewel Finial (`y = 82..94`)
  pxRect(ctx, cx - 6, 87, 12, 7, '#b45309');
  pxRect(ctx, cx - 4, 85, 8, 7, '#f59e0b');
  pxRect(ctx, cx - 2, 83, 4, 6, '#fef08a');
  pxRect(ctx, cx - 1, 81, 2, 4, '#ffffff');

  void spliceY;

  cachedCelestiaCitadelCanvas = c;
  return c;
}

export const DIGI_CELESTIA_CITADEL_WORLD_POS = {
  x: (DIGI_CELESTIA_CITADEL.x + DIGI_CELESTIA_CITADEL.w / 2) * TILE_SIZE - CITADEL_W / 2,
  y: (DIGI_CELESTIA_CITADEL.y + DIGI_CELESTIA_CITADEL.h) * TILE_SIZE - 32 - CITADEL_H,
  w: CITADEL_W,
  h: CITADEL_H,
} as const;

/**
 * Pure analytical hit-test (zero `getImageData`) checking whether an entity walking north of
 * Celestia Citadel's ground splice (`worldY <= pos.y + pos.h`) is occluded by its 5-story pagoda,
 * twin Phoenix Wing towers, or giant sakura canopy clouds so the Citadel smoothly fades to 0.38.
 */
export function isPointOccludedByCelestiaCitadel(
  worldX: number,
  worldY: number,
  boxHalfW = 12,
  boxH = 34
): boolean {
  const pos = DIGI_CELESTIA_CITADEL_WORLD_POS;
  if (worldY > pos.y + pos.h) return false;
  if (
    worldX + boxHalfW < pos.x ||
    worldX - boxHalfW > pos.x + pos.w ||
    worldY < pos.y ||
    worldY - boxH > pos.y + pos.h
  ) {
    return false;
  }

  const cx = 280;
  const sampleXs = [worldX - boxHalfW, worldX, worldX + boxHalfW];
  const sampleYs = [worldY - 4, worldY - Math.round(boxH * 0.52), worldY - boxH];

  for (const sy of sampleYs) {
    const ly = sy - pos.y;
    for (const sx of sampleXs) {
      const lx = sx - pos.x;

      // 1. Central 5-story Pagoda + Balanced Sovereign Spire (`ly = 78..448`)
      if (ly >= 78 && ly <= 448) {
        const taper =
          ly <= 138
            ? 16
            : ly <= 192
              ? 54
              : ly <= 240
                ? 72
                : ly <= 292
                  ? 92
                  : ly <= 348
                    ? 114
                    : 136;
        if (Math.abs(lx - cx) <= taper) {
          return true;
        }
      }

      // 2. Connected Sky-Galleries & Twin Phoenix Wing Pavilions (`ly = 312..448`)
      if (ly >= 312 && ly <= 448 && (Math.abs(lx - (cx - 152)) <= 68 || Math.abs(lx - (cx + 152)) <= 68)) {
        return true;
      }

      // 3. Back Sakura Blossom Canopy Wings
      if (
        Math.hypot((lx - 146) / 64, (ly - 296) / 40) <= 1.0 ||
        Math.hypot((lx - 112) / 48, (ly - 322) / 30) <= 1.0 ||
        Math.hypot((lx - 414) / 64, (ly - 296) / 40) <= 1.0 ||
        Math.hypot((lx - 448) / 48, (ly - 322) / 30) <= 1.0
      ) {
        return true;
      }
    }
  }
  return false;
}

// ── Freezeland Arctic Side Props & Colossal Frostspire Aurora Citadel ────────────────────────
function drawFrostBrazier(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  drawGroundShadow(ctx, x + 8, y + 14, 6, 2);
  // Carved sapphire-granite tripod pedestal
  pxRect(ctx, x + 4, y + 11, 8, 3, '#0f172a');
  pxRect(ctx, x + 5, y + 10, 6, 2, '#38bdf8');
  pxRect(ctx, x + 6, y + 6, 4, 5, '#334155');
  pxRect(ctx, x + 3, y + 4, 10, 3, '#1e3a5f');
  pxRect(ctx, x + 4, y + 3, 8, 2, '#bae6fd');
  // Eternal cyan-gold Frostfire flame
  pxRect(ctx, x + 5, y - 1, 6, 5, '#0284c7');
  pxRect(ctx, x + 6, y - 3, 4, 5, '#67e8f9');
  pxRect(ctx, x + 7, y - 4, 2, 4, '#fef08a');
}

function drawIceObelisk(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  drawGroundShadow(ctx, x + 16, y + 29, 12, 4);
  pxRect(ctx, x + 4, y + 21, 24, 8, '#0c2a4a');
  pxRect(ctx, x + 6, y + 20, 20, 6, '#38bdf8');
  pxRect(ctx, x + 8, y + 19, 16, 4, '#e0f2fe');
  // Faceted sapphire-ice tapering shaft (`y + 2..22`)
  pxRect(ctx, x + 9, y + 4, 14, 18, '#0369a1');
  pxRect(ctx, x + 10, y + 2, 12, 18, '#0284c7');
  pxRect(ctx, x + 12, y - 2, 8, 20, '#7dd3fc');
  pxRect(ctx, x + 15, y - 4, 2, 20, '#ffffff');
  // Glowing golden-violet runes
  pxRect(ctx, x + 14, y + 5, 4, 3, '#c084fc');
  pxRect(ctx, x + 15, y + 10, 2, 4, '#fde047');
}

const FROST_W = 560;
const FROST_H = 448;
let cachedFrostPalaceCanvas: HTMLCanvasElement | null = null;

function drawAuroraSkyCurtain(ctx: CanvasRenderingContext2D, cx: number): void {
  // Smooth translucent Emerald-Teal & Violet Aurora Borealis sky ribbons behind upper spires (zero boxy stripes!)
  const ribbons: Array<[number, number, number, number, number, string]> = [
    [cx - 32, 86, 138, 22, -0.14, 'rgba(45, 212, 191, 0.14)'],
    [cx + 38, 76, 126, 20, 0.16, 'rgba(139, 92, 246, 0.14)'],
    [cx + 68, 92, 92, 16, 0.22, 'rgba(52, 211, 153, 0.16)'],
    [cx - 72, 102, 88, 15, -0.2, 'rgba(167, 139, 250, 0.13)'],
    [cx, 114, 152, 18, 0.04, 'rgba(56, 189, 248, 0.10)'],
    [cx + 16, 68, 84, 12, 0.08, 'rgba(103, 232, 249, 0.13)'],
  ];
  for (const [rx, ry, rw, rh, rot, col] of ribbons) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(rx, ry, rw, rh, rot, 0, Math.PI * 2);
    ctx.fill();
  }
  // Subtle polar sky stars & ice-crystal sparkles behind upper spires
  for (let i = 0; i < 20; i++) {
    const sx = Math.round(cx - 150 + ((i * 53) % 300));
    const sy = Math.round(54 + ((i * 31) % 94));
    pxRect(ctx, sx, sy, 1, 1, i % 3 === 0 ? '#67e8f9' : '#ffffff');
    if (i % 6 === 0) {
      pxRect(ctx, sx - 1, sy, 3, 1, 'rgba(224, 242, 254, 0.65)');
      pxRect(ctx, sx, sy - 1, 1, 3, 'rgba(224, 242, 254, 0.65)');
    }
  }
}

/**
 * Faceted Royal Sapphire & Ice-Lace Crystal Cathedral Spire (zero yellow gold!).
 */
function drawFacetedIceSpire(
  ctx: CanvasRenderingContext2D,
  cx: number,
  yBase: number,
  halfW: number,
  height: number,
  withSnowflakeTip = false
): void {
  for (let dy = 0; dy <= height; dy++) {
    const t = dy / Math.max(1, height);
    const sy = Math.round(yBase - dy);
    const curHalf = Math.max(1, Math.round(halfW * Math.pow(1 - t, 1.15)));
    const xL = Math.round(cx - curHalf);
    const xR = Math.round(cx + curHalf);

    // Midnight-sapphire silhouette edge + frosted white ice-lace crockets (zero yellow!)
    pxRect(ctx, xL - 1, sy, 1, 1, '#0b1d45');
    pxRect(ctx, xR + 1, sy, 1, 1, '#0f2957');
    if (dy > 6 && dy < height - 10 && dy % 13 === 0 && curHalf >= 5) {
      pxRect(ctx, xL - 2, sy - 1, 2, 2, '#bae6fd');
      pxRect(ctx, xR + 1, sy - 1, 2, 2, '#ffffff');
    }

    const isCourse = dy > 2 && dy % 9 === 0;
    const centerSplit = Math.round(cx - curHalf * 0.12);
    if (centerSplit > xL) {
      ctx.fillStyle = isCourse ? '#172554' : t > 0.74 ? '#38bdf8' : t > 0.38 ? '#1d4ed8' : '#1e3a8a';
      ctx.fillRect(xL, sy, centerSplit - xL, 1);
    }
    // Luminous glacier-cyan crystal spine facet
    const spineW = Math.max(1, Math.round(curHalf * 0.36));
    ctx.fillStyle = isCourse ? '#a78bfa' : t > 0.52 ? '#e0f2fe' : '#67e8f9';
    ctx.fillRect(centerSplit, sy, spineW, 1);

    // Sunlit frosted-ice & crystal-white right facet
    const rightStart = centerSplit + spineW;
    if (xR >= rightStart) {
      ctx.fillStyle = isCourse ? '#67e8f9' : t > 0.55 || curHalf <= 5 ? '#ffffff' : '#bae6fd';
      ctx.fillRect(rightStart, sy, xR - rightStart + 1, 1);
    }

    // Star-glitter flecks inside crystal spire cones
    if (dy > 5 && dy < height - 8 && curHalf >= 7 && (dy * 7 + Math.round(cx)) % 19 === 0) {
      const gx = xL + ((dy * 13) % Math.max(2, curHalf * 2 - 2));
      pxRect(ctx, gx, sy, 1, 1, '#ffffff');
    }
  }
  // Frosted white-cyan crystalline lace collar & hanging icicles (zero yellow!)
  pxRect(ctx, Math.round(cx - halfW - 3), yBase - 2, Math.round(halfW * 2 + 6), 4, '#0b1d45');
  pxRect(ctx, Math.round(cx - halfW - 1), yBase - 2, Math.round(halfW * 2 + 2), 2, '#ffffff');
  pxRect(ctx, Math.round(cx - halfW), yBase, Math.round(halfW * 2), 2, '#67e8f9');
  for (let ix = Math.round(cx - halfW + 4); ix <= Math.round(cx + halfW - 4); ix += 7) {
    pxRect(ctx, ix, yBase + 2, 2, ix % 14 === 0 ? 4 : 2, '#bae6fd');
  }
  if (withSnowflakeTip) {
    drawSnowflakeStar(ctx, cx, yBase - height - 2, halfW >= 24 ? 8 : 5, '#ffffff', '#67e8f9');
  }
}

function drawSnowflakeStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  coreCol = '#ffffff',
  rayCol = '#67e8f9'
): void {
  const r = Math.max(4, Math.round(radius));
  const diag = Math.round(r * 0.68);
  // Subtle dark sapphire halo behind star rays for readability against aurora sky
  stampPixelDisk(ctx, cx, cy, Math.max(2, Math.floor(r * 0.35)), '#0b1d45');
  // Cardinal crystalline spears
  pxRect(ctx, cx - 1, cy - r, 2, r * 2 + 1, rayCol);
  pxRect(ctx, cx - r, cy - 1, r * 2 + 1, 2, rayCol);
  pxRect(ctx, cx, cy - r, 1, r * 2 + 1, coreCol);
  pxRect(ctx, cx - r, cy, r * 2 + 1, 1, coreCol);
  // Diagonal crystal rays + tiny side barbs for large stars
  for (let d = 1; d <= diag; d++) {
    pxRect(ctx, cx - d, cy - d, 1, 1, d > diag * 0.6 ? coreCol : rayCol);
    pxRect(ctx, cx + d, cy - d, 1, 1, d > diag * 0.6 ? coreCol : rayCol);
    pxRect(ctx, cx - d, cy + d, 1, 1, d > diag * 0.6 ? coreCol : rayCol);
    pxRect(ctx, cx + d, cy + d, 1, 1, d > diag * 0.6 ? coreCol : rayCol);
  }
  if (r >= 9) {
    const b = Math.round(r * 0.56);
    for (const [bx, by] of [
      [cx, cy - b],
      [cx, cy + b],
      [cx - b, cy],
      [cx + b, cy],
    ] as const) {
      pxRect(ctx, bx - 2, by, 5, 1, coreCol);
      pxRect(ctx, bx, by - 2, 1, 5, coreCol);
    }
  }
  stampPixelDisk(ctx, cx, cy, r >= 12 ? 3 : 2, coreCol);
}

function drawPointedCrystalArch(
  ctx: CanvasRenderingContext2D,
  cx: number,
  yTop: number,
  w: number,
  h: number,
  variant: 'cyan' | 'violet' | 'portal' = 'cyan'
): void {
  const half = Math.max(4, Math.floor(w / 2));
  const archH = Math.min(Math.floor(h * 0.44), half + 4);
  const bodyTop = yTop + archH;

  // Pointed Gothic ogival upper arch scanlines
  for (let dy = 0; dy <= archH; dy++) {
    const t = dy / Math.max(1, archH);
    const rowW = Math.max(1, Math.round(half * Math.pow(t, 0.72)));
    const ry = Math.round(yTop + dy);
    pxRect(ctx, cx - rowW - 2, ry, rowW * 2 + 4, 1, '#0b1d45');
    pxRect(ctx, cx - rowW - 1, ry, rowW * 2 + 2, 1, '#e0f2fe');
    const glassCol =
      variant === 'portal'
        ? t < 0.45
          ? '#67e8f9'
          : '#38bdf8'
        : variant === 'violet'
          ? t < 0.45
            ? '#c084fc'
            : '#8b5cf6'
          : t < 0.45
            ? '#7dd3fc'
            : '#0284c7';
    if (rowW > 1) {
      pxRect(ctx, cx - rowW + 1, ry, Math.max(1, rowW * 2 - 2), 1, glassCol);
      pxRect(ctx, cx, ry, 1, 1, '#f0f9ff');
    }
  }

  // Vertical crystal lancet body below arch springline
  const bodyH = Math.max(4, h - archH);
  pxRect(ctx, cx - half - 2, bodyTop, half * 2 + 4, bodyH + 1, '#0b1d45');
  pxRect(ctx, cx - half - 1, bodyTop, half * 2 + 2, bodyH, '#e0f2fe');

  if (variant === 'portal') {
    pxRect(ctx, cx - half + 1, bodyTop, half * 2 - 2, bodyH - 1, '#0284c7');
    pxRect(ctx, cx - half + 3, bodyTop + 1, Math.max(2, half * 2 - 6), bodyH - 4, '#38bdf8');
    pxRect(ctx, cx - Math.max(2, Math.floor(half * 0.45)), bodyTop + 2, Math.max(4, Math.floor(half * 0.9)), bodyH - 8, '#a5f3fc');
    pxRect(ctx, cx - 1, bodyTop + 4, 2, Math.max(4, bodyH - 14), '#ffffff');
    // Delicate frost-fern tracery ribs inside portal fanlight
    for (let fy = yTop + 6; fy < yTop + h - 8; fy += 10) {
      pxRect(ctx, cx - Math.max(2, half - 3), fy, Math.max(4, (half - 3) * 2), 1, '#e0f2fe');
    }
  } else if (variant === 'violet') {
    pxRect(ctx, cx - half + 1, bodyTop, half * 2 - 2, bodyH - 1, '#4c1d95');
    pxRect(ctx, cx - half + 2, bodyTop + 1, Math.max(2, half * 2 - 4), Math.floor(bodyH * 0.55), '#8b5cf6');
    pxRect(ctx, cx - half + 3, bodyTop + 2, Math.max(2, half * 2 - 6), Math.max(3, bodyH - 6), '#c084fc');
    pxRect(ctx, cx - 1, bodyTop + 2, 2, Math.max(3, bodyH - 6), '#f5f3ff');
  } else {
    pxRect(ctx, cx - half + 1, bodyTop, half * 2 - 2, bodyH - 1, '#1d4ed8');
    pxRect(ctx, cx - half + 2, bodyTop + 1, Math.max(2, half * 2 - 4), Math.floor(bodyH * 0.58), '#0284c7');
    pxRect(ctx, cx - half + 3, bodyTop + 2, Math.max(2, half * 2 - 6), Math.max(3, bodyH - 6), '#67e8f9');
    pxRect(ctx, cx - 1, bodyTop + 2, 2, Math.max(3, bodyH - 6), '#ffffff');
  }

  // Crisp frost-silver Gothic mullion & windowsill
  pxRect(ctx, cx, yTop + 4, 1, h - 5, '#e0f2fe');
  if (h >= 24) {
    pxRect(ctx, cx - half + 1, yTop + Math.floor(h * 0.54), half * 2 - 2, 1, '#e0f2fe');
  }
  pxRect(ctx, cx - half - 2, yTop + h - 1, half * 2 + 4, 2, '#1e3a8a');
  pxRect(ctx, cx - half - 1, yTop + h - 2, half * 2 + 2, 1, '#ffffff');
}

function drawCrystalLanternSpire(ctx: CanvasRenderingContext2D, cx: number, baseY: number, h: number): void {
  const lh = Math.max(10, Math.round(h));
  const tipH = Math.round(lh * 0.38);
  // Frosted pedestal base
  pxRect(ctx, cx - 4, baseY - 3, 8, 4, '#0b1d45');
  pxRect(ctx, cx - 3, baseY - 2, 6, 2, '#93c5fd');
  // Glowing cyan-white prism body
  pxRect(ctx, cx - 3, baseY - lh + tipH, 6, lh - tipH - 2, '#0b1d45');
  pxRect(ctx, cx - 2, baseY - lh + tipH + 1, 4, lh - tipH - 4, '#38bdf8');
  pxRect(ctx, cx - 1, baseY - lh + tipH + 2, 2, Math.max(2, lh - tipH - 6), '#ffffff');
  // Pointed crystal lantern cap
  for (let dy = 0; dy <= tipH; dy++) {
    const hw = Math.max(1, Math.round(3 * (1 - dy / Math.max(1, tipH))));
    const sy = Math.round(baseY - lh + tipH - dy);
    pxRect(ctx, cx - hw - 1, sy, hw * 2 + 2, 1, '#0b1d45');
    pxRect(ctx, cx - hw, sy, hw * 2, 1, dy > tipH * 0.5 ? '#ffffff' : '#67e8f9');
  }
}

function drawGlacialWallPanel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  yTop: number,
  halfW: number,
  wallH: number,
  winCount: number,
  preferViolet = false,
  withCrystalLanterns = false
): void {
  const xL = Math.round(cx - halfW);
  const wTot = Math.round(halfW * 2);

  // Translucent Sapphire-Cobalt & Frosted-Ice Crystal Cathedral Facade (zero yellow!)
  pxRect(ctx, xL - 1, yTop, wTot + 2, wallH, '#0b1d45');
  pxRect(ctx, xL + 2, yTop + 2, wTot - 4, wallH - 4, '#1e40af');
  pxRect(ctx, xL + 4, yTop + 5, wTot - 8, wallH - 9, '#2563eb');
  pxRect(ctx, xL + 6, yTop + 8, wTot - 12, Math.max(8, wallH - 18), '#60a5fa');
  // Frosted pale-ice vertical crystal rib panels
  for (let gx = xL + 14; gx < xL + wTot - 12; gx += 16) {
    pxRect(ctx, gx, yTop + 6, 2, wallH - 14, '#bae6fd');
  }
  // Bottom sapphire-ice base wainscot bordered with frost silver
  pxRect(ctx, xL + 2, yTop + wallH - 13, wTot - 4, 11, '#0c2a5a');
  pxRect(ctx, xL + 4, yTop + wallH - 11, wTot - 8, 7, '#0284c7');
  pxRect(ctx, xL + 4, yTop + wallH - 13, wTot - 8, 2, '#e0f2fe');

  // Vertical crystal buttress piers
  for (const dir of [-1, 1] as const) {
    const px = dir < 0 ? xL : xL + wTot - 6;
    pxRect(ctx, px, yTop, 6, wallH, '#0b1d45');
    pxRect(ctx, px + 1, yTop + 1, 4, wallH - 2, '#38bdf8');
    pxRect(ctx, px + 2, yTop + 2, 2, wallH - 4, '#ffffff');
  }

  // Frosted white snow & ice-lace cornice + hanging icicles
  pxRect(ctx, xL - 3, yTop - 3, wTot + 6, 6, '#0b1d45');
  pxRect(ctx, xL - 2, yTop - 2, wTot + 4, 3, '#ffffff');
  pxRect(ctx, xL + 2, yTop + 2, wTot - 4, 2, '#7dd3fc');
  for (let ix = xL + 2; ix < xL + wTot - 2; ix += 7) {
    pxRect(ctx, ix, yTop + 4, 2, ix % 14 === 0 ? 4 : 2, '#bae6fd');
  }

  // True Pointed Gothic Crystal Arches alternating cyan & iridescent violet, always centered!
  if (winCount === 1) {
    const wx = Math.round(cx);
    const winW = Math.min(12, Math.max(8, wTot - 14));
    const variant = preferViolet ? 'violet' : 'cyan';
    drawPointedCrystalArch(ctx, wx, yTop + 8, winW, Math.max(18, wallH - 23), variant);
  } else if (winCount > 1) {
    const margin = Math.min(18, Math.max(10, Math.floor(wTot * 0.24)));
    const usable = Math.max(8, wTot - margin * 2);
    for (let i = 0; i < winCount; i++) {
      const frac = i / (winCount - 1);
      const wx = Math.round(xL + margin + frac * usable);
      const variant = preferViolet || i % 2 === 1 ? 'violet' : 'cyan';
      drawPointedCrystalArch(ctx, wx, yTop + 8, 12, Math.max(18, wallH - 23), variant);
    }
  }

  // Optional glowing cyan-white Crystal Lantern Spires flanking buttresses
  if (withCrystalLanterns) {
    for (const dir of [-1, 1] as const) {
      const sx = dir < 0 ? xL + 9 : xL + wTot - 10;
      const sy = yTop + wallH - 11;
      drawCrystalLanternSpire(ctx, sx, sy, 14);
    }
  }
}

/**
 * Floor-layer Crystal Ice-Palace plinth of Frostspire Aurora Citadel (`worldY 1190..1342`):
 * sapphire-crystal arcade plinth (`356x88px`), starry dark-sapphire reflective Mirror Ice Pools,
 * `96px` Grand Crystal-Ice Staircase flanked by glowing crystal spire lanterns, & lower Gothic crystal portal splice.
 */
export function drawColossalFrostPalaceBase(ctx: CanvasRenderingContext2D): void {
  const cx = (DIGI_FROST_PALACE.x + DIGI_FROST_PALACE.w / 2) * TILE_SIZE; // 368px
  const baseY = (DIGI_FROST_PALACE.y + DIGI_FROST_PALACE.h) * TILE_SIZE; // 1296px

  // 1. Directional SE Polar Grounding Shadow + Translucent Cyan-Violet Aurora Halo
  const pxL = cx - 178;
  ctx.fillStyle = 'rgba(8, 22, 46, 0.34)';
  ctx.fillRect(pxL + 8, baseY + 10, 366, 15);
  ctx.fillRect(pxL + 356, baseY - 68, 12, 85);
  ctx.fillRect(cx - 42, baseY + 46, 106, 10);
  ctx.fillRect(cx + 50, baseY - 4, 8, 54);
  ctx.fillStyle = 'rgba(8, 22, 46, 0.38)';
  ctx.beginPath();
  ctx.ellipse(cx + 4, baseY + 8, 218, 52, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
  ctx.beginPath();
  ctx.ellipse(cx, baseY, 186, 36, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Carved Frost-Sapphire & Crystal Undercroft Arcade Plinth (`356 x 88px`)
  pxRect(ctx, pxL - 4, baseY - 76, 364, 92, '#081736');
  pxRect(ctx, pxL, baseY - 74, 356, 86, '#1e3a8a');
  pxRect(ctx, pxL + 4, baseY - 72, 348, 74, '#38bdf8');
  pxRect(ctx, pxL + 8, baseY - 69, 340, 62, '#bae6fd');
  pxRect(ctx, pxL + 12, baseY - 66, 332, 48, '#e0f2fe');
  for (let bx = pxL + 8; bx < pxL + 344; bx += 18) {
    drawPointedCrystalArch(ctx, bx + 6, baseY - 11, 10, 14, bx % 36 === 0 ? 'violet' : 'cyan');
  }
  // Carved frosted-white gothic stair balustrades along outer terraces
  pxRect(ctx, pxL + 4, baseY - 12, 118, 4, '#1e40af');
  pxRect(ctx, pxL + 5, baseY - 13, 116, 2, '#ffffff');
  pxRect(ctx, cx + 56, baseY - 12, 118, 4, '#1e40af');
  pxRect(ctx, cx + 57, baseY - 13, 116, 2, '#ffffff');

  // 3. Twin Deep-Sapphire Starry Reflective Crystal Mirror Pools (`cx ± 126`)
  for (const dir of [-1, 1] as const) {
    const kx = cx + dir * 126;
    const ky = baseY - 9;
    pxRect(ctx, kx - 26, ky - 8, 52, 18, '#0b1d45');
    pxRect(ctx, kx - 24, ky - 6, 48, 14, '#e0f2fe');
    pxRect(ctx, kx - 21, ky - 4, 42, 10, '#0c1f4a');
    pxRect(ctx, kx - 18, ky - 3, 36, 7, '#1d4ed8');
    pxRect(ctx, kx - 12, ky - 1, 10, 1, '#67e8f9');
    pxRect(ctx, kx + 4, ky + 1, 8, 1, '#c084fc');
    pxRect(ctx, kx - 2, ky - 2, 2, 2, '#ffffff');
    pxRect(ctx, kx + 10, ky - 1, 1, 1, '#ffffff');
  }

  // 4. Sweeping 96px-Wide Glistening Crystal-Ice Staircase descending south (`baseY - 6 .. baseY + 46`)
  pxRect(ctx, cx - 50, baseY - 8, 100, 56, '#0b1d45');
  for (let s = 0; s < 6; s++) {
    const sy = baseY - 4 + s * 8;
    const sw = 92 + s * 2;
    pxRect(ctx, cx - sw / 2, sy, sw, 6, s % 2 === 0 ? '#93c5fd' : '#bae6fd');
    pxRect(ctx, cx - sw / 2, sy, sw, 2, '#ffffff');
    pxRect(ctx, cx - sw / 2 + 12, sy + 1, sw - 24, 1, '#e0f2fe');
    pxRect(ctx, cx - sw / 2, sy + 6, sw, 2, '#1e3a8a');
    // Subtle cyan shimmer center trace (no yellow carpet!)
    pxRect(ctx, cx - 10, sy + 3, 20, 2, '#67e8f9');
    pxRect(ctx, cx - 2, sy + 3, 4, 1, '#ffffff');
  }
  // Frosted white gothic staircase rails & pairs of Glowing Crystal Lantern Spires
  for (const dir of [-1, 1] as const) {
    const rx = dir < 0 ? cx - 49 : cx + 45;
    pxRect(ctx, rx, baseY - 8, 4, 52, '#0b1d45');
    pxRect(ctx, rx + 1, baseY - 8, 2, 51, '#e0f2fe');
    drawCrystalLanternSpire(ctx, rx + 2, baseY + 44, 16);
    drawCrystalLanternSpire(ctx, rx + 2, baseY + 12, 13);
  }

  // Twin Sculpted Ice-Wolf Crystal Statues flanking outer stair mouth (`cx ± 62`)
  for (const dir of [-1, 1] as const) {
    const gx = cx + dir * 62;
    const gy = baseY + 38;
    pxRect(ctx, gx - 8, gy, 16, 8, '#0b1d45');
    pxRect(ctx, gx - 7, gy + 1, 14, 5, '#38bdf8');
    pxRect(ctx, gx - 6, gy + 1, 12, 2, '#ffffff');
    pxRect(ctx, gx - 5, gy - 11, 10, 12, '#67e8f9');
    pxRect(ctx, gx - 4, gy - 15, 8, 5, '#e0f2fe');
    pxRect(ctx, gx - 4, gy - 18, 2, 3, '#ffffff');
    pxRect(ctx, gx + 2, gy - 18, 2, 3, '#ffffff');
    pxRect(ctx, gx + (dir < 0 ? 1 : -3), gy - 13, 2, 2, '#a78bfa');
  }

  // 5. Clean Foundation Plinth Skirt seamlessly splicing overhead `baseY - 32` down to terrace (`baseY - 19`) & stairs (`baseY - 6`)
  pxRect(ctx, pxL, baseY - 36, 356, 17, '#0b1d45');
  pxRect(ctx, pxL + 3, baseY - 35, 350, 14, '#1e40af');
  pxRect(ctx, pxL + 6, baseY - 34, 344, 11, '#2563eb');
  pxRect(ctx, pxL + 6, baseY - 23, 344, 3, '#0c2a5a');
  pxRect(ctx, pxL + 6, baseY - 20, 344, 2, '#e0f2fe');
  // Grounded buttress pier bases aligning vertically with overhead piers (`cx ± 176, ±168, ±112, ±76, ±25`)
  for (const offset of [-176, -168, -112, -76, -25, 21, 72, 108, 164, 172]) {
    pxRect(ctx, cx + offset, baseY - 36, 4, 18, '#0b1d45');
    pxRect(ctx, cx + offset + 1, baseY - 35, 2, 16, '#bae6fd');
  }
  // Recessed frosted crystal portal threshold leading straight onto top stair landing (`baseY - 6`)
  pxRect(ctx, cx - 23, baseY - 36, 46, 31, '#0b1d45');
  pxRect(ctx, cx - 21, baseY - 35, 42, 29, '#0284c7');
  pxRect(ctx, cx - 18, baseY - 35, 36, 28, '#38bdf8');
  pxRect(ctx, cx - 10, baseY - 35, 20, 27, '#a5f3fc');
  pxRect(ctx, cx - 1, baseY - 35, 2, 26, '#ffffff');
  pxRect(ctx, cx - 23, baseY - 7, 46, 3, '#e0f2fe');
}

/**
 * Cached 560x448px (35 x 28 tiles) Colossal Frostspire Aurora Crystal Ice-Palace overhead canvas:
 * Soft translucent Aurora Borealis sky curtains, strictly ordered 7-spire fairytale crystal bays,
 * frosted silver-lace lancet arches alternating glacier-cyan & orchid-violet glass without overlap,
 * grand Snowflake-Gable Pointed Crystal Portal with glowing spire lanterns,
 * and soaring central crown spire topped by a radiant 8-Pointed Snowflake Star!
 */
export function getColossalFrostPalaceCanvas(): HTMLCanvasElement {
  if (cachedFrostPalaceCanvas) return cachedFrostPalaceCanvas;

  const c = document.createElement('canvas');
  c.width = FROST_W;
  c.height = FROST_H;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const cx = FROST_W / 2; // 280px

  // Layer 1: Smooth Translucent Aurora Borealis Sky Ribbons & Polar Stars
  drawAuroraSkyCurtain(ctx, cx);

  // Layer 2: Outer Wing Buttress Pavilions (`cx ± 178`, grounded flush at `y = 448`)
  for (const dir of [-1, 1] as const) {
    const fx = cx + dir * 178;
    drawGlacialWallPanel(ctx, fx, 408, 16, 40, 1, true, false);
    drawFacetedIceSpire(ctx, fx, 408, 16, 86, true);
  }

  // Layer 3: Inner Connecting Curtain Turrets (`cx ± 96`, grounded FULL height `y = 316..448` behind Corner Towers & Nave!)
  for (const dir of [-1, 1] as const) {
    const innerCx = cx + dir * 96;
    drawGlacialWallPanel(ctx, innerCx, 316, 16, 132, 1, true, false);
    drawFacetedIceSpire(ctx, innerCx, 316, 15, 76, true);
  }

  // Layer 4: Outer Corner Crystal Towers (`cx ± 140`, grounded at `y = 448`)
  for (const dir of [-1, 1] as const) {
    const towerCx = cx + dir * 140;
    drawGlacialWallPanel(ctx, towerCx, 344, 30, 104, 2, true, false);
    drawGlacialWallPanel(ctx, towerCx, 290, 24, 54, 2, false, false);
    drawFacetedIceSpire(ctx, towerCx, 290, 28, 108, true);
  }

  // Connecting Mid-Center Clerestory Sanctuary Wall (`y = 260..336`) closing the gap behind Gable & beneath Upper Belfry
  drawGlacialWallPanel(ctx, cx, 260, 46, 76, 0, false, false);
  drawPointedCrystalArch(ctx, cx - 36, 270, 8, 40, 'cyan');
  drawPointedCrystalArch(ctx, cx + 36, 270, 8, 40, 'cyan');

  // Layer 5: Mid-Tier Flanking Towers (`cx ± 60`, symmetrical cyan glass seated cleanly onto Central Nave roof `y = 330..338`)
  for (const dir of [-1, 1] as const) {
    const mx = cx + dir * 60;
    drawGlacialWallPanel(ctx, mx, 248, 14, 90, 1, false, false);
    drawFacetedIceSpire(ctx, mx, 248, 16, 78, true);
  }

  // Layer 6: Upper Royal Crystal Belfry (`y = 174..262`, cleanly above Gable Crest `267`)
  drawGlacialWallPanel(ctx, cx, 174, 46, 88, 0, false, false);
  drawPointedCrystalArch(ctx, cx - 28, 182, 14, 54, 'violet');
  drawPointedCrystalArch(ctx, cx, 180, 20, 56, 'cyan');
  drawPointedCrystalArch(ctx, cx + 28, 182, 14, 54, 'violet');
  drawFacetedIceSpire(ctx, cx - 32, 174, 11, 70, true);
  drawFacetedIceSpire(ctx, cx + 32, 174, 11, 70, true);
  drawFacetedIceSpire(ctx, cx, 174, 30, 102, false);
  drawSnowflakeStar(ctx, cx, 62, 13, '#ffffff', '#67e8f9');

  // Layer 7: Foreground Central Nave (`y = 330..448`), clean flanking violet lancets + Steeper Crystal Gable & Portal
  drawGlacialWallPanel(ctx, cx, 330, 78, 118, 0, true, false);
  drawPointedCrystalArch(ctx, cx - 58, 340, 14, 92, 'violet');
  drawPointedCrystalArch(ctx, cx + 58, 340, 14, 92, 'violet');

  // Steep Frosted-Lace Gothic Gable (`y = 270..338`, `halfW = 39`, nested cleanly below belfry cornice)
  for (let row = 0; row <= 68; row++) {
    const hw = Math.max(2, Math.round(row * 0.57));
    const gy = 270 + row;
    pxRect(ctx, cx - hw - 3, gy, hw * 2 + 6, 1, '#0b1d45');
    pxRect(ctx, cx - hw - 1, gy, hw * 2 + 2, 1, row % 12 === 0 ? '#ffffff' : '#e0f2fe');
    if (hw > 4) {
      pxRect(ctx, cx - hw + 3, gy, Math.max(1, (hw - 3) * 2), 1, row % 2 === 0 ? '#1e3a8a' : '#2563eb');
    }
  }
  drawSnowflakeStar(ctx, cx, 267, 8, '#ffffff', '#67e8f9');

  // Clean 2-Zone Pointed Crystal Portal with distinct frosted sill lintel (`290..362` + `366..448`)
  drawPointedCrystalArch(ctx, cx, 290, 36, 72, 'portal');
  drawPointedCrystalArch(ctx, cx, 366, 44, 82, 'portal');

  // Grounded Crystal Lantern Spires flanking portal (`cx ± 29`, well inside `cx ± 51` lancets)
  drawCrystalLanternSpire(ctx, cx - 29, 446, 22);
  drawCrystalLanternSpire(ctx, cx + 29, 446, 22);

  cachedFrostPalaceCanvas = c;
  return c;
}

export const DIGI_FROST_PALACE_WORLD_POS = {
  x: (DIGI_FROST_PALACE.x + DIGI_FROST_PALACE.w / 2) * TILE_SIZE - FROST_W / 2,
  y: (DIGI_FROST_PALACE.y + DIGI_FROST_PALACE.h) * TILE_SIZE - 32 - FROST_H,
  w: FROST_W,
  h: FROST_H,
} as const;

/**
 * Pure analytical hit-test (zero `getImageData`) checking whether an entity walking north of
 * Frostspire Citadel's ground splice (`worldY <= pos.y + pos.h`) is occluded by its spires,
 * twin bell towers, or jagged crystal wings so the Citadel smoothly turns translucent (`alpha = 0.38`).
 */
export function isPointOccludedByFrostPalace(
  worldX: number,
  worldY: number,
  boxHalfW = 12,
  boxH = 34
): boolean {
  const pos = DIGI_FROST_PALACE_WORLD_POS;
  if (worldY > pos.y + pos.h) return false;
  if (
    worldX + boxHalfW < pos.x ||
    worldX - boxHalfW > pos.x + pos.w ||
    worldY < pos.y ||
    worldY - boxH > pos.y + pos.h
  ) {
    return false;
  }

  const cx = 280;
  const sampleXs = [worldX - boxHalfW, worldX, worldX + boxHalfW];
  const sampleYs = [worldY - 4, worldY - Math.round(boxH * 0.52), worldY - boxH];

  for (const sy of sampleYs) {
    const ly = sy - pos.y;
    for (const sx of sampleXs) {
      const lx = sx - pos.x;

      // 1. Central Cathedral Nave & Balanced Diamond Crown Spire (`ly = 66..448`)
      if (ly >= 66 && ly <= 448) {
        const taper = ly <= 132 ? 22 : ly <= 178 ? 50 : ly <= 246 ? 76 : 98;
        if (Math.abs(lx - cx) <= taper) {
          return true;
        }
      }

      // 2. Twin Gothic Crystal Bell Towers + Sky Cloister Bridges (`ly = 192..448`)
      if (ly >= 192 && ly <= 448 && (Math.abs(lx - (cx - 136)) <= 46 || Math.abs(lx - (cx + 136)) <= 46)) {
        return true;
      }

      // 3. Sculpted Crystal Flying-Buttress Wing Shards (`ly = 316..448`)
      if (ly >= 316 && ly <= 448 && Math.abs(lx - cx) <= 206 && Math.abs(lx - cx) >= 164) {
        return true;
      }
    }
  }
  return false;
}

function drawMagmaBrazier(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  drawGroundShadow(ctx, x + 8, y + 13, 6, 3);
  // Dark forged-iron tripod pedestal & bronze fire bowl (`1×1`)
  pxRect(ctx, x + 4, y + 8, 8, 5, '#1c100d');
  pxRect(ctx, x + 5, y + 7, 6, 4, '#78350f');
  pxRect(ctx, x + 3, y + 4, 10, 4, '#292524');
  pxRect(ctx, x + 4, y + 3, 8, 2, '#d97706');
  // Blazing magma flame core
  pxRect(ctx, x + 5, y - 1, 6, 5, '#c2410c');
  pxRect(ctx, x + 6, y - 3, 4, 5, '#f97316');
  pxRect(ctx, x + 7, y - 4, 2, 4, '#fef08a');
}

function drawObsidianObelisk(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  drawGroundShadow(ctx, x + 16, y + 29, 12, 4);
  pxRect(ctx, x + 4, y + 21, 24, 8, '#120806');
  pxRect(ctx, x + 6, y + 20, 20, 6, '#92400e');
  pxRect(ctx, x + 8, y + 19, 16, 4, '#f59e0b');
  // Faceted black-obsidian dragon-rune monolith shaft (`y - 4 .. 22`)
  pxRect(ctx, x + 9, y + 4, 14, 18, '#1c100d');
  pxRect(ctx, x + 10, y + 2, 12, 18, '#2d1712');
  pxRect(ctx, x + 12, y - 2, 8, 20, '#45241b');
  pxRect(ctx, x + 15, y - 4, 2, 20, '#78350f');
  // Glowing molten magma fissure & amber-gold dragon runes
  pxRect(ctx, x + 14, y + 5, 4, 3, '#ea580c');
  pxRect(ctx, x + 15, y + 6, 2, 2, '#fef08a');
  pxRect(ctx, x + 15, y + 10, 2, 5, '#f97316');
  pxRect(ctx, x + 14, y + 13, 4, 1, '#fde047');
}

const INFERNO_W = 520;
const INFERNO_H = 448;
let cachedInfernoCitadelCanvas: HTMLCanvasElement | null = null;

function drawVolcanicSkyGlow(ctx: CanvasRenderingContext2D, cx: number): void {
  // Focused fiery backlight & Inferno Moon glow behind upper spires (zero wide flat ellipses over ocean)
  for (const [gx, gy, rx, ry, col] of [
    [cx, 198, 74, 44, 'rgba(220, 38, 38, 0.22)'],
    [cx, 166, 56, 36, 'rgba(249, 115, 22, 0.24)'],
    [cx, 128, 42, 30, 'rgba(251, 146, 60, 0.20)'],
    [cx, 72, 34, 28, 'rgba(254, 240, 138, 0.18)'],
  ] as const) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(gx, gy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Blazing Full Inferno Moon centered behind the soaring central spire (`cx, 72`)
  ctx.fillStyle = 'rgba(249, 115, 22, 0.28)';
  ctx.beginPath();
  ctx.arc(cx, 72, 23, 0, Math.PI * 2);
  ctx.fill();
  stampPixelDisk(ctx, cx, 72, 16, '#f97316');
  stampPixelDisk(ctx, cx, 72, 13, '#facc15');
  stampPixelDisk(ctx, cx, 72, 9, '#fef08a');
  pxRect(ctx, cx - 5, 65, 6, 4, '#fffbeb');
  pxRect(ctx, cx + 3, 73, 5, 4, '#ea580c');
  pxRect(ctx, cx - 7, 74, 4, 3, '#f59e0b');

  // Fine drifting fire embers framing cathedral spires
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const dist = 36 + (i % 4) * 20;
    const sx = Math.round(cx + Math.cos(a) * dist * 1.18);
    const sy = Math.round(118 + Math.sin(a) * dist * 0.58);
    pxRect(ctx, sx, sy, i % 3 === 0 ? 2 : 1, 1, i % 2 === 0 ? '#f97316' : '#fde047');
    if (i % 5 === 0) {
      pxRect(ctx, sx, sy - 1, 1, 2, '#fffbeb');
    }
  }
}

/**
 * Heavy basalt crenellated fortress parapet (square merlons, magma firing slots, & corbel teeth).
 */
function drawObsidianBattlementCrown(
  ctx: CanvasRenderingContext2D,
  cx: number,
  yTop: number,
  halfW: number,
  merlonW = 7,
  merlonH = 7,
  magmaSlots = true
): void {
  const xL = Math.round(cx - halfW - 2);
  const wTot = Math.round(halfW * 2 + 4);
  // Cantilevered stone corbel ledger beneath battlement deck
  pxRect(ctx, xL - 1, yTop, wTot + 2, 5, '#050304');
  pxRect(ctx, xL, yTop + 1, wTot, 2, magmaSlots ? '#b45309' : '#57362e');
  for (let cxTick = xL + 2; cxTick < xL + wTot - 3; cxTick += 8) {
    pxRect(ctx, cxTick, yTop + 3, 4, 3, '#050304');
    pxRect(ctx, cxTick + 1, yTop + 3, 2, 2, '#362124');
  }
  // Alternating heavy rectangular obsidian merlons & glowing ember embrasures
  const stride = merlonW + 4;
  for (let mx = xL; mx <= xL + wTot - merlonW; mx += stride) {
    pxRect(ctx, mx - 1, yTop - merlonH - 1, merlonW + 2, merlonH + 2, '#050304');
    pxRect(ctx, mx, yTop - merlonH, merlonW, merlonH, '#2d1c20');
    pxRect(ctx, mx + 1, yTop - merlonH + 1, Math.max(1, merlonW - 2), 2, '#57362e');
    if (magmaSlots) {
      pxRect(ctx, mx + 1, yTop - merlonH, Math.max(1, merlonW - 2), 1, '#f59e0b');
    }
    const slotX = mx + merlonW + 1;
    if (magmaSlots && slotX + 2 < xL + wTot) {
      pxRect(ctx, slotX, yTop - 3, 3, 3, '#9a3412');
      pxRect(ctx, slotX + 1, yTop - 2, 1, 2, '#facc15');
    }
  }
}

/**
 * Chamfered-trapezoid & flat-lintel volcanic fortress opening with forged-iron bars or portcullis grate.
 */
function drawObsidianFortressWindow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  yTop: number,
  w: number,
  h: number,
  variant: 'portcullis' | 'furnace' | 'slit'
): void {
  const half = Math.max(3, Math.floor(w / 2));
  const bevelH = variant === 'portcullis' ? 14 : Math.min(8, Math.round(h * 0.22));
  const bodyTop = yTop + bevelH;

  // Angular chamfered trapezoid stone lintel (NO pointed Gothic church curve!)
  for (let dy = 0; dy <= bevelH; dy++) {
    const t = dy / Math.max(1, bevelH);
    const ry = yTop + dy;
    const minW = variant === 'portcullis' ? Math.max(10, Math.round(half * 0.56)) : Math.max(2, Math.round(half * 0.48));
    const rowW = Math.round(minW + (half - minW) * t);

    pxRect(ctx, cx - rowW - 3, ry, rowW * 2 + 6, 1, '#050304');
    pxRect(ctx, cx - rowW - 1, ry, rowW * 2 + 2, 1, variant === 'portcullis' ? '#b45309' : '#451a03');
    if (rowW > 2) {
      pxRect(
        ctx,
        cx - rowW + 1,
        ry,
        Math.max(1, rowW * 2 - 2),
        1,
        variant === 'portcullis' ? '#7c2d12' : variant === 'furnace' ? '#c2410c' : '#991b1b'
      );
    }
  }

  const bodyH = Math.max(5, h - bevelH);
  pxRect(ctx, cx - half - 3, bodyTop, half * 2 + 6, bodyH + 1, '#050304');
  pxRect(ctx, cx - half - 1, bodyTop, half * 2 + 2, bodyH, variant === 'portcullis' ? '#92400e' : '#451a03');

  if (variant === 'portcullis') {
    // Deep armored obsidian keep recess funneling into incandescent magma hall + raised iron portcullis
    pxRect(ctx, cx - half + 1, bodyTop, half * 2 - 2, bodyH - 1, '#120b0d');
    pxRect(ctx, cx - half + 5, bodyTop + 1, Math.max(4, half * 2 - 10), bodyH - 2, '#450a0a');
    pxRect(ctx, cx - half + 9, bodyTop + 2, Math.max(4, half * 2 - 18), bodyH - 3, '#c2410c');
    const glowW = Math.max(5, Math.floor(half * 0.46));
    pxRect(ctx, cx - glowW, bodyTop + 4, glowW * 2, bodyH - 5, '#f97316');
    pxRect(ctx, cx - Math.max(3, Math.floor(glowW * 0.65)), bodyTop + 7, Math.max(6, Math.floor(glowW * 1.3)), bodyH - 8, '#facc15');
    pxRect(ctx, cx - 3, bodyTop + 10, 6, Math.max(6, bodyH - 12), '#fffbeb');
    // Heavy raised forged-iron portcullis grate along upper 40% of gatehouse throat
    const grateH = Math.round(bodyH * 0.38);
    for (let gx = cx - half + 6; gx <= cx + half - 6; gx += 7) {
      pxRect(ctx, gx, bodyTop, 2, grateH, '#090607');
      pxRect(ctx, gx, bodyTop + grateH - 2, 2, 3, '#94a3b8');
    }
    for (let gy = bodyTop + 6; gy < bodyTop + grateH; gy += 8) {
      pxRect(ctx, cx - half + 5, gy, half * 2 - 10, 2, '#1e1b2e');
      pxRect(ctx, cx - half + 5, gy, half * 2 - 10, 1, '#64748b');
    }
  } else {
    // Iron-grated fortress furnace bay / arrow-slit glowing with molten foundry light
    pxRect(ctx, cx - half + 1, bodyTop, half * 2 - 2, bodyH - 1, '#7f1d1d');
    pxRect(ctx, cx - half + 2, bodyTop + 1, Math.max(2, half * 2 - 4), Math.max(3, bodyH - 3), '#ea580c');
    pxRect(ctx, cx - Math.max(1, half - 3), bodyTop + 3, Math.max(2, (half - 3) * 2), Math.max(2, bodyH - 7), '#facc15');
    if (half >= 4) {
      pxRect(ctx, cx - 1, bodyTop + 4, 2, Math.max(2, bodyH - 9), '#fffbeb');
    }
    // Vertical & horizontal forged-iron prison/fortress bars
    for (let gx = cx - half + 4; gx <= cx + half - 4; gx += 5) {
      pxRect(ctx, gx, yTop + 4, 1, h - 5, '#090607');
    }
    if (h >= 22) {
      pxRect(ctx, cx - half + 1, yTop + Math.floor(h * 0.52), half * 2 - 2, 2, '#1c1110');
    }
  }

  pxRect(ctx, cx - half - 3, yTop + h - 1, half * 2 + 6, 2, '#050304');
  pxRect(ctx, cx - half - 1, yTop + h - 2, half * 2 + 2, 1, '#b45309');
}

function drawObsidianLavaChannel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  yTop: number,
  height: number
): void {
  pxRect(ctx, cx - 5, yTop, 10, height, '#050304');
  pxRect(ctx, cx - 4, yTop, 8, height, '#450a0a');
  pxRect(ctx, cx - 3, yTop + 1, 6, height - 1, '#ea580c');
  pxRect(ctx, cx - 2, yTop + 2, 4, height - 2, '#f97316');
  for (let sy = yTop + 3; sy < yTop + height - 2; sy += 7) {
    pxRect(ctx, cx - 1, sy, 2, 4, '#fef08a');
  }
}

function drawObsidianBrazier(ctx: CanvasRenderingContext2D, cx: number, baseY: number, scale = 1): void {
  const wPed = Math.round(10 * scale);
  const halfP = Math.floor(wPed / 2);
  // Sculpted obsidian cauldron pedestal + bowl
  pxRect(ctx, cx - halfP - 1, baseY - 7, wPed + 2, 8, '#050304');
  pxRect(ctx, cx - halfP, baseY - 6, wPed, 6, '#211518');
  pxRect(ctx, cx - halfP - 2, baseY - 11, wPed + 4, 5, '#050304');
  pxRect(ctx, cx - halfP - 1, baseY - 10, wPed + 2, 3, '#362124');
  pxRect(ctx, cx - halfP - 1, baseY - 11, wPed + 2, 1, '#b45309');
  // Layered roaring golden-orange flame
  pxRect(ctx, cx - halfP, baseY - 16, wPed, 5, '#dc2626');
  pxRect(ctx, cx - halfP + 1, baseY - 19, Math.max(4, wPed - 2), 8, '#f97316');
  pxRect(ctx, cx - 2, baseY - 22, 4, 10, '#facc15');
  pxRect(ctx, cx - 1, baseY - 20, 2, 7, '#fffbeb');
}

function drawCrimsonSwagDrapery(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  droop: number
): void {
  const steps = Math.max(12, Math.round(Math.abs(x1 - x0) / 2));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const sag = Math.sin(t * Math.PI) * droop;
    const y = Math.round(y0 + (y1 - y0) * t + sag);
    pxRect(ctx, x - 1, y - 1, 3, 6, '#450a0a');
    pxRect(ctx, x, y, 2, 4, '#991b1b');
    pxRect(ctx, x, y + 1, 2, 2, '#dc2626');
    if (i % 6 === 0) {
      pxRect(ctx, x, y + 1, 1, 1, '#f87171');
    }
  }
  const kx = Math.abs(y1) > Math.abs(y0) ? x1 : x0;
  const ky = Math.abs(y1) > Math.abs(y0) ? y1 : y0;
  pxRect(ctx, kx - 3, ky - 2, 6, 6, '#450a0a');
  pxRect(ctx, kx - 2, ky - 1, 4, 4, '#b91c1c');
  pxRect(ctx, kx - 1, ky, 2, 2, '#f59e0b');
  pxRect(ctx, kx - 2, ky + 4, 3, 12, '#7f1d1d');
  pxRect(ctx, kx - 1, ky + 4, 1, 11, '#dc2626');
}

function drawObsidianWallPanel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  yTop: number,
  halfW: number,
  wallH: number,
  archCount: number,
  variant: 'furnace' | 'slit' = 'slit',
  withBattlements = true
): void {
  const xL = Math.round(cx - halfW);
  const wTot = Math.round(halfW * 2);

  // Heavy square basalt bastion masonry with riveted bronze-iron horizontal strapping bands
  pxRect(ctx, xL - 1, yTop, wTot + 2, wallH, '#050304');
  pxRect(ctx, xL + 2, yTop + 2, wTot - 4, wallH - 4, '#120b0d');
  pxRect(ctx, xL + 4, yTop + 5, wTot - 8, wallH - 9, '#211518');
  pxRect(ctx, xL + 6, yTop + 8, wTot - 12, Math.max(8, wallH - 20), '#2d1c20');
  for (let gy = yTop + 14; gy < yTop + wallH - 16; gy += 16) {
    pxRect(ctx, xL + 4, gy, wTot - 8, 2, '#090607');
    pxRect(ctx, xL + 5, gy + 2, wTot - 10, 1, '#57362e');
  }
  for (let gx = xL + 14; gx < xL + wTot - 12; gx += 14) {
    pxRect(ctx, gx, yTop + 6, 2, wallH - 18, '#120b0d');
  }
  // Bottom molten-bronze trim plinth wainscot
  pxRect(ctx, xL + 2, yTop + wallH - 13, wTot - 4, 11, '#090607');
  pxRect(ctx, xL + 4, yTop + wallH - 11, wTot - 8, 7, '#211518');
  pxRect(ctx, xL + 4, yTop + wallH - 13, wTot - 8, 2, '#92400e');

  // Corner battered fortress pilasters
  for (const dir of [-1, 1] as const) {
    const px = dir < 0 ? xL : xL + wTot - 6;
    pxRect(ctx, px, yTop, 6, wallH, '#050304');
    pxRect(ctx, px + 1, yTop + 1, 4, wallH - 2, '#362124');
    pxRect(ctx, px + 2, yTop + 2, 2, wallH - 4, '#b45309');
  }

  if (withBattlements) {
    drawObsidianBattlementCrown(ctx, cx, yTop, halfW, halfW >= 40 ? 9 : 7, 7, true);
  }

  // Strictly centered iron-barred furnace bays / fortress arrow-slits
  if (archCount === 1) {
    const wx = Math.round(cx);
    const winW = Math.min(14, Math.max(8, wTot - 14));
    drawObsidianFortressWindow(ctx, wx, yTop + 9, winW, Math.max(16, wallH - 24), variant);
  } else if (archCount > 1) {
    const margin = Math.min(16, Math.max(10, Math.floor(wTot * 0.25)));
    const usable = Math.max(8, wTot - margin * 2);
    for (let i = 0; i < archCount; i++) {
      const frac = i / (archCount - 1);
      const wx = Math.round(xL + margin + frac * usable);
      drawObsidianFortressWindow(ctx, wx, yTop + 9, 10, Math.max(16, wallH - 24), variant);
    }
  }
}

/**
 * Floor-layer obsidian volcanic base of Obsidian Dragon Citadel (`worldY 448..592`):
 * jet-obsidian & bronze undercroft plinth (`312x92px`), twin molten forging basins fed by flank
 * lava channels, `88px` Dark Glossy Staircase illuminated by crimson thorn-roses & 4 Fire-Braziers,
 * and directional SE foundation drop shadows.
 */
export function drawColossalInfernoCitadelBase(ctx: CanvasRenderingContext2D): void {
  const cx = (DIGI_INFERNO_CITADEL.x + DIGI_INFERNO_CITADEL.w / 2) * TILE_SIZE; // 352px
  const baseY = (DIGI_INFERNO_CITADEL.y + DIGI_INFERNO_CITADEL.h) * TILE_SIZE; // 544px

  // 1. Deep Grounded Directional SE Volcanic Drop Shadow + Blazing Firelight Reflection Halo
  const pxL = cx - 156;
  ctx.fillStyle = 'rgba(6, 4, 6, 0.36)';
  ctx.fillRect(pxL + 8, baseY + 10, 322, 16);
  ctx.fillRect(pxL + 312, baseY - 68, 12, 86);
  ctx.fillRect(cx - 42, baseY + 46, 98, 10);
  ctx.fillRect(cx + 46, baseY - 4, 8, 54);
  ctx.fillStyle = 'rgba(10, 5, 6, 0.34)';
  ctx.beginPath();
  ctx.ellipse(cx + 4, baseY + 8, 182, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(249, 115, 22, 0.16)';
  ctx.beginPath();
  ctx.ellipse(cx, baseY, 152, 30, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Jet-Obsidian & Bronze-Trim Undercroft Plinth (`312 x 92px`)
  pxRect(ctx, pxL - 4, baseY - 76, 320, 92, '#050304');
  pxRect(ctx, pxL, baseY - 74, 312, 86, '#120b0d');
  pxRect(ctx, pxL + 4, baseY - 72, 304, 74, '#211518');
  pxRect(ctx, pxL + 8, baseY - 69, 296, 62, '#2d1c20');
  pxRect(ctx, pxL + 12, baseY - 66, 288, 48, '#3d2219');
  for (let bx = pxL + 6; bx < pxL + 302; bx += 16) {
    pxRect(ctx, bx, baseY - 8, 13, 14, '#050304');
    pxRect(ctx, bx + 2, baseY - 6, 9, 10, '#120b0d');
    pxRect(ctx, bx + 3, baseY - 3, 7, 4, '#ea580c');
    pxRect(ctx, bx + 5, baseY - 2, 3, 2, '#fef08a');
  }
  // Crenellated dark-bronze balustrades along plinth south edge
  pxRect(ctx, pxL + 4, baseY - 12, 104, 4, '#451a03');
  pxRect(ctx, pxL + 5, baseY - 13, 102, 2, '#d97706');
  pxRect(ctx, cx + 48, baseY - 12, 104, 4, '#451a03');
  pxRect(ctx, cx + 49, baseY - 13, 102, 2, '#d97706');

  // 3. Twin Inlaid Molten Magma Forging Basins (`cx ± 106, baseY - 9`) fed by Outer Flank Lava Chutes (`cx ± 162`)
  for (const dir of [-1, 1] as const) {
    const kx = cx + dir * 106;
    const ky = baseY - 9;
    // Narrow lava feeder trough along outer plinth rim from cliffside chute into forging basin
    const runStart = dir < 0 ? cx - 162 : kx + 20;
    const runW = dir < 0 ? kx - 20 - (cx - 162) : cx + 162 - (kx + 20);
    pxRect(ctx, runStart, baseY - 18, runW + 4, 7, '#050304');
    pxRect(ctx, runStart + 1, baseY - 16, runW + 2, 3, '#ea580c');
    pxRect(ctx, runStart + 2, baseY - 15, runW, 2, '#fde047');

    pxRect(ctx, kx - 24, ky - 8, 48, 18, '#050304');
    pxRect(ctx, kx - 22, ky - 6, 44, 14, '#78350f');
    pxRect(ctx, kx - 19, ky - 4, 38, 10, '#ea580c');
    pxRect(ctx, kx - 16, ky - 3, 32, 7, '#f97316');
    pxRect(ctx, kx - 7, ky - 1, 12, 3, '#fef08a');
  }

  // 4. Sweeping 88px-Wide Glossy Dark Obsidian Staircase + Golden Reflected Firelight (`baseY - 6 .. baseY + 46`)
  pxRect(ctx, cx - 46, baseY - 8, 92, 56, '#050304');
  for (let s = 0; s < 6; s++) {
    const sy = baseY - 4 + s * 8;
    const sw = 84 + s * 2;
    pxRect(ctx, cx - sw / 2, sy, sw, 6, s % 2 === 0 ? '#140d0f' : '#211518');
    pxRect(ctx, cx - sw / 2, sy, sw, 2, '#422925');
    pxRect(ctx, cx - sw / 2, sy + 6, sw, 2, '#050304');
    // Reflected portal golden-amber light streaming down stair center
    const glowW = 26 + s * 2;
    pxRect(ctx, cx - glowW / 2, sy + 1, glowW, 4, '#7c2d12');
    pxRect(ctx, cx - Math.round(glowW * 0.34), sy + 2, Math.round(glowW * 0.68), 3, '#ea580c');
    pxRect(ctx, cx - 5, sy + 2, 10, 2, '#facc15');
  }
  // Glossy reflected torchlight puddle below bottom stair
  ctx.fillStyle = 'rgba(249, 115, 22, 0.22)';
  ctx.beginPath();
  ctx.ellipse(cx, baseY + 54, 42, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  pxRect(ctx, cx - 10, baseY + 51, 20, 2, '#fde047');

  // Dark obsidian stair balustrades + crimson thorn-rose clusters along inner rails
  for (const dir of [-1, 1] as const) {
    const rx = dir < 0 ? cx - 45 : cx + 41;
    pxRect(ctx, rx, baseY - 8, 4, 52, '#050304');
    pxRect(ctx, rx + 1, baseY - 8, 2, 51, '#78350f');
    const roseX = dir < 0 ? cx - 39 : cx + 33;
    for (let ry = baseY - 2; ry <= baseY + 38; ry += 8) {
      pxRect(ctx, roseX, ry, 6, 6, '#14532d');
      pxRect(ctx, roseX + 1, ry + 1, 4, 4, '#991b1b');
      pxRect(ctx, roseX + 2, ry + 2, 2, 2, '#dc2626');
    }
  }

  // 4 Roaring Forged-Iron Fire-Braziers flanking Upper & Lower Staircase
  drawObsidianBrazier(ctx, cx - 44, baseY - 2, 0.9);
  drawObsidianBrazier(ctx, cx + 44, baseY - 2, 0.9);
  drawObsidianBrazier(ctx, cx - 54, baseY + 42, 1.15);
  drawObsidianBrazier(ctx, cx + 54, baseY + 42, 1.15);

  // 5. Clean Obsidian Foundation Plinth Skirt seamlessly splicing overhead `baseY - 32` down to stairs (`baseY - 6`)
  pxRect(ctx, pxL, baseY - 36, 312, 17, '#050304');
  pxRect(ctx, pxL + 3, baseY - 35, 306, 14, '#120b0d');
  pxRect(ctx, pxL + 6, baseY - 34, 300, 11, '#211518');
  pxRect(ctx, pxL + 6, baseY - 23, 300, 3, '#050304');
  pxRect(ctx, pxL + 6, baseY - 20, 300, 2, '#92400e');
  // Grounded buttress pier bases aligning vertically with overhead piers (`cx ± 152, ± 124, ± 92, ± 58, ± 28`)
  for (const offset of [-152, -124, -92, -58, -28, 24, 54, 88, 120, 148]) {
    pxRect(ctx, cx + offset, baseY - 36, 4, 18, '#050304');
    pxRect(ctx, cx + offset + 1, baseY - 35, 2, 16, '#b45309');
  }
  // Incandescent portal threshold descending smoothly onto top obsidian stair landing (`baseY - 6`)
  pxRect(ctx, cx - 24, baseY - 36, 48, 31, '#050304');
  pxRect(ctx, cx - 22, baseY - 35, 44, 29, '#991b1b');
  pxRect(ctx, cx - 18, baseY - 35, 36, 28, '#ea580c');
  pxRect(ctx, cx - 10, baseY - 35, 20, 27, '#facc15');
  pxRect(ctx, cx - 3, baseY - 35, 6, 26, '#fffbeb');
  pxRect(ctx, cx - 24, baseY - 7, 48, 3, '#fde047');

  // Forged-iron catenary chains linking flanking fire-chain pillars (`x = 19, 24; y = 38..40`)
  for (const chainX of [19 * TILE_SIZE + 8, 24 * TILE_SIZE + 8]) {
    for (let cy = 38 * TILE_SIZE + 10; cy <= 40 * TILE_SIZE + 4; cy += 4) {
      pxRect(ctx, chainX - 1, cy, 3, 2, '#475569');
      pxRect(ctx, chainX, cy + 2, 1, 2, '#94a3b8');
    }
  }
}

/**
 * Cached 520x448px Colossal Obsidian Dragon Citadel overhead canvas:
 * Massive Flat-Topped Crenellated Volcanic Fortress Keep with square armored watch-bastions,
 * twin cliffside molten lava cascades, iron-barred furnace bays, a raised forged-iron portcullis,
 * and a Horned Dragon-Crucible War-Crown framing the Blazing Inferno Moon!
 */
export function getColossalInfernoCitadelCanvas(): HTMLCanvasElement {
  if (cachedInfernoCitadelCanvas) return cachedInfernoCitadelCanvas;

  const c = document.createElement('canvas');
  c.width = INFERNO_W;
  c.height = INFERNO_H;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const cx = INFERNO_W / 2; // 260px

  // Layer 1: Dark Volcanic Storm Clouds, Firelight Backlight & Blazing Inferno Moon (`cx, 72`)
  drawVolcanicSkyGlow(ctx, cx);

  // Layer 2: Outer Square Watch-Bastions (`cx ± 148`, `y = 322..448`) + Outer Flank Lava Spillways (`cx ± 162`)
  for (const dir of [-1, 1] as const) {
    const bastX = cx + dir * 148;
    drawObsidianWallPanel(ctx, bastX, 322, 24, 126, 1, 'slit', true);
    drawObsidianBrazier(ctx, bastX - dir * 6, 315, 0.85);
    // Molten lava cascade channel pouring down outer cliffside shoulder into plinth basins
    drawObsidianLavaChannel(ctx, cx + dir * 162, 374, 74);
  }

  // Layer 3: Sturdy Mid-Tier Square War-Towers (`cx ± 100`, `y = 250..448`)
  for (const dir of [-1, 1] as const) {
    const midX = cx + dir * 100;
    drawObsidianWallPanel(ctx, midX, 250, 26, 198, 1, 'furnace', true);
    drawObsidianBrazier(ctx, midX, 243, 0.9);
  }

  // Layer 4: Heavy Connecting Curtain Rampart Wall (`y = 278..360`) closing all interior fortress spans
  drawObsidianWallPanel(ctx, cx, 278, 84, 82, 0, 'slit', true);
  drawObsidianFortressWindow(ctx, cx - 58, 290, 12, 42, 'slit');
  drawObsidianFortressWindow(ctx, cx + 58, 290, 12, 42, 'slit');

  // Layer 5: Massive Central Square Obsidian Donjon Keep (`cx`, `y = 148..286`, `halfW = 48`) + Dragon-Crucible Crown
  drawObsidianWallPanel(ctx, cx, 148, 48, 138, 0, 'furnace', true);
  drawObsidianFortressWindow(ctx, cx - 28, 162, 12, 56, 'slit');
  drawObsidianFortressWindow(ctx, cx, 158, 24, 68, 'furnace');
  drawObsidianFortressWindow(ctx, cx + 28, 162, 12, 56, 'slit');
  drawObsidianBrazier(ctx, cx - 40, 141, 0.85);
  drawObsidianBrazier(ctx, cx + 40, 141, 0.85);

  // Crown Bastion Penthouse (`y = 114..148`, `halfW = 28`) topped with outward Dragon-Horn War Finials (flat fortress crown!)
  drawObsidianWallPanel(ctx, cx, 114, 28, 34, 1, 'furnace', true);
  for (const dir of [-1, 1] as const) {
    const hx = cx + dir * 24;
    pxRect(ctx, hx - 3, 98, 6, 12, '#050304');
    pxRect(ctx, hx - 2, 99, 4, 10, '#451a03');
    pxRect(ctx, hx + dir * 2 - 1, 93, 4, 7, '#050304');
    pxRect(ctx, hx + dir * 2, 94, 2, 5, '#f59e0b');
    pxRect(ctx, hx + dir * 4, 90, 2, 4, '#fde047');
  }
  // Central Blazing Magma Crucible Beacon on top parapet
  pxRect(ctx, cx - 7, 102, 14, 7, '#050304');
  pxRect(ctx, cx - 6, 103, 12, 5, '#ea580c');
  pxRect(ctx, cx - 3, 99, 6, 6, '#facc15');
  pxRect(ctx, cx - 1, 98, 2, 4, '#fffbeb');

  // Layer 6: Foreground Square Barbican Gatehouse (`y = 326..448`), Heavy Bronze Gate Lintel & Portcullis Portal
  drawObsidianWallPanel(ctx, cx, 326, 64, 122, 0, 'slit', true);
  drawObsidianFortressWindow(ctx, cx - 48, 344, 12, 82, 'slit');
  drawObsidianFortressWindow(ctx, cx + 48, 344, 12, 82, 'slit');

  // Heavy Chamfered-Trapezoid Bronze-Iron Gatehouse Pediment & Ember Crest (`y = 316..344`)
  for (let row = 0; row <= 26; row++) {
    const hw = Math.round(16 + row * 1.15);
    const gy = 316 + row;
    pxRect(ctx, cx - hw - 3, gy, hw * 2 + 6, 1, '#050304');
    pxRect(ctx, cx - hw - 1, gy, hw * 2 + 2, 1, row < 4 || row > 22 ? '#b45309' : '#362124');
  }
  stampPixelDisk(ctx, cx, 328, 6, '#050304');
  stampPixelDisk(ctx, cx, 328, 5, '#d97706');
  pxRect(ctx, cx - 2, 326, 4, 4, '#fef08a');

  // Massive Portcullis Fortress Portal (`y = 342..448`)
  drawObsidianFortressWindow(ctx, cx, 342, 52, 106, 'portcullis');

  // Twin Portal Fire-Braziers seated cleanly on pier bases (`cx ± 34`)
  drawObsidianBrazier(ctx, cx - 34, 446, 0.78);
  drawObsidianBrazier(ctx, cx + 34, 446, 0.78);

  // Sweeping Crimson Velvet War-Drapery cascading across outer bastions (`cx ± 168 .. cx ± 122`)
  drawCrimsonSwagDrapery(ctx, cx - 168, 368, cx - 122, 412, 12);
  drawCrimsonSwagDrapery(ctx, cx + 122, 412, cx + 168, 368, 12);

  cachedInfernoCitadelCanvas = c;
  return c;
}

export const DIGI_INFERNO_CITADEL_WORLD_POS = {
  x: (DIGI_INFERNO_CITADEL.x + DIGI_INFERNO_CITADEL.w / 2) * TILE_SIZE - INFERNO_W / 2,
  y: (DIGI_INFERNO_CITADEL.y + DIGI_INFERNO_CITADEL.h) * TILE_SIZE - 32 - INFERNO_H,
  w: INFERNO_W,
  h: INFERNO_H,
} as const;

/**
 * Pure analytical hit-test (zero `getImageData`) checking whether an entity walking north of
 * Obsidian Dragon Citadel's ground splice (`worldY <= pos.y + pos.h`) is occluded by its square
 * donjon keep, fortress ramparts, or outer watch-bastions so it turns translucent (`alpha = 0.38`).
 */
export function isPointOccludedByInfernoCitadel(
  worldX: number,
  worldY: number,
  boxHalfW = 12,
  boxH = 34
): boolean {
  const pos = DIGI_INFERNO_CITADEL_WORLD_POS;
  if (worldY > pos.y + pos.h) return false;
  if (
    worldX + boxHalfW < pos.x ||
    worldX - boxHalfW > pos.x + pos.w ||
    worldY < pos.y ||
    worldY - boxH > pos.y + pos.h
  ) {
    return false;
  }

  const cx = INFERNO_W / 2; // 260
  const sampleXs = [worldX - boxHalfW, worldX, worldX + boxHalfW];
  const sampleYs = [worldY - 4, worldY - Math.round(boxH * 0.52), worldY - boxH];

  for (const sy of sampleYs) {
    const ly = sy - pos.y;
    for (const sx of sampleXs) {
      const lx = sx - pos.x;

      if (ly >= 100 && ly <= 448) {
        const halfSpan =
          ly <= 146 ? 32 : ly <= 246 ? 52 : ly <= 320 ? 128 : 172;
        if (Math.abs(lx - cx) <= halfSpan) {
          return true;
        }
      }
    }
  }
  return false;
}

function drawZephyrWindmill(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE; // 64
  const h = m.h * TILE_SIZE; // 64
  const cx = x + w / 2;

  drawGroundShadow(ctx, cx, y + h - 3, 24, 7);
  // Wide ivory stone masonry foundation plinth
  pxRect(ctx, cx - 18, y + h - 18, 36, 15, '#134e4a');
  pxRect(ctx, cx - 16, y + h - 16, 32, 11, '#d6d3d1');
  pxRect(ctx, cx - 14, y + h - 15, 28, 8, '#fafaf9');
  // Mediterranean cream-stone mill tower with stone course accents (`y + 18 .. h - 15`)
  pxRect(ctx, cx - 13, y + 17, 26, h - 32, '#134e4a');
  pxRect(ctx, cx - 11, y + 18, 22, h - 34, '#e7e5e4');
  pxRect(ctx, cx - 8, y + 18, 13, h - 34, '#fefce8');
  pxRect(ctx, cx - 11, y + 29, 22, 1, '#cbd5e1');
  pxRect(ctx, cx - 11, y + 40, 22, 1, '#cbd5e1');
  // Arched oak mill door + blooming window flower-box
  pxRect(ctx, cx - 5, y + h - 16, 10, 11, '#78350f');
  pxRect(ctx, cx - 4, y + h - 15, 8, 9, '#b45309');
  pxRect(ctx, cx - 4, y + 32, 8, 7, '#0f766e');
  pxRect(ctx, cx - 3, y + 33, 6, 5, '#fef08a');
  pxRect(ctx, cx - 5, y + 39, 10, 2, '#16a34a');
  pxRect(ctx, cx - 3, y + 39, 2, 1, '#f472b6');
  pxRect(ctx, cx + 1, y + 39, 2, 1, '#fde047');
  // Scalloped turquoise bell cap roof & brass weathervane needle
  pxRect(ctx, cx - 15, y + 13, 30, 5, '#134e4a');
  pxRect(ctx, cx - 14, y + 14, 28, 3, '#fbbf24');
  pxRect(ctx, cx - 12, y + 7, 24, 7, '#0f766e');
  pxRect(ctx, cx - 9, y + 3, 18, 6, '#14b8a6');
  pxRect(ctx, cx - 5, y - 1, 10, 5, '#5eead4');
  pxRect(ctx, cx - 1, y - 6, 2, 7, '#f59e0b');
  pxRect(ctx, cx + 1, y - 5, 5, 2, '#99f6e4');
  // Static sail mounting hub (`cx, y + 22`) — live turning sails drawn at 60 FPS
  pxRect(ctx, cx - 3, y + 19, 6, 6, '#78350f');
  pxRect(ctx, cx - 2, y + 20, 4, 4, '#fde047');
}

function drawWindChimePavilion(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE; // 48
  const h = m.h * TILE_SIZE; // 48
  const cx = x + w / 2;

  drawGroundShadow(ctx, cx, y + h - 3, 21, 6);
  // Alabaster octagonal terrace dais + slender fluted columns
  pxRect(ctx, x + 5, y + h - 13, w - 10, 10, '#134e4a');
  pxRect(ctx, x + 7, y + h - 12, w - 14, 7, '#fefce8');
  pxRect(ctx, x + 10, y + 16, 4, h - 27, '#e2e8f0');
  pxRect(ctx, x + 11, y + 16, 2, h - 27, '#ffffff');
  pxRect(ctx, x + w - 14, y + 16, 4, h - 27, '#e2e8f0');
  pxRect(ctx, x + w - 13, y + 16, 2, h - 27, '#ffffff');
  pxRect(ctx, cx - 5, y + h - 17, 10, 5, '#5eead4');
  // Hanging golden crystal chime tubes with breeze ribbons
  for (const chX of [cx - 8, cx, cx + 8]) {
    pxRect(ctx, chX - 1, y + 16, 2, 7, '#f59e0b');
    pxRect(ctx, chX - 2, y + 22, 4, 2, '#fef08a');
    pxRect(ctx, chX, y + 24, 1, 3, '#2dd4bf');
  }
  // Curved turquoise pagoda-gable gazebo roof + golden cupola
  pxRect(ctx, x + 2, y + 11, w - 4, 6, '#134e4a');
  pxRect(ctx, x + 4, y + 12, w - 8, 4, '#0f766e');
  pxRect(ctx, x + 8, y + 6, w - 16, 7, '#14b8a6');
  pxRect(ctx, x + 14, y + 2, w - 28, 5, '#5eead4');
  pxRect(ctx, cx - 2, y - 3, 4, 5, '#fde047');
}

function drawZephyrObelisk(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  drawGroundShadow(ctx, x + 16, y + 29, 12, 4);
  pxRect(ctx, x + 4, y + 21, 24, 8, '#134e4a');
  pxRect(ctx, x + 6, y + 20, 20, 6, '#14b8a6');
  pxRect(ctx, x + 8, y + 19, 16, 4, '#f8fafc');
  // Fluted alabaster wind-monolith shaft
  pxRect(ctx, x + 9, y + 4, 14, 18, '#94a3b8');
  pxRect(ctx, x + 10, y + 2, 12, 18, '#e2e8f0');
  pxRect(ctx, x + 12, y - 2, 8, 20, '#f8fafc');
  pxRect(ctx, x + 15, y - 5, 2, 22, '#ffffff');
  // Spiral turquoise runes & gilded wind-wing crest
  pxRect(ctx, x + 13, y + 6, 6, 2, '#14b8a6');
  pxRect(ctx, x + 15, y + 10, 2, 5, '#2dd4bf');
  pxRect(ctx, x + 11, y - 1, 10, 2, '#fbbf24');
}

function drawWindBrazier(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  drawGroundShadow(ctx, x + 8, y + 13, 6, 3);
  pxRect(ctx, x + 4, y + 8, 8, 5, '#134e4a');
  pxRect(ctx, x + 5, y + 7, 6, 4, '#e2e8f0');
  pxRect(ctx, x + 3, y + 4, 10, 3, '#f59e0b');
  pxRect(ctx, x + 4, y + 3, 8, 2, '#f8fafc');
  // Seafoam-gold breeze lantern wisp
  pxRect(ctx, x + 5, y - 1, 6, 5, '#0d9488');
  pxRect(ctx, x + 6, y - 3, 4, 5, '#5eead4');
  pxRect(ctx, x + 7, y - 4, 2, 4, '#fef08a');
}

function drawBreezeCypress(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const cx = x + 16;
  drawGroundShadow(ctx, cx, y + 29, 11, 4);
  // Warm trunk anchored cleanly into grassy shadow
  pxRect(ctx, cx - 3, y + 21, 6, 9, '#78350f');
  pxRect(ctx, cx - 2, y + 21, 3, 8, '#b45309');
  // Painterly multi-tiered alpine emerald-mint foliage billows leaning east with white blossom specks
  stampPixelDisk(ctx, cx, y + 16, 9, '#065f46');
  stampPixelDisk(ctx, cx + 1, y + 15, 7, '#0d9488');
  stampPixelDisk(ctx, cx + 2, y + 9, 7, '#14b8a6');
  stampPixelDisk(ctx, cx + 3, y + 3, 5, '#34d399');
  stampPixelDisk(ctx, cx + 4, y - 1, 3, '#a7f3d0');
  pxRect(ctx, cx - 2, y + 13, 2, 2, '#f0fdfa');
  pxRect(ctx, cx + 4, y + 8, 2, 2, '#fde047');
  pxRect(ctx, cx + 2, y + 1, 2, 2, '#ffffff');
}

function drawSkyBannerPole(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  drawGroundShadow(ctx, x + 8, y + 13, 5, 2);
  pxRect(ctx, x + 5, y + 10, 6, 4, '#134e4a');
  pxRect(ctx, x + 7, y - 6, 2, 17, '#e2e8f0');
  pxRect(ctx, x + 6, y - 8, 4, 3, '#fbbf24');
  // Fluttering turquoise & gold banner streaming east in the breeze
  pxRect(ctx, x + 9, y - 5, 7, 5, '#0f766e');
  pxRect(ctx, x + 10, y - 4, 6, 3, '#2dd4bf');
  pxRect(ctx, x + 11, y - 3, 4, 1, '#fef08a');
}

const ZEPHYR_W = 520;
const ZEPHYR_H = 448;
let cachedZephyrCitadelCanvas: HTMLCanvasElement | null = null;

function drawZephyrSkyHalo(ctx: CanvasRenderingContext2D, cx: number): void {
  // Focused sunlit mint-aqua & burnished gold aura behind the Observatory Dome
  for (const [gx, gy, rx, ry, col] of [
    [cx, 168, 84, 42, 'rgba(45, 212, 191, 0.14)'],
    [cx, 126, 60, 32, 'rgba(153, 246, 228, 0.16)'],
    [cx, 84, 36, 22, 'rgba(254, 240, 138, 0.18)'],
  ] as const) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(gx, gy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const dist = 42 + (i % 4) * 18;
    const sx = Math.round(cx + Math.cos(a) * dist * 1.18);
    const sy = Math.round(112 + Math.sin(a) * dist * 0.52);
    pxRect(ctx, sx, sy, 1, 1, i % 2 === 0 ? '#ccfbf1' : '#fde047');
    if (i % 5 === 0) {
      pxRect(ctx, sx - 1, sy, 3, 1, '#99f6e4');
      pxRect(ctx, sx, sy - 1, 1, 3, '#fde047');
    }
  }
}

/**
 * Hemispherical ribbed jade-mint & burnished-gold Sky Observatory Dome (rounded dome silhouette, NO pointy spikes!).
 */
function drawZephyrRoyalDome(
  ctx: CanvasRenderingContext2D,
  cx: number,
  yBase: number,
  halfW: number,
  height: number
): void {
  for (let dy = 0; dy <= height; dy++) {
    const t = Math.min(1, dy / Math.max(1, height));
    const sy = Math.round(yBase - dy);
    const curHalf = Math.max(2, Math.round(halfW * Math.sqrt(Math.max(0, 1 - t * t * 0.94))));
    const xL = Math.round(cx - curHalf);
    const xR = Math.round(cx + curHalf);

    pxRect(ctx, xL - 1, sy, 1, 1, '#0b3332');
    pxRect(ctx, xR + 1, sy, 1, 1, '#0b3332');

    const wTot = Math.max(1, xR - xL + 1);
    const leftStop = Math.round(cx - curHalf * 0.14);
    if (leftStop > xL) {
      ctx.fillStyle = t > 0.65 ? '#0f766e' : '#0f5c57';
      ctx.fillRect(xL, sy, leftStop - xL, 1);
    }
    const midEnd = Math.round(cx + curHalf * 0.44);
    ctx.fillStyle = t > 0.62 ? '#2dd4bf' : '#14b8a6';
    ctx.fillRect(leftStop, sy, Math.max(1, midEnd - leftStop), 1);

    if (xR >= midEnd) {
      ctx.fillStyle = t > 0.55 ? '#ccfbf1' : '#99f6e4';
      ctx.fillRect(midEnd, sy, xR - midEnd + 1, 1);
    }

    // Converging burnished-gold observatory meridian ribs
    if (curHalf >= 6) {
      for (const frac of [-0.56, 0, 0.54]) {
        const rx = Math.round(cx + curHalf * frac);
        pxRect(ctx, rx, sy, 1, 1, frac === 0 || dy % 2 === 0 ? '#fde047' : '#d97706');
      }
    }
    if (wTot >= 10 && dy > 3 && dy < height - 5 && dy % 14 === 0) {
      pxRect(ctx, xL + 1, sy, wTot - 2, 1, '#fbbf24');
    }
  }
  // Projecting ivory-and-gold equatorial drum cornice around dome rim
  pxRect(ctx, Math.round(cx - halfW - 3), yBase - 2, Math.round(halfW * 2 + 6), 4, '#0b3332');
  pxRect(ctx, Math.round(cx - halfW - 2), yBase - 1, Math.round(halfW * 2 + 4), 2, '#fbbf24');
  pxRect(ctx, Math.round(cx - halfW - 1), yBase - 3, Math.round(halfW * 2 + 2), 1, '#fdfcf7');
}

/**
 * Circular gilded astrolabe / armillary wind-vane finial crowning rounded observatory domes.
 */
function drawZephyrAstrolabeFinial(
  ctx: CanvasRenderingContext2D,
  cx: number,
  yBase: number,
  radius: number
): void {
  const cy = Math.round(yBase - radius - 4);
  pxRect(ctx, cx - 1, cy + radius - 1, 2, 6, '#0b3332');
  pxRect(ctx, cx, cy + radius - 1, 1, 5, '#fbbf24');
  stampPixelDisk(ctx, cx, cy, radius + 1, '#0b3332');
  stampPixelDisk(ctx, cx, cy, radius, '#fbbf24');
  stampPixelDisk(ctx, cx, cy, Math.max(2, radius - 2), '#0f766e');
  stampPixelDisk(ctx, cx, cy, Math.max(1, radius - 4), '#99f6e4');
  // Crosshair armillary equator & glowing gold orb
  pxRect(ctx, cx - radius - 2, cy, radius * 2 + 4, 1, '#fde047');
  pxRect(ctx, cx, cy - radius - 2, 1, radius * 2 + 4, '#fde047');
  pxRect(ctx, cx - 1, cy - 1, 2, 2, '#ffffff');
}

/**
 * Semi-circular classical colonnade archway framed by alabaster pillars & jade-mint sunlight.
 */
function drawCelestialMarbleArch(
  ctx: CanvasRenderingContext2D,
  cx: number,
  yTop: number,
  w: number,
  h: number,
  variant: 'portal' | 'sanctuary' | 'lancet'
): void {
  const half = Math.max(3, Math.floor(w / 2));
  const archH = Math.min(Math.round(h * 0.42), half);
  const bodyTop = yTop + archH;

  for (let dy = 0; dy <= archH; dy++) {
    const t = dy / Math.max(1, archH);
    const ry = yTop + dy;
    const rowW = Math.max(2, Math.round(half * Math.sqrt(Math.max(0, 1 - (1 - t) * (1 - t)))));

    pxRect(ctx, cx - rowW - 2, ry, rowW * 2 + 4, 1, '#0b3332');
    pxRect(ctx, cx - rowW - 1, ry, rowW * 2 + 2, 1, variant === 'portal' ? '#fbbf24' : '#f59e0b');

    if (rowW > 2) {
      const innerCol = variant === 'portal' ? '#0f766e' : variant === 'sanctuary' ? '#0d9488' : '#14b8a6';
      pxRect(ctx, cx - rowW + 1, ry, Math.max(1, rowW * 2 - 2), 1, innerCol);
    }
    if (variant === 'portal' && rowW > 6) {
      const glowW = Math.max(1, rowW - 5);
      pxRect(ctx, cx - glowW, ry, glowW * 2, 1, t > 0.6 ? '#ccfbf1' : '#2dd4bf');
    } else if (rowW > 3) {
      pxRect(ctx, cx, ry, 1, 1, '#ffffff');
    }
  }

  const bodyH = Math.max(4, h - archH);
  pxRect(ctx, cx - half - 2, bodyTop, half * 2 + 4, bodyH + 1, '#0b3332');
  pxRect(ctx, cx - half - 1, bodyTop, half * 2 + 2, bodyH, '#fbbf24');

  if (variant === 'portal') {
    // Nested ivory-and-gold classical colonnade arch opening into radiant mint-aqua wind portal
    pxRect(ctx, cx - half + 1, bodyTop, half * 2 - 2, bodyH - 1, '#e6f4f1');
    pxRect(ctx, cx - half + 4, bodyTop + 1, Math.max(4, half * 2 - 8), bodyH - 2, '#0f5c57');
    pxRect(ctx, cx - half + 7, bodyTop + 2, Math.max(4, half * 2 - 14), bodyH - 3, '#14b8a6');
    const glowW = Math.max(5, Math.floor(half * 0.48));
    pxRect(ctx, cx - glowW, bodyTop + 5, glowW * 2, bodyH - 6, '#5eead4');
    pxRect(ctx, cx - Math.max(2, Math.floor(glowW * 0.6)), bodyTop + 8, Math.max(4, Math.floor(glowW * 1.2)), bodyH - 9, '#ccfbf1');
    pxRect(ctx, cx - 2, bodyTop + 10, 4, Math.max(6, bodyH - 12), '#ffffff');
    pxRect(ctx, cx, yTop + 6, 1, h - 8, '#fbbf24');
    pxRect(ctx, cx - half + 5, bodyTop + 1, half * 2 - 10, 2, '#fdfcf7');
  } else if (variant === 'sanctuary') {
    pxRect(ctx, cx - half + 1, bodyTop, half * 2 - 2, bodyH - 1, '#0f766e');
    pxRect(ctx, cx - half + 2, bodyTop + 1, Math.max(2, half * 2 - 4), bodyH - 3, '#2dd4bf');
    pxRect(ctx, cx - half + 3, bodyTop + 2, Math.max(2, half * 2 - 6), Math.max(3, bodyH - 5), '#ccfbf1');
    pxRect(ctx, cx - 1, bodyTop + 3, 2, Math.max(3, bodyH - 6), '#ffffff');
    pxRect(ctx, cx, yTop + 4, 1, h - 5, '#d97706');
  } else {
    pxRect(ctx, cx - half + 1, bodyTop, half * 2 - 2, bodyH - 1, '#0d9488');
    pxRect(ctx, cx - half + 2, bodyTop + 1, Math.max(2, half * 2 - 4), Math.max(3, bodyH - 4), '#5eead4');
    pxRect(ctx, cx - 1, bodyTop + 2, 2, Math.max(3, bodyH - 6), '#f0fdfa');
    pxRect(ctx, cx, yTop + 4, 1, h - 5, '#d97706');
  }

  if (h >= 28 && variant !== 'portal') {
    pxRect(ctx, cx - half + 1, yTop + Math.floor(h * 0.54), half * 2 - 2, 1, '#f59e0b');
  }
  pxRect(ctx, cx - half - 2, yTop + h - 1, half * 2 + 4, 2, '#0b3332');
  pxRect(ctx, cx - half - 1, yTop + h - 2, half * 2 + 2, 1, '#fdfcf7');
}

function drawCelestialStarBanner(ctx: CanvasRenderingContext2D, cx: number, yTop: number, w: number, h: number): void {
  const half = Math.max(3, Math.floor(w / 2));
  const rectH = Math.max(8, h - 8);
  // Gilded crossbar finial
  pxRect(ctx, cx - half - 2, yTop - 1, half * 2 + 4, 3, '#0b3332');
  pxRect(ctx, cx - half - 1, yTop, half * 2 + 2, 2, '#fde047');
  // Jade-mint & gold silk wind banner
  pxRect(ctx, cx - half - 1, yTop + 2, half * 2 + 2, rectH, '#0b3332');
  pxRect(ctx, cx - half, yTop + 2, half * 2, rectH - 1, '#fbbf24');
  pxRect(ctx, cx - half + 1, yTop + 3, half * 2 - 2, rectH - 3, '#0f766e');
  pxRect(ctx, cx - half + 2, yTop + 4, Math.max(2, half * 2 - 4), Math.max(4, rectH - 6), '#14b8a6');
  for (let dy = 0; dy < 7; dy++) {
    const bw = Math.max(1, Math.round(half * (1 - dy / 7)));
    pxRect(ctx, cx - bw - 1, yTop + 2 + rectH + dy, bw * 2 + 2, 1, '#0b3332');
    pxRect(ctx, cx - bw, yTop + 2 + rectH + dy, bw * 2, 1, bw <= 2 ? '#fde047' : '#0f766e');
  }
  // Golden 8-point wind-rose emblem in banner center
  const sy = yTop + Math.round(rectH * 0.44);
  pxRect(ctx, cx, sy - 4, 1, 9, '#fde047');
  pxRect(ctx, cx - 3, sy, 7, 1, '#fde047');
  pxRect(ctx, cx - 1, sy - 1, 3, 3, '#ccfbf1');
}

function drawCelestialRoseUrn(ctx: CanvasRenderingContext2D, cx: number, baseY: number, scale = 1): void {
  const half = Math.max(3, Math.round(5 * scale));
  pxRect(ctx, cx - half, baseY - 6, half * 2, 7, '#0b3332');
  pxRect(ctx, cx - half + 1, baseY - 5, half * 2 - 2, 5, '#dbece8');
  pxRect(ctx, cx - half - 1, baseY - 10, half * 2 + 2, 5, '#0b3332');
  pxRect(ctx, cx - half, baseY - 9, half * 2, 3, '#fdfcf7');
  pxRect(ctx, cx - half, baseY - 10, half * 2, 1, '#f59e0b');
  // Bouquet of seafoam-mint, gold & ivory wind-blossoms
  pxRect(ctx, cx - half - 1, baseY - 15, half * 2 + 2, 6, '#15803d');
  pxRect(ctx, cx - half, baseY - 16, 4, 4, '#0f766e');
  pxRect(ctx, cx + half - 4, baseY - 16, 4, 4, '#5eead4');
  pxRect(ctx, cx - 2, baseY - 18, 5, 5, '#ffffff');
  pxRect(ctx, cx - 1, baseY - 14, 3, 3, '#fde047');
}

function drawZephyrWallPanel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  yTop: number,
  halfW: number,
  wallH: number,
  archCount: number,
  variant: 'sanctuary' | 'lancet' = 'lancet'
): void {
  const xL = Math.round(cx - halfW);
  const wTot = Math.round(halfW * 2);

  // Sunlit ivory-alabaster masonry trimmed in jade-teal & burnished gold
  pxRect(ctx, xL - 1, yTop, wTot + 2, wallH, '#0b3332');
  pxRect(ctx, xL + 2, yTop + 2, wTot - 4, wallH - 4, '#dbece8');
  pxRect(ctx, xL + 4, yTop + 5, wTot - 8, wallH - 9, '#f0fdfa');
  pxRect(ctx, xL + 6, yTop + 8, wTot - 12, Math.max(8, wallH - 20), '#fdfcf7');
  for (let gy = yTop + 14; gy < yTop + wallH - 16; gy += 12) {
    pxRect(ctx, xL + 5, gy, wTot - 10, 1, '#dbece8');
  }
  for (let gx = xL + 14; gx < xL + wTot - 12; gx += 14) {
    pxRect(ctx, gx, yTop + 6, 2, wallH - 18, '#dbece8');
  }
  // Bottom jade-teal marble plinth wainscot trimmed in gold
  pxRect(ctx, xL + 2, yTop + wallH - 13, wTot - 4, 11, '#0b3332');
  pxRect(ctx, xL + 4, yTop + wallH - 11, wTot - 8, 7, '#0f766e');
  pxRect(ctx, xL + 4, yTop + wallH - 13, wTot - 8, 2, '#fbbf24');

  // Fluted ivory-and-gold classical temple columns
  for (const dir of [-1, 1] as const) {
    const px = dir < 0 ? xL : xL + wTot - 5;
    pxRect(ctx, px, yTop, 5, wallH, '#0b3332');
    pxRect(ctx, px + 1, yTop + 1, 3, wallH - 2, '#dbece8');
    pxRect(ctx, px + 2, yTop + 2, 1, wallH - 4, '#fbbf24');
  }

  // Smooth Classical Dentil Cornice & Balustrade Parapet (zero Gothic spikes!)
  pxRect(ctx, xL - 3, yTop - 3, wTot + 6, 5, '#0b3332');
  pxRect(ctx, xL - 2, yTop - 2, wTot + 4, 2, '#fde047');
  pxRect(ctx, xL + 2, yTop + 2, wTot - 4, 3, '#0f766e');
  for (let bx = xL + 2; bx < xL + wTot - 4; bx += 8) {
    pxRect(ctx, bx, yTop - 5, 5, 2, '#0b3332');
    pxRect(ctx, bx + 1, yTop - 4, 3, 2, '#fdfcf7');
  }

  if (archCount === 1) {
    const wx = Math.round(cx);
    const winW = Math.min(14, Math.max(8, wTot - 12));
    drawCelestialMarbleArch(ctx, wx, yTop + 8, winW, Math.max(16, wallH - 23), variant);
  } else if (archCount > 1) {
    const margin = Math.min(16, Math.max(9, Math.floor(wTot * 0.24)));
    const usable = Math.max(8, wTot - margin * 2);
    for (let i = 0; i < archCount; i++) {
      const frac = i / (archCount - 1);
      const wx = Math.round(xL + margin + frac * usable);
      drawCelestialMarbleArch(ctx, wx, yTop + 8, 12, Math.max(16, wallH - 23), variant);
    }
  }
}

/**
 * Floor-layer alabaster & jade-mint base of Skywind Aether Citadel (`worldY 432..576`):
 * directional SE grounding shadow over pale terrain, sunlit ivory colonnade plinth (`292px`),
 * Twin Mint-Jade Wind Pools, `88px` Fountain Staircase & 4 White-Marble Rose Urns.
 */
export function drawColossalZephyrCitadelBase(ctx: CanvasRenderingContext2D): void {
  const cx = (DIGI_ZEPHYR_CITADEL.x + DIGI_ZEPHYR_CITADEL.w / 2) * TILE_SIZE; // 1248px
  const baseY = (DIGI_ZEPHYR_CITADEL.y + DIGI_ZEPHYR_CITADEL.h) * TILE_SIZE; // 528px

  // 1. Directional SE Grounding Shadow (critical to anchor white-walled Skywind against light terrain!)
  const pxL = cx - 146;
  ctx.fillStyle = 'rgba(11, 51, 50, 0.30)';
  ctx.fillRect(pxL + 8, baseY + 10, 302, 16);
  ctx.fillRect(pxL + 292, baseY - 68, 12, 86);
  ctx.fillRect(cx - 42, baseY + 46, 98, 10);
  ctx.fillRect(cx + 46, baseY - 4, 8, 54);
  ctx.fillStyle = 'rgba(11, 51, 50, 0.26)';
  ctx.beginPath();
  ctx.ellipse(cx + 4, baseY + 8, 156, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(45, 212, 191, 0.16)';
  ctx.beginPath();
  ctx.ellipse(cx, baseY, 134, 28, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Stepped Alabaster-Marble & Jade-Gold Colonnade Plinth (`292px`)
  pxRect(ctx, pxL - 2, baseY - 76, 296, 92, '#0b3332');
  pxRect(ctx, pxL, baseY - 74, 292, 86, '#dbece8');
  pxRect(ctx, pxL + 4, baseY - 72, 284, 74, '#f0fdfa');
  pxRect(ctx, pxL + 8, baseY - 69, 276, 62, '#fdfcf7');
  pxRect(ctx, pxL + 12, baseY - 66, 268, 48, '#ccfbf1');
  for (let bx = pxL + 6; bx < pxL + 282; bx += 16) {
    pxRect(ctx, bx, baseY - 8, 13, 14, '#0b3332');
    pxRect(ctx, bx + 2, baseY - 6, 9, 10, '#0f766e');
    pxRect(ctx, bx + 4, baseY - 5, 5, 6, '#2dd4bf');
    pxRect(ctx, bx + 5, baseY - 4, 3, 3, '#ccfbf1');
  }
  pxRect(ctx, pxL + 4, baseY - 12, 96, 4, '#0f766e');
  pxRect(ctx, pxL + 5, baseY - 13, 94, 2, '#fdfcf7');
  pxRect(ctx, cx + 46, baseY - 12, 96, 4, '#0f766e');
  pxRect(ctx, cx + 47, baseY - 13, 94, 2, '#fdfcf7');

  // 3. Twin Inlaid Jade-Mint Wind Reflecting Pools (`cx ± 100, baseY - 9`)
  for (const dir of [-1, 1] as const) {
    const kx = cx + dir * 100;
    const ky = baseY - 9;
    pxRect(ctx, kx - 22, ky - 8, 44, 18, '#0b3332');
    pxRect(ctx, kx - 20, ky - 6, 40, 14, '#fdfcf7');
    pxRect(ctx, kx - 17, ky - 4, 34, 10, '#0d9488');
    pxRect(ctx, kx - 14, ky - 3, 28, 7, '#2dd4bf');
    pxRect(ctx, kx - 8, ky - 1, 14, 2, '#99f6e4');
    pxRect(ctx, kx - 2, ky - 2, 4, 1, '#ffffff');
  }

  // 4. Sweeping 88px-Wide Luminous Marble Fountain Staircase (`baseY - 6 .. baseY + 46`)
  pxRect(ctx, cx - 46, baseY - 8, 92, 56, '#0b3332');
  for (let s = 0; s < 6; s++) {
    const sy = baseY - 4 + s * 8;
    const sw = 84 + s * 2;
    pxRect(ctx, cx - sw / 2, sy, sw, 6, s % 2 === 0 ? '#dbece8' : '#f8fafc');
    pxRect(ctx, cx - sw / 2, sy, sw, 2, '#ffffff');
    pxRect(ctx, cx - sw / 2, sy + 6, sw, 2, '#94a3b8');
    const cascadeW = 20 + s * 2;
    pxRect(ctx, cx - cascadeW / 2, sy + 1, cascadeW, 4, '#0d9488');
    pxRect(ctx, cx - Math.round(cascadeW * 0.34), sy + 2, Math.round(cascadeW * 0.68), 3, '#2dd4bf');
    pxRect(ctx, cx - 4, sy + 2, 8, 2, '#ccfbf1');
  }
  ctx.fillStyle = 'rgba(20, 184, 166, 0.32)';
  ctx.beginPath();
  ctx.ellipse(cx, baseY + 52, 44, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(cx, baseY + 52, 44, 9, 0, 0, Math.PI * 2);
  ctx.stroke();
  pxRect(ctx, cx - 12, baseY + 49, 24, 3, '#99f6e4');
  pxRect(ctx, cx - 4, baseY + 47, 8, 5, '#ffffff');

  for (const dir of [-1, 1] as const) {
    const rx = dir < 0 ? cx - 45 : cx + 41;
    pxRect(ctx, rx, baseY - 8, 4, 52, '#0b3332');
    pxRect(ctx, rx + 1, baseY - 8, 2, 51, '#fbbf24');
  }

  drawCelestialRoseUrn(ctx, cx - 44, baseY - 2, 0.9);
  drawCelestialRoseUrn(ctx, cx + 44, baseY - 2, 0.9);
  drawCelestialRoseUrn(ctx, cx - 54, baseY + 42, 1.12);
  drawCelestialRoseUrn(ctx, cx + 54, baseY + 42, 1.12);

  // 5. Clean Carved Marble Foundation Plinth Skirt splicing `baseY - 32` down to stairs (`baseY - 6`)
  pxRect(ctx, pxL, baseY - 36, 292, 17, '#0b3332');
  pxRect(ctx, pxL + 3, baseY - 35, 286, 14, '#0f766e');
  pxRect(ctx, pxL + 6, baseY - 34, 280, 11, '#dbece8');
  pxRect(ctx, pxL + 6, baseY - 23, 280, 3, '#0b3332');
  pxRect(ctx, pxL + 6, baseY - 20, 280, 2, '#fbbf24');
  for (const offset of [-142, -116, -84, -64, -26, 22, 60, 80, 112, 138]) {
    pxRect(ctx, cx + offset, baseY - 36, 4, 18, '#0b3332');
    pxRect(ctx, cx + offset + 1, baseY - 35, 2, 16, '#fdfcf7');
  }
  // Radiant mint-aqua & ivory portal threshold leading onto top stair landing (`baseY - 6`)
  pxRect(ctx, cx - 22, baseY - 36, 44, 31, '#0b3332');
  pxRect(ctx, cx - 20, baseY - 35, 40, 29, '#0d9488');
  pxRect(ctx, cx - 16, baseY - 35, 32, 28, '#2dd4bf');
  pxRect(ctx, cx - 9, baseY - 35, 18, 27, '#99f6e4');
  pxRect(ctx, cx - 3, baseY - 35, 6, 26, '#ffffff');
  pxRect(ctx, cx - 22, baseY - 7, 44, 3, '#fde047');
}

/**
 * Cached 520x448px Colossal Skywind Aether Citadel overhead canvas:
 * Grand Classical Sky-Observatory Temple in Jade-Mint, Ivory Alabaster & Burnished Gold,
 * featuring Hemispherical Ribbed Observatory Domes, Semi-Circular Colonnade Arches,
 * Golden Armillary Sphere Crown, Wide Classical Temple Pediment, and Terrace Waterfalls!
 */
export function getColossalZephyrCitadelCanvas(): HTMLCanvasElement {
  if (cachedZephyrCitadelCanvas) return cachedZephyrCitadelCanvas;

  const c = document.createElement('canvas');
  c.width = ZEPHYR_W;
  c.height = ZEPHYR_H;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const cx = ZEPHYR_W / 2; // 260px

  // Layer 1: Sunlit Seafoam-Mint & Golden Celestial Halo
  drawZephyrSkyHalo(ctx, cx);

  // Layer 2: Far Open Colonnade Wing Pavilions (`cx ± 148`, `y = 342..448`) + Small Mint Cupolas & Waterfalls
  for (const dir of [-1, 1] as const) {
    const farX = cx + dir * 148;
    drawZephyrWallPanel(ctx, farX, 342, 17, 106, 1, 'lancet');
    drawZephyrRoyalDome(ctx, farX, 342, 16, 20);
    drawZephyrAstrolabeFinial(ctx, farX, 322, 4);
    const wfX = cx + dir * 156;
    pxRect(ctx, wfX - 3, 412, 6, 36, '#0d9488');
    pxRect(ctx, wfX - 2, 413, 4, 34, '#2dd4bf');
    pxRect(ctx, wfX - 1, 413, 2, 34, '#ccfbf1');
    pxRect(ctx, wfX - 4, 444, 8, 4, '#ffffff');
  }

  // Layer 3: Outer Observatory Rotundas (`cx ± 112`, `y = 296..448`) crowned with Broad Mint-Gold Domes
  for (const dir of [-1, 1] as const) {
    const rotX = cx + dir * 112;
    drawZephyrWallPanel(ctx, rotX, 336, 24, 112, 1, 'sanctuary');
    drawZephyrWallPanel(ctx, rotX, 296, 21, 40, 1, 'lancet');
    drawZephyrRoyalDome(ctx, rotX, 296, 24, 30);
    drawZephyrAstrolabeFinial(ctx, rotX, 266, 5);
  }

  // Layer 4: Connecting Mid-Center Open Sky Colonnade Gallery (`y = 250..342`) + Mint-Gold Banners
  drawZephyrWallPanel(ctx, cx, 250, 86, 92, 0);
  drawCelestialMarbleArch(ctx, cx - 48, 264, 16, 58, 'sanctuary');
  drawCelestialMarbleArch(ctx, cx + 48, 264, 16, 58, 'sanctuary');
  drawCelestialStarBanner(ctx, cx - 64, 256, 10, 46);
  drawCelestialStarBanner(ctx, cx + 64, 256, 10, 46);

  // Layer 5: Rounded Inner Colonnaded Drum Towers (`cx ± 76`, `y = 244..448`) + Matching Mint Mini-Domes
  for (const dir of [-1, 1] as const) {
    const inX = cx + dir * 76;
    drawZephyrWallPanel(ctx, inX, 326, 18, 122, 1, 'sanctuary');
    drawZephyrWallPanel(ctx, inX, 244, 16, 82, 1, 'lancet');
    drawZephyrRoyalDome(ctx, inX, 244, 18, 22);
    drawZephyrAstrolabeFinial(ctx, inX, 222, 4);
    drawCelestialStarBanner(ctx, cx + dir * 94, 344, 10, 50);
  }

  // Layer 6: Upper Observatory Rotunda Drum (`y = 178..254`, `halfW = 50`) & Colossal Jade-Mint Observatory Dome (`y = 122..178`)
  drawZephyrWallPanel(ctx, cx, 178, 50, 76, 0);
  drawCelestialMarbleArch(ctx, cx - 30, 188, 12, 48, 'lancet');
  drawCelestialMarbleArch(ctx, cx, 184, 22, 54, 'sanctuary');
  drawCelestialMarbleArch(ctx, cx + 30, 188, 12, 48, 'lancet');
  drawZephyrAstrolabeFinial(ctx, cx - 44, 176, 4);
  drawZephyrAstrolabeFinial(ctx, cx + 44, 176, 4);

  // Colossal Ribbed Jade-Mint Observatory Dome + Open Gilded Lantern Cupola + Golden Armillary Sphere Crown!
  drawZephyrRoyalDome(ctx, cx, 178, 48, 56);
  pxRect(ctx, cx - 9, 104, 18, 18, '#0b3332');
  pxRect(ctx, cx - 7, 105, 14, 16, '#fdfcf7');
  pxRect(ctx, cx - 4, 107, 8, 11, '#2dd4bf');
  pxRect(ctx, cx - 2, 108, 4, 9, '#ccfbf1');
  drawZephyrAstrolabeFinial(ctx, cx, 104, 9);

  // Layer 7: Foreground Classical Temple Portico (`y = 324..448`), Wide Pediment Cornice & Wind-Rose Medallion
  // Mid-gallery rounded observatory clerestory arch (`y = 256..298`)
  drawCelestialMarbleArch(ctx, cx, 256, 28, 40, 'sanctuary');

  // Foreground Grand Marble Nave (`y = 324..448`) + Semi-Circular Flanking Arches + Mint-Gold Banners
  drawZephyrWallPanel(ctx, cx, 324, 68, 124, 0);
  drawCelestialMarbleArch(ctx, cx - 54, 342, 14, 88, 'lancet');
  drawCelestialMarbleArch(ctx, cx + 54, 342, 14, 88, 'lancet');
  drawCelestialStarBanner(ctx, cx - 39, 336, 10, 66);
  drawCelestialStarBanner(ctx, cx + 39, 336, 10, 66);

  // Wide Low-Slope Classical Temple Pediment (`y = 298..326`, ±66px) replacing pointy Gothic gables!
  for (let row = 0; row <= 26; row++) {
    const hw = Math.max(4, Math.round(6 + row * 2.35));
    const gy = 298 + row;
    pxRect(ctx, cx - hw - 3, gy, hw * 2 + 6, 1, '#0b3332');
    pxRect(ctx, cx - hw - 1, gy, hw * 2 + 2, 1, row <= 2 || row >= 23 ? '#fbbf24' : '#fdfcf7');
    if (hw > 8) {
      pxRect(ctx, cx - hw + 4, gy, (hw - 4) * 2, 1, '#e6f4f1');
    }
  }
  // Central Jade-Mint & Gold Wind-Rose Wheel Medallion (`cx, 315`)
  stampPixelDisk(ctx, cx, 315, 9, '#0b3332');
  stampPixelDisk(ctx, cx, 315, 8, '#fbbf24');
  stampPixelDisk(ctx, cx, 315, 6, '#0f766e');
  pxRect(ctx, cx, 310, 1, 11, '#fde047');
  pxRect(ctx, cx - 5, 315, 11, 1, '#fde047');
  pxRect(ctx, cx - 1, 314, 3, 3, '#ccfbf1');

  // Broad Semi-Circular Mint-Aqua Aether Portal (`y = 344..448`)
  drawCelestialMarbleArch(ctx, cx, 344, 48, 104, 'portal');

  cachedZephyrCitadelCanvas = c;
  return c;
}

export const DIGI_ZEPHYR_CITADEL_WORLD_POS = {
  x: (DIGI_ZEPHYR_CITADEL.x + DIGI_ZEPHYR_CITADEL.w / 2) * TILE_SIZE - ZEPHYR_W / 2,
  y: (DIGI_ZEPHYR_CITADEL.y + DIGI_ZEPHYR_CITADEL.h) * TILE_SIZE - 32 - ZEPHYR_H,
  w: ZEPHYR_W,
  h: ZEPHYR_H,
} as const;

/**
 * Pure analytical hit-test (zero `getImageData`) checking whether an entity walking north of
 * Skywind Aether Citadel's ground splice (`worldY <= pos.y + pos.h`) is occluded by its hemispherical
 * observatory domes or classical wing colonnades so it turns translucent (`alpha = 0.38`).
 */
export function isPointOccludedByZephyrCitadel(
  worldX: number,
  worldY: number,
  boxHalfW = 12,
  boxH = 34
): boolean {
  const pos = DIGI_ZEPHYR_CITADEL_WORLD_POS;
  if (worldY > pos.y + pos.h) return false;
  if (
    worldX + boxHalfW < pos.x ||
    worldX - boxHalfW > pos.x + pos.w ||
    worldY < pos.y ||
    worldY - boxH > pos.y + pos.h
  ) {
    return false;
  }

  const cx = ZEPHYR_W / 2; // 260
  const sampleXs = [worldX - boxHalfW, worldX, worldX + boxHalfW];
  const sampleYs = [worldY - 4, worldY - Math.round(boxH * 0.52), worldY - boxH];

  for (const sy of sampleYs) {
    const ly = sy - pos.y;
    for (const sx of sampleXs) {
      const lx = sx - pos.x;

      if (ly >= 82 && ly <= 448) {
        const taper =
          ly <= 122 ? 18 : ly <= 178 ? 50 : ly <= 264 ? 92 : ly <= 340 ? 142 : 166;
        if (Math.abs(lx - cx) <= taper) {
          return true;
        }
      }
    }
  }
  return false;
}

function drawIronChainPillar(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  drawGroundShadow(ctx, x + 8, y + 13, 6, 3);
  // Dark forged-iron column pedestal & spiked ring collar
  pxRect(ctx, x + 4, y + 9, 8, 5, '#0f172a');
  pxRect(ctx, x + 5, y + 3, 6, 9, '#1e293b');
  pxRect(ctx, x + 6, y + 3, 2, 8, '#475569');
  pxRect(ctx, x + 3, y + 2, 10, 3, '#0f172a');
  pxRect(ctx, x + 4, y + 1, 8, 2, '#92400e');
  // Blazing coal bowl on pillar crown
  pxRect(ctx, x + 5, y - 2, 6, 4, '#ea580c');
  pxRect(ctx, x + 6, y - 4, 4, 4, '#f97316');
  pxRect(ctx, x + 7, y - 4, 2, 3, '#fef08a');
}

function drawWindFountain(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE; // 48
  const h = m.h * TILE_SIZE; // 48
  const cx = x + w / 2;
  const cy = y + h / 2 + 2;

  drawGroundShadow(ctx, cx, y + h - 4, 22, 9);
  // Circular tiered alabaster marble fountain rim (harmonized crisp dark slate-teal rim)
  stampPixelDisk(ctx, cx, cy, 21, '#0f172a');
  stampPixelDisk(ctx, cx, cy, 19, '#134e4a');
  stampPixelDisk(ctx, cx, cy, 17, '#e2e8f0');
  stampPixelDisk(ctx, cx, cy - 1, 15, '#ffffff');
  // Deep turquoise fountain basin water
  stampPixelDisk(ctx, cx, cy, 13, '#0284c7');
  stampPixelDisk(ctx, cx, cy, 10, '#38bdf8');
  stampPixelDisk(ctx, cx - 2, cy - 1, 6, '#99f6e4');
  // Carved alabaster & gold wing-spire nozzle centerpiece
  pxRect(ctx, cx - 4, cy - 7, 8, 10, '#cbd5e1');
  pxRect(ctx, cx - 3, cy - 9, 6, 10, '#f8fafc');
  pxRect(ctx, cx - 6, cy - 5, 12, 3, '#2dd4bf');
  pxRect(ctx, cx - 2, cy - 13, 4, 5, '#fbbf24');
  pxRect(ctx, cx - 1, cy - 15, 2, 3, '#e0f2fe');
}

function drawWarmFrostLantern(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  drawGroundShadow(ctx, x + 8, y + 13, 5, 3);
  // Wrought-iron post with snow cap & warm amber-gold lantern box (matches Frostspire windows)
  pxRect(ctx, x + 5, y + 11, 6, 3, '#0f172a');
  pxRect(ctx, x + 7, y + 1, 2, 11, '#1e293b');
  pxRect(ctx, x + 4, y - 5, 8, 7, '#0c2a4a');
  pxRect(ctx, x + 5, y - 4, 6, 5, '#f59e0b');
  pxRect(ctx, x + 6, y - 3, 4, 3, '#fef08a');
  pxRect(ctx, x + 3, y - 6, 10, 2, '#f8fafc');
}

/** Unified Celestia Sanctuary pixel-art cherry blossom tree matching Citadel sakura foliage. */
function drawCelestiaSakuraTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  seed: number
): void {
  const cx = x + 16;
  const by = y + 27;

  fillFinePixelEllipse(ctx, cx, by + 2, 12, 4.5, 'rgba(15, 23, 42, 0.24)');
  // Scattered fallen petals hugging tree roots
  pxRect(ctx, cx - 10, by + 1, 2, 1, '#fbcfe8');
  pxRect(ctx, cx + 6, by + 2, 2, 1, '#f472b6');
  pxRect(ctx, cx + 2, by + 3, 2, 1, '#fbcfe8');

  // Gnarled cherry-wood trunk & twin upper boughs
  pxRect(ctx, cx - 4, by - 2, 8, 3, '#431407');
  pxRect(ctx, cx - 3, by - 14, 6, 13, '#431407');
  pxRect(ctx, cx - 2, by - 13, 4, 12, '#78350f');
  pxRect(ctx, cx - 2, by - 12, 2, 9, '#92400e');
  pxRect(ctx, cx - 7, by - 16, 6, 2, '#431407');
  pxRect(ctx, cx + 2, by - 16, 6, 2, '#431407');

  // 5-lobe scalloped pixel blossom crown matching Celestia Citadel sakura clouds
  fillFineScallopedLeafLobe(ctx, cx - 8, by - 17, 7.5, 5.2, seed + 11, '#831843');
  fillFineScallopedLeafLobe(ctx, cx + 8, by - 17, 7.5, 5.2, seed + 23, '#831843');
  fillFineScallopedLeafLobe(ctx, cx, by - 21, 11.5, 7.2, seed + 37, '#9d174d');
  fillFineScallopedLeafLobe(ctx, cx - 5, by - 23, 8, 5.5, seed + 53, '#db2777');
  fillFineScallopedLeafLobe(ctx, cx + 5, by - 22, 7.5, 5.2, seed + 71, '#be185d');
  fillFineScallopedLeafLobe(ctx, cx - 1, by - 26, 8.5, 5.5, seed + 89, '#ec4899');
  fillFineScallopedLeafLobe(ctx, cx - 2, by - 24, 6.2, 4.2, seed + 107, '#f472b6');
  fillFineScallopedLeafLobe(ctx, cx - 3, by - 26, 4.2, 3.0, seed + 131, '#fbcfe8');

  for (const [pxOff, pyOff, col] of [
    [-6, -28, '#fff1f2'],
    [-2, -29, '#fff1f2'],
    [2, -27, '#fbcfe8'],
    [-9, -21, '#fbcfe8'],
    [6, -23, '#f9a8d4'],
    [-5, -18, '#f9a8d4'],
    [8, -18, '#f472b6'],
  ] as const) {
    pxRect(ctx, cx + pxOff, by + pyOff, 2, 1, col);
  }
}

function drawKoiPond(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE; // 48
  const h = m.h * TILE_SIZE; // 32
  const cx = x + w / 2;
  const cy = y + h / 2 + 1;

  // 3/4-Perspective Kyoto Mossy-Boulder Sanctuary Koi Pond
  fillFinePixelEllipse(ctx, cx, cy + 3, 23, 12.2, 'rgba(15, 23, 42, 0.24)');
  for (let dy = 3; dy >= 0; dy--) {
    fillFinePixelEllipse(ctx, cx, cy + dy, 22, 11.4, '#292524');
  }
  for (let dy = 2; dy >= 1; dy--) {
    fillFinePixelEllipse(ctx, cx, cy + dy, 21, 10.6, '#57534e');
  }
  fillFinePixelEllipse(ctx, cx, cy, 21, 10.6, '#78716c');
  fillFinePixelEllipse(ctx, cx - 1, cy - 0.5, 20, 9.8, '#a8a29e');

  // Layered crystal-blue pond water with northern rim shadow
  fillFinePixelEllipse(ctx, cx, cy, 17.5, 8.2, '#0c4a6e');
  fillFinePixelEllipse(ctx, cx, cy + 0.5, 16.8, 7.6, '#0369a1');
  fillFinePixelEllipse(ctx, cx - 0.5, cy + 0.6, 13.8, 6.0, '#0284c7');
  fillFinePixelEllipse(ctx, cx - 1, cy + 0.7, 9.5, 3.8, '#38bdf8');
  pxRect(ctx, cx - 9, cy + 4, 8, 1, '#bae6fd');

  // Natural mossy rim boulders + NW bamboo shishi-odoshi spring spout
  for (const [bx, by, rw, rh] of [
    [cx - 19, cy - 4, 7, 5],
    [cx + 13, cy - 5, 6, 5],
    [cx + 14, cy + 4, 7, 5],
    [cx - 17, cy + 4, 6, 5],
  ] as const) {
    pxRect(ctx, bx, by, rw, rh, '#44403c');
    pxRect(ctx, bx + 1, by + 1, rw - 2, rh - 2, '#78716c');
    pxRect(ctx, bx + 1, by, rw - 3, 2, '#22c55e');
    pxRect(ctx, bx + 2, by, 2, 1, '#4ade80');
  }
  pxRect(ctx, cx - 16, cy - 6, 3, 5, '#65a30d');
  pxRect(ctx, cx - 14, cy - 3, 6, 2, '#ca8a04');
  pxRect(ctx, cx - 9, cy - 2, 2, 3, '#7dd3fc');

  // Visible swimming Koi silhouettes + emerald lily pads & sakura lotuses
  pxRect(ctx, cx - 4, cy + 2, 5, 2, '#ea580c');
  pxRect(ctx, cx - 2, cy + 2, 2, 1, '#fef08a');
  pxRect(ctx, cx + 3, cy - 3, 4, 2, '#f8fafc');
  pxRect(ctx, cx + 5, cy - 3, 1, 1, '#ef4444');
  for (const [lx, ly, flower] of [
    [cx - 9, cy - 2, true],
    [cx + 8, cy + 2, false],
    [cx + 1, cy + 4, true],
  ] as const) {
    fillFinePixelEllipse(ctx, lx, ly, 2.8, 1.5, '#15803d');
    pxRect(ctx, lx - 1, ly - 1, 2, 1, '#4ade80');
    if (flower) {
      pxRect(ctx, lx - 1, ly - 2, 3, 2, '#fbcfe8');
      pxRect(ctx, lx, ly - 1, 1, 1, '#f43f5e');
    }
  }
}

/** Draws the 4x3 Sakura Cedar Hot-Spring Onsen overlooking the eastern coral coast. */
function drawSakuraOnsen(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE; // 64
  const h = m.h * TILE_SIZE; // 48
  const cx = x + w / 2;
  const cy = y + h / 2 + 2;

  drawGroundShadow(ctx, cx, y + h - 3, 28, 8);
  // Warm cedar plank deck with 3px shaded front plank riser & bamboo privacy fence
  pxRect(ctx, x + 2, y + 8, w - 4, h - 10, '#3b1a06');
  pxRect(ctx, x + 4, y + 10, w - 8, h - 15, '#78350f');
  pxRect(ctx, x + 5, y + 11, w - 10, h - 17, '#b45309');
  pxRect(ctx, x + 4, y + h - 7, w - 8, 4, '#5c280a');
  // Bamboo privacy screen & crimson-gold noren banner on north rim
  pxRect(ctx, x + 4, y + 2, w - 8, 12, '#365314');
  pxRect(ctx, x + 6, y + 3, w - 12, 9, '#a3e635');
  for (let px = x + 8; px < x + w - 8; px += 4) {
    pxRect(ctx, px, y + 3, 1, 9, '#65a30d');
  }
  pxRect(ctx, cx - 10, y + 4, 20, 6, '#991b1b');
  pxRect(ctx, cx - 8, y + 5, 16, 4, '#fde047');
  // Blossoming sakura branch peeking over NW screen
  pxRect(ctx, x + 4, y + 3, 11, 5, '#db2777');
  pxRect(ctx, x + 6, y + 2, 7, 4, '#f9a8d4');
  pxRect(ctx, x + 8, y + 2, 3, 2, '#fff1f2');

  // 3/4 Natural mossy stone-rimmed geothermal turquoise bath
  fillFinePixelEllipse(ctx, cx, cy + 3, 24, 14, '#1e293b');
  fillFinePixelEllipse(ctx, cx, cy + 2.5, 22.5, 12.5, '#57534e');
  fillFinePixelEllipse(ctx, cx, cy + 2, 20.5, 11.2, '#a8a29e');
  fillFinePixelEllipse(ctx, cx, cy + 2.8, 18, 9.4, '#0f766e');
  fillFinePixelEllipse(ctx, cx - 0.5, cy + 2.4, 14.8, 7.6, '#2dd4bf');
  fillFinePixelEllipse(ctx, cx - 3.5, cy + 0.5, 8.2, 3.8, '#99f6e4');

  // Bamboo shishi-odoshi water spout on NW rock lip + mossy accent boulders
  pxRect(ctx, x + 9, y + 12, 8, 6, '#57534e');
  pxRect(ctx, x + 10, y + 12, 6, 3, '#4ade80');
  pxRect(ctx, x + 14, y + 11, 3, 5, '#ca8a04');
  pxRect(ctx, x + 15, y + 14, 6, 2, '#facc15');
  pxRect(ctx, x + w - 16, cy + 5, 7, 5, '#57534e');
  pxRect(ctx, x + w - 15, cy + 5, 5, 2, '#4ade80');
  // Floating wooden bath tub & pink sakura blossom petals
  pxRect(ctx, cx + 10, cy + 4, 5, 4, '#d97706');
  pxRect(ctx, cx + 11, cy + 5, 3, 2, '#fef08a');
  pxRect(ctx, cx - 10, cy + 4, 2, 2, '#fbcfe8');
  pxRect(ctx, cx + 2, cy - 3, 2, 2, '#f9a8d4');
  pxRect(ctx, cx - 3, cy + 6, 2, 2, '#fbcfe8');
  // Warm wooden entrance step on south deck
  pxRect(ctx, cx - 10, y + h - 5, 20, 4, '#451a03');
  pxRect(ctx, cx - 8, y + h - 4, 16, 2, '#d97706');
}

/** Draws the 2x2 Chozuya Shinto Purification Water Pavilion. */
function drawChozuyaBasin(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE; // 32
  const h = m.h * TILE_SIZE; // 32
  const cx = x + w / 2;

  drawGroundShadow(ctx, cx, y + h - 3, 14, 5);
  // Carved mossy granite stone trough & azure spring water
  pxRect(ctx, x + 4, y + 17, 24, 12, '#44403c');
  pxRect(ctx, x + 5, y + 18, 22, 10, '#a8a29e');
  pxRect(ctx, x + 7, y + 19, 18, 6, '#0284c7');
  pxRect(ctx, x + 8, y + 20, 16, 4, '#67e8f9');
  // Bamboo water pipe & resting bamboo hishaku ladle
  pxRect(ctx, x + 5, y + 15, 7, 3, '#65a30d');
  pxRect(ctx, x + 13, y + 18, 8, 2, '#ca8a04');
  pxRect(ctx, x + 20, y + 17, 3, 3, '#facc15');
  // 4 crimson cedar pillars supporting miniature curved jade-tiled gable roof
  for (const px of [x + 3, x + w - 6]) {
    pxRect(ctx, px, y + 8, 3, 19, '#7f1d1d');
    pxRect(ctx, px + 1, y + 8, 1, 18, '#dc2626');
  }
  pxRect(ctx, x + 1, y + 7, w - 2, 4, '#064e3b');
  pxRect(ctx, x + 2, y + 4, w - 4, 4, '#0f766e');
  pxRect(ctx, x + 4, y + 2, w - 8, 3, '#14b8a6');
  pxRect(ctx, x + 6, y + 1, w - 12, 2, '#99f6e4');
  pxRect(ctx, x + 8, y + 1, w - 16, 2, '#f59e0b');
}

/** Draws the 2x1 Ema Wish-Plaque Shrine Board along the western shrine avenue. */
function drawEmaBoard(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  drawGroundShadow(ctx, x + 16, y + 14, 14, 3);
  // Cedar support posts & pitched shingle roof
  pxRect(ctx, x + 3, y + 4, 3, 11, '#78350f');
  pxRect(ctx, x + 26, y + 4, 3, 11, '#78350f');
  pxRect(ctx, x + 4, y + 4, 24, 9, '#451a03');
  pxRect(ctx, x + 5, y + 5, 22, 7, '#92400e');
  pxRect(ctx, x + 1, y + 1, 30, 4, '#0f766e');
  pxRect(ctx, x + 2, y, 28, 2, '#2dd4bf');
  // Rows of colorful hanging wooden Ema wish plaques & crimson cords
  const plaqueCols = ['#fef3c7', '#fbcfe8', '#fde047', '#bae6fd', '#fed7aa'];
  for (let i = 0; i < 5; i++) {
    const ex = x + 6 + i * 4;
    pxRect(ctx, ex + 1, y + 5, 1, 2, '#dc2626');
    pxRect(ctx, ex, y + 7, 3, 4, plaqueCols[i]);
  }
}

/** Draws the 3x2 Karesansui Raked-Gravel Zen Rock Garden south of Celestia Citadel stairs. */
function drawZenRockGarden(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE; // 48
  const h = m.h * TILE_SIZE; // 32

  drawGroundShadow(ctx, x + w / 2, y + h - 1, w * 0.48, 5);
  // 3/4-Perspective Sculpted Dark-Cedar Border Frame + 3px Front Timber Riser & Corner Brackets
  pxRect(ctx, x + 1, y + 2, w - 2, h - 3, '#3b1f0d');
  pxRect(ctx, x + 2, y + 3, w - 4, h - 5, '#5c3a21');
  pxRect(ctx, x + 2, y + 2, w - 4, 2, '#854d27');
  pxRect(ctx, x + 2, y + h - 4, w - 4, 3, '#451a03');
  pxRect(ctx, x + 2, y + 2, 3, 3, '#d97706');
  pxRect(ctx, x + w - 5, y + 2, 3, 3, '#d97706');

  // Pale ivory karesansui sand bed with sinusoidal wave grooves & stone ripple ellipses
  pxRect(ctx, x + 4, y + 5, w - 8, h - 10, '#f8f5eb');
  pxRect(ctx, x + 5, y + 6, w - 10, h - 12, '#ebe4d2');
  for (let gx = x + 6; gx < x + w - 6; gx++) {
    const waveOff = Math.round(Math.sin((gx - x) * 0.36));
    pxRect(ctx, gx, y + 9 + waveOff, 1, 1, '#d4cab2');
    pxRect(ctx, gx, y + 15 - waveOff, 1, 1, '#d4cab2');
    pxRect(ctx, gx, y + 21 + waveOff, 1, 1, '#d4cab2');
  }

  // 3 Layered Mossy Granite Meditation Boulders + concentric pixel sand rings
  const stones = [
    [x + 14, y + 17, 5, 3.2],
    [x + 28, y + 14, 6, 3.8],
    [x + 36, y + 21, 4.5, 2.8],
  ] as const;
  for (const [scx, scy, rx, ry] of stones) {
    fillFinePixelEllipse(ctx, scx, scy + 1, rx + 2.4, ry + 1.8, '#cbbba0');
    fillFinePixelEllipse(ctx, scx, scy + 1, rx + 1.4, ry + 1.0, '#f8f5eb');
    fillFinePixelEllipse(ctx, scx, scy, rx + 0.6, ry + 0.6, '#292524');
    fillFinePixelEllipse(ctx, scx, scy - 0.5, rx, ry, '#57534e');
    fillFinePixelEllipse(ctx, scx - 1, scy - 1.2, rx * 0.65, ry * 0.65, '#a8a29e');
    pxRect(ctx, Math.round(scx - rx * 0.5), Math.round(scy + 0.5), 4, 2, '#15803d');
    pxRect(ctx, Math.round(scx - rx * 0.3), Math.round(scy + 0.5), 2, 1, '#4ade80');
  }

  // NW Corner Miniature Yukimi-Doro Stone Lantern & NE Crimson-Maple Bonsai Accent
  pxRect(ctx, x + 5, y + 1, 5, 6, '#475569');
  pxRect(ctx, x + 4, y, 7, 2, '#cbd5e1');
  pxRect(ctx, x + 6, y + 3, 3, 2, '#fef08a');
  pxRect(ctx, x + w - 9, y + 3, 2, 4, '#431407');
  fillFinePixelEllipse(ctx, x + w - 8, y + 2, 3.5, 2.5, '#db2777');
  pxRect(ctx, x + w - 9, y, 3, 2, '#fbcfe8');
}

/** Draws the 4x3 Arctic Geothermal Glacier Hot Spring in NW Freezeland. */
function drawGlacialHotspring(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE; // 64
  const h = m.h * TILE_SIZE; // 48
  const cx = x + w / 2;
  const cy = y + h / 2 + 2;

  drawGroundShadow(ctx, cx, y + h - 3, 28, 8);
  // Snow-dusted basalt-granite boulder basin rim
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  // Carved polar slate stone rim (harmonized mineral outline)
  ctx.fillStyle = '#081c36';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 1, 28, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1e3a5f';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 1, 26, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#64748b';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 1, 24, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  // Steaming glowing turquoise thermal pool
  ctx.fillStyle = '#0369a1';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 2, 20, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#06b6d4';
  ctx.beginPath();
  ctx.ellipse(cx - 1, cy + 1, 17, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#67e8f9';
  ctx.beginPath();
  ctx.ellipse(cx - 4, cy - 1, 10, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Banked snowdrifts & warm mossy boulders framing spring
  for (const [rx, ry, rw, rh] of [
    [x + 6, y + 7, 12, 9],
    [x + 44, y + 6, 13, 9],
    [x + 4, y + 26, 9, 8],
    [x + 50, y + 27, 9, 8],
  ] as const) {
    pxRect(ctx, rx, ry, rw, rh, '#334155');
    pxRect(ctx, rx + 1, ry + 1, rw - 2, rh - 2, '#94a3b8');
    pxRect(ctx, rx + 2, ry, rw - 4, 3, '#ffffff');
    pxRect(ctx, rx + 2, ry + rh - 3, 5, 2, '#22c55e');
  }
  // Warm wooden cedar entry step & glowing Nordic bath lantern
  pxRect(ctx, cx - 9, y + h - 7, 18, 5, '#78350f');
  pxRect(ctx, cx - 7, y + h - 6, 14, 3, '#d97706');
  pxRect(ctx, x + 22, y + 5, 4, 9, '#78350f');
  pxRect(ctx, x + 21, y + 2, 6, 4, '#fbbf24');
  pxRect(ctx, x + 22, y + 3, 4, 2, '#fef08a');
}

/** Draws the 3x2 Polar Explorer Igloo with glowing hearth entryway & expedition pennant. */
function drawPolarIgloo(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE; // 48
  const h = m.h * TILE_SIZE; // 32
  const cx = x + w / 2;

  drawGroundShadow(ctx, cx, y + h - 2, 21, 6);
  // Domed snow-block igloo silhouette
  pxRect(ctx, x + 5, y + 12, w - 10, 17, '#0c2a4a');
  pxRect(ctx, x + 6, y + 9, w - 12, 19, '#bae6fd');
  pxRect(ctx, x + 8, y + 6, w - 16, 21, '#e0f2fe');
  pxRect(ctx, x + 12, y + 3, w - 24, 18, '#ffffff');
  // Crisp horizontal ice-block seam courses
  pxRect(ctx, x + 8, y + 11, w - 16, 1, '#93c5fd');
  pxRect(ctx, x + 7, y + 16, w - 14, 1, '#93c5fd');
  pxRect(ctx, x + 6, y + 21, w - 12, 1, '#7dd3fc');
  // Protruding snow tunnel entryway glowing cozy warm hearth amber inside
  pxRect(ctx, cx - 9, y + 15, 18, 15, '#7dd3fc');
  pxRect(ctx, cx - 8, y + 13, 16, 4, '#ffffff');
  pxRect(ctx, cx - 6, y + 17, 12, 12, '#081c36');
  pxRect(ctx, cx - 4, y + 19, 8, 9, '#f59e0b');
  pxRect(ctx, cx - 2, y + 21, 4, 6, '#fef08a');
  // Expedition flagstaff rising beside dome
  pxRect(ctx, x + w - 8, y + 1, 2, 15, '#78350f');
  pxRect(ctx, x + w - 6, y + 2, 7, 4, '#0284c7');
  pxRect(ctx, x + w - 5, y + 3, 4, 2, '#fde047');
}

/** Draws the 3x2 Aurora Star-Compass Sundial South of Frostspire Staircase. */
function drawAuroraSundial(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE; // 48
  const h = m.h * TILE_SIZE; // 32
  const cx = x + w / 2;
  const cy = y + h / 2 + 1;

  drawGroundShadow(ctx, cx, cy + 3, 21, 8);
  // Circular carved frost-marble compass rose ring (uniform dark sapphire rim)
  stampPixelDisk(ctx, cx, cy, 19, '#081c36');
  stampPixelDisk(ctx, cx, cy, 17, '#0c2a4a');
  stampPixelDisk(ctx, cx, cy, 15, '#93c5fd');
  stampPixelDisk(ctx, cx, cy, 12, '#e0f2fe');
  stampPixelDisk(ctx, cx, cy, 8, '#0369a1');
  // 8 gilded cardinal compass star inlays
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const gx = Math.round(cx + Math.cos(a) * 12);
    const gy = Math.round(cy + Math.sin(a) * 10);
    pxRect(ctx, gx - 1, gy - 1, 2, 2, i % 2 === 0 ? '#fde047' : '#ffffff');
  }
  // Radiant faceted crystal gnomon shard rising at center
  pxRect(ctx, cx - 3, cy - 8, 6, 11, '#0c2a4a');
  pxRect(ctx, cx - 2, cy - 11, 4, 13, '#38bdf8');
  pxRect(ctx, cx - 1, cy - 13, 2, 13, '#e0f2fe');
  pxRect(ctx, cx - 1, cy - 10, 2, 4, '#e879f9');
}

/** Draws a cheerful 1x1 Frost Snowman with crisp polar outline, crimson knit scarf & winter cap. */
function drawFrostSnowman(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  drawGroundShadow(ctx, x + 8, y + 14, 6, 2);
  // Crisp sapphire-blue pixel outline so snowballs pop cleanly against white snow
  pxRect(ctx, x + 3, y + 7, 10, 7, '#0c2a4a');
  pxRect(ctx, x + 4, y + 1, 8, 7, '#0c2a4a');
  // Lower & upper snowballs with cool shadow curve
  pxRect(ctx, x + 4, y + 8, 8, 5, '#93c5fd');
  pxRect(ctx, x + 5, y + 8, 6, 4, '#ffffff');
  pxRect(ctx, x + 5, y + 2, 6, 5, '#bae6fd');
  pxRect(ctx, x + 6, y + 2, 4, 4, '#ffffff');
  // Crimson knit scarf & twig arms
  pxRect(ctx, x + 4, y + 6, 8, 2, '#dc2626');
  pxRect(ctx, x + 9, y + 8, 2, 3, '#ef4444');
  pxRect(ctx, x + 2, y + 9, 2, 1, '#78350f');
  pxRect(ctx, x + 12, y + 9, 2, 1, '#78350f');
  // Coal eyes, carrot nose & cozy sapphire winter cap
  pxRect(ctx, x + 6, y + 3, 1, 1, '#0f172a');
  pxRect(ctx, x + 9, y + 3, 1, 1, '#0f172a');
  pxRect(ctx, x + 7, y + 4, 3, 1, '#f97316');
  pxRect(ctx, x + 5, y, 6, 2, '#0284c7');
  pxRect(ctx, x + 7, y - 1, 2, 1, '#fef08a');
}

/** Draws the 4x3 Active Volcanic Magma Caldera Pool on Mount Infinity NE plateau. */
function drawMagmaCalderaPool(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE; // 64
  const h = m.h * TILE_SIZE; // 48
  const cx = x + w / 2;
  const cy = y + h / 2 + 2;

  drawGroundShadow(ctx, cx, y + h - 3, 28, 8);
  // Dark charred basalt caldera rim
  ctx.fillStyle = '#090606';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 1, 27, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#422925';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 1, 24, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  // Blazing crimson-orange-gold bubbling lava pit
  ctx.fillStyle = '#991b1b';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 2, 19, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ea580c';
  ctx.beginPath();
  ctx.ellipse(cx - 1, cy + 1, 16, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 11, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.ellipse(cx - 2, cy - 1, 5, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  // Perimeter obsidian crag boulders glowing hot beneath
  for (const [rx, ry, rw, rh] of [
    [x + 6, y + 6, 11, 8],
    [x + 46, y + 7, 12, 8],
    [x + 5, y + 26, 9, 8],
    [x + 49, y + 27, 9, 8],
  ] as const) {
    pxRect(ctx, rx, ry, rw, rh, '#1c100d');
    pxRect(ctx, rx + 2, ry + 1, rw - 4, rh - 4, '#57362e');
    pxRect(ctx, rx + 2, ry + rh - 2, rw - 4, 1, '#f97316');
  }
}

/** Draws the 3x2 Ancient Dragon-Skull Relic Altar in NW Mount Infinity. */
function drawDragonSkullAltar(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE; // 48
  const h = m.h * TILE_SIZE; // 32
  const cx = x + w / 2;

  drawGroundShadow(ctx, cx, y + h - 2, 21, 6);
  // Carved dark obsidian dais & blazing bronze trim
  pxRect(ctx, x + 5, y + 17, w - 10, 12, '#090606');
  pxRect(ctx, x + 7, y + 18, w - 14, 9, '#422925');
  pxRect(ctx, x + 9, y + 19, w - 18, 3, '#d97706');
  // Giant horned bleached-ivory Dragon Skull monument
  pxRect(ctx, cx - 10, y + 6, 20, 14, '#78716c');
  pxRect(ctx, cx - 8, y + 4, 16, 14, '#e7e5e4');
  pxRect(ctx, cx - 6, y + 3, 12, 8, '#fafaf9');
  // Sweeping dragon skull horns
  pxRect(ctx, cx - 14, y + 2, 6, 6, '#a8a29e');
  pxRect(ctx, cx - 16, y, 4, 4, '#d6d3d1');
  pxRect(ctx, cx + 8, y + 2, 6, 6, '#a8a29e');
  pxRect(ctx, cx + 12, y, 4, 4, '#d6d3d1');
  // Glowing amber-crimson eye sockets & carved fangs
  pxRect(ctx, cx - 5, y + 10, 3, 3, '#090606');
  pxRect(ctx, cx - 4, y + 11, 2, 2, '#f97316');
  pxRect(ctx, cx + 2, y + 10, 3, 3, '#090606');
  pxRect(ctx, cx + 3, y + 11, 2, 2, '#f97316');
  pxRect(ctx, cx - 4, y + 15, 2, 3, '#ffffff');
  pxRect(ctx, cx + 2, y + 15, 2, 3, '#ffffff');
}

/** Draws the 3x2 Obsidian Flame Trial Crucible south-west of Obsidian Citadel. */
function drawFlameTrialCrucible(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE; // 48
  const h = m.h * TILE_SIZE; // 32
  const cx = x + w / 2;
  const cy = y + h / 2 + 1;

  drawGroundShadow(ctx, cx, cy + 3, 21, 8);
  // Circular forged-basalt trial platform inlaid with ember rune markers
  stampPixelDisk(ctx, cx, cy, 18, '#090606');
  stampPixelDisk(ctx, cx, cy, 16, '#422925');
  stampPixelDisk(ctx, cx, cy, 13, '#1c100d');
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    pxRect(ctx, Math.round(cx + Math.cos(a) * 12) - 1, Math.round(cy + Math.sin(a) * 9) - 1, 2, 2, i % 2 === 0 ? '#f97316' : '#fde047');
  }
  // Central bronze war-trial crucible & blazing flame spire
  pxRect(ctx, cx - 6, cy - 3, 12, 8, '#090606');
  pxRect(ctx, cx - 5, cy - 2, 10, 6, '#b45309');
  pxRect(ctx, cx - 4, cy - 8, 8, 7, '#ea580c');
  pxRect(ctx, cx - 2, cy - 11, 4, 7, '#fef08a');
}

/** Draws a 2x2 Gnarled Volcanic Ember Deadwood Tree with glowing amber blossom sparks. */
function drawEmberDeadwood(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const cx = x + 16;

  drawGroundShadow(ctx, cx, y + 29, 10, 3);
  // Twisted dark obsidian-charcoal trunk & gnarled spreading boughs
  pxRect(ctx, cx - 4, y + 20, 8, 10, '#120806');
  pxRect(ctx, cx - 3, y + 12, 6, 17, '#271a18');
  pxRect(ctx, cx - 1, y + 13, 2, 15, '#57362e');
  pxRect(ctx, cx - 10, y + 7, 9, 4, '#271a18');
  pxRect(ctx, cx + 2, y + 8, 9, 4, '#271a18');
  pxRect(ctx, cx - 12, y + 4, 5, 5, '#38231e');
  pxRect(ctx, cx + 8, y + 5, 5, 5, '#38231e');
  // Glowing ember blossom motes clinging to charred branches
  pxRect(ctx, cx - 12, y + 3, 4, 3, '#ea580c');
  pxRect(ctx, cx - 11, y + 3, 2, 2, '#fef08a');
  pxRect(ctx, cx - 2, y + 6, 4, 3, '#f97316');
  pxRect(ctx, cx - 1, y + 6, 2, 2, '#fde047');
  pxRect(ctx, cx + 9, y + 4, 4, 3, '#ea580c');
  pxRect(ctx, cx + 10, y + 4, 2, 2, '#fef08a');
}

/** Draws the 4x3 Alabaster Sky-Observatory with rotating turquoise dome & brass telescope. */
function drawSkyObservatory(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE; // 64
  const h = m.h * TILE_SIZE; // 48
  const cx = x + w / 2;

  drawGroundShadow(ctx, cx, y + h - 3, 26, 7);
  // Alabaster rotunda plinth & drum wall
  pxRect(ctx, x + 6, y + h - 14, w - 12, 11, '#134e4a');
  pxRect(ctx, x + 8, y + h - 13, w - 16, 8, '#cbd5e1');
  pxRect(ctx, x + 10, y + 17, w - 20, h - 27, '#134e4a');
  pxRect(ctx, x + 12, y + 18, w - 24, h - 29, '#f1f5f9');
  pxRect(ctx, x + 15, y + 19, w - 30, h - 31, '#fefce8');
  // Arched brass observatory doorway + sky window
  pxRect(ctx, cx - 6, y + h - 18, 12, 12, '#134e4a');
  pxRect(ctx, cx - 4, y + h - 16, 8, 10, '#0f766e');
  pxRect(ctx, cx - 2, y + h - 14, 4, 6, '#5eead4');
  // Ribbed turquoise-gold celestial observatory dome & brass telescope barrel
  pxRect(ctx, x + 10, y + 11, w - 20, 8, '#0f766e');
  pxRect(ctx, x + 13, y + 6, w - 26, 7, '#14b8a6');
  pxRect(ctx, x + 18, y + 2, w - 36, 5, '#5eead4');
  pxRect(ctx, x + 22, y + 1, w - 44, 2, '#fbbf24');
  // Brass telescope angled skyward upper-right
  pxRect(ctx, cx + 6, y + 3, 14, 4, '#78350f');
  pxRect(ctx, cx + 7, y + 4, 12, 2, '#fbbf24');
  pxRect(ctx, cx + 17, y + 2, 4, 4, '#67e8f9');
}

/** Draws the 3x2 Aeolian Wind-Harp Archway strung with golden harmonic harp strings. */
function drawAeolianHarpArch(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE; // 48
  const h = m.h * TILE_SIZE; // 32
  const cx = x + w / 2;

  drawGroundShadow(ctx, cx, y + h - 2, 19, 5);
  // Carved ivory marble plinth
  pxRect(ctx, x + 5, y + h - 8, w - 10, 6, '#134e4a');
  pxRect(ctx, x + 7, y + h - 7, w - 14, 4, '#e2e8f0');
  // Sculpted graceful lyre/harp columns & winged top crest
  pxRect(ctx, x + 8, y + 6, 4, h - 13, '#134e4a');
  pxRect(ctx, x + 9, y + 6, 2, h - 13, '#fefce8');
  pxRect(ctx, x + w - 12, y + 6, 4, h - 13, '#134e4a');
  pxRect(ctx, x + w - 11, y + 6, 2, h - 13, '#fefce8');
  pxRect(ctx, x + 6, y + 3, w - 12, 4, '#0f766e');
  pxRect(ctx, x + 8, y + 4, w - 16, 2, '#fbbf24');
  // Shimmering vertical golden harp cords
  for (let hx = x + 15; hx <= x + w - 15; hx += 3) {
    pxRect(ctx, hx, y + 7, 1, h - 15, hx % 2 === 0 ? '#fde047' : '#5eead4');
  }
}

/** Draws the 3x2 Zephyr Wind-Rose Compass Plaza South of Skywind Staircase. */
function drawWindCompassPad(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE; // 48
  const h = m.h * TILE_SIZE; // 32
  const cx = x + w / 2;
  const cy = y + h / 2 + 1;

  drawGroundShadow(ctx, cx, cy + 3, 21, 8);
  stampPixelDisk(ctx, cx, cy, 19, '#0f172a');
  stampPixelDisk(ctx, cx, cy, 17, '#134e4a');
  stampPixelDisk(ctx, cx, cy, 15, '#cbd5e1');
  stampPixelDisk(ctx, cx, cy, 12, '#fefce8');
  stampPixelDisk(ctx, cx, cy, 8, '#0f766e');
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    pxRect(
      ctx,
      Math.round(cx + Math.cos(a) * 12) - 1,
      Math.round(cy + Math.sin(a) * 10) - 1,
      2,
      2,
      i % 2 === 0 ? '#fbbf24' : '#2dd4bf'
    );
  }
  // Central golden miniature wind-vane needle spire
  pxRect(ctx, cx - 2, cy - 11, 4, 13, '#134e4a');
  pxRect(ctx, cx - 1, cy - 12, 2, 13, '#fde047');
  pxRect(ctx, cx + 1, cy - 11, 6, 3, '#2dd4bf');
}

/** Draws the 3x2 Sunlit Sky-Terrace Picnic Patio with turquoise sun parasol. */
function drawWindPicnicTerrace(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE; // 48
  const h = m.h * TILE_SIZE; // 32
  const cx = x + w / 2;

  // Warm ivory patio tile deck & wooden benches
  pxRect(ctx, x + 2, y + 6, w - 4, h - 8, '#134e4a');
  pxRect(ctx, x + 4, y + 8, w - 8, h - 12, '#e2e8f0');
  pxRect(ctx, x + 6, y + 10, w - 12, h - 16, '#fefce8');
  // Side wooden picnic benches
  pxRect(ctx, x + 7, y + 15, 7, 10, '#78350f');
  pxRect(ctx, x + 8, y + 16, 5, 8, '#d97706');
  pxRect(ctx, x + w - 14, y + 15, 7, 10, '#78350f');
  pxRect(ctx, x + w - 13, y + 16, 5, 8, '#d97706');
  // Striped turquoise-and-cream sun parasol shading round café table
  pxRect(ctx, cx - 1, y + 12, 2, 12, '#78350f');
  pxRect(ctx, cx - 11, y + 4, 22, 8, '#0f766e');
  pxRect(ctx, cx - 9, y + 2, 18, 8, '#2dd4bf');
  pxRect(ctx, cx - 5, y + 2, 4, 8, '#fefce8');
  pxRect(ctx, cx + 3, y + 2, 4, 8, '#fefce8');
  pxRect(ctx, cx - 2, y + 1, 4, 2, '#fbbf24');
}

/**
 * Carved ancient ground teleportation seal circles tucked quietly north behind each
 * Elemental Citadel (`worldY` strictly clear behind the north steps), linking to each corner islet.
 */
/**
 * Carved octagonal Elemental Runic Waystone Pads placed at visible coastal headlands
 * behind/beside each Biome, with a directional chevron pointing toward its offshore Corner Islet.
 */
export function drawDigiSecretWarpCircles(ctx: CanvasRenderingContext2D): void {
  for (const seal of DIGI_SECRET_WARP_CIRCLES) {
    const cx = seal.x * TILE_SIZE + 8;
    const cy = seal.y * TILE_SIZE + 8;
    const dx = seal.isletX * TILE_SIZE + 8 - cx;
    const dy = seal.isletY * TILE_SIZE + 8 - cy;
    const ang = Math.atan2(dy, dx);

    // Directional SE ground contact shadow + octagonal stone plinth
    stampPixelDisk(ctx, cx + 2, cy + 3, 15, 'rgba(8, 18, 32, 0.36)');
    stampPixelDisk(ctx, cx, cy, 14, '#1e293b');
    stampPixelDisk(ctx, cx, cy, 12, '#475569');
    stampPixelDisk(ctx, cx, cy, 10, '#0f172a');
    stampPixelDisk(ctx, cx, cy, 8, seal.color);
    stampPixelDisk(ctx, cx, cy, 5, '#0f172a');
    stampPixelDisk(ctx, cx, cy, 2, seal.glow);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      pxRect(ctx, Math.round(cx + Math.cos(a) * 10 - 1), Math.round(cy + Math.sin(a) * 10 - 1), 2, 2, seal.glow);
    }
    // Small glowing pointer chevron oriented strictly toward its offshore Corner Islet
    const p1x = Math.round(cx + Math.cos(ang) * 14);
    const p1y = Math.round(cy + Math.sin(ang) * 14);
    const p2x = Math.round(cx + Math.cos(ang) * 17);
    const p2y = Math.round(cy + Math.sin(ang) * 17);
    pxRect(ctx, p1x - 2, p1y - 2, 4, 4, '#0f172a');
    pxRect(ctx, p1x - 1, p1y - 1, 3, 3, seal.color);
    pxRect(ctx, p2x - 1, p2y - 1, 2, 2, seal.glow);
  }
}

/** Draws a 1x1 Warm Sandstone Royal Causeway Pillar with gilded lantern crown & crimson pennant. */
function drawRoyalCausewayPillar(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const cx = x + 8;

  drawGroundShadow(ctx, cx, y + 14, 6, 2);
  // Carved sandstone plinth & fluted shaft
  pxRect(ctx, cx - 5, y + 10, 10, 5, '#44403c');
  pxRect(ctx, cx - 4, y + 11, 8, 3, '#d6d3d1');
  pxRect(ctx, cx - 3, y + 2, 6, 9, '#78716c');
  pxRect(ctx, cx - 2, y + 3, 4, 7, '#f5f5f4');
  // Small crimson-gold royal pennant bar
  pxRect(ctx, cx - 5, y + 6, 3, 5, '#991b1b');
  pxRect(ctx, cx - 4, y + 7, 2, 3, '#ef4444');
  pxRect(ctx, cx - 5, y + 10, 3, 1, '#fbbf24');
  // Gilded lantern crown + warm golden flame core
  pxRect(ctx, cx - 4, y - 3, 8, 5, '#78350f');
  pxRect(ctx, cx - 3, y - 2, 6, 3, '#fbbf24');
  pxRect(ctx, cx - 2, y - 1, 4, 2, '#fef08a');
  pxRect(ctx, cx - 2, y - 5, 4, 2, '#b45309');
}

/** Draws a taller 1x1 Monumental Royal Crest Bridgehead / Gate Turret Post. */
function drawRoyalCrestArchPost(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const cx = x + 8;

  drawGroundShadow(ctx, cx, y + 15, 7, 2);
  // Wide dark slate-and-gold stepped pedestal
  pxRect(ctx, cx - 6, y + 10, 12, 5, '#1e293b');
  pxRect(ctx, cx - 5, y + 11, 10, 3, '#cbd5e1');
  // Tall carved alabaster turret rising 8px above footprint
  pxRect(ctx, cx - 4, y - 4, 8, 15, '#334155');
  pxRect(ctx, cx - 3, y - 3, 6, 13, '#f8fafc');
  // Crimson-and-gold royal tapestry banner
  pxRect(ctx, cx - 2, y + 2, 4, 8, '#b91c1c');
  pxRect(ctx, cx - 1, y + 3, 2, 5, '#fde047');
  // Gilded belfry cap & glowing amber finial
  pxRect(ctx, cx - 5, y - 7, 10, 3, '#78350f');
  pxRect(ctx, cx - 4, y - 6, 8, 2, '#f59e0b');
  pxRect(ctx, cx - 2, y - 9, 4, 2, '#fef08a');
}

/** Draws a 1x1 Silver-Cobalt Digital Data Pier Beacon flanking the North Warp Pier. */
function drawDataPierBeacon(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const cx = x + 8;

  drawGroundShadow(ctx, cx, y + 14, 6, 2);
  // Sleek cobalt-silver pedestal base
  pxRect(ctx, cx - 5, y + 10, 10, 5, '#0f172a');
  pxRect(ctx, cx - 4, y + 11, 8, 3, '#94a3b8');
  pxRect(ctx, cx - 3, y + 3, 6, 8, '#1e293b');
  pxRect(ctx, cx - 2, y + 4, 4, 6, '#f1f5f9');
  // Cerulean energy trim
  pxRect(ctx, cx - 1, y + 5, 2, 4, '#0284c7');
  // Sapphire crystal diamond data-lantern top
  pxRect(ctx, cx - 4, y - 2, 8, 5, '#0369a1');
  pxRect(ctx, cx - 3, y - 1, 6, 3, '#38bdf8');
  pxRect(ctx, cx - 1, y - 3, 2, 5, '#e0f2fe');
}

/**
 * Renders an organic scalloped dappled canopy shadow over grass & Mirror Lake beneath Yggdrasil,
 * replacing geometric oval ellipses with foliage-matched shadow lobes & golden dappled sunspots.
 */
/**
 * Renders an organic scalloped dappled canopy shadow over grass, North Causeway, bridges & Mirror Lake
 * beneath all of Yggdrasil's foliage clusters—including its outermost overhanging branch tips.
 */
export function drawYggdrasilGroundShadow(ctx: CanvasRenderingContext2D): void {
  const pos = DIGI_YGGDRASIL_CANOPY_WORLD_POS;
  ctx.save();
  // 1. Feather-soft drop shadow projected SE beneath every outer canopy cluster over water, roads & grass
  for (let i = 0; i < YGGDRASIL_CANOPY_CLUSTERS.length; i++) {
    const cl = YGGDRASIL_CANOPY_CLUSTERS[i];
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const l of cl.lobes) {
      minX = Math.min(minX, l.dx - l.rx);
      maxX = Math.max(maxX, l.dx + l.rx);
      minY = Math.min(minY, l.dy - l.ry);
      maxY = Math.max(maxY, l.dy + l.ry);
    }
    const sx = pos.x + cl.cx + (minX + maxX) * 0.5 + 10;
    const sy = pos.y + cl.cy + (minY + maxY) * 0.5 + 34;
    const rx = Math.round((maxX - minX) * 0.48);
    const ry = Math.round((maxY - minY) * 0.44);
    fillScallopedEllipseRows(ctx, sx, sy, rx, ry, 23 + i * 19, 'rgba(6, 22, 16, 0.11)', 1.15);
  }
  // 2. Subtle core crown umbra + dappled golden sunlight glints across central plaza & water
  const cx = 822;
  const cy = 626;
  for (const [ox, oy, rx, ry, sd] of [
    [-108, -18, 92, 46, 131],
    [106, -16, 90, 46, 157],
    [0, 12, 132, 62, 181],
    [0, -54, 118, 52, 211],
  ] as const) {
    fillScallopedEllipseRows(ctx, cx + ox, cy + oy, rx, ry, sd, 'rgba(5, 18, 14, 0.10)', 1.18);
  }
  ctx.fillStyle = 'rgba(254, 249, 195, 0.07)';
  for (const [dx, dy, r] of [
    [-166, -34, 15],
    [-84, 34, 13],
    [-26, -68, 15],
    [34, -52, 14],
    [114, -28, 13],
    [162, 18, 12],
    [-124, 18, 11],
    [56, 42, 12],
    [0, 56, 13],
  ] as const) {
    ctx.beginPath();
    ctx.ellipse(cx + dx, cy + dy, r, Math.round(r * 0.56), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Draws a 2x2 Yggdrasil Living-Sap Wellspring Fountain in File City Hub. */
function drawSanctuaryFountain(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const cx = x + 16;
  const cy = y + 18;

  // 3/4-Perspective Carved Sandstone-and-Gold Wellspring Basin
  drawSanctuarySandstoneBasin(ctx, cx, cy, 14, 7.6, 4);

  // Layered healing teal-cyan spring waters
  fillFinePixelEllipse(ctx, cx, cy - 0.2, 10.6, 5.2, '#075985');
  fillFinePixelEllipse(ctx, cx, cy + 0.3, 10.1, 4.6, '#0d9488');
  fillFinePixelEllipse(ctx, cx - 0.5, cy + 0.4, 7.2, 3.2, '#2dd4bf');
  fillFinePixelEllipse(ctx, cx - 1, cy + 0.6, 4.2, 1.8, '#99f6e4');

  // Sculpted golden-bronze tiered chalice pedestal + sparkling sap fountain spout
  fillFinePixelEllipse(ctx, cx, cy, 4.2, 2.0, '#78350f');
  fillFinePixelEllipse(ctx, cx, cy - 0.5, 3.5, 1.5, '#d97706');
  pxRect(ctx, cx - 2, cy - 11, 4, 11, '#78350f');
  pxRect(ctx, cx - 1, cy - 11, 3, 10, '#d97706');
  pxRect(ctx, cx - 1, cy - 10, 1, 8, '#fef08a');
  fillFinePixelEllipse(ctx, cx, cy - 7, 4.5, 1.8, '#b45309');
  fillFinePixelEllipse(ctx, cx, cy - 7.5, 3.6, 1.2, '#fbbf24');

  // Cascading translucent cyan water arcs & crystal apex droplet
  pxRect(ctx, cx - 4, cy - 6, 1, 5, '#67e8f9');
  pxRect(ctx, cx + 3, cy - 6, 1, 5, '#67e8f9');
  pxRect(ctx, cx - 5, cy - 2, 2, 1, '#e0f2fe');
  pxRect(ctx, cx + 3, cy - 2, 2, 1, '#e0f2fe');
  pxRect(ctx, cx - 1, cy - 14, 2, 4, '#67e8f9');
  pxRect(ctx, cx - 1, cy - 15, 2, 2, '#ffffff');
}

/** Draws a 2x2 Yggdrasil 4-Citadel Waystone Shrine in File City Hub. */
function drawQuestWaystoneBoard(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const cx = x + 16;

  drawGroundShadow(ctx, cx, y + 29, 14, 4);
  // Gilded Sandstone Stepped Shrine Base & Carved Pillars
  pxRect(ctx, x + 3, y + 24, 26, 6, '#1e293b');
  pxRect(ctx, x + 4, y + 25, 24, 4, '#f5efe2');
  pxRect(ctx, x + 5, y + 8, 4, 18, '#78350f');
  pxRect(ctx, x + 6, y + 9, 2, 16, '#d97706');
  pxRect(ctx, x + 23, y + 8, 4, 18, '#78350f');
  pxRect(ctx, x + 24, y + 9, 2, 16, '#d97706');
  // Deep Midnight-Navy Holographic Tablet & 4 Recessed Elemental Seal Sockets
  pxRect(ctx, x + 6, y + 8, 20, 16, '#0f172a');
  pxRect(ctx, x + 8, y + 10, 16, 12, '#082f49');
  pxRect(ctx, x + 10, y + 12, 5, 4, '#334155');
  pxRect(ctx, x + 17, y + 12, 5, 4, '#334155');
  pxRect(ctx, x + 10, y + 17, 5, 4, '#334155');
  pxRect(ctx, x + 17, y + 17, 5, 4, '#334155');
  // Ornate Gilded Sanctuary Canopy & Cyan-Gold Waystone Crystal Orb
  pxRect(ctx, x + 3, y + 5, 26, 4, '#451a03');
  pxRect(ctx, x + 5, y + 3, 22, 4, '#d97706');
  pxRect(ctx, x + 7, y + 4, 18, 1, '#fde047');
  pxRect(ctx, cx - 3, y - 2, 6, 5, '#0369a1');
  pxRect(ctx, cx - 2, y - 1, 4, 3, '#67e8f9');
  pxRect(ctx, cx - 1, y - 1, 2, 2, '#fef08a');
}

/** Draws a 1x1 Sculpted Alabaster-and-Gold Winged Royal Guardian Statue for the South Causeway & Gate. */
function drawRoyalGuardianStatue(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const cx = x + 8;

  drawGroundShadow(ctx, cx, y + 14, 6, 2);
  // Stepped dark slate & crimson-draped marble plinth
  pxRect(ctx, cx - 6, y + 10, 12, 5, '#1e293b');
  pxRect(ctx, cx - 5, y + 11, 10, 3, '#cbd5e1');
  pxRect(ctx, cx - 2, y + 10, 4, 5, '#991b1b');
  pxRect(ctx, cx - 1, y + 11, 2, 3, '#fbbf24');
  // Twin small sculpted gilded wings flaring behind alabaster knight torso
  pxRect(ctx, cx - 7, y - 1, 3, 6, '#b45309');
  pxRect(ctx, cx - 6, y, 2, 4, '#fde047');
  pxRect(ctx, cx + 4, y - 1, 3, 6, '#b45309');
  pxRect(ctx, cx + 4, y, 2, 4, '#fde047');
  // Armored alabaster figure & crested helm
  pxRect(ctx, cx - 4, y - 3, 8, 13, '#334155');
  pxRect(ctx, cx - 3, y - 2, 6, 11, '#f8fafc');
  pxRect(ctx, cx - 2, y - 6, 4, 4, '#334155');
  pxRect(ctx, cx - 1, y - 5, 2, 3, '#e2e8f0');
  pxRect(ctx, cx - 1, y - 8, 2, 3, '#fbbf24');
  // Upright golden lance beside statue shoulder
  pxRect(ctx, cx + 4, y - 9, 1, 18, '#fbbf24');
  pxRect(ctx, cx + 4, y - 10, 2, 2, '#fef08a');
}
