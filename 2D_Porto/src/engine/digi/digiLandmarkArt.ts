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
  drawSakuraCherryTree,
  drawWillowTree,
} from '../townBackground';
import { Tile, type TownMap } from '../types';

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

  // Rustic wooden nursery archway posts & pastel bunting canopy overhead
  pxRect(ctx, x + 6, y + 4, 4, 24, '#78350f');
  pxRect(ctx, x + 7, y + 4, 2, 23, '#d97706');
  pxRect(ctx, x + w - 10, y + 4, 4, 24, '#78350f');
  pxRect(ctx, x + w - 9, y + 4, 2, 23, '#d97706');
  pxRect(ctx, x + 6, y + 2, w - 12, 4, '#92400e');
  pxRect(ctx, x + 8, y + 1, w - 16, 2, '#f59e0b');
  // Festive pastel bunting flags & hanging star wind-mobile
  const flagCols = ['#f472b6', '#38bdf8', '#fde047', '#4ade80', '#c084fc'];
  for (let i = 0; i < 5; i++) {
    pxRect(ctx, x + 13 + i * 8, y + 6, 5, 4, flagCols[i]);
    pxRect(ctx, x + 14 + i * 8, y + 10, 3, 2, flagCols[i]);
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
  // Coral-sandstone mosaic floor terrace & woven turquoise-gold runner mat
  pxRect(ctx, x + 6, y + 26, w - 12, 20, '#9a3412');
  pxRect(ctx, x + 8, y + 27, w - 16, 17, '#fed7aa');
  pxRect(ctx, x + 10, y + 29, w - 20, 13, '#fef3c7');
  pxRect(ctx, cx - 10, y + 34, 20, 12, '#0284c7');
  pxRect(ctx, cx - 8, y + 35, 16, 10, '#38bdf8');
  pxRect(ctx, cx - 6, y + 37, 12, 6, '#fde047');

  // Giant Sculpted Spiral Conch Shell Archway curving gracefully over Tidal Pearl Altar
  pxRect(ctx, x + 10, y + 14, w - 20, 18, '#831843');
  pxRect(ctx, x + 12, y + 8, w - 24, 16, '#be185d');
  pxRect(ctx, x + 15, y + 2, w - 30, 14, '#ec4899');
  pxRect(ctx, x + 19, y - 3, w - 38, 10, '#f9a8d4');
  pxRect(ctx, x + 23, y - 5, w - 46, 5, '#fdf2f8');
  // Spiral shell gold flutes & pointed eastern conch spire
  pxRect(ctx, x + 17, y + 5, 4, 8, '#fde047');
  pxRect(ctx, x + 27, y + 1, 4, 8, '#fef08a');
  pxRect(ctx, x + 37, y + 5, 4, 8, '#fde047');
  pxRect(ctx, x + w - 12, y + 11, 8, 6, '#db2777');
  pxRect(ctx, x + w - 7, y + 12, 6, 4, '#f9a8d4');
  pxRect(ctx, x + w - 3, y + 13, 3, 2, '#fef08a');

  // Open Coral Shell Vault housing the Luminous Aqua Tidal Pearl Basin
  pxRect(ctx, cx - 11, y + 17, 22, 16, '#4c0519');
  pxRect(ctx, cx - 9, y + 19, 18, 13, '#082f49');
  pxRect(ctx, cx - 8, y + 25, 16, 6, '#0284c7');
  pxRect(ctx, cx - 6, y + 26, 12, 4, '#38bdf8');
  pxRect(ctx, cx - 4, y + 21, 8, 7, '#67e8f9');
  pxRect(ctx, cx - 3, y + 22, 6, 5, '#e0f2fe');
  pxRect(ctx, cx - 1, y + 23, 3, 3, '#ffffff');

  // Flanking Carved Driftwood Tiki Torches (`x + 4, y + 16` & `x + w - 9, y + 16`)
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

  // Starfish & tiny sea shell gems on sand beside gazebo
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

  pxRect(ctx, x + 2, y + 2, w - 4, h - 4, '#5c3a21');
  pxRect(ctx, x + 5, y + 5, w - 10, h - 10, '#e2c786');
  pxRect(ctx, x + 5, y + 5, w - 10, 2, '#f8fafc');
  pxRect(ctx, x + 5, y + h - 7, w - 10, 2, '#f8fafc');
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h / 2, w * 0.28, h * 0.26, 0, 0, Math.PI * 2);
  ctx.stroke();
  pxRect(ctx, x + 3, y + 3, 5, 5, '#dc2626');
  pxRect(ctx, x + w - 8, y + 3, 5, 5, '#2563eb');
  pxRect(ctx, x + 3, y + h - 8, 5, 5, '#2563eb');
  pxRect(ctx, x + w - 8, y + h - 8, 5, 5, '#dc2626');
  pxRect(ctx, x + w / 2 - 4, y + 6, 8, 6, '#b91c1c');
}

function drawDigiFarmPlot(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE;
  const h = m.h * TILE_SIZE;
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  pxRect(ctx, x + w - 15, y + 4, 11, 13, '#1e3a8a');
  pxRect(ctx, x + w - 13, y + 6, 7, 9, '#0284c7');
  pxRect(ctx, x + w - 12, y + 7, 5, 2, '#7dd3fc');
  pxRect(ctx, x + w - 17, y + 10, 3, 2, '#d97706');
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
  pxRect(ctx, x + 4, y + 10, 8, 5, '#475569');
  pxRect(ctx, x + 5, y + 3, 6, 8, '#f1f5f9');
  pxRect(ctx, x + 6, y + 4, 4, 4, acc);
  pxRect(ctx, x + 7, y + 1, 2, 2, '#fef08a');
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
        if ((m.x + m.y) % 2 === 0) {
          drawPokemonForestCanopyTree(ctx, m.x * TILE_SIZE - 3, m.y * TILE_SIZE - 8, true, 4);
        } else {
          drawSakuraCherryTree(ctx, m.x * TILE_SIZE + 4, m.y * TILE_SIZE + 2);
        }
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
      default:
        break;
    }
  }
}

/** Draws the 3x2 DigiDex Master Console docked inside Yggdrasil's southern root shrine. */
export function drawFileCityConsole(ctx: CanvasRenderingContext2D): void {
  const x = DIGI_PLAZA_CONSOLE.x * TILE_SIZE;
  const y = DIGI_PLAZA_CONSOLE.y * TILE_SIZE;
  const w = DIGI_PLAZA_CONSOLE.w * TILE_SIZE;
  const h = DIGI_PLAZA_CONSOLE.h * TILE_SIZE;

  drawGroundShadow(ctx, x + w / 2, y + h - 2, 26, 6);
  // Carved Sandstone & Timber Root Shrine Pedestal
  pxRect(ctx, x + 2, y + 4, w - 4, h - 6, '#78350f');
  pxRect(ctx, x + 4, y + 6, w - 8, h - 10, '#f8fafc');
  pxRect(ctx, x + 6, y + 8, w - 12, h - 13, '#082f49');
  // Glowing holographic DigiDex monitor & keyboard deck
  pxRect(ctx, x + 10, y + 10, w - 20, 12, '#0284c7');
  pxRect(ctx, x + 13, y + 12, w - 26, 7, '#67e8f9');
  pxRect(ctx, x + w / 2 - 4, y + 13, 8, 4, '#fef08a');
  pxRect(ctx, x + 10, y + h - 9, w - 20, 4, '#334155');
  pxRect(ctx, x + 12, y + h - 8, 10, 2, '#38bdf8');
  // Twin golden root shrine lantern posts
  pxRect(ctx, x + 3, y + 2, 5, 16, '#b45309');
  pxRect(ctx, x + w - 8, y + 2, 5, 16, '#b45309');
  pxRect(ctx, x + 4, y + 4, 3, 4, '#fde047');
  pxRect(ctx, x + w - 7, y + 4, 3, 4, '#fde047');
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

  // Deep obsidian threshold & gothic stepped apron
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

  // 1. Soft Monumental Ground Shadow & Golden Sanctuary Aura
  ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
  ctx.beginPath();
  ctx.ellipse(cx, baseY, 204, 42, 0, 0, Math.PI * 2);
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
  const pxL = cx - 178;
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
  // Subtle translucent polar diamond prism rays behind spires (no harsh barcode stripes)
  ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
  ctx.beginPath();
  ctx.ellipse(cx, 128, 124, 58, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(192, 132, 252, 0.14)';
  ctx.beginPath();
  ctx.ellipse(cx, 118, 86, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const dist = 54 + (i % 3) * 24;
    const sx = Math.round(cx + Math.cos(a) * dist * 1.45);
    const sy = Math.round(122 + Math.sin(a) * dist * 0.62);
    pxRect(ctx, sx - 1, sy, 3, 1, i % 2 === 0 ? '#67e8f9' : '#e879f9');
    pxRect(ctx, sx, sy - 1, 1, 3, '#ffffff');
  }
}

/**
 * Draws a shingled crystal cathedral spire scanline-by-scanline with snowdrifts along the
 * sunlit edge, Gothic gilded ridge crockets, and varied crystalline eave icicles.
 */
function drawFacetedIceSpire(
  ctx: CanvasRenderingContext2D,
  cx: number,
  yBase: number,
  halfW: number,
  height: number
): void {
  for (let dy = 0; dy <= height; dy++) {
    const t = dy / Math.max(1, height); // 0 = base, 1 = needle tip
    const sy = Math.round(yBase - dy);
    const curHalf = Math.max(1, Math.round(halfW * Math.pow(1 - t, 1.18)));
    const xL = Math.round(cx - curHalf);
    const xR = Math.round(cx + curHalf);

    // Midnight sapphire silhouette edge + gilded gothic crockets every 14px
    pxRect(ctx, xL - 1, sy, 1, 1, '#081c36');
    pxRect(ctx, xR + 1, sy, 1, 1, '#0c2a4a');
    if (dy > 6 && dy < height - 10 && dy % 14 === 0 && curHalf >= 6) {
      pxRect(ctx, xL - 2, sy - 1, 2, 2, '#fbbf24');
      pxRect(ctx, xR + 1, sy - 1, 2, 2, '#fef08a');
    }

    // Horizontal slate-ice shingle course seam every 8px
    const isCourse = dy > 2 && dy % 8 === 0;
    const centerSplit = Math.round(cx - curHalf * 0.08);
    if (centerSplit > xL) {
      ctx.fillStyle = isCourse ? '#082f49' : t > 0.72 ? '#38bdf8' : t > 0.35 ? '#0284c7' : '#0c3b66';
      ctx.fillRect(xL, sy, centerSplit - xL, 1);
    }
    // Inner bright vertical spine facet
    ctx.fillStyle = isCourse ? '#7dd3fc' : t > 0.5 ? '#e0f2fe' : '#bae6fd';
    ctx.fillRect(centerSplit, sy, Math.max(1, Math.round(curHalf * 0.34)), 1);

    // Sunlit right crystal facet with drifted snow highlights
    const rightStart = centerSplit + Math.max(1, Math.round(curHalf * 0.34));
    if (xR >= rightStart) {
      ctx.fillStyle = isCourse ? '#93c5fd' : t > 0.55 || curHalf <= 5 ? '#ffffff' : '#bae6fd';
      ctx.fillRect(rightStart, sy, xR - rightStart + 1, 1);
    }
  }
  // Snow-frosted golden eave collar + varied icicles along spire base
  pxRect(ctx, Math.round(cx - halfW - 3), yBase - 2, Math.round(halfW * 2 + 6), 4, '#0c2a4a');
  pxRect(ctx, Math.round(cx - halfW - 1), yBase - 1, Math.round(halfW * 2 + 2), 2, '#fbbf24');
  pxRect(ctx, Math.round(cx - halfW), yBase - 3, Math.round(halfW * 2), 2, '#ffffff');
  for (let ix = Math.round(cx - halfW + 4); ix <= Math.round(cx + halfW - 4); ix += 8) {
    pxRect(ctx, ix, yBase + 2, 2, ix % 16 === 0 ? 4 : 2, '#bae6fd');
  }
}

function drawGothicIceArchWindow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  yTop: number,
  w: number,
  h: number,
  warmGlow: boolean
): void {
  const half = Math.floor(w / 2);
  // Deep carved Gothic stone archivolt & trefoil peak
  pxRect(ctx, cx - half - 2, yTop + 3, w + 4, h - 1, '#081c36');
  pxRect(ctx, cx - half, yTop + 1, w, 4, '#0c2a4a');
  pxRect(ctx, cx - 2, yTop - 2, 4, 4, '#081c36');

  // Rich stained-glass multi-step vertical luminosity instead of flat yellow fill
  const frameCol = warmGlow ? '#92400e' : '#0369a1';
  const midCol = warmGlow ? '#f59e0b' : '#38bdf8';
  const coreCol = warmGlow ? '#fef08a' : '#e0f2fe';
  const hiCol = warmGlow ? '#fffbeb' : '#ffffff';

  pxRect(ctx, cx - half, yTop + 4, w, h - 5, frameCol);
  pxRect(ctx, cx - half + 1, yTop + 3, w - 2, h - 5, midCol);
  pxRect(ctx, cx - half + 3, yTop + 2, Math.max(2, w - 6), h - 6, coreCol);
  pxRect(ctx, cx - 1, yTop + 3, 2, Math.max(3, h - 10), hiCol);
  if (!warmGlow && h > 16) {
    pxRect(ctx, cx - half + 2, yTop + 5, Math.max(2, w - 4), 4, '#a855f7');
  }
  // Leaded Gothic lancet mullions & snow-heaped stone window sill
  pxRect(ctx, cx - half, yTop + Math.floor(h * 0.42), w, 1, '#0c2a4a');
  pxRect(ctx, cx - half, yTop + Math.floor(h * 0.72), w, 1, '#0c2a4a');
  pxRect(ctx, cx, yTop + 2, 1, h - 4, '#0c2a4a');
  pxRect(ctx, cx - half - 2, yTop + h - 1, w + 4, 2, '#0c2a4a');
  pxRect(ctx, cx - half - 1, yTop + h - 2, w + 2, 2, '#ffffff');
}

function drawAuroraRoseWindow(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  stampPixelDisk(ctx, cx, cy, r + 3, '#081c36');
  stampPixelDisk(ctx, cx, cy, r + 1, '#94a3b8');
  stampPixelDisk(ctx, cx, cy, r, '#0f3860');
  stampPixelDisk(ctx, cx, cy, r - 3, '#38bdf8');
  stampPixelDisk(ctx, cx, cy, r - 7, '#a855f7');
  stampPixelDisk(ctx, cx, cy, r - 11, '#fde047');
  stampPixelDisk(ctx, cx, cy, 4, '#ffffff');
  // Crisp Gothic stone radial spokes & frost quatrefoils
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    for (let s = 4; s <= r; s += 2) {
      pxRect(ctx, Math.round(cx + Math.cos(a) * s), Math.round(cy + Math.sin(a) * s), 1, 1, '#0c2a4a');
    }
  }
}

function drawGlacialWallPanel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  yTop: number,
  halfW: number,
  wallH: number,
  winCount: number,
  warmWins = true,
  withWallSconces = false
): void {
  const xL = Math.round(cx - halfW);
  const wTot = Math.round(halfW * 2);

  // Sculpted cool frost-marble ashlar masonry chassis + deep eave shadow + blind gothic arcade
  pxRect(ctx, xL - 1, yTop, wTot + 2, wallH, '#081c36');
  pxRect(ctx, xL + 2, yTop + 2, wTot - 4, wallH - 4, '#93c5fd');
  pxRect(ctx, xL + 4, yTop + 5, wTot - 8, wallH - 9, '#dbeafe');
  pxRect(ctx, xL + 6, yTop + 8, wTot - 12, Math.max(8, wallH - 20), '#eff6ff');
  // Subtle staggered ashlar stone courses & blind-arcade moldings
  for (let gy = yTop + 14; gy < yTop + wallH - 16; gy += 12) {
    pxRect(ctx, xL + 5, gy, wTot - 10, 1, '#bfdbfe');
  }
  for (let gx = xL + 16; gx < xL + wTot - 14; gx += 16) {
    pxRect(ctx, gx, yTop + 6, 2, wallH - 18, '#bfdbfe');
  }
  if (wallH >= 56) {
    pxRect(ctx, xL + 3, yTop + Math.floor(wallH * 0.44), wTot - 6, 4, '#0c2a4a');
    pxRect(ctx, xL + 4, yTop + Math.floor(wallH * 0.44) + 1, wTot - 8, 2, '#0284c7');
    pxRect(ctx, xL + 4, yTop + Math.floor(wallH * 0.44), wTot - 8, 1, '#fde047');
  }
  // Bottom sapphire glacier plinth wainscot
  pxRect(ctx, xL + 2, yTop + wallH - 14, wTot - 4, 12, '#0369a1');
  pxRect(ctx, xL + 4, yTop + wallH - 12, wTot - 8, 8, '#38bdf8');
  pxRect(ctx, xL + 4, yTop + wallH - 14, wTot - 8, 2, '#fde047');

  // Vertical crystal buttress ribs
  for (const dir of [-1, 1] as const) {
    const px = dir < 0 ? xL : xL + wTot - 6;
    pxRect(ctx, px, yTop, 6, wallH, '#0c2a4a');
    pxRect(ctx, px + 1, yTop + 1, 4, wallH - 2, '#0284c7');
    pxRect(ctx, px + 2, yTop + 2, 2, wallH - 4, '#e0f2fe');
  }

  // Thick snow-draped frosted cornice + deep eave shadow + varied hanging crystal icicles
  pxRect(ctx, xL - 3, yTop - 3, wTot + 6, 6, '#0c2a4a');
  pxRect(ctx, xL - 2, yTop - 2, wTot + 4, 3, '#ffffff');
  pxRect(ctx, xL + 2, yTop + 3, wTot - 4, 3, '#1e3a8a');
  for (let ix = xL + 2; ix < xL + wTot - 2; ix += 7) {
    pxRect(ctx, ix, yTop + 5, 2, ix % 14 === 0 ? 4 : 2, '#bae6fd');
  }

  // Gothic Lancet Arched Windows spaced cleanly across bays
  if (winCount > 0) {
    const usable = Math.max(16, wTot - 34);
    for (let i = 0; i < winCount; i++) {
      const frac = winCount === 1 ? 0.5 : i / (winCount - 1);
      const wx = Math.round(xL + 17 + frac * usable);
      drawGothicIceArchWindow(ctx, wx, yTop + 9, 14, Math.max(14, wallH - 25), warmWins);
    }
  }

  // Optional warm amber frosted wall sconces flanking buttresses
  if (withWallSconces) {
    for (const dir of [-1, 1] as const) {
      const sx = dir < 0 ? xL + 8 : xL + wTot - 11;
      const sy = yTop + Math.floor(wallH * 0.58);
      pxRect(ctx, sx, sy, 3, 5, '#0c2a4a');
      pxRect(ctx, sx, sy + 1, 3, 3, '#fbbf24');
      pxRect(ctx, sx + 1, sy + 1, 1, 2, '#ffffff');
    }
  }
}

/**
 * Floor-layer glacial base of Colossal Frostspire Aurora Citadel (`worldY 1190..1342`):
 * carved Nordic frost-granite arched plinth (`356x94px`), banked snowdrifts, twin Mirror Ice Pools,
 * `96px` Grand Glacial Staircase with lantern finials, Twin Sculpted Ice-Wolf Guardian Statues,
 * and Gothic lower Nave wall spliced 1:1 at `1264px`.
 */
export function drawColossalFrostPalaceBase(ctx: CanvasRenderingContext2D): void {
  const cx = (DIGI_FROST_PALACE.x + DIGI_FROST_PALACE.w / 2) * TILE_SIZE; // 368px
  const baseY = (DIGI_FROST_PALACE.y + DIGI_FROST_PALACE.h) * TILE_SIZE; // 1296px

  // 1. Polar Drop Shadow Ellipse + Cyan Aurora Runic Halo separating Frostspire from dark slate forecourt
  ctx.fillStyle = 'rgba(8, 22, 46, 0.38)';
  ctx.beginPath();
  ctx.ellipse(cx, baseY + 6, 218, 52, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(8, 28, 54, 0.28)';
  ctx.beginPath();
  ctx.ellipse(cx, baseY + 2, 198, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(103, 232, 249, 0.14)';
  ctx.beginPath();
  ctx.ellipse(cx, baseY, 182, 34, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Stepped Polar Frost-Granite & Sapphire Undercroft Plinth (`356 x 94px`)
  const pxL = cx - 178;
  pxRect(ctx, pxL - 4, baseY - 76, 364, 92, '#081c36');
  pxRect(ctx, pxL, baseY - 74, 356, 86, '#0369a1');
  pxRect(ctx, pxL + 4, baseY - 72, 348, 74, '#7dd3fc');
  pxRect(ctx, pxL + 8, baseY - 69, 340, 62, '#dbeafe');
  pxRect(ctx, pxL + 12, baseY - 66, 332, 48, '#eff6ff');
  // Carved arched undercroft masonry & snowdrift pillows along retaining wall
  for (let bx = pxL + 6; bx < pxL + 346; bx += 16) {
    pxRect(ctx, bx, baseY - 8, 13, 14, '#0c2a4a');
    pxRect(ctx, bx + 2, baseY - 6, 9, 10, '#1e3a8a');
    pxRect(ctx, bx + 1, baseY - 8, 11, 3, '#38bdf8');
    if (bx % 32 === 0) {
      pxRect(ctx, bx + 2, baseY + 1, 10, 4, '#ffffff');
    }
  }
  // Frosted sapphire & silver balustrades along top rim
  pxRect(ctx, pxL + 4, baseY - 12, 118, 4, '#0284c7');
  pxRect(ctx, pxL + 5, baseY - 13, 116, 2, '#f0f9ff');
  pxRect(ctx, cx + 56, baseY - 12, 118, 4, '#0284c7');
  pxRect(ctx, cx + 57, baseY - 13, 116, 2, '#f0f9ff');

  // 3. Twin Inlaid Frozen Mirror Crystal Pools inside courtyard decks (`cx ± 126`)
  for (const dir of [-1, 1] as const) {
    const kx = cx + dir * 126;
    const ky = baseY - 12;
    pxRect(ctx, kx - 26, ky - 8, 52, 18, '#0c2a4a');
    pxRect(ctx, kx - 24, ky - 6, 48, 14, '#e0f2fe');
    pxRect(ctx, kx - 21, ky - 4, 42, 10, '#0284c7');
    pxRect(ctx, kx - 18, ky - 3, 36, 7, '#67e8f9');
    pxRect(ctx, kx - 8, ky - 1, 14, 2, '#ffffff');
    pxRect(ctx, kx + 4, ky + 1, 6, 2, '#c084fc');
  }

  // 4. Sweeping 96px-Wide Grand Glacial-Marble Staircase descending south (`baseY - 6 .. baseY + 46`)
  pxRect(ctx, cx - 50, baseY - 8, 100, 56, '#081c36');
  for (let s = 0; s < 6; s++) {
    const sy = baseY - 4 + s * 8;
    const sw = 92 + s * 2;
    pxRect(ctx, cx - sw / 2, sy, sw, 6, s % 2 === 0 ? '#bae6fd' : '#e0f2fe');
    pxRect(ctx, cx - sw / 2, sy, sw, 2, '#ffffff');
    pxRect(ctx, cx - sw / 2, sy + 6, sw, 2, '#0284c7');
  }
  // Sapphire-ice stair rails capped with warm glowing crystal lantern finials
  for (const dir of [-1, 1] as const) {
    const rx = dir < 0 ? cx - 49 : cx + 45;
    pxRect(ctx, rx, baseY - 8, 4, 52, '#0c2a4a');
    pxRect(ctx, rx + 1, baseY - 8, 2, 51, '#38bdf8');
    pxRect(ctx, rx - 1, baseY + 39, 6, 6, '#0c2a4a');
    pxRect(ctx, rx, baseY + 40, 4, 4, '#fbbf24');
    pxRect(ctx, rx + 1, baseY + 41, 2, 2, '#ffffff');
  }
  // Royal Sapphire & Gold Ceremonial Carpet Runner down staircase
  pxRect(ctx, cx - 15, baseY - 6, 30, 52, '#082f49');
  pxRect(ctx, cx - 12, baseY - 6, 24, 51, '#0284c7');
  pxRect(ctx, cx - 4, baseY - 6, 8, 50, '#fef08a');

  // Twin Sculpted Ice-Wolf Guardian Statues on frosted pedestals flanking stair mouth (`cx ± 58`)
  for (const dir of [-1, 1] as const) {
    const gx = cx + dir * 58;
    const gy = baseY + 38;
    pxRect(ctx, gx - 8, gy, 16, 8, '#0c2a4a');
    pxRect(ctx, gx - 7, gy + 1, 14, 5, '#7dd3fc');
    pxRect(ctx, gx - 6, gy + 1, 12, 2, '#e0f2fe');
    // Seated Ice-Wolf silhouette with icy ruff & glowing cyan eyes
    pxRect(ctx, gx - 5, gy - 11, 10, 12, '#38bdf8');
    pxRect(ctx, gx - 4, gy - 15, 8, 5, '#bae6fd');
    pxRect(ctx, gx - 4, gy - 18, 2, 3, '#e0f2fe');
    pxRect(ctx, gx + 2, gy - 18, 2, 3, '#e0f2fe');
    pxRect(ctx, gx - 3, gy - 9, 6, 3, '#ffffff');
    pxRect(ctx, gx + (dir < 0 ? 1 : -3), gy - 13, 2, 2, '#fef08a');
  }

  // 5. Lower Cathedral Nave & Wing Tower Walls extending past splice `1264` down to plaza (`1294`)
  drawGlacialWallPanel(ctx, cx, baseY - 42, 92, 40, 4, true, true);
  pxRect(ctx, cx - 28, baseY - 40, 56, 38, '#081c36');
  pxRect(ctx, cx - 24, baseY - 36, 48, 34, '#0c2a4a');
  pxRect(ctx, cx - 14, baseY - 12, 28, 12, '#0284c7');
  pxRect(ctx, cx - 10, baseY - 14, 20, 4, '#fef08a');
  drawGlacialWallPanel(ctx, cx - 142, baseY - 40, 44, 38, 2, true);
  drawGlacialWallPanel(ctx, cx + 142, baseY - 40, 44, 38, 2, true);
}

/**
 * Cached 560x448px (35 x 28 tiles) Colossal Frostspire Aurora Citadel overhead canvas:
 * Ethereal Aurora Borealis ribbons, shingled diamond ice spires with icicles, twin Gothic Bell
 * Spires, Carved Gothic Gable Portal with Aurora Starburst Tympanum & fluted ice columns,
 * Aurora Stained-Glass Rose Window, and Balanced North Star Crown Spire.
 */
export function getColossalFrostPalaceCanvas(): HTMLCanvasElement {
  if (cachedFrostPalaceCanvas) return cachedFrostPalaceCanvas;

  const c = document.createElement('canvas');
  c.width = FROST_W;
  c.height = FROST_H;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const cx = FROST_W / 2; // 280px

  // Layer 1: Polar Aurora Borealis Light Curtains gracefully arcing behind spires
  drawAuroraSkyCurtain(ctx, cx);

  // Layer 2: Sculpted Crystal Flying-Buttress Wing Shards hugging the Bell Towers inside plinth footprint
  for (const dir of [-1, 1] as const) {
    const fx = cx + dir * 184;
    pxRect(ctx, fx - 20, 428, 40, 22, '#0c2a4a');
    pxRect(ctx, fx - 18, 430, 36, 16, '#7dd3fc');
    drawFacetedIceSpire(ctx, fx, 430, 20, 114);
  }

  // Layer 3: Gothic Ice Flying Buttresses & Cloister Bridges linking Twin Bell Towers to Central Nave
  for (const dir of [-1, 1] as const) {
    const bx0 = dir < 0 ? 156 : 332;
    pxRect(ctx, bx0, 384, 72, 26, '#081c36');
    pxRect(ctx, bx0 + 2, 388, 68, 18, '#0284c7');
    pxRect(ctx, bx0 + 6, 391, 60, 10, '#e0f2fe');
    for (let px = bx0 + 10; px < bx0 + 66; px += 12) {
      pxRect(ctx, px, 390, 3, 12, '#0c2a4a');
    }
    pxRect(ctx, bx0, 378, 72, 6, '#ffffff');
  }

  // Twin Nordic Crystal Bell Towers (`cx ± 136` -> `144` & `416`)
  for (const towerCx of [cx - 136, cx + 136]) {
    drawGlacialWallPanel(ctx, towerCx, 360, 44, 102, 2, true, true);
    drawGlacialWallPanel(ctx, towerCx, 304, 34, 56, 2, false);
    drawFacetedIceSpire(ctx, towerCx, 304, 38, 110);
    drawFacetedIceSpire(ctx, towerCx - 30, 360, 10, 48);
    drawFacetedIceSpire(ctx, towerCx + 30, 360, 10, 48);
  }

  // Layer 4: Colossal Central Sovereign Crystal Cathedral (`cx = 280`)
  drawGlacialWallPanel(ctx, cx, 338, 92, 124, 4, true, true);

  // Carved Pointed Gothic Gable Portal, Fluted Ice Columns, Aurora Starburst Tympanum & Twin Hearths
  pxRect(ctx, cx - 34, 354, 68, 104, '#081c36');
  pxRect(ctx, cx - 30, 358, 60, 100, '#0c2a4a');
  // Pointed triangular Gothic pediment crowning doorway (`y = 338..358`)
  for (let row = 0; row < 20; row++) {
    const hw = Math.round(34 - row * 1.5);
    pxRect(ctx, cx - hw, 356 - row, hw * 2, 1, row < 3 ? '#ffffff' : '#0284c7');
  }
  // Golden Aurora Starburst Tympanum emblem inside gable arch
  stampPixelDisk(ctx, cx, 352, 8, '#082f49');
  pxRect(ctx, cx - 5, 351, 10, 2, '#fde047');
  pxRect(ctx, cx - 1, 347, 2, 10, '#fde047');
  pxRect(ctx, cx - 3, 349, 6, 6, '#67e8f9');
  pxRect(ctx, cx - 1, 351, 2, 2, '#ffffff');
  // Carved fluted ice side-columns + warm twin sanctuary hearth braziers flanking threshold
  for (const dir of [-1, 1] as const) {
    const colX = cx + dir * 28;
    pxRect(ctx, colX - 3, 360, 6, 94, '#38bdf8');
    pxRect(ctx, colX - 1, 360, 2, 94, '#e0f2fe');
    pxRect(ctx, colX - 4, 358, 8, 4, '#fbbf24');
    const bx = cx + dir * 18;
    pxRect(ctx, bx - 3, 434, 6, 12, '#0c2a4a');
    pxRect(ctx, bx - 2, 429, 4, 6, '#f97316');
    pxRect(ctx, bx - 1, 428, 2, 4, '#fef08a');
  }

  // Altar Pedestal & Glowing Polar Prism Core (`y = 388..424`)
  pxRect(ctx, cx - 14, 434, 28, 18, '#0369a1');
  pxRect(ctx, cx - 10, 430, 20, 6, '#bae6fd');
  pxRect(ctx, cx - 10, 392, 20, 28, '#0284c7');
  pxRect(ctx, cx - 7, 395, 14, 22, '#67e8f9');
  pxRect(ctx, cx - 4, 398, 8, 14, '#e879f9');
  pxRect(ctx, cx - 2, 400, 4, 9, '#ffffff');

  // Flanking Turret Pinnacles framing the Upper Rose-Window Hall (`y = 244..338`)
  drawGlacialWallPanel(ctx, cx, 244, 72, 94, 2, false);
  drawFacetedIceSpire(ctx, cx - 72, 246, 13, 66);
  drawFacetedIceSpire(ctx, cx + 72, 246, 13, 66);
  drawAuroraRoseWindow(ctx, cx, 290, 21);

  // Upper Crystal Lantern Belfry (`y = 174..244`) + 2 Crown Pinnacles
  drawGlacialWallPanel(ctx, cx, 174, 46, 70, 3, false);
  drawFacetedIceSpire(ctx, cx - 48, 176, 11, 52);
  drawFacetedIceSpire(ctx, cx + 48, 176, 11, 52);

  // Balanced Central Diamond Cathedral Crown Spire (`y = 78..176`, clearing northern bay water!)
  drawFacetedIceSpire(ctx, cx, 176, 46, 98);
  // 4-Pointed Polar North Star Beacon Crystal orb at `cx, 76`
  pxRect(ctx, cx - 5, 71, 10, 10, '#0284c7');
  pxRect(ctx, cx - 3, 73, 6, 6, '#e0f2fe');
  pxRect(ctx, cx - 1, 66, 2, 20, '#ffffff');
  pxRect(ctx, cx - 8, 75, 16, 2, '#fef08a');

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
  // Soft translucent amber/crimson volcanic heat aura (strictly inside worldX < 512px)
  ctx.fillStyle = 'rgba(234, 88, 12, 0.16)';
  ctx.beginPath();
  ctx.ellipse(cx, 128, 110, 56, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(251, 146, 60, 0.13)';
  ctx.beginPath();
  ctx.ellipse(cx, 118, 76, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const dist = 48 + (i % 3) * 20;
    const sx = Math.round(cx + Math.cos(a) * dist * 1.25);
    const sy = Math.round(122 + Math.sin(a) * dist * 0.62);
    pxRect(ctx, sx - 1, sy, 3, 1, i % 2 === 0 ? '#f97316' : '#dc2626');
    pxRect(ctx, sx, sy - 1, 1, 3, '#fef08a');
  }
}

/**
 * Layered obsidian dragon-scale conical spire with glowing magma crevices under scale courses,
 * gilded bronze ridge crockets, and forged armor bands.
 */
function drawObsidianSpire(
  ctx: CanvasRenderingContext2D,
  cx: number,
  yBase: number,
  halfW: number,
  height: number,
  magmaVeins: boolean
): void {
  for (let dy = 0; dy <= height; dy++) {
    const t = dy / Math.max(1, height);
    const sy = Math.round(yBase - dy);
    const curHalf = Math.max(1, Math.round(halfW * Math.pow(1 - t, 1.12)));
    const xL = Math.round(cx - curHalf);
    const xR = Math.round(cx + curHalf);

    pxRect(ctx, xL - 1, sy, 1, 1, '#090606');
    pxRect(ctx, xR + 1, sy, 1, 1, '#120806');
    if (dy > 6 && dy < height - 10 && dy % 14 === 0 && curHalf >= 6) {
      pxRect(ctx, xL - 2, sy - 1, 2, 2, '#b45309');
      pxRect(ctx, xR + 1, sy - 1, 2, 2, '#f59e0b');
    }

    const isScaleCourse = dy > 2 && dy % 7 === 0;
    const centerSplit = Math.round(cx - curHalf * 0.06);
    if (centerSplit > xL) {
      ctx.fillStyle = isScaleCourse ? (magmaVeins && dy % 14 === 0 ? '#ea580c' : '#090606') : t > 0.72 ? '#38231e' : '#1b1110';
      ctx.fillRect(xL, sy, centerSplit - xL, 1);
    }

    // Center spine & bronze-lit right facet
    const ridgeW = Math.max(1, Math.round(curHalf * 0.32));
    ctx.fillStyle = isScaleCourse ? '#78350f' : t > 0.55 ? '#57362e' : '#38231e';
    ctx.fillRect(centerSplit, sy, ridgeW, 1);

    const rightStart = centerSplit + ridgeW;
    if (xR >= rightStart) {
      ctx.fillStyle = isScaleCourse ? '#92400e' : t > 0.65 ? '#b45309' : '#6e3e31';
      ctx.fillRect(rightStart, sy, xR - rightStart + 1, 1);
    }

    if (dy > 6 && dy < height - 8 && dy % 18 < 2 && curHalf > 6) {
      ctx.fillStyle = '#d97706';
      ctx.fillRect(xL + 1, sy, Math.max(2, xR - xL - 1), 1);
    }

    // Subtle forked molten glow cracks along dragon-scale facets
    if (magmaVeins && curHalf >= 9 && dy > 4 && dy < height - 12 && dy % 3 === 0) {
      const forkL = Math.round(cx - curHalf * 0.42 + Math.sin(dy * 0.2) * 2);
      pxRect(ctx, forkL, sy, 2, 1, dy % 6 === 0 ? '#fef08a' : '#f97316');
    }
  }
  // Forged-bronze spiked collar molding at spire base
  pxRect(ctx, Math.round(cx - halfW - 3), yBase - 2, Math.round(halfW * 2 + 6), 4, '#090606');
  pxRect(ctx, Math.round(cx - halfW - 1), yBase - 1, Math.round(halfW * 2 + 2), 2, '#f59e0b');
}

function drawObsidianFurnaceSlit(
  ctx: CanvasRenderingContext2D,
  cx: number,
  yTop: number,
  w: number,
  h: number
): void {
  const half = Math.floor(w / 2);
  // Deep recessed arched furnace embrasure crossed by forged black iron bars
  pxRect(ctx, cx - half - 2, yTop + 3, w + 4, h - 1, '#090606');
  pxRect(ctx, cx - half, yTop + 1, w, 4, '#120806');
  pxRect(ctx, cx - half, yTop + 3, w, h - 4, '#991b1b');
  pxRect(ctx, cx - half + 1, yTop + 2, w - 2, h - 5, '#ea580c');
  pxRect(ctx, cx - half + 3, yTop + 3, Math.max(2, w - 6), Math.max(4, h - 8), '#f97316');
  pxRect(ctx, cx - 1, yTop + 5, 2, Math.max(3, h - 11), '#fef08a');
  // Forged-iron defensive grate bars across furnace opening
  pxRect(ctx, cx - half, yTop + Math.floor(h * 0.42), w, 2, '#120806');
  pxRect(ctx, cx - half, yTop + Math.floor(h * 0.7), w, 2, '#120806');
  pxRect(ctx, cx, yTop + 2, 1, h - 4, '#120806');
  pxRect(ctx, cx - half - 1, yTop + h - 1, w + 2, 2, '#92400e');
}

function drawObsidianWallPanel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  yTop: number,
  halfW: number,
  wallH: number,
  slitCount: number,
  banners: boolean,
  withWallTorches = false
): void {
  const xL = Math.round(cx - halfW);
  const wTot = Math.round(halfW * 2);

  // Dark charcoal-obsidian ashlar keep masonry (richer stone contrast than flat brown)
  pxRect(ctx, xL - 1, yTop, wTot + 2, wallH, '#090606');
  pxRect(ctx, xL + 2, yTop + 2, wTot - 4, wallH - 4, '#241716');
  pxRect(ctx, xL + 4, yTop + 5, wTot - 8, wallH - 9, '#33201e');
  pxRect(ctx, xL + 6, yTop + 8, wTot - 12, Math.max(8, wallH - 20), '#422925');
  for (let gy = yTop + 14; gy < yTop + wallH - 16; gy += 12) {
    pxRect(ctx, xL + 5, gy, wTot - 10, 1, '#1c1110');
  }
  for (let gx = xL + 16; gx < xL + wTot - 14; gx += 16) {
    pxRect(ctx, gx, yTop + 6, 2, wallH - 18, '#1c1110');
  }
  if (wallH >= 56) {
    pxRect(ctx, xL + 3, yTop + Math.floor(wallH * 0.46), wTot - 6, 4, '#78350f');
    pxRect(ctx, xL + 4, yTop + Math.floor(wallH * 0.46) + 1, wTot - 8, 2, '#f59e0b');
  }
  // Bottom molten-bronze armored plinth wainscot
  pxRect(ctx, xL + 2, yTop + wallH - 14, wTot - 4, 12, '#1c100d');
  pxRect(ctx, xL + 4, yTop + wallH - 12, wTot - 8, 8, '#57362e');
  pxRect(ctx, xL + 4, yTop + wallH - 14, wTot - 8, 2, '#d97706');

  // Heavy obsidian corner buttress ribs with bronze rivets
  for (const dir of [-1, 1] as const) {
    const px = dir < 0 ? xL : xL + wTot - 6;
    pxRect(ctx, px, yTop, 6, wallH, '#090606');
    pxRect(ctx, px + 1, yTop + 1, 4, wallH - 2, '#422925');
    pxRect(ctx, px + 2, yTop + 2, 2, wallH - 4, '#d97706');
  }

  // Iron crenellations along upper battlement cornice + deep eave shadow
  pxRect(ctx, xL - 3, yTop - 3, wTot + 6, 5, '#090606');
  pxRect(ctx, xL - 2, yTop - 2, wTot + 4, 3, '#d97706');
  pxRect(ctx, xL + 2, yTop + 2, wTot - 4, 3, '#090606');
  for (let cxTick = xL; cxTick < xL + wTot - 4; cxTick += 10) {
    pxRect(ctx, cxTick, yTop - 6, 5, 4, '#090606');
    pxRect(ctx, cxTick + 1, yTop - 5, 3, 3, '#57362e');
  }

  // Iron-grated furnace slits
  if (slitCount > 0) {
    const usable = Math.max(16, wTot - 34);
    for (let i = 0; i < slitCount; i++) {
      const frac = slitCount === 1 ? 0.5 : i / (slitCount - 1);
      const wx = Math.round(xL + 17 + frac * usable);
      drawObsidianFurnaceSlit(ctx, wx, yTop + 9, 12, Math.max(14, wallH - 25));
    }
  }

  // Hanging crimson & gold dragon war banners
  if (banners && wTot >= 64) {
    for (const bx of [xL + 10, xL + wTot - 18]) {
      pxRect(ctx, bx, yTop + 5, 8, Math.min(28, wallH - 16), '#450a0a');
      pxRect(ctx, bx + 1, yTop + 6, 6, Math.min(24, wallH - 20), '#b91c1c');
      pxRect(ctx, bx + 3, yTop + 8, 2, Math.min(18, wallH - 24), '#fde047');
    }
  }

  // Optional glowing wall torch brackets flanking Keep facade
  if (withWallTorches) {
    for (const dir of [-1, 1] as const) {
      const tx = dir < 0 ? xL + 8 : xL + wTot - 11;
      const ty = yTop + Math.floor(wallH * 0.58);
      pxRect(ctx, tx, ty, 3, 5, '#090606');
      pxRect(ctx, tx, ty - 2, 3, 4, '#f97316');
      pxRect(ctx, tx + 1, ty - 2, 1, 3, '#fef08a');
    }
  }
}

function drawDragonCrestWheel(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  stampPixelDisk(ctx, cx, cy, r + 3, '#090606');
  stampPixelDisk(ctx, cx, cy, r + 1, '#92400e');
  stampPixelDisk(ctx, cx, cy, r, '#7f1d1d');
  stampPixelDisk(ctx, cx, cy, r - 3, '#ea580c');
  stampPixelDisk(ctx, cx, cy, r - 7, '#f59e0b');
  stampPixelDisk(ctx, cx, cy, r - 11, '#fef08a');
  stampPixelDisk(ctx, cx, cy, 4, '#ffffff');
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    for (let s = 4; s <= r; s += 2) {
      pxRect(ctx, Math.round(cx + Math.cos(a) * s), Math.round(cy + Math.sin(a) * s), 1, 1, '#78350f');
    }
  }
}

function drawDragonCrownHorns(ctx: CanvasRenderingContext2D, cx: number, yBase: number): void {
  for (const dir of [-1, 1] as const) {
    // Sculpted forged-bronze shoulder pauldron anchoring horn base
    const px = cx + dir * 42;
    pxRect(ctx, px - 6, yBase - 5, 12, 10, '#120806');
    pxRect(ctx, px - 5, yBase - 4, 10, 8, '#b45309');
    pxRect(ctx, px - 3, yBase - 3, 6, 4, '#fbbf24');
    const steps = 30;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const hx = Math.round(cx + dir * (44 + t * 44));
      const hy = Math.round(yBase - Math.pow(t, 1.32) * 52);
      const rad = Math.max(1, Math.round(7 * (1 - t * 0.76)));
      pxRect(ctx, hx - rad - 1, hy - rad - 1, rad * 2 + 2, rad * 2 + 2, '#090606');
      pxRect(ctx, hx - rad, hy - rad, rad * 2, rad * 2, t > 0.72 ? '#fef08a' : i % 4 === 0 ? '#f59e0b' : '#b45309');
      pxRect(ctx, hx - Math.max(1, rad - 2), hy - Math.max(1, rad - 2), Math.max(1, rad), Math.max(1, rad), '#fbbf24');
    }
  }
}

/**
 * Floor-layer obsidian volcanic base of Obsidian Dragon Citadel (`worldY 448..592`):
 * basalt ember-undercroft plinth (`312x92px`), twin inlaid molten forging basins,
 * `88px` Grand Obsidian Staircase with blazing flame-caps, Twin Sculpted Bronze Dragon-Guardian
 * Statues, and lower Gatehouse spliced 1:1 at `512px`.
 */
export function drawColossalInfernoCitadelBase(ctx: CanvasRenderingContext2D): void {
  const cx = (DIGI_INFERNO_CITADEL.x + DIGI_INFERNO_CITADEL.w / 2) * TILE_SIZE; // 352px
  const baseY = (DIGI_INFERNO_CITADEL.y + DIGI_INFERNO_CITADEL.h) * TILE_SIZE; // 544px

  // 1. Tight Charred-Ash Shadow Ellipse + Warm Magma Glow Halo
  ctx.fillStyle = 'rgba(18, 8, 6, 0.28)';
  ctx.beginPath();
  ctx.ellipse(cx, baseY, 176, 38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(249, 115, 22, 0.14)';
  ctx.beginPath();
  ctx.ellipse(cx, baseY, 156, 30, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Stepped Charcoal-Obsidian & Bronze-Armor Undercroft Plinth (`312 x 92px`)
  const pxL = cx - 156;
  pxRect(ctx, pxL - 4, baseY - 76, 320, 92, '#090606');
  pxRect(ctx, pxL, baseY - 74, 312, 86, '#241716');
  pxRect(ctx, pxL + 4, baseY - 72, 304, 74, '#422925');
  pxRect(ctx, pxL + 8, baseY - 69, 296, 62, '#57362e');
  pxRect(ctx, pxL + 12, baseY - 66, 288, 48, '#78350f');
  for (let bx = pxL + 6; bx < pxL + 302; bx += 16) {
    pxRect(ctx, bx, baseY - 8, 13, 14, '#090606');
    pxRect(ctx, bx + 2, baseY - 6, 9, 10, '#1c100d');
    pxRect(ctx, bx + 3, baseY - 3, 7, 4, '#ea580c');
    pxRect(ctx, bx + 5, baseY - 2, 3, 2, '#fde047');
  }
  // Crenellated bronze balustrades along plinth south edge
  pxRect(ctx, pxL + 4, baseY - 12, 104, 4, '#78350f');
  pxRect(ctx, pxL + 5, baseY - 13, 102, 2, '#f59e0b');
  pxRect(ctx, cx + 48, baseY - 12, 104, 4, '#78350f');
  pxRect(ctx, cx + 49, baseY - 13, 102, 2, '#f59e0b');

  // 3. Twin Inlaid Molten Magma Forging Basins (`cx ± 106`) with bronze spout drains
  for (const dir of [-1, 1] as const) {
    const kx = cx + dir * 106;
    const ky = baseY - 12;
    pxRect(ctx, kx - 24, ky - 8, 48, 18, '#090606');
    pxRect(ctx, kx - 22, ky - 6, 44, 14, '#92400e');
    pxRect(ctx, kx - 19, ky - 4, 38, 10, '#ea580c');
    pxRect(ctx, kx - 16, ky - 3, 32, 7, '#f97316');
    pxRect(ctx, kx - 7, ky - 1, 12, 3, '#fef08a');
    pxRect(ctx, kx - 3, ky + 7, 6, 5, '#d97706');
  }

  // 4. Sweeping 88px-Wide Grand Obsidian Staircase descending south (`baseY - 6 .. baseY + 46`)
  pxRect(ctx, cx - 46, baseY - 8, 92, 56, '#090606');
  for (let s = 0; s < 6; s++) {
    const sy = baseY - 4 + s * 8;
    const sw = 84 + s * 2;
    pxRect(ctx, cx - sw / 2, sy, sw, 6, s % 2 === 0 ? '#38231e' : '#4a2e26');
    pxRect(ctx, cx - sw / 2, sy, sw, 2, '#92400e');
    pxRect(ctx, cx - sw / 2, sy + 6, sw, 2, '#120806');
  }
  // Spiked wrought-iron stair rails capped with glowing magma orbs
  for (const dir of [-1, 1] as const) {
    const rx = dir < 0 ? cx - 45 : cx + 41;
    pxRect(ctx, rx, baseY - 8, 4, 52, '#090606');
    pxRect(ctx, rx + 1, baseY - 8, 2, 51, '#b45309');
    pxRect(ctx, rx - 1, baseY + 39, 6, 6, '#090606');
    pxRect(ctx, rx, baseY + 40, 4, 4, '#f97316');
    pxRect(ctx, rx + 1, baseY + 41, 2, 2, '#fef08a');
  }
  // Imperial Crimson & Gold Carpet Runner down Grand Staircase
  pxRect(ctx, cx - 14, baseY - 6, 28, 52, '#450a0a');
  pxRect(ctx, cx - 11, baseY - 6, 22, 51, '#dc2626');
  pxRect(ctx, cx - 4, baseY - 6, 8, 50, '#fde047');

  // Twin Sculpted Bronze Dragon-Guardian Statues flanking stair mouth (`cx ± 54`)
  for (const dir of [-1, 1] as const) {
    const gx = cx + dir * 54;
    const gy = baseY + 38;
    pxRect(ctx, gx - 8, gy, 16, 8, '#090606');
    pxRect(ctx, gx - 7, gy + 1, 14, 5, '#78350f');
    pxRect(ctx, gx - 6, gy + 1, 12, 2, '#d97706');
    // Dragon guardian wings, torso & horned head
    pxRect(ctx, gx - 7, gy - 12, 14, 8, '#451a03');
    pxRect(ctx, gx - 5, gy - 11, 10, 11, '#b45309');
    pxRect(ctx, gx - 4, gy - 15, 8, 5, '#d97706');
    pxRect(ctx, gx - 4, gy - 18, 2, 3, '#fde047');
    pxRect(ctx, gx + 2, gy - 18, 2, 3, '#fde047');
    pxRect(ctx, gx + (dir < 0 ? 1 : -3), gy - 13, 2, 2, '#fef08a');
  }

  // 5. Lower Keep Gatehouse & Twin Flank Bastion Walls across splice `512px..542px`
  drawObsidianWallPanel(ctx, cx, baseY - 42, 82, 40, 4, false, true);
  pxRect(ctx, cx - 28, baseY - 40, 56, 38, '#090606');
  pxRect(ctx, cx - 24, baseY - 36, 48, 34, '#1c100d');
  pxRect(ctx, cx - 14, baseY - 12, 28, 12, '#c2410c');
  pxRect(ctx, cx - 10, baseY - 14, 20, 4, '#fef08a');
  drawObsidianWallPanel(ctx, cx - 114, baseY - 40, 38, 38, 2, false);
  drawObsidianWallPanel(ctx, cx + 114, baseY - 40, 38, 38, 2, false);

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
 * Sweeping Bronze Dragon Crown Horns, Balanced Caldera Lava Spire, Molten Dragon Crest Wheel,
 * Horned Dragon-Maw Archway, Iron-Chain Battlement Bridges, and Twin Dragon Bastions.
 */
export function getColossalInfernoCitadelCanvas(): HTMLCanvasElement {
  if (cachedInfernoCitadelCanvas) return cachedInfernoCitadelCanvas;

  const c = document.createElement('canvas');
  c.width = INFERNO_W;
  c.height = INFERNO_H;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const cx = INFERNO_W / 2; // 260px

  // Layer 1: Volcanic Heat Aura & Floating Embers
  drawVolcanicSkyGlow(ctx, cx);

  // Layer 2: Outer Obsidian Basalt Crag Buttresses inside plinth width (`cx ± 142`)
  for (const dir of [-1, 1] as const) {
    const fx = cx + dir * 142;
    pxRect(ctx, fx - 16, 428, 32, 22, '#090606');
    pxRect(ctx, fx - 14, 430, 28, 16, '#78350f');
    drawObsidianSpire(ctx, fx, 430, 15, 108, true);
  }

  // Layer 3: Iron-Chain Battlement Bridges linking Twin Dragon Bastion Towers (`cx ± 114`)
  for (const dir of [-1, 1] as const) {
    const bx0 = dir < 0 ? 148 : 312;
    pxRect(ctx, bx0, 382, 60, 26, '#090606');
    pxRect(ctx, bx0 + 2, 386, 56, 18, '#38231e');
    pxRect(ctx, bx0 + 5, 390, 50, 8, '#d97706');
    for (let px = bx0 + 9; px < bx0 + 56; px += 10) {
      pxRect(ctx, px, 388, 3, 12, '#1c100d');
    }
    pxRect(ctx, bx0, 378, 60, 5, '#57362e');
  }

  // Twin Volcanic Dragon Bastion Towers (`cx ± 114` -> `146` & `374`)
  for (const dir of [-1, 1] as const) {
    const towerCx = cx + dir * 114;
    drawObsidianWallPanel(ctx, towerCx, 356, 38, 104, 2, true, true);
    drawObsidianWallPanel(ctx, towerCx, 298, 30, 58, 2, false);
    drawObsidianSpire(ctx, towerCx, 298, 34, 100, true);
    drawObsidianSpire(ctx, towerCx - 26, 356, 9, 42, false);
    drawObsidianSpire(ctx, towerCx + 26, 356, 9, 42, false);
    pxRect(ctx, towerCx - 4, 194, 8, 8, '#ea580c');
    pxRect(ctx, towerCx - 2, 192, 4, 6, '#fef08a');
  }

  // Layer 4: Colossal Central Mount Infinity Obsidian Keep (`cx = 260`)
  drawObsidianWallPanel(ctx, cx, 334, 82, 128, 4, true, true);

  // Carved Horned Dragon-Maw Archway, Amber Dragon-Brow Eyes, Fluted Iron Pillars & Chain Braziers
  pxRect(ctx, cx - 34, 352, 68, 106, '#090606');
  pxRect(ctx, cx - 30, 356, 60, 102, '#160d0b');
  // Sculpted dark obsidian dragon-brow lintel with glowing amber eyes
  pxRect(ctx, cx - 26, 340, 52, 18, '#090606');
  pxRect(ctx, cx - 20, 342, 40, 12, '#422925');
  pxRect(ctx, cx - 12, 346, 5, 3, '#f97316');
  pxRect(ctx, cx - 10, 347, 2, 2, '#fef08a');
  pxRect(ctx, cx + 7, 346, 5, 3, '#f97316');
  pxRect(ctx, cx + 9, 347, 2, 2, '#fef08a');
  pxRect(ctx, cx - 26, 355, 52, 3, '#d97706');
  // Jagged obsidian & ivory fangs lining dragon maw arch
  for (const fx of [cx - 19, cx - 7, cx + 4, cx + 16]) {
    pxRect(ctx, fx, 358, 3, 7, '#d6d3d1');
    pxRect(ctx, fx + 1, 360, 1, 6, '#ffffff');
  }
  // Fluted forged-iron entrance pillars & hanging molten portal braziers
  for (const dir of [-1, 1] as const) {
    const colX = cx + dir * 28;
    pxRect(ctx, colX - 3, 358, 6, 96, '#334155');
    pxRect(ctx, colX - 1, 358, 2, 96, '#94a3b8');
    pxRect(ctx, colX - 4, 356, 8, 4, '#d97706');
    const bx = cx + dir * 18;
    pxRect(ctx, bx - 3, 434, 6, 12, '#090606');
    pxRect(ctx, bx - 2, 429, 4, 6, '#ea580c');
    pxRect(ctx, bx - 1, 428, 2, 4, '#fef08a');
  }
  // Anvil Altar Pedestal & Glowing Molten Dragon Digi-Core (`y = 392..424`)
  pxRect(ctx, cx - 14, 434, 28, 18, '#45241b');
  pxRect(ctx, cx - 10, 430, 20, 6, '#d97706');
  pxRect(ctx, cx - 10, 392, 20, 28, '#c2410c');
  pxRect(ctx, cx - 7, 395, 14, 22, '#f97316');
  pxRect(ctx, cx - 4, 398, 8, 14, '#fde047');
  pxRect(ctx, cx - 2, 400, 4, 9, '#ffffff');

  // Second Tier Crucible Hall (`y = 240..334`) + Turrets + Dragon Crest Wheel + Twin Lava Streams
  drawObsidianWallPanel(ctx, cx, 240, 66, 94, 2, true);
  drawObsidianSpire(ctx, cx - 66, 242, 11, 62, false);
  drawObsidianSpire(ctx, cx + 66, 242, 11, 62, false);
  drawDragonCrestWheel(ctx, cx, 286, 21);
  for (const dir of [-1, 1] as const) {
    pxRect(ctx, cx + dir * 42 - 2, 250, 4, 84, '#ea580c');
    pxRect(ctx, cx + dir * 42 - 1, 252, 2, 80, '#fde047');
  }

  // Third Tier Upper Belfry (`y = 180..240`) + Sweeping Imperial Dragon Crown Horns
  drawObsidianWallPanel(ctx, cx, 180, 44, 60, 3, false);
  drawDragonCrownHorns(ctx, cx, 198);
  drawObsidianSpire(ctx, cx - 46, 182, 10, 48, false);
  drawObsidianSpire(ctx, cx + 46, 182, 10, 48, false);

  // Balanced Volcanic Caldera Spire (`yBase = 180, height = 82` -> crater at `98`, clearing north coast!)
  drawObsidianSpire(ctx, cx, 180, 44, 82, true);
  // Open glowing lava crater rim & floating Solar Ember Crown orb
  pxRect(ctx, cx - 10, 96, 20, 6, '#090606');
  pxRect(ctx, cx - 8, 94, 16, 6, '#ea580c');
  pxRect(ctx, cx - 5, 95, 10, 4, '#f97316');
  pxRect(ctx, cx - 3, 93, 6, 4, '#fef08a');
  pxRect(ctx, cx - 1, 87, 2, 10, '#ffffff');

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
 * Obsidian Dragon Citadel's ground splice (`worldY <= pos.y + pos.h`) is occluded by its spires,
 * dragon horns, twin bastion towers, or basalt buttresses so it smoothly turns translucent (`alpha = 0.38`).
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

      // 1. Central Obsidian Keep & Balanced Caldera Spire (`ly = 88..448`)
      if (ly >= 88 && ly <= 448) {
        const taper = ly <= 140 ? 26 : ly <= 182 ? 52 : ly <= 242 ? 70 : 88;
        if (Math.abs(lx - cx) <= taper) {
          return true;
        }
      }

      // 2. Curved Forged-Bronze Dragon Crown Horns (`ly = 138..212`)
      if (ly >= 138 && ly <= 212 && Math.abs(lx - cx) <= 92) {
        return true;
      }

      // 3. Twin Volcanic Dragon Bastion Towers (`ly = 194..448`)
      if (ly >= 194 && ly <= 448 && (Math.abs(lx - (cx - 114)) <= 40 || Math.abs(lx - (cx + 114)) <= 40)) {
        return true;
      }

      // 4. Outer Obsidian Basalt Crag Buttresses (`ly = 320..448`)
      if (ly >= 320 && ly <= 448 && Math.abs(lx - cx) >= 126 && Math.abs(lx - cx) <= 160) {
        return true;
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
  // Airy translucent seafoam-teal & white breeze halo strictly within cx ± 110 (worldX >= 1140px)
  ctx.fillStyle = 'rgba(45, 212, 191, 0.16)';
  ctx.beginPath();
  ctx.ellipse(cx, 130, 108, 54, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(240, 253, 250, 0.16)';
  ctx.beginPath();
  ctx.ellipse(cx, 120, 74, 38, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const dist = 46 + (i % 3) * 18;
    const sx = Math.round(cx + Math.cos(a) * dist * 1.15);
    const sy = Math.round(122 + Math.sin(a) * dist * 0.58);
    pxRect(ctx, sx - 2, sy, 5, 1, i % 2 === 0 ? '#5eead4' : '#ffffff');
    pxRect(ctx, sx, sy - 1, 1, 3, '#fde047');
  }
}

/**
 * Curved ribbed turquoise-jade bell/onion wind-temple dome with shingled courses,
 * pearl highlight sheen, gilded meridian ribs, and golden weathervane collar.
 */
function drawZephyrDome(
  ctx: CanvasRenderingContext2D,
  cx: number,
  yBase: number,
  halfW: number,
  height: number
): void {
  for (let dy = 0; dy <= height; dy++) {
    const t = dy / Math.max(1, height);
    const sy = Math.round(yBase - dy);
    const swell = Math.sin(t * Math.PI * 0.85) * 0.14;
    const curHalf = Math.max(1, Math.round(halfW * (Math.pow(1 - t, 0.78) + swell * (1 - t * 0.6))));
    const xL = Math.round(cx - curHalf);
    const xR = Math.round(cx + curHalf);

    pxRect(ctx, xL - 1, sy, 1, 1, '#134e4a');
    pxRect(ctx, xR + 1, sy, 1, 1, '#134e4a');

    const isRib = dy > 2 && dy % 7 === 0;
    const centerSplit = Math.round(cx - curHalf * 0.08);
    if (centerSplit > xL) {
      ctx.fillStyle = isRib ? '#115e59' : t > 0.7 ? '#14b8a6' : t > 0.3 ? '#0f766e' : '#134e4a';
      ctx.fillRect(xL, sy, centerSplit - xL, 1);
    }
    const midW = Math.max(1, Math.round(curHalf * 0.42));
    ctx.fillStyle = isRib ? '#0f766e' : t > 0.65 ? '#99f6e4' : '#2dd4bf';
    ctx.fillRect(centerSplit, sy, midW, 1);

    const rightStart = centerSplit + midW;
    if (xR >= rightStart) {
      ctx.fillStyle = isRib ? '#2dd4bf' : t > 0.55 ? '#fefce8' : '#5eead4';
      ctx.fillRect(rightStart, sy, xR - rightStart + 1, 1);
    }

    // Horizontal gold-and-ivory wind-ring molding bands
    if (dy > 4 && dy < height - 6 && dy % 14 < 2 && curHalf > 6) {
      ctx.fillStyle = '#fde047';
      ctx.fillRect(xL + 1, sy, Math.max(2, xR - xL - 1), 1);
    }
  }
  pxRect(ctx, Math.round(cx - halfW - 3), yBase - 2, Math.round(halfW * 2 + 6), 4, '#134e4a');
  pxRect(ctx, Math.round(cx - halfW - 1), yBase - 1, Math.round(halfW * 2 + 2), 2, '#fbbf24');
  pxRect(ctx, Math.round(cx - halfW), yBase - 3, Math.round(halfW * 2), 1, '#f0fdfa');
}

function drawZephyrWallPanel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  yTop: number,
  halfW: number,
  wallH: number,
  archCount: number,
  banners: boolean,
  withWallLanterns = false
): void {
  const xL = Math.round(cx - halfW);
  const wTot = Math.round(halfW * 2);

  // Warm cream-alabaster classical marble masonry + staggered ashlar courses
  pxRect(ctx, xL - 1, yTop, wTot + 2, wallH, '#134e4a');
  pxRect(ctx, xL + 2, yTop + 2, wTot - 4, wallH - 4, '#cbd5e1');
  pxRect(ctx, xL + 4, yTop + 5, wTot - 8, wallH - 9, '#f0fdfa');
  pxRect(ctx, xL + 6, yTop + 8, wTot - 12, Math.max(8, wallH - 20), '#fefce8');
  for (let gy = yTop + 14; gy < yTop + wallH - 16; gy += 12) {
    pxRect(ctx, xL + 5, gy, wTot - 10, 1, '#ccfbf1');
  }
  for (let gx = xL + 16; gx < xL + wTot - 14; gx += 16) {
    pxRect(ctx, gx, yTop + 6, 2, wallH - 18, '#e2e8f0');
  }
  if (wallH >= 56) {
    pxRect(ctx, xL + 3, yTop + Math.floor(wallH * 0.45), wTot - 6, 4, '#0f766e');
    pxRect(ctx, xL + 4, yTop + Math.floor(wallH * 0.45) + 1, wTot - 8, 2, '#2dd4bf');
    pxRect(ctx, xL + 4, yTop + Math.floor(wallH * 0.45), wTot - 8, 1, '#fde047');
  }
  // Turquoise marble lower wainscoting
  pxRect(ctx, xL + 2, yTop + wallH - 14, wTot - 4, 12, '#0f766e');
  pxRect(ctx, xL + 4, yTop + wallH - 12, wTot - 8, 8, '#2dd4bf');
  pxRect(ctx, xL + 4, yTop + wallH - 14, wTot - 8, 2, '#fbbf24');

  // Fluted ivory-teal marble pilasters
  for (const dir of [-1, 1] as const) {
    const px = dir < 0 ? xL : xL + wTot - 6;
    pxRect(ctx, px, yTop, 6, wallH, '#134e4a');
    pxRect(ctx, px + 1, yTop + 1, 4, wallH - 2, '#14b8a6');
    pxRect(ctx, px + 2, yTop + 2, 2, wallH - 4, '#f8fafc');
  }

  // Deep eave shadow + classical dentil cornice with seafoam scalloped trim
  pxRect(ctx, xL - 3, yTop - 3, wTot + 6, 6, '#134e4a');
  pxRect(ctx, xL - 2, yTop - 2, wTot + 4, 3, '#fde047');
  pxRect(ctx, xL + 2, yTop + 3, wTot - 4, 3, '#115e59');
  for (let ix = xL + 2; ix < xL + wTot - 2; ix += 7) {
    pxRect(ctx, ix, yTop + 4, 2, 3, '#5eead4');
  }

  // Refined sky-glass arched lancet windows with gilded transoms & marble sills
  if (archCount > 0) {
    const usable = Math.max(16, wTot - 34);
    for (let i = 0; i < archCount; i++) {
      const frac = archCount === 1 ? 0.5 : i / (archCount - 1);
      const wx = Math.round(xL + 17 + frac * usable);
      const half = 6;
      const wh = Math.max(14, wallH - 25);
      pxRect(ctx, wx - half - 2, yTop + 10, half * 2 + 4, wh, '#134e4a');
      pxRect(ctx, wx - half, yTop + 8, half * 2, 5, '#0f766e');
      pxRect(ctx, wx - half, yTop + 11, half * 2, wh - 4, '#0284c7');
      pxRect(ctx, wx - half + 2, yTop + 9, half * 2 - 4, wh - 4, '#7dd3fc');
      pxRect(ctx, wx - 1, yTop + 9, 2, wh - 5, '#fefce8');
      pxRect(ctx, wx - half, yTop + 9 + Math.floor(wh * 0.42), half * 2, 1, '#fbbf24');
      pxRect(ctx, wx, yTop + 9, 1, wh - 4, '#0f766e');
      pxRect(ctx, wx - half - 2, yTop + 9 + wh - 2, half * 2 + 4, 2, '#f8fafc');
    }
  }

  // Flowing turquoise-and-gold wind pennants
  if (banners && wTot >= 64) {
    for (const bx of [xL + 10, xL + wTot - 18]) {
      pxRect(ctx, bx, yTop + 5, 8, Math.min(28, wallH - 16), '#0f766e');
      pxRect(ctx, bx + 1, yTop + 6, 6, Math.min(24, wallH - 20), '#2dd4bf');
      pxRect(ctx, bx + 3, yTop + 8, 2, Math.min(18, wallH - 24), '#fef08a');
    }
  }

  // Optional warm golden breeze lanterns along colonnade pilasters
  if (withWallLanterns) {
    for (const dir of [-1, 1] as const) {
      const lx = dir < 0 ? xL + 8 : xL + wTot - 11;
      const ly = yTop + Math.floor(wallH * 0.58);
      pxRect(ctx, lx, ly, 3, 5, '#134e4a');
      pxRect(ctx, lx, ly + 1, 3, 3, '#fbbf24');
      pxRect(ctx, lx + 1, ly + 1, 1, 2, '#ffffff');
    }
  }
}

function drawZephyrTempleWings(ctx: CanvasRenderingContext2D, cx: number): void {
  // Sweeping multi-tiered alabaster-marble & gold feathered sky-wings (`cx ± 152` -> strictly >= 1096px, clear of Yggdrasil!)
  for (const dir of [-1, 1] as const) {
    const plumes = [
      { dyTop: 254, reach: 152, thick: 20 },
      { dyTop: 292, reach: 148, thick: 19 },
      { dyTop: 332, reach: 142, thick: 17 },
      { dyTop: 372, reach: 136, thick: 14 },
    ];
    for (const p of plumes) {
      const steps = 18;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const wx = Math.round(cx + dir * (92 + t * (p.reach - 92)));
        const wy = Math.round(p.dyTop + (1 - Math.pow(t, 1.15)) * 22);
        const h = Math.max(4, Math.round(p.thick * (1 - t * 0.55)));
        pxRect(ctx, wx - 3, wy - 1, 6, h + 2, '#134e4a');
        pxRect(ctx, wx - 2, wy, 4, h, t > 0.72 ? '#5eead4' : '#e2e8f0');
        pxRect(ctx, wx - 1, wy + 1, 2, Math.max(2, h - 4), t > 0.76 ? '#fde047' : '#fefce8');
      }
    }
  }
}

function drawZephyrWindRose(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  stampPixelDisk(ctx, cx, cy, r + 3, '#134e4a');
  stampPixelDisk(ctx, cx, cy, r + 1, '#fbbf24');
  stampPixelDisk(ctx, cx, cy, r, '#0f766e');
  stampPixelDisk(ctx, cx, cy, r - 3, '#2dd4bf');
  stampPixelDisk(ctx, cx, cy, r - 7, '#fefce8');
  stampPixelDisk(ctx, cx, cy, r - 11, '#fbbf24');
  stampPixelDisk(ctx, cx, cy, 4, '#ffffff');
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    for (let s = 4; s <= r; s += 2) {
      pxRect(ctx, Math.round(cx + Math.cos(a) * s), Math.round(cy + Math.sin(a) * s), 1, 1, '#134e4a');
    }
  }
}

/**
 * Floor-layer alabaster sky-marble base of Skywind Aether Citadel (`worldY 432..576`):
 * colonnade arch plinth (`296x92px`, worldX >= 1098px), blossom garlands, twin wind-rose reflection
 * courtyards, `88px` Ivory Staircase with aquamarine finials, and Twin Sculpted Gryphon Guardians.
 */
export function drawColossalZephyrCitadelBase(ctx: CanvasRenderingContext2D): void {
  const cx = (DIGI_ZEPHYR_CITADEL.x + DIGI_ZEPHYR_CITADEL.w / 2) * TILE_SIZE; // 1248px
  const baseY = (DIGI_ZEPHYR_CITADEL.y + DIGI_ZEPHYR_CITADEL.h) * TILE_SIZE; // 528px

  // 1. Airy Teal Shadow Ellipse + Breeze Halo (worldX >= 1100px)
  ctx.fillStyle = 'rgba(19, 78, 74, 0.22)';
  ctx.beginPath();
  ctx.ellipse(cx, baseY, 148, 36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(94, 234, 212, 0.14)';
  ctx.beginPath();
  ctx.ellipse(cx, baseY, 134, 28, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Stepped Alabaster-Marble & Mint-Garland Colonnade Plinth (`296 x 92px`)
  const pxL = cx - 146;
  pxRect(ctx, pxL - 2, baseY - 76, 296, 92, '#134e4a');
  pxRect(ctx, pxL, baseY - 74, 292, 86, '#0f766e');
  pxRect(ctx, pxL + 4, baseY - 72, 284, 74, '#99f6e4');
  pxRect(ctx, pxL + 8, baseY - 69, 276, 62, '#e2e8f0');
  pxRect(ctx, pxL + 12, baseY - 66, 268, 48, '#fefce8');
  for (let bx = pxL + 6; bx < pxL + 282; bx += 16) {
    pxRect(ctx, bx, baseY - 8, 13, 14, '#134e4a');
    pxRect(ctx, bx + 2, baseY - 6, 9, 10, '#14b8a6');
    pxRect(ctx, bx + 3, baseY - 6, 5, 4, '#ffffff');
    if (bx % 32 === 0) {
      pxRect(ctx, bx + 2, baseY + 1, 9, 3, '#34d399');
      pxRect(ctx, bx + 5, baseY + 1, 3, 2, '#fef08a');
    }
  }
  // Ivory & gold sanctuary balustrades
  pxRect(ctx, pxL + 4, baseY - 12, 96, 4, '#0f766e');
  pxRect(ctx, pxL + 5, baseY - 13, 94, 2, '#f8fafc');
  pxRect(ctx, cx + 46, baseY - 12, 96, 4, '#0f766e');
  pxRect(ctx, cx + 47, baseY - 13, 94, 2, '#f8fafc');

  // 3. Twin Inlaid Wind-Rose Reflection Courtyards (`cx ± 100`)
  for (const dir of [-1, 1] as const) {
    const kx = cx + dir * 100;
    const ky = baseY - 12;
    pxRect(ctx, kx - 22, ky - 8, 44, 18, '#134e4a');
    pxRect(ctx, kx - 20, ky - 6, 40, 14, '#fefce8');
    pxRect(ctx, kx - 17, ky - 4, 34, 10, '#0d9488');
    pxRect(ctx, kx - 14, ky - 3, 28, 7, '#5eead4');
    pxRect(ctx, kx - 6, ky - 1, 12, 2, '#ffffff');
  }

  // 4. Sweeping 88px-Wide Grand Ivory-Marble Staircase descending south (`baseY - 6 .. baseY + 46`)
  pxRect(ctx, cx - 46, baseY - 8, 92, 56, '#134e4a');
  for (let s = 0; s < 6; s++) {
    const sy = baseY - 4 + s * 8;
    const sw = 84 + s * 2;
    pxRect(ctx, cx - sw / 2, sy, sw, 6, s % 2 === 0 ? '#cbd5e1' : '#e2e8f0');
    pxRect(ctx, cx - sw / 2, sy, sw, 2, '#ffffff');
    pxRect(ctx, cx - sw / 2, sy + 6, sw, 2, '#14b8a6');
  }
  // Alabaster stair balustrades capped with glowing aquamarine wind-orbs
  for (const dir of [-1, 1] as const) {
    const rx = dir < 0 ? cx - 45 : cx + 41;
    pxRect(ctx, rx, baseY - 8, 4, 52, '#134e4a');
    pxRect(ctx, rx + 1, baseY - 8, 2, 51, '#e2e8f0');
    pxRect(ctx, rx - 1, baseY + 39, 6, 6, '#134e4a');
    pxRect(ctx, rx, baseY + 40, 4, 4, '#2dd4bf');
    pxRect(ctx, rx + 1, baseY + 41, 2, 2, '#fef08a');
  }
  // Seafoam-Teal & Gold Wind Carpet Runner
  pxRect(ctx, cx - 14, baseY - 6, 28, 52, '#134e4a');
  pxRect(ctx, cx - 11, baseY - 6, 22, 51, '#14b8a6');
  pxRect(ctx, cx - 4, baseY - 6, 8, 50, '#fde047');

  // Twin Sculpted Winged-Gryphon Guardian Statues flanking stair mouth (`cx ± 54`)
  for (const dir of [-1, 1] as const) {
    const gx = cx + dir * 54;
    const gy = baseY + 38;
    pxRect(ctx, gx - 8, gy, 16, 8, '#134e4a');
    pxRect(ctx, gx - 7, gy + 1, 14, 5, '#cbd5e1');
    pxRect(ctx, gx - 6, gy + 1, 12, 2, '#ffffff');
    // Winged marble Gryphon guardian statue with gilded crest
    pxRect(ctx, gx - 7, gy - 11, 14, 7, '#5eead4');
    pxRect(ctx, gx - 5, gy - 11, 10, 11, '#e2e8f0');
    pxRect(ctx, gx - 4, gy - 15, 8, 5, '#f8fafc');
    pxRect(ctx, gx - 2, gy - 17, 4, 2, '#fbbf24');
    pxRect(ctx, gx + (dir < 0 ? 1 : -3), gy - 13, 2, 2, '#0284c7');
  }

  // 5. Lower Sanctuary Colonnade & Flank Rotunda walls extending smoothly across splice `496px..526px`
  drawZephyrWallPanel(ctx, cx, baseY - 42, 78, 40, 4, false, true);
  pxRect(ctx, cx - 28, baseY - 40, 56, 38, '#134e4a');
  pxRect(ctx, cx - 24, baseY - 36, 48, 34, '#0f766e');
  pxRect(ctx, cx - 14, baseY - 12, 28, 12, '#2dd4bf');
  pxRect(ctx, cx - 10, baseY - 14, 20, 4, '#fde047');
  drawZephyrWallPanel(ctx, cx - 110, baseY - 40, 36, 38, 2, false);
  drawZephyrWallPanel(ctx, cx + 110, baseY - 40, 36, 38, 2, false);
}

/**
 * Cached 520x448px Colossal Skywind Aether Citadel overhead canvas:
 * Sweeping Feathered Alabaster Sky-Wings, Twin Turquoise Gale-Dome Rotundas, Winged Classical
 * Aether Archway with Gryphon Guardians, Grand Celestial Windmill Nave (`cx, 282`), and balanced Dome.
 */
export function getColossalZephyrCitadelCanvas(): HTMLCanvasElement {
  if (cachedZephyrCitadelCanvas) return cachedZephyrCitadelCanvas;

  const c = document.createElement('canvas');
  c.width = ZEPHYR_W;
  c.height = ZEPHYR_H;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const cx = ZEPHYR_W / 2; // 260px

  // Layer 1: Seafoam Wind Aura & Sparkles
  drawZephyrSkyHalo(ctx, cx);

  // Layer 2: Multi-Tiered Ivory-Marble & Gold Feathered Sky-Wings (`cx ± 152`)
  drawZephyrTempleWings(ctx, cx);

  // Layer 3: Open Arched Sky-Marble Bridges linking Twin Gale-Dome Rotundas (`cx ± 110`)
  for (const dir of [-1, 1] as const) {
    const bx0 = dir < 0 ? 152 : 310;
    pxRect(ctx, bx0, 382, 58, 26, '#134e4a');
    pxRect(ctx, bx0 + 2, 386, 54, 18, '#2dd4bf');
    pxRect(ctx, bx0 + 5, 390, 48, 9, '#fefce8');
    for (let px = bx0 + 9; px < bx0 + 54; px += 10) {
      pxRect(ctx, px, 389, 3, 12, '#0f766e');
    }
    pxRect(ctx, bx0, 378, 58, 5, '#fde047');
  }

  // Twin Gale-Dome Rotundas (`cx ± 110` -> `150` & `370`)
  for (const dir of [-1, 1] as const) {
    const towerCx = cx + dir * 110;
    drawZephyrWallPanel(ctx, towerCx, 356, 36, 104, 2, true, true);
    drawZephyrWallPanel(ctx, towerCx, 300, 28, 56, 2, false);
    for (const chX of [towerCx - 12, towerCx, towerCx + 12]) {
      pxRect(ctx, chX - 1, 312, 2, 10, '#f59e0b');
    }
    drawZephyrDome(ctx, towerCx, 300, 32, 60);
    pxRect(ctx, towerCx - 1, 224, 2, 16, '#fbbf24');
    pxRect(ctx, towerCx + 1, 226, 9, 4, '#2dd4bf');
    pxRect(ctx, towerCx + 2, 227, 6, 2, '#fef08a');
  }

  // Layer 4: Colossal Central Skywind Sanctuary (`cx = 260`)
  drawZephyrWallPanel(ctx, cx, 334, 78, 128, 4, true, true);

  // Classical Winged Aether Archway: Ivory Pediment, Winged Zephyr Medallion, Fluted Columns & Silk Drapes
  pxRect(ctx, cx - 32, 352, 64, 106, '#134e4a');
  pxRect(ctx, cx - 28, 356, 56, 102, '#0f766e');
  // Carved alabaster-and-gold arched pediment over threshold (`y = 338..356`)
  for (let row = 0; row < 16; row++) {
    const hw = Math.round(32 - row * 1.8);
    pxRect(ctx, cx - hw, 354 - row, hw * 2, 1, row < 3 ? '#fbbf24' : '#fefce8');
  }
  // Gilded Winged Zephyr Crest Medallion inside pediment
  stampPixelDisk(ctx, cx, 349, 6, '#134e4a');
  pxRect(ctx, cx - 8, 347, 16, 2, '#fde047');
  pxRect(ctx, cx - 3, 346, 6, 6, '#5eead4');
  pxRect(ctx, cx - 1, 348, 2, 2, '#ffffff');
  // Fluted alabaster marble entrance columns + flowing turquoise silk drapes + portal braziers
  for (const dir of [-1, 1] as const) {
    const colX = cx + dir * 26;
    pxRect(ctx, colX - 3, 358, 6, 96, '#e2e8f0');
    pxRect(ctx, colX - 1, 358, 2, 96, '#ffffff');
    pxRect(ctx, colX - 4, 356, 8, 4, '#fbbf24');
    // Silk drapes framing portal upper arch
    pxRect(ctx, cx + (dir < 0 ? -22 : 16), 360, 6, 20, '#14b8a6');
    pxRect(ctx, cx + (dir < 0 ? -21 : 17), 362, 3, 16, '#fde047');
    const bx = cx + dir * 16;
    pxRect(ctx, bx - 3, 434, 6, 12, '#134e4a');
    pxRect(ctx, bx - 2, 429, 4, 6, '#2dd4bf');
    pxRect(ctx, bx - 1, 428, 2, 4, '#fef08a');
  }
  // Marble Altar Pedestal & Levitating Emerald-Cyan Tempest Core (`y = 392..424`)
  pxRect(ctx, cx - 14, 434, 28, 18, '#cbd5e1');
  pxRect(ctx, cx - 10, 430, 20, 6, '#fbbf24');
  pxRect(ctx, cx - 10, 392, 20, 28, '#14b8a6');
  pxRect(ctx, cx - 7, 395, 14, 22, '#5eead4');
  pxRect(ctx, cx - 4, 398, 8, 14, '#7dd3fc');
  pxRect(ctx, cx - 2, 400, 4, 9, '#ffffff');

  // Second Tier Grand Windmill Nave (`y = 236..334`) + Side Pinnacles + Central Compass Hub
  drawZephyrWallPanel(ctx, cx, 236, 64, 98, 2, true);
  drawZephyrDome(ctx, cx - 64, 238, 10, 42);
  drawZephyrDome(ctx, cx + 64, 238, 10, 42);
  drawZephyrWindRose(ctx, cx, 282, 22);

  // Third Tier Sky-Lantern Pavilion (`y = 178..236`) + Twin Golden Vane Pinnacles
  drawZephyrWallPanel(ctx, cx, 178, 42, 58, 3, false);
  drawZephyrDome(ctx, cx - 44, 180, 9, 34);
  drawZephyrDome(ctx, cx + 44, 180, 9, 34);

  // Balanced Turquoise-Jade Celestial Bell Dome (`yBase = 178, height = 58` -> `120`) + Anemometer Finial (`104`)
  drawZephyrDome(ctx, cx, 178, 44, 58);
  pxRect(ctx, cx - 1, 98, 2, 24, '#fbbf24');
  pxRect(ctx, cx - 8, 104, 16, 2, '#f8fafc');
  pxRect(ctx, cx - 5, 101, 10, 6, '#5eead4');
  pxRect(ctx, cx - 2, 102, 4, 4, '#fef08a');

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
 * Skywind Aether Citadel's ground splice (`worldY <= pos.y + pos.h`) is occluded by its spires,
 * sky-wings, or twin gale-dome rotundas so it smoothly turns translucent (`alpha = 0.38`).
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

      // 1. Central Sanctuary, Windmill Nave & Balanced Apex Dome (`ly = 96..448`)
      if (ly >= 96 && ly <= 448) {
        const taper = ly <= 144 ? 28 : ly <= 182 ? 48 : ly <= 238 ? 68 : 84;
        if (Math.abs(lx - cx) <= taper) {
          return true;
        }
      }

      // 2. Twin Gale-Dome Rotundas (`ly = 224..448`)
      if (ly >= 224 && ly <= 448 && (Math.abs(lx - (cx - 110)) <= 38 || Math.abs(lx - (cx + 110)) <= 38)) {
        return true;
      }

      // 3. Sculpted Alabaster Sky-Wings (`ly = 250..424`)
      if (ly >= 250 && ly <= 424 && Math.abs(lx - cx) >= 92 && Math.abs(lx - cx) <= 154) {
        return true;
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

function drawKoiPond(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const w = m.w * TILE_SIZE; // 48
  const h = m.h * TILE_SIZE; // 32
  const cx = x + w / 2;
  const cy = y + h / 2;

  // Natural mossy stone-rimmed garden pond
  ctx.fillStyle = '#3f6212';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 22, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a8a29e';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 20, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0369a1';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 1, 17, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0ea5e9';
  ctx.beginPath();
  ctx.ellipse(cx - 1, cy, 14, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Lily pads & blooming pink lotus
  for (const [lx, ly, flower] of [
    [cx - 9, cy - 2, true],
    [cx + 8, cy + 2, false],
    [cx - 3, cy + 4, true],
  ] as const) {
    pxRect(ctx, lx - 2, ly - 1, 5, 4, '#15803d');
    pxRect(ctx, lx - 1, ly, 3, 2, '#4ade80');
    if (flower) {
      pxRect(ctx, lx, ly - 1, 2, 2, '#fbcfe8');
      pxRect(ctx, lx, ly, 1, 1, '#f43f5e');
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
  // Warm cedar plank deck & bamboo sudare privacy fence along north terrace
  pxRect(ctx, x + 2, y + 8, w - 4, h - 10, '#451a03');
  pxRect(ctx, x + 4, y + 10, w - 8, h - 14, '#92400e');
  pxRect(ctx, x + 6, y + 12, w - 12, h - 18, '#b45309');
  // Bamboo privacy screen & crimson-gold noren banner on north rim
  pxRect(ctx, x + 4, y + 2, w - 8, 12, '#365314');
  pxRect(ctx, x + 6, y + 3, w - 12, 9, '#a3e635');
  for (let px = x + 8; px < x + w - 8; px += 4) {
    pxRect(ctx, px, y + 3, 1, 9, '#65a30d');
  }
  pxRect(ctx, cx - 10, y + 4, 20, 6, '#991b1b');
  pxRect(ctx, cx - 8, y + 5, 16, 4, '#fde047');

  // Natural mossy stone-rimmed geothermal turquoise bath (uniform mineral outline)
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 2, 24, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#57534e';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 2, 22, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a8a29e';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 2, 20, 11.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f766e';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 3, 18, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2dd4bf';
  ctx.beginPath();
  ctx.ellipse(cx - 1, cy + 2, 15, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#99f6e4';
  ctx.beginPath();
  ctx.ellipse(cx - 4, cy, 8, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Bamboo shishi-odoshi water spout on NW rock lip + mossy accent boulders
  pxRect(ctx, x + 9, y + 11, 8, 7, '#57534e');
  pxRect(ctx, x + 10, y + 12, 6, 3, '#4ade80');
  pxRect(ctx, x + 14, y + 10, 3, 6, '#ca8a04');
  pxRect(ctx, x + 15, y + 14, 6, 2, '#facc15');
  // Floating wooden bath tub & pink sakura blossom petals
  pxRect(ctx, cx + 10, cy + 4, 5, 4, '#d97706');
  pxRect(ctx, cx + 11, cy + 5, 3, 2, '#fef08a');
  pxRect(ctx, cx - 10, cy + 4, 2, 2, '#fbcfe8');
  pxRect(ctx, cx + 2, cy - 3, 2, 2, '#f9a8d4');
  pxRect(ctx, cx - 3, cy + 6, 2, 2, '#fbcfe8');
  // Warm wooden entrance step on south deck
  pxRect(ctx, cx - 10, y + h - 5, 20, 4, '#78350f');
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

  // Weathered cedar garden border + pale cream karesansui gravel bed
  pxRect(ctx, x + 1, y + 2, w - 2, h - 4, '#5c3a21');
  pxRect(ctx, x + 3, y + 4, w - 6, h - 8, '#f5f0e1');
  pxRect(ctx, x + 4, y + 5, w - 8, h - 10, '#ebe3cf');
  // Crisp parallel & concentric raked zen sand grooves
  for (let ry = y + 7; ry < y + h - 6; ry += 4) {
    pxRect(ctx, x + 5, ry, w - 10, 1, '#d6ccb4');
  }
  // 3 Sculpted Mossy Granite Meditation Boulders rising from gravel ripples
  const stones = [
    [x + 12, y + 13, 8, 7],
    [x + 25, y + 10, 10, 8],
    [x + 34, y + 18, 7, 6],
  ] as const;
  for (const [sx, sy, sw, sh] of stones) {
    ctx.strokeStyle = '#cbbba0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(sx + sw / 2, sy + sh / 2 + 1, sw / 2 + 3, sh / 2 + 2, 0, 0, Math.PI * 2);
    ctx.stroke();
    pxRect(ctx, sx, sy, sw, sh, '#44403c');
    pxRect(ctx, sx + 1, sy + 1, sw - 2, sh - 2, '#78716c');
    pxRect(ctx, sx + 2, sy + 1, sw - 4, 2, '#a8a29e');
    pxRect(ctx, sx + 1, sy + sh - 3, 4, 2, '#4ade80');
  }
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
export function drawDigiSecretWarpCircles(ctx: CanvasRenderingContext2D): void {
  for (const seal of DIGI_SECRET_WARP_CIRCLES) {
    const cx = seal.x * TILE_SIZE + 8;
    const cy = seal.y * TILE_SIZE + 8;
    stampPixelDisk(ctx, cx, cy, 15, 'rgba(15, 23, 42, 0.36)');
    stampPixelDisk(ctx, cx, cy, 13, '#334155');
    stampPixelDisk(ctx, cx, cy, 11, '#475569');
    stampPixelDisk(ctx, cx, cy, 8, seal.color);
    stampPixelDisk(ctx, cx, cy, 5, '#0f172a');
    stampPixelDisk(ctx, cx, cy, 2, seal.glow);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      pxRect(ctx, Math.round(cx + Math.cos(a) * 10 - 1), Math.round(cy + Math.sin(a) * 10 - 1), 2, 2, seal.glow);
    }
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
export function drawYggdrasilGroundShadow(ctx: CanvasRenderingContext2D): void {
  const cx = 808;
  const cy = 678;
  ctx.save();
  // Soft asymmetric scalloped lobes matching Yggdrasil's west/center/east crown silhouette
  for (const [ox, oy, rx, ry, sd] of [
    [-128, -4, 98, 48, 17],
    [122, -8, 96, 46, 37],
    [0, -14, 152, 74, 59],
    [-46, 18, 96, 42, 79],
    [52, 16, 94, 42, 97],
  ] as const) {
    fillScallopedEllipseRows(ctx, cx + ox, cy + oy, rx, ry, sd, 'rgba(8, 28, 18, 0.13)', 1.18);
  }
  // Slightly deeper inner canopy shadow pockets
  for (const [ox, oy, rx, ry, sd] of [
    [-78, -6, 76, 36, 131],
    [76, -6, 76, 36, 157],
    [0, 4, 108, 48, 181],
  ] as const) {
    fillScallopedEllipseRows(ctx, cx + ox, cy + oy, rx, ry, sd, 'rgba(8, 28, 18, 0.09)', 1.2);
  }
  // Soft dappled golden sunlight glints filtering onto the grass & water
  ctx.fillStyle = 'rgba(254, 249, 195, 0.09)';
  for (const [dx, dy, r] of [
    [-136, -16, 14],
    [-72, 22, 12],
    [-22, -32, 15],
    [28, -26, 14],
    [94, -18, 13],
    [138, 12, 12],
    [-108, 14, 10],
    [48, 24, 11],
    [0, 32, 12],
  ] as const) {
    ctx.beginPath();
    ctx.ellipse(cx + dx, cy + dy, r, Math.round(r * 0.56), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Draws a 2x2 Carved Golden-Alabaster Healing Spring Fountain in File City Hub. */
function drawSanctuaryFountain(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const cx = x + 16;
  const cy = y + 17;

  drawGroundShadow(ctx, cx, y + 29, 15, 5);
  stampPixelDisk(ctx, cx, cy, 14, '#1e293b');
  stampPixelDisk(ctx, cx, cy, 13, '#e2e8f0');
  stampPixelDisk(ctx, cx, cy, 11, '#f8fafc');
  stampPixelDisk(ctx, cx, cy, 9, '#0284c7');
  stampPixelDisk(ctx, cx, cy, 6, '#38bdf8');
  stampPixelDisk(ctx, cx - 1, cy - 1, 3, '#99f6e4');
  // Central golden-marble spout spire
  pxRect(ctx, cx - 3, cy - 8, 6, 9, '#78350f');
  pxRect(ctx, cx - 2, cy - 9, 4, 9, '#fbbf24');
  pxRect(ctx, cx - 1, cy - 12, 2, 4, '#67e8f9');
  pxRect(ctx, cx - 1, cy - 13, 2, 2, '#ffffff');
}

/** Draws a 2x2 File City Quest & Fast-Travel Notice Board in File City Hub. */
function drawQuestWaystoneBoard(ctx: CanvasRenderingContext2D, m: DigiMonumentSpec): void {
  const x = m.x * TILE_SIZE;
  const y = m.y * TILE_SIZE;
  const cx = x + 16;

  drawGroundShadow(ctx, cx, y + 29, 13, 4);
  // Timber posts & gabled notice canopy
  pxRect(ctx, x + 5, y + 8, 4, 21, '#451a03');
  pxRect(ctx, x + 6, y + 9, 2, 19, '#92400e');
  pxRect(ctx, x + 23, y + 8, 4, 21, '#451a03');
  pxRect(ctx, x + 24, y + 9, 2, 19, '#92400e');
  // Corkboard slate backing & pinned colored biome crest scrolls
  pxRect(ctx, x + 6, y + 9, 20, 14, '#3f1d0b');
  pxRect(ctx, x + 8, y + 11, 16, 10, '#d97706');
  pxRect(ctx, x + 9, y + 12, 6, 4, '#fef3c7');
  pxRect(ctx, x + 17, y + 12, 6, 4, '#ccfbf1');
  pxRect(ctx, x + 9, y + 17, 6, 3, '#e0f2fe');
  pxRect(ctx, x + 17, y + 17, 6, 3, '#fce7f3');
  // Carved timber roof & cyan fast-travel waystone crystal orb atop gable
  pxRect(ctx, x + 3, y + 5, 26, 4, '#451a03');
  pxRect(ctx, x + 5, y + 3, 22, 4, '#b45309');
  pxRect(ctx, cx - 3, y - 1, 6, 5, '#0369a1');
  pxRect(ctx, cx - 2, y, 4, 3, '#38bdf8');
  pxRect(ctx, cx - 1, y, 2, 2, '#fef08a');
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

const portalArchAlphas = [1.0, 1.0, 1.0, 1.0];

function stepArchAlpha(idx: number, occluded: boolean): number {
  const target = occluded ? 0.56 : 1.0;
  if (Math.abs(portalArchAlphas[idx] - target) <= 0.01) {
    portalArchAlphas[idx] = target;
  } else {
    portalArchAlphas[idx] += (target - portalArchAlphas[idx]) * 0.22;
  }
  return portalArchAlphas[idx];
}

function isNearBox(
  focus: { px: number; py: number; fx?: number; fy?: number } | undefined,
  x0: number,
  y0: number,
  x1: number,
  y1: number
): boolean {
  if (!focus) return false;
  const hitP = focus.px >= x0 && focus.px <= x1 && focus.py >= y0 && focus.py <= y1;
  const hitF =
    focus.fx !== undefined &&
    focus.fy !== undefined &&
    focus.fx >= x0 &&
    focus.fx <= x1 &&
    focus.fy >= y0 &&
    focus.fy <= y1;
  return hitP || hitF;
}

/**
 * Renders 4 Sculpted 2.5D Walk-Under Triumphal Archways spanning all 4 straight cardinal portal avenues
 * inside the overhead layer (`renderDigiWorldOverheads`), anchored atop each corridor's existing pier pair.
 */
export function drawPortalAvenueArchOverheads(
  ctx: CanvasRenderingContext2D,
  tick: number,
  view: { x0: number; y0: number; x1: number; y1: number },
  focus?: { px: number; py: number; fx?: number; fy?: number }
): void {
  const pulseOn = Math.floor(tick / 14) % 2 === 0;

  // 1. North Digital Sanctum Arch bridging (47, 11) <-> (53, 11) [x = 755..861, y = 146..176]
  if (861 >= view.x0 && 755 <= view.x1 && 176 >= view.y0 && 146 <= view.y1) {
    const alpha = stepArchAlpha(0, isNearBox(focus, 768, 152, 848, 188));
    ctx.save();
    ctx.globalAlpha = alpha;
    // Stepped center crown crest
    pxRect(ctx, 794, 145, 28, 11, '#0f172a');
    pxRect(ctx, 796, 146, 24, 9, '#f1f5f9');
    pxRect(ctx, 798, 147, 20, 3, '#fbbf24');
    // Main silver-cobalt bridge lintel spanning pier-to-pier
    pxRect(ctx, 755, 153, 106, 15, '#0f172a');
    pxRect(ctx, 757, 154, 102, 13, '#e2e8f0');
    pxRect(ctx, 759, 155, 98, 5, '#f8fafc');
    pxRect(ctx, 758, 161, 100, 4, '#0284c7');
    pxRect(ctx, 760, 162, 96, 2, pulseOn ? '#7dd3fc' : '#38bdf8');
    // Inner-shoulder hanging cyan banners (keeps x=784..832 clear)
    for (const bx of [769, 841] as const) {
      pxRect(ctx, bx, 166, 6, 10, '#0f172a');
      pxRect(ctx, bx + 1, 167, 4, 8, '#0284c7');
      pxRect(ctx, bx + 2, 168, 2, 5, '#bae6fd');
    }
    // Pulsing sapphire File Island keystone medallion
    pxRect(ctx, 802, 150, 12, 12, '#0369a1');
    pxRect(ctx, 804, 152, 8, 8, '#fbbf24');
    pxRect(ctx, 805, 153, 6, 6, pulseOn ? '#e0f2fe' : '#38bdf8');
    ctx.restore();
  }

  // 2. South Royal Triumphal Arch bridging (47, 85) <-> (53, 85) [x = 755..861, y = 1324..1358]
  if (861 >= view.x0 && 755 <= view.x1 && 1358 >= view.y0 && 1324 <= view.y1) {
    const alpha = stepArchAlpha(1, isNearBox(focus, 768, 1330, 848, 1368));
    ctx.save();
    ctx.globalAlpha = alpha;
    // Battlement merlons along crown
    for (let mx = 759; mx <= 849; mx += 18) {
      pxRect(ctx, mx, 1325, 10, 6, '#44403c');
      pxRect(ctx, mx + 1, 1326, 8, 4, '#f5f5f4');
    }
    // Center stepped shield crown
    pxRect(ctx, 793, 1322, 30, 12, '#44403c');
    pxRect(ctx, 795, 1323, 26, 10, '#d6d3d1');
    pxRect(ctx, 797, 1325, 22, 3, '#fbbf24');
    // Main carved sandstone & gold entablature
    pxRect(ctx, 755, 1330, 106, 16, '#44403c');
    pxRect(ctx, 757, 1331, 102, 14, '#e7e5e4');
    pxRect(ctx, 759, 1332, 98, 4, '#fafaf9');
    pxRect(ctx, 758, 1337, 100, 4, '#b45309');
    pxRect(ctx, 759, 1338, 98, 2, '#fbbf24');
    pxRect(ctx, 759, 1341, 98, 3, '#991b1b');
    // Twin hanging crimson-gold banners + warm arch lanterns
    for (const bx of [768, 842] as const) {
      pxRect(ctx, bx, 1344, 6, 11, '#44403c');
      pxRect(ctx, bx + 1, 1345, 4, 9, '#dc2626');
      pxRect(ctx, bx + 2, 1346, 2, 6, '#fde047');
    }
    // Royal Crimson-and-Gold Crown Shield Keystone
    pxRect(ctx, 801, 1327, 14, 15, '#78350f');
    pxRect(ctx, 802, 1328, 12, 13, '#fbbf24');
    pxRect(ctx, 804, 1330, 8, 9, '#b91c1c');
    pxRect(ctx, 806, 1332, 4, 4, pulseOn ? '#fef08a' : '#f59e0b');
    ctx.restore();
  }

  // 3. West Abyssal Obsidian Arch bridging (14, 47) <-> (14, 53) [x = 216..248, y = 748..860]
  if (248 >= view.x0 && 216 <= view.x1 && 860 >= view.y0 && 748 <= view.y1) {
    const alpha = stepArchAlpha(2, isNearBox(focus, 214, 770, 250, 842));
    ctx.save();
    ctx.globalAlpha = alpha;
    // Oblique 2.5D dark obsidian-and-iron vertical span locking into North & South chain pillars
    pxRect(ctx, 223, 752, 18, 106, '#09060d');
    pxRect(ctx, 225, 754, 14, 102, '#271a29');
    pxRect(ctx, 228, 754, 8, 102, '#475569');
    pxRect(ctx, 230, 754, 4, 102, '#9333ea');
    // Sculpted iron-and-amethyst anchor pier capitals + clasp ribs
    for (const ry of [753, 768, 782, 816, 830, 850] as const) {
      pxRect(ctx, 222, ry, 20, 4, '#09060d');
      pxRect(ctx, 224, ry + 1, 16, 2, ry === 753 || ry === 850 ? '#c084fc' : '#94a3b8');
    }
    // Crimson-violet abyssal spandrel banners near north & south shoulders
    pxRect(ctx, 219, 761, 6, 13, '#09060d');
    pxRect(ctx, 220, 762, 4, 11, '#7e22ce');
    pxRect(ctx, 221, 763, 2, 7, '#f43f5e');
    pxRect(ctx, 219, 824, 6, 13, '#09060d');
    pxRect(ctx, 220, 825, 4, 11, '#7e22ce');
    pxRect(ctx, 221, 826, 2, 7, '#f43f5e');
    // Central serrated demon-horn keystone crest
    pxRect(ctx, 218, 790, 28, 18, '#09060d');
    pxRect(ctx, 220, 792, 24, 14, '#2e1065');
    pxRect(ctx, 222, 786, 4, 6, '#d8b4fe');
    pxRect(ctx, 238, 786, 4, 6, '#d8b4fe');
    pxRect(ctx, 226, 795, 12, 8, '#7e22ce');
    pxRect(ctx, 229, 797, 6, 4, pulseOn ? '#fef08a' : '#f43f5e');
    ctx.restore();
  }

  // 4. East Aether Winged Arch bridging (83, 47) <-> (83, 53) [x = 1314..1358, y = 748..860]
  if (1358 >= view.x0 && 1314 <= view.x1 && 860 >= view.y0 && 748 <= view.y1) {
    const alpha = stepArchAlpha(3, isNearBox(focus, 1316, 770, 1356, 842));
    ctx.save();
    ctx.globalAlpha = alpha;
    // Oblique 2.5D ivory-marble & gold vertical span locking into North & South wind banner poles
    pxRect(ctx, 1327, 752, 18, 106, '#134e4a');
    pxRect(ctx, 1329, 754, 14, 102, '#f8fafc');
    pxRect(ctx, 1332, 754, 8, 102, '#ccfbf1');
    pxRect(ctx, 1335, 754, 2, 102, '#fbbf24');
    // Sculpted gold-and-marble anchor pier capitals + clasp ribs
    for (const ry of [753, 768, 782, 816, 830, 850] as const) {
      pxRect(ctx, 1326, ry, 20, 4, '#78350f');
      pxRect(ctx, 1328, ry + 1, 16, 2, '#fbbf24');
    }
    // Turquoise wind spandrel pennants
    for (const py of [761, 824] as const) {
      pxRect(ctx, 1344, py, 6, 13, '#134e4a');
      pxRect(ctx, 1345, py + 1, 4, 11, '#14b8a6');
      pxRect(ctx, 1346, py + 2, 2, 7, '#fde047');
    }
    // Sculpted outward-flaring Alabaster-and-Gold Winged Crest Keystone
    pxRect(ctx, 1315, 793, 42, 10, '#134e4a');
    pxRect(ctx, 1317, 794, 38, 8, '#f8fafc');
    pxRect(ctx, 1319, 796, 34, 4, '#5eead4');
    pxRect(ctx, 1328, 788, 16, 20, '#0f766e');
    pxRect(ctx, 1330, 790, 12, 16, '#fbbf24');
    pxRect(ctx, 1332, 793, 8, 10, '#f8fafc');
    pxRect(ctx, 1334, 796, 4, 4, pulseOn ? '#ffffff' : '#38bdf8');
    ctx.restore();
  }
}
