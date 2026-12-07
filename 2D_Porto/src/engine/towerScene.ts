import type { Dir } from './types';
import { TILE_SIZE } from './sprites';
import { drawNpcCharacterOverworld } from './npcCharacterSprites';
import { drawPixelText } from './devScene';
import { XURKITREE_IMAGE_SRC } from './xurkitreeSprite';
import type { PokemonPMDAnimator } from './pokemonPMDAnimator';

let xurkitreeImg: HTMLImageElement | null = null;
if (typeof Image !== 'undefined') {
  xurkitreeImg = new Image();
  xurkitreeImg.src = XURKITREE_IMAGE_SRC;
}

export const TOWER_COLS = 15;
export const TOWER_ROWS = 16;
export const TOWER_SPAWN: { x: number; y: number; dir: Dir } = { x: 7, y: 14, dir: 'up' };

export type TowerFloorCode = '1F' | '2F' | '3F' | '4F' | '5F';
export type TowerEffectKind = 'battle' | 'victory' | 'radio' | 'lucky' | 'overclock' | 'bp';
export type TowerRotomFormVisual = 'base' | 'heat' | 'wash' | 'frost' | 'mow';

let highlightedTowerPropId: string | null = null;
let towerVisualState: {
  outbreakSpecies: string | null;
  floorsCleared: number;
  hasStratosBadge: boolean;
  rotomForm: TowerRotomFormVisual;
  overclockBest: number;
  dailyReady: boolean;
} = {
  outbreakSpecies: null,
  floorsCleared: 0,
  hasStratosBadge: false,
  rotomForm: 'base',
  overclockBest: 0,
  dailyReady: false,
};
let towerEffectTimer = 0;
let towerEffectMax = 84;
let towerEffectKind: TowerEffectKind = 'battle';
let towerEffectText = '';
let towerEffectColor = '#38bdf8';

export function setHighlightedTowerStation(propId: string | null) {
  highlightedTowerPropId = propId;
}

export function syncTowerVisualState(next: {
  outbreakSpecies?: string | null;
  floorsCleared?: number;
  hasStratosBadge?: boolean;
  rotomForm?: TowerRotomFormVisual;
  overclockBest?: number;
  dailyReady?: boolean;
}) {
  if (next.outbreakSpecies !== undefined) towerVisualState.outbreakSpecies = next.outbreakSpecies;
  if (typeof next.floorsCleared === 'number') towerVisualState.floorsCleared = next.floorsCleared;
  if (typeof next.hasStratosBadge === 'boolean') towerVisualState.hasStratosBadge = next.hasStratosBadge;
  if (next.rotomForm !== undefined) towerVisualState.rotomForm = next.rotomForm;
  if (typeof next.overclockBest === 'number') towerVisualState.overclockBest = next.overclockBest;
  if (typeof next.dailyReady === 'boolean') towerVisualState.dailyReady = next.dailyReady;
}

export function triggerTowerEffect(kind: TowerEffectKind, text?: string, color?: string) {
  towerEffectKind = kind;
  towerEffectMax =
    kind === 'victory' || kind === 'radio' || kind === 'overclock' ? 92 : 76;
  towerEffectTimer = towerEffectMax;
  towerEffectText =
    text ||
    (kind === 'victory'
      ? 'FLOOR CLEARED!'
      : kind === 'radio'
        ? 'BROADCAST LIVE!'
        : kind === 'lucky'
          ? 'LUCKY DRAW!'
          : kind === 'overclock'
            ? 'OVERCLOCK!'
            : kind === 'bp'
              ? 'BP REDEEMED!'
              : 'SPIRE BATTLE!');
  towerEffectColor =
    color ||
    (kind === 'victory'
      ? '#fde047'
      : kind === 'radio'
        ? '#38bdf8'
        : kind === 'lucky'
          ? '#34d399'
          : kind === 'overclock'
            ? '#c084fc'
            : kind === 'bp'
              ? '#fbbf24'
              : '#facc15');
}

// Architectural Palette — Silph-Cobalt, Titanium-Pearl & Sky-Glass HQ
const C_INK = '#0f172a';
const C_WALL_OUT = '#1b1f2b';
const C_PEARL_LIT = '#eff6ff';
const C_PEARL = '#e2e8f0';
const C_PEARL_DIM = '#cbd5e1';
const C_PILASTER = '#94a3b8';
const C_PLINTH = '#475569';
const C_COBALT_DEEP = '#1e3a8a';
const C_COBALT = '#2563eb';
const C_COBALT_LIT = '#3b82f6';
const C_SKY_GLINT = '#60a5fa';
const C_SKY_GLASS = '#38bdf8';
const C_SKY_MID = '#67e8f9';
const C_SKY_LIT = '#bae6fd';
const C_WHITE = '#f8fafc';
const C_SLATE_DARK = '#0b1222';
const C_SLATE = '#1e293b';
const C_SLATE_MID = '#334155';
const C_GOLD = '#eab308';
const C_GOLD_LIT = '#fef08a';
const C_SPIRE_RED = '#ef4444';
const C_GREEN = '#10b981';

export const TOWER_FRAME_BG = C_INK;

export const XURKITREE_HIT_ZONE = {
  xMin: 5,
  xMax: 9,
  yMin: 3,
  yMax: 5,
  cx: 7 * TILE_SIZE + TILE_SIZE / 2,
  cy: 3 * TILE_SIZE + TILE_SIZE / 2,
};

export function isTowerXurkitreeHit(tx: number, ty: number, worldX: number, worldY: number): boolean {
  const z = XURKITREE_HIT_ZONE;
  return (
    (tx >= z.xMin && tx <= z.xMax && ty >= z.yMin && ty <= z.yMax) ||
    Math.hypot(worldX - z.cx, worldY - z.cy) <= 24
  );
}

export interface TowerPropTarget {
  type: 'event' | 'note' | 'place' | 'url';
  name?: string;
  text?: string;
  id?: string;
  href?: string;
  cta?: string;
}

export interface TowerProp {
  id: string;
  kind: 'prop' | 'npc' | 'exit';
  x: number;
  y: number;
  w: number;
  h: number;
  target: TowerPropTarget;
  label: string;
  style: string;
  labelLift?: number;
  hint?: string;
  hideLabel?: boolean;
}

export const TOWER_PROPS: TowerProp[] = [
  {
    id: 'comms-crest',
    kind: 'prop',
    x: 5,
    y: 0,
    w: 5,
    h: 2,
    target: { type: 'event', name: 'comms-crest' },
    label: 'Silph Spire HQ',
    style: 'comms-crest',
    hideLabel: true,
    hint: 'Inspect Silph Skylight Atrium & Floor Progress 📡',
  },
  {
    id: 'xurkitree',
    kind: 'npc',
    x: 7,
    y: 3,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'xurkitree' },
    label: 'Xurkitree AI Host',
    style: 'xurkitree',
    labelLift: -3.25,
    hint: 'Talk to Xurkitree (Spire AI Host) ⚡',
  },
  {
    id: 'robotics-bay',
    kind: 'prop',
    x: 1,
    y: 4,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'robotics-bay' },
    label: 'Rotom Relay Bay',
    style: 'robotics-bay',
    labelLift: 0.35,
    hint: 'Inspect 2F Rotom & Magnet Relay Station ⚡',
  },
  {
    id: 'server-rack',
    kind: 'prop',
    x: 11,
    y: 4,
    w: 3,
    h: 3,
    target: { type: 'event', name: 'server-rack' },
    label: 'Radio Swarm Array',
    style: 'server-rack',
    labelLift: 0.35,
    hint: 'Tune Overworld Radio Swarm Channels 📡',
  },
  {
    id: 'zeph-guard',
    kind: 'npc',
    x: 10,
    y: 6,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'zeph-guard' },
    label: 'Guard Zeph',
    style: 'zeph-guard',
    labelLift: 0.3,
    hint: 'Talk to Cyber Guard Zeph (Overclock & BP Tech) 🛡️',
  },
  {
    id: 'career-terminal',
    kind: 'prop',
    x: 1,
    y: 9,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'career-terminal' },
    label: 'Silph Key Vault',
    style: 'career-terminal',
    labelLift: 0.35,
    hint: 'Inspect Exp. Share & Old Amber Vault Status 🔑',
  },
  {
    id: 'enterprise-hub',
    kind: 'prop',
    x: 11,
    y: 9,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'enterprise-hub' },
    label: 'Outbreak Radar',
    style: 'enterprise-hub',
    labelLift: 0.35,
    hint: 'Broadcast Mass Outbreaks to Town Square 🛰️',
  },
  {
    id: 'holo-architecture',
    kind: 'prop',
    x: 1,
    y: 12,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'holo-architecture' },
    label: 'Apex Stratos Holotable',
    style: 'holo-architecture',
    labelLift: 0.12,
    hint: 'Inspect 5F Apex Cloud Stratos Badge Progress 🏆',
  },
  {
    id: 'lounge',
    kind: 'prop',
    x: 11,
    y: 12,
    w: 3,
    h: 2,
    target: {
      type: 'event',
      name: 'lounge',
    },
    label: 'Sky Lounge Lift',
    style: 'lounge',
    labelLift: 0.16,
    hint: 'Ride the Glass Sky Lift up to 6F Executive Sky Lounge ✨',
  },
  {
    id: 'exit',
    kind: 'exit',
    x: 7,
    y: 15,
    w: 1,
    h: 1,
    target: { type: 'place', id: 'town' },
    label: 'Exit to Town',
    style: 'exit',
    hideLabel: true,
  },
];

// Collision Matrix (0 = walkable, 1 = blocked) — 15 cols x 16 rows
export const TOWER_COLLISION = new Uint8Array(TOWER_COLS * TOWER_ROWS).fill(0);
const cIdx = (x: number, y: number) => y * TOWER_COLS + x;

function markTowerSolid(x: number, y: number, w: number, h: number) {
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) {
      const tx = x + dx;
      const ty = y + dy;
      if (tx >= 0 && tx < TOWER_COLS && ty >= 0 && ty < TOWER_ROWS) {
        TOWER_COLLISION[cIdx(tx, ty)] = 1;
      }
    }
  }
}

for (let x = 0; x < TOWER_COLS; x++) {
  TOWER_COLLISION[cIdx(x, 0)] = 1;
  TOWER_COLLISION[cIdx(x, 1)] = 1;
  TOWER_COLLISION[cIdx(x, TOWER_ROWS - 1)] = 1;
}
for (let y = 0; y < TOWER_ROWS; y++) {
  TOWER_COLLISION[cIdx(0, y)] = 1;
  TOWER_COLLISION[cIdx(TOWER_COLS - 1, y)] = 1;
}

TOWER_COLLISION[cIdx(7, TOWER_ROWS - 1)] = 0;

// Solid Executive Stations (Razor-Symmetrical Left 1..3 & Right 11..13 Wings!)
markTowerSolid(5, 4, 5, 2);   // Curved Pearl & Cobalt Command Desk
markTowerSolid(6, 3, 3, 1);   // Xurkitree Conductive Stage behind desk
markTowerSolid(1, 4, 3, 2);   // Rotom Relay Bay (Left Top)
markTowerSolid(11, 4, 3, 3);  // Radio Swarm Array (Right Top)
markTowerSolid(10, 6, 1, 1);  // Cyber Guard Zeph station at (10, 6)
markTowerSolid(1, 9, 3, 2);   // Silph Key Vault (Left Mid)
markTowerSolid(11, 9, 3, 2);  // Outbreak Radar Console (Right Mid)
markTowerSolid(1, 12, 3, 2);  // Apex Stratos 3D Holotable (Left Bottom)
// Sky Lounge Glass Elevator (Right Bottom — center doorway (12, 13) stays WALKABLE to ride up!)
markTowerSolid(11, 12, 3, 1); // Top elevator header
markTowerSolid(11, 13, 1, 1); // Left titanium jamb
markTowerSolid(13, 13, 1, 1); // Right titanium jamb

function drawSilphPokeballCrest(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.fillStyle = C_INK;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C_COBALT;
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = C_WHITE;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = C_INK;
  ctx.fillRect(cx - r, cy - 1, r * 2, 2);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(cx - 2, cy - 2, 4, 4);
  ctx.fillStyle = C_GOLD_LIT;
  ctx.fillRect(cx - 1, cy - 1, 2, 2);
}

function drawTowerRibbonWindow(ctx: CanvasRenderingContext2D, wx: number, wy: number, ww: number, wh: number) {
  ctx.fillStyle = C_WALL_OUT;
  ctx.fillRect(wx - 1, wy - 1, ww + 2, wh + 2);
  ctx.fillStyle = C_PEARL_DIM;
  ctx.fillRect(wx, wy, ww, wh);
  ctx.fillStyle = C_SKY_GLASS;
  ctx.fillRect(wx + 1, wy + 1, ww - 2, wh - 3);
  ctx.fillStyle = C_SKY_LIT;
  ctx.fillRect(wx + 2, wy + 2, ww - 4, 3);
  ctx.fillStyle = C_PILASTER;
  for (let mx = wx + 12; mx < wx + ww - 4; mx += 12) {
    ctx.fillRect(mx, wy + 1, 1, wh - 3);
  }
  ctx.fillStyle = C_WHITE;
  ctx.fillRect(wx - 1, wy + wh, ww + 2, 2);
}

function drawStationHeader(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, text: string, accent: string) {
  ctx.fillStyle = C_SLATE_DARK;
  ctx.fillRect(x + 2, y + 2, w - 4, 8);
  ctx.fillStyle = accent;
  ctx.fillRect(x + 2, y + 2, w - 4, 1.5);
  // Flanking mini LED indicator dots
  ctx.fillStyle = C_GOLD_LIT;
  ctx.fillRect(x + 4, y + 5, 2, 2);
  ctx.fillStyle = accent;
  ctx.fillRect(x + w - 6, y + 5, 2, 2);
  drawPixelText(ctx, text, x + Math.floor(w / 2), y + 4, C_WHITE, 1, 'center', '#020617');
}

function drawTechZonePad(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  border: string
) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = border;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  // Metallic corner rivets
  ctx.fillStyle = border;
  ctx.fillRect(x + 2, y + 2, 2, 2);
  ctx.fillRect(x + w - 4, y + 2, 2, 2);
  ctx.fillRect(x + 2, y + h - 4, 2, 2);
  ctx.fillRect(x + w - 4, y + h - 4, 2, 2);
}

/**
 * Procedural static background renderer for Upgraded Silph Spire HQ Atrium
 */
export function createTowerBackgroundCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = TOWER_COLS * TILE_SIZE;
  canvas.height = TOWER_ROWS * TILE_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.imageSmoothingEnabled = false;
  const midX = Math.floor(canvas.width / 2);

  // 1. Titanium-Pearl Marble Atrium Floor + Central Obsidian-Sapphire Command Spine
  for (let r = 2; r < TOWER_ROWS - 1; r++) {
    for (let c = 1; c < TOWER_COLS - 1; c++) {
      const px = c * TILE_SIZE;
      const py = r * TILE_SIZE;
      const isAlt = (r + c) % 2 === 0;
      const inSpine = c >= 6 && c <= 8;
      const inConcourse = r === 7 || r === 8;

      if (inSpine) {
        ctx.fillStyle = isAlt ? C_SLATE : C_SLATE_DARK;
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        if (c === 6) {
          ctx.fillStyle = C_COBALT;
          ctx.fillRect(px, py, 2, TILE_SIZE);
          ctx.fillStyle = C_GOLD;
          ctx.fillRect(px + 2, py, 1, TILE_SIZE);
        }
        if (c === 8) {
          ctx.fillStyle = C_COBALT;
          ctx.fillRect(px + 14, py, 2, TILE_SIZE);
          ctx.fillStyle = C_GOLD;
          ctx.fillRect(px + 13, py, 1, TILE_SIZE);
        }
      } else {
        ctx.fillStyle = inConcourse
          ? isAlt
            ? '#e2ecfb'
            : '#d6e4f7'
          : isAlt
            ? C_PEARL_LIT
            : C_PEARL;
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(px, py, 15, 1);
        ctx.fillRect(px, py, 1, 15);
        ctx.fillStyle = C_PEARL_DIM;
        ctx.fillRect(px, py + 15, TILE_SIZE, 1);
        ctx.fillRect(px + 15, py, 1, TILE_SIZE);
      }
    }
  }

  // Ambient 2.5D Wall Occlusion Shadows
  ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
  ctx.fillRect(16, 32, (TOWER_COLS - 2) * TILE_SIZE, 4);
  ctx.fillRect(16, 32, 3, (TOWER_ROWS - 3) * TILE_SIZE);
  ctx.fillRect((TOWER_COLS - 1) * TILE_SIZE - 3, 32, 3, (TOWER_ROWS - 3) * TILE_SIZE);
  ctx.fillRect(16, (TOWER_ROWS - 1) * TILE_SIZE - 3, (TOWER_COLS - 2) * TILE_SIZE, 3);

  // Soft Radial Skylight Reflections under North Ribbon Windows
  for (const wx of [47, 193]) {
    const wg = ctx.createRadialGradient(wx, 34, 4, wx, 44, 30);
    wg.addColorStop(0, 'rgba(125, 211, 252, 0.25)');
    wg.addColorStop(1, 'rgba(125, 211, 252, 0)');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.arc(wx, 44, 30, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. SIX SYMMETRICAL HIGH-TECH ZONE FLOOR PADS
  // Left Wing Pads
  drawTechZonePad(ctx, 1 * TILE_SIZE - 2, 4 * TILE_SIZE - 2, 3 * TILE_SIZE + 6, 2 * TILE_SIZE + 6, '#e0f2fe', '#38bdf8'); // Rotom Bay
  drawTechZonePad(ctx, 1 * TILE_SIZE - 2, 9 * TILE_SIZE - 2, 3 * TILE_SIZE + 6, 2 * TILE_SIZE + 6, '#fef9c3', '#eab308'); // Silph Vault
  drawTechZonePad(ctx, 1 * TILE_SIZE - 2, 12 * TILE_SIZE - 2, 3 * TILE_SIZE + 6, 2 * TILE_SIZE + 6, '#dbeafe', '#2563eb'); // Apex Holo
  // Right Wing Pads
  drawTechZonePad(ctx, 11 * TILE_SIZE - 4, 4 * TILE_SIZE - 2, 3 * TILE_SIZE + 6, 3 * TILE_SIZE + 6, '#e0e7ff', '#6366f1'); // Radio Array
  drawTechZonePad(ctx, 11 * TILE_SIZE - 4, 9 * TILE_SIZE - 2, 3 * TILE_SIZE + 6, 2 * TILE_SIZE + 6, '#dcfce7', '#10b981'); // Outbreak Radar
  // Executive Navy & Gold Sky Lounge Carpet (Right Bottom)
  const slX = 11 * TILE_SIZE - 4;
  const slY = 12 * TILE_SIZE - 2;
  const slW = 3 * TILE_SIZE + 6;
  const slH = 2 * TILE_SIZE + 6;
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(slX, slY, slW, slH);
  ctx.strokeStyle = C_GOLD;
  ctx.lineWidth = 1;
  ctx.strokeRect(slX + 2.5, slY + 2.5, slW - 5, slH - 5);

  // Embedded Recessed Fiber-Optic Conduit Channels linking Center Core to All 6 Stations
  ctx.fillStyle = 'rgba(37, 99, 235, 0.25)';
  ctx.fillRect(4 * TILE_SIZE + 4, 5 * TILE_SIZE, 2 * TILE_SIZE - 4, 2);
  ctx.fillRect(9 * TILE_SIZE, 5 * TILE_SIZE, 2 * TILE_SIZE - 4, 2);
  ctx.fillRect(4 * TILE_SIZE + 4, 10 * TILE_SIZE, 2 * TILE_SIZE - 4, 2);
  ctx.fillRect(9 * TILE_SIZE, 10 * TILE_SIZE, 2 * TILE_SIZE - 4, 2);
  ctx.fillRect(4 * TILE_SIZE + 4, 13 * TILE_SIZE, 2 * TILE_SIZE - 4, 2);
  ctx.fillRect(9 * TILE_SIZE, 13 * TILE_SIZE, 2 * TILE_SIZE - 4, 2);

  // Executive Lobby Concourse Core Telemetry Seal at (7.5, 8.0)
  const sealCx = 7 * TILE_SIZE + 8;
  const sealCy = 8 * TILE_SIZE;
  ctx.fillStyle = '#071324';
  ctx.beginPath();
  ctx.arc(sealCx, sealCy, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = C_SKY_GLASS;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = C_COBALT_DEEP;
  ctx.beginPath();
  ctx.arc(sealCx, sealCy, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C_PEARL_LIT;
  ctx.beginPath();
  ctx.arc(sealCx, sealCy, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C_COBALT;
  ctx.fillRect(sealCx - 9, sealCy - 1, 18, 2);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(sealCx - 3, sealCy - 3, 6, 6);
  ctx.fillStyle = C_GOLD_LIT;
  ctx.fillRect(sealCx - 1, sealCy - 1, 2, 2);

  // 3. Stepped Pearl-Limestone, Cobalt-Steel & Glass North Wall
  ctx.fillStyle = C_COBALT_DEEP;
  ctx.fillRect(0, 0, canvas.width, 5);
  ctx.fillStyle = C_COBALT;
  ctx.fillRect(16, 1, canvas.width - 32, 3);
  ctx.fillStyle = C_SKY_GLINT;
  ctx.fillRect(16, 1, canvas.width - 32, 1);

  ctx.fillStyle = C_PEARL_LIT;
  ctx.fillRect(16, 5, canvas.width - 32, 21);
  ctx.fillStyle = C_COBALT;
  ctx.fillRect(16, 25, canvas.width - 32, 2);
  ctx.fillStyle = C_PLINTH;
  ctx.fillRect(16, 27, canvas.width - 32, 4);
  ctx.fillStyle = C_INK;
  ctx.fillRect(16, 31, canvas.width - 32, 1);

  for (const px of [15, 76, 160, 221]) {
    ctx.fillStyle = C_PILASTER;
    ctx.fillRect(px, 5, 4, 26);
    ctx.fillStyle = C_WHITE;
    ctx.fillRect(px, 5, 1, 26);
  }

  drawTowerRibbonWindow(ctx, 24, 9, 46, 14);
  drawTowerRibbonWindow(ctx, 170, 9, 46, 14);

  const domeW = 74;
  const domeX = midX - Math.floor(domeW / 2);
  ctx.fillStyle = C_INK;
  ctx.fillRect(domeX - 1, 2, domeW + 2, 28);
  ctx.fillStyle = C_COBALT_DEEP;
  ctx.fillRect(domeX, 3, domeW, 26);
  ctx.fillStyle = C_SKY_GLASS;
  ctx.fillRect(domeX + 3, 5, domeW - 6, 8);
  ctx.fillStyle = C_SKY_MID;
  ctx.fillRect(domeX + 6, 6, domeW - 12, 4);
  for (const sx of [domeX + 4, domeX + domeW - 7]) {
    ctx.fillStyle = C_SPIRE_RED;
    ctx.fillRect(sx, 4, 3, 3);
    ctx.fillStyle = C_WHITE;
    ctx.fillRect(sx, 7, 3, 2);
  }
  ctx.fillStyle = C_SLATE_DARK;
  ctx.fillRect(domeX + 2, 14, domeW - 4, 14);
  ctx.fillStyle = C_SKY_GLASS;
  ctx.fillRect(domeX + 2, 14, domeW - 4, 1);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(domeX + 2, 27, domeW - 4, 1);
  drawPixelText(ctx, 'SILPH SPIRE HQ', midX, 19, C_WHITE, 1, 'center', '#0f172a');
  drawSilphPokeballCrest(ctx, midX, 8, 5);

  // 4. West, East & South Cutaway Walls
  ctx.fillStyle = C_INK;
  ctx.fillRect(0, 0, TILE_SIZE, canvas.height);
  ctx.fillRect(canvas.width - TILE_SIZE, 0, TILE_SIZE, canvas.height);
  ctx.fillStyle = C_COBALT_DEEP;
  ctx.fillRect(2, 2, 11, canvas.height - 4);
  ctx.fillRect(canvas.width - 13, 2, 11, canvas.height - 4);
  ctx.fillStyle = C_PEARL_DIM;
  ctx.fillRect(13, 16, 2, canvas.height - 30);
  ctx.fillRect(canvas.width - 15, 16, 2, canvas.height - 30);
  ctx.fillStyle = C_SKY_GLASS;
  ctx.fillRect(15, 32, 1, canvas.height - 48);
  ctx.fillRect(canvas.width - 16, 32, 1, canvas.height - 48);

  for (const sy of [118, 188]) {
    for (const sx of [5, canvas.width - 11]) {
      ctx.fillStyle = C_INK;
      ctx.fillRect(sx, sy, 6, 10);
      ctx.fillStyle = C_COBALT;
      ctx.fillRect(sx + 1, sy + 1, 4, 8);
      ctx.fillStyle = C_SKY_LIT;
      ctx.fillRect(sx + 2, sy + 3, 2, 4);
    }
  }

  // FIXED! Centered South Portico Automatic Glass Sliding Doors & Clean EXIT Sign
  const bottomY = (TOWER_ROWS - 1) * TILE_SIZE;
  ctx.fillStyle = C_INK;
  ctx.fillRect(0, bottomY, canvas.width, TILE_SIZE);
  ctx.fillStyle = C_COBALT_DEEP;
  ctx.fillRect(2, bottomY + 2, canvas.width - 4, 12);
  ctx.fillStyle = C_PEARL_DIM;
  ctx.fillRect(15, bottomY, canvas.width - 30, 2);

  for (const px of [98, 136]) {
    ctx.fillStyle = C_PLINTH;
    ctx.fillRect(px, bottomY, 6, 15);
    ctx.fillStyle = C_GOLD;
    ctx.fillRect(px + 2, bottomY + 3, 2, 8);
  }
  const doorX = 104;
  const doorW = 32;
  ctx.fillStyle = C_COBALT;
  ctx.fillRect(doorX, bottomY + 1, doorW, 14);
  ctx.fillStyle = C_SKY_GLASS;
  ctx.fillRect(doorX + 2, bottomY + 2, doorW - 4, 12);
  ctx.fillStyle = C_SKY_LIT;
  ctx.fillRect(doorX + 3, bottomY + 3, doorW - 6, 2);
  ctx.fillStyle = C_COBALT_DEEP;
  ctx.fillRect(doorX + 5, bottomY + 5, doorW - 10, 7);
  drawPixelText(ctx, 'EXIT', midX, bottomY + 6, C_WHITE, 1, 'center', '#0f172a');

  // 5. All 7 Upgraded Executive Stations
  drawReceptionDesk(ctx, 5 * TILE_SIZE, 4 * TILE_SIZE, 5 * TILE_SIZE, 2 * TILE_SIZE);
  drawRoboticsBay(ctx, 1 * TILE_SIZE, 4 * TILE_SIZE, 3 * TILE_SIZE, 2 * TILE_SIZE);
  drawServerRacks(ctx, 11 * TILE_SIZE, 4 * TILE_SIZE, 3 * TILE_SIZE, 3 * TILE_SIZE);
  drawCareerTerminal(ctx, 1 * TILE_SIZE, 9 * TILE_SIZE, 3 * TILE_SIZE, 2 * TILE_SIZE);
  drawOutbreakRadar(ctx, 11 * TILE_SIZE, 9 * TILE_SIZE, 3 * TILE_SIZE, 2 * TILE_SIZE);
  drawHoloArchitectureTable(ctx, 1 * TILE_SIZE, 12 * TILE_SIZE, 3 * TILE_SIZE, 2 * TILE_SIZE);
  drawLounge(ctx, 11 * TILE_SIZE, 12 * TILE_SIZE, 3 * TILE_SIZE, 2 * TILE_SIZE);

  return canvas;
}

function drawRoboticsBay(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
  ctx.fillRect(x + 2, y + 3, w - 2, h);

  ctx.fillStyle = C_INK;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = C_SLATE;
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  drawStationHeader(ctx, x, y, w, 'ROTOM', C_SKY_GLASS);

  // Workbench bay interior
  ctx.fillStyle = C_SLATE_MID;
  ctx.fillRect(x + 2, y + 11, w - 4, h - 13);

  // Articulated Robotic Arm + Rotom Plasma Chamber + ESP32 PCB
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(x + 5, y + 14, 5, 11);
  ctx.fillStyle = C_INK;
  ctx.fillRect(x + 7, y + 12, 7, 3);
  ctx.fillRect(x + 12, y + 14, 3, 6);
  // Rotom Plasma Core Chamber (orange-cyan)
  ctx.fillStyle = '#071324';
  ctx.fillRect(x + 18, y + 13, 12, 14);
  ctx.fillStyle = '#f97316';
  ctx.fillRect(x + 21, y + 16, 6, 7);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 22, y + 18, 1.5, 2);
  ctx.fillRect(x + 24.5, y + 18, 1.5, 2);
  // ESP32 Sensor PCB
  ctx.fillStyle = '#059669';
  ctx.fillRect(x + 33, y + 15, 11, 10);
  ctx.fillStyle = C_PILASTER;
  ctx.fillRect(x + 35, y + 17, 5, 5);
}

function drawServerRacks(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
  ctx.fillRect(x + 2, y + 3, w - 2, h);

  ctx.fillStyle = C_INK;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = C_SLATE;
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  drawStationHeader(ctx, x, y, w, 'RADIO', '#818cf8');

  ctx.fillStyle = C_PEARL_DIM;
  ctx.fillRect(x + 2, y + 11, 2, h - 13);
  ctx.fillRect(x + w - 4, y + 11, 2, h - 13);

  for (let i = 0; i < 3; i++) {
    const sy = y + 12 + i * 11;
    ctx.fillStyle = C_SLATE_DARK;
    ctx.fillRect(x + 5, sy, w - 10, 9);
    ctx.fillStyle = C_SLATE_MID;
    ctx.fillRect(x + 7, sy + 2, w - 22, 5);
  }
}

function drawCareerTerminal(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
  ctx.fillRect(x + 2, y + 3, w - 2, h);

  ctx.fillStyle = C_INK;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = C_PEARL;
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  ctx.fillStyle = C_SLATE_DARK;
  ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
  drawStationHeader(ctx, x, y, w, 'VAULT', C_GOLD);

  // Vault Security Screen & Master Keycard Seal
  ctx.fillStyle = '#0369a1';
  ctx.fillRect(x + 4, y + 12, 24, 15);
  ctx.fillStyle = '#0c1f38';
  ctx.fillRect(x + 6, y + 14, 20, 11);
  // Golden Biometric Vault Lock Dial on Right
  ctx.fillStyle = '#334155';
  ctx.fillRect(x + 31, y + 12, 13, 15);
  ctx.fillStyle = C_GOLD;
  ctx.beginPath();
  ctx.arc(x + 37.5, y + 19.5, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + 36.5, y + 18, 2, 3);
}

function drawOutbreakRadar(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
  ctx.fillRect(x + 2, y + 3, w - 2, h);

  ctx.fillStyle = C_INK;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = C_PEARL;
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  ctx.fillStyle = C_SLATE_DARK;
  ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
  drawStationHeader(ctx, x, y, w, 'RADAR', C_GREEN);

  // Dark Radar & Telemetry Screen Housing
  ctx.fillStyle = '#06151c';
  ctx.fillRect(x + 4, y + 12, w - 8, 16);
  // Circular Radar Scope Rings (Left half)
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(x + 15, y + 20, 6.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 15, y + 20, 3.2, 0, Math.PI * 2);
  ctx.stroke();
  // Telemetry Bar Frame (Right half)
  ctx.fillStyle = '#0f2933';
  ctx.fillRect(x + 25, y + 13, 17, 14);
}

function drawHoloArchitectureTable(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = 'rgba(15, 23, 42, 0.26)';
  ctx.fillRect(x + 2, y + 4, w - 2, h - 2);

  // Sleek 3×2 Titanium Holographic Pedestal
  ctx.fillStyle = C_INK;
  ctx.fillRect(x + 1, y + 2, w - 2, h - 4);
  ctx.fillStyle = C_SLATE;
  ctx.fillRect(x + 2, y + 3, w - 4, h - 6);
  ctx.fillStyle = C_COBALT;
  ctx.fillRect(x + 2, y + h - 7, w - 4, 4);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(x + 4, y + h - 5, w - 8, 1);

  // Glowing Circular Emitter Ring in Center of Pedestal
  const cx = x + Math.floor(w / 2);
  const cy = y + 14;
  ctx.fillStyle = '#071324';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 15, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = C_SKY_GLASS;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  // Left miniature Golden Trophy + Right Badge Plaque
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(x + 5, y + 8, 5, 5);
  ctx.fillStyle = C_GOLD_LIT;
  ctx.fillRect(x + 6, y + 9, 3, 2);
  ctx.fillStyle = C_SKY_MID;
  ctx.fillRect(x + w - 10, y + 9, 5, 4);
}

function drawLounge(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  // Executive Glass Sky-Lift Portal to 6F Penthouse Sky Lounge (3×2: pillars at x=11,13; walkable doorway at (12,13)!)
  ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
  ctx.fillRect(x + 2, y + 3, w - 2, h - 1);

  // Outer Cobalt & Titanium Elevator Archway Frame
  ctx.fillStyle = C_INK;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = C_SLATE;
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  drawStationHeader(ctx, x, y, w, '6F VIP', C_GOLD);

  // Twin Left & Right Brushed Titanium Pillars with Gold Accent Strips (solid tiles 11,13 and 13,13)
  for (const px of [x + 2, x + w - 14]) {
    ctx.fillStyle = C_COBALT_DEEP;
    ctx.fillRect(px, y + 11, 12, h - 12);
    ctx.fillStyle = C_COBALT_LIT;
    ctx.fillRect(px + 2, y + 12, 8, h - 14);
    ctx.fillStyle = C_GOLD;
    ctx.fillRect(px + 5, y + 13, 2, h - 16);
  }

  // Center Walkable Illuminated Glass Sliding Doors at tile (12, 13) -> x+15..x+33
  const doorX = x + 15;
  const doorW = w - 30; // 18px wide centered cleanly on tile 12!
  ctx.fillStyle = C_INK;
  ctx.fillRect(doorX, y + 11, doorW, h - 11);
  ctx.fillStyle = C_SKY_GLASS;
  ctx.fillRect(doorX + 1, y + 12, doorW - 2, h - 12);
  ctx.fillStyle = C_SKY_LIT;
  ctx.fillRect(doorX + 2, y + 13, Math.floor((doorW - 5) / 2), h - 14);
  ctx.fillRect(doorX + Math.floor(doorW / 2) + 1, y + 13, Math.floor((doorW - 5) / 2), h - 14);
  // Center sliding door seam
  ctx.fillStyle = C_COBALT_DEEP;
  ctx.fillRect(doorX + Math.floor(doorW / 2) - 0.5, y + 12, 1, h - 12);
  // Illuminated gold doorstep threshold mat at bottom of doorway
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(doorX + 1, y + h - 2, doorW - 2, 2);
}

function drawReceptionDesk(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
  ctx.fillRect(x + 2, y + 4, w - 2, h);

  ctx.fillStyle = C_SLATE_DARK;
  ctx.fillRect(x + TILE_SIZE, y - TILE_SIZE, w - TILE_SIZE * 2, TILE_SIZE);
  ctx.fillStyle = C_COBALT;
  ctx.fillRect(x + TILE_SIZE + 2, y - TILE_SIZE + 2, w - TILE_SIZE * 2 - 4, 2);

  ctx.fillStyle = C_INK;
  ctx.fillRect(x, y + 4, w, h - 4);
  ctx.fillStyle = C_PEARL_LIT;
  ctx.fillRect(x + 1, y + 1, w - 2, 6);
  ctx.fillStyle = C_COBALT_DEEP;
  ctx.fillRect(x + 2, y + 7, w - 4, h - 9);
  ctx.fillStyle = C_SKY_GLASS;
  ctx.fillRect(x + 2, y + 7, w - 4, 1);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(x + 6, y + h - 4, w - 12, 1);

  const logoX = x + Math.floor(w / 2);
  const logoY = y + 17;
  drawSilphPokeballCrest(ctx, logoX, logoY, 6);

  for (const tx of [x + 9, x + w - 21]) {
    ctx.fillStyle = C_INK;
    ctx.fillRect(tx, y - 4, 12, 8);
    ctx.fillStyle = C_SKY_GLASS;
    ctx.fillRect(tx + 1, y - 3, 10, 6);
  }
}

export function renderTowerAnimations(
  ctx: CanvasRenderingContext2D,
  tick: number,
  activeFloor: TowerFloorCode = '1F',
  pmdAnimator?: PokemonPMDAnimator
) {
  ctx.save();

  const floorThemes: Record<TowerFloorCode, { color: string; glow: string; name: string }> = {
    '1F': { color: '#38bdf8', glow: 'rgba(56, 189, 248,', name: 'LOBBY 1F' },
    '2F': { color: '#f59e0b', glow: 'rgba(245, 158, 11,', name: 'ROTOM 2F' },
    '3F': { color: '#818cf8', glow: 'rgba(129, 140, 248,', name: 'CORE 3F' },
    '4F': { color: '#10b981', glow: 'rgba(16, 185, 129,', name: 'SKYDECK 4F' },
    '5F': { color: '#facc15', glow: 'rgba(250, 204, 21,', name: 'APEX 5F' },
  };
  const theme = floorThemes[activeFloor] || floorThemes['1F'];
  const pulseAlpha = 0.42 + 0.25 * Math.sin(tick / 12);

  // 0. Dynamic Illuminated Spine & Cross-Wing Fiber-Optic Bus Lines
  ctx.fillStyle = `${theme.glow} ${pulseAlpha})`;
  ctx.fillRect(7 * TILE_SIZE + 7, 6 * TILE_SIZE, 2, 8 * TILE_SIZE);
  const wingPulse = (tick * 0.85) % 28;
  for (const wy of [5 * TILE_SIZE, 10 * TILE_SIZE, 13 * TILE_SIZE]) {
    ctx.fillStyle = `${theme.glow} 0.45)`;
    ctx.fillRect(4 * TILE_SIZE + 4, wy, 2 * TILE_SIZE - 4, 1.5);
    ctx.fillRect(9 * TILE_SIZE, wy, 2 * TILE_SIZE - 4, 1.5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(6 * TILE_SIZE - wingPulse), wy, 2, 1.5);
    ctx.fillRect(Math.round(9 * TILE_SIZE + wingPulse), wy, 2, 1.5);
  }

  // Rotating Holographic Ring around Center Core Seal (7.5, 8.0)
  const sealCx = 7 * TILE_SIZE + 8;
  const sealCy = 8 * TILE_SIZE;
  const sealAng = tick * 0.06;
  ctx.strokeStyle = theme.color;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(sealCx, sealCy, 15, sealAng, sealAng + 1.1);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(sealCx, sealCy, 15, sealAng + Math.PI, sealAng + Math.PI + 1.1);
  ctx.stroke();

  const packetPos = (tick * 1.6) % (8 * TILE_SIZE);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(7 * TILE_SIZE + 7, 6 * TILE_SIZE + packetPos, 2, 3);
  ctx.fillStyle = theme.color;
  ctx.fillRect(7 * TILE_SIZE + 7, 6 * TILE_SIZE + ((packetPos + 32) % (8 * TILE_SIZE)), 2, 2);

  // 1. Xurkitree Ultra Beast AI Host at (7, 3)
  const cx = XURKITREE_HIT_ZONE.cx;
  const floatY = Math.floor(Math.sin(tick / 12) * 2.5);
  const cy = 3 * TILE_SIZE + 7 + floatY;

  const auraAlpha = 0.24 + Math.sin(tick / 10) * 0.12;
  const radGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 26);
  radGrad.addColorStop(0, `rgba(250, 204, 21, ${auraAlpha + 0.15})`);
  radGrad.addColorStop(0.45, `rgba(56, 189, 248, ${auraAlpha})`);
  radGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = radGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, 26, 0, Math.PI * 2);
  ctx.fill();

  const xurAnim =
    towerEffectTimer > 0 && (towerEffectKind === 'battle' || towerEffectKind === 'radio' || towerEffectKind === 'victory')
      ? 'shoot'
      : 'idle';
  const xurDrawn = pmdAnimator?.draw(
    ctx,
    'xurkitree',
    xurAnim,
    'down',
    cx,
    3 * TILE_SIZE + 16 + floatY * 0.4,
    tick,
    1.05
  );
  if (!xurDrawn) {
    if (xurkitreeImg && xurkitreeImg.complete && xurkitreeImg.naturalWidth > 0) {
      ctx.drawImage(xurkitreeImg, cx - 19, cy - 19, 38, 38);
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 3, cy - 8, 6, 6);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(cx - 5, cy - 10, 10, 2);
      ctx.fillRect(cx - 5, cy - 2, 10, 2);
      ctx.fillStyle = C_INK;
      ctx.fillRect(cx - 2, cy - 2, 4, 12);
    }
  }

  const sparkPhase = Math.floor(tick / 4) % 4;
  ctx.fillStyle = sparkPhase % 2 === 0 ? '#fde047' : '#38bdf8';
  const sparks = [
    { dx: -14 + ((tick * 3) % 28), dy: -12 + ((tick * 2) % 20) },
    { dx: 12 - ((tick * 4) % 24), dy: -8 + ((tick * 3) % 18) },
    { dx: -15 + ((tick * 5) % 30), dy: 6 - ((tick * 2) % 15) },
    { dx: 10 + ((tick * 2) % 20), dy: 8 + ((tick * 3) % 14) },
  ];
  for (const sp of sparks) {
    ctx.fillRect(cx + sp.dx, cy + sp.dy, 2, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx + sp.dx + 1, cy + sp.dy - 1, 1, 1);
    ctx.fillStyle = sparkPhase % 2 === 0 ? '#fde047' : '#38bdf8';
  }

  // 2a. Rotom Bay Plasma Pulse & Tuned Form Core at (1..3, 4..5)
  const rx = 1 * TILE_SIZE;
  const ry = 4 * TILE_SIZE;
  const rotomFormColors: Record<TowerRotomFormVisual, string> = {
    base: '#f97316',
    heat: '#ef4444',
    wash: '#38bdf8',
    frost: '#67e8f9',
    mow: '#22c55e',
  };
  const rotomCoreColor = rotomFormColors[towerVisualState.rotomForm] || '#f97316';
  ctx.fillStyle = rotomCoreColor;
  ctx.fillRect(rx + 21, ry + 16, 6, 7);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(rx + 22, ry + 18, 1.5, 2);
  ctx.fillRect(rx + 24.5, ry + 18, 1.5, 2);
  if (Math.floor(tick / 10) % 2 === 0) {
    ctx.fillStyle = rotomCoreColor;
    ctx.fillRect(rx + 20, ry + 14, 8, 1);
    ctx.fillRect(rx + 20, ry + 25, 8, 1);
  }
  if (activeFloor === '2F') {
    ctx.strokeStyle = `rgba(245, 158, 11, ${0.5 + 0.3 * Math.sin(tick / 10)})`;
    ctx.lineWidth = 1;
    ctx.strokeRect(rx + 1.5, ry + 1.5, 3 * TILE_SIZE - 3, 2 * TILE_SIZE - 3);
  }

  // 2b. Radio Array Server LEDs & Animated Equalizer Spectrum at (11..13, 4..6)
  const sx = 11 * TILE_SIZE;
  const sy = 4 * TILE_SIZE;
  for (let shelf = 0; shelf < 3; shelf++) {
    const by = sy + 14 + shelf * 11;
    const act = ((tick + shelf * 7) % 16) < 8;
    ctx.fillStyle = act ? C_GREEN : '#064e3b';
    ctx.fillRect(sx + 34, by, 2, 2);
    ctx.fillStyle = ((tick + shelf * 11) % 12) < 6 ? C_SKY_GLASS : '#1e3a8a';
    ctx.fillRect(sx + 38, by, 2, 2);
    // Mini EQ pulse bars on blade face
    for (let e = 0; e < 4; e++) {
      const ew = 1 + Math.floor(Math.abs(Math.sin(tick * 0.15 + shelf + e * 0.9)) * 4);
      ctx.fillStyle = e % 2 === 0 ? '#818cf8' : '#38bdf8';
      ctx.fillRect(sx + 8 + e * 5, by + 3 - ew, 3, ew);
    }
  }
  if (activeFloor === '3F') {
    ctx.strokeStyle = `rgba(129, 140, 248, ${0.5 + 0.3 * Math.sin(tick / 10)})`;
    ctx.lineWidth = 1;
    ctx.strokeRect(sx + 1.5, sy + 1.5, 3 * TILE_SIZE - 3, 3 * TILE_SIZE - 3);
  }

  // 2b-bis. Cyber Visor Guardian Zeph (npc_char_26) monitoring Silph Spire Server Racks at (10, 6)
  const zephFrame =
    towerEffectTimer > 0 && (towerEffectKind === 'radio' || towerEffectKind === 'overclock')
      ? Math.floor(tick / 10) % 4
      : 0;
  drawNpcCharacterOverworld(ctx, 'npc_char_26', 'right', zephFrame, 10 * TILE_SIZE, 6 * TILE_SIZE, 1, false);

  // 2c. Silph Vault Security Bars at (1..3, 9..10)
  const kx = 1 * TILE_SIZE;
  const ky = 9 * TILE_SIZE;
  for (let idx = 0; idx < 4; idx++) {
    const hBar = 3 + Math.round(Math.abs(Math.sin(tick * 0.1 + idx * 1.1)) * 5);
    ctx.fillStyle = activeFloor === '4F' ? C_GREEN : C_SKY_GLASS;
    ctx.fillRect(kx + 7 + idx * 4.5, ky + 24 - hBar, 3, hBar);
  }
  if (activeFloor === '4F') {
    ctx.strokeStyle = `rgba(16, 185, 129, ${0.5 + 0.3 * Math.sin(tick / 10)})`;
    ctx.lineWidth = 1;
    ctx.strokeRect(kx + 1.5, ky + 1.5, 3 * TILE_SIZE - 3, 2 * TILE_SIZE - 3);
  }

  // 2d. Outbreak Radar Sweeping Green Beam & Pulsing Blips at (11..13, 9..10)
  const radX = 11 * TILE_SIZE + 15;
  const radY = 9 * TILE_SIZE + 20;
  const sweepAng = tick * 0.08;
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(radX, radY);
  ctx.lineTo(radX + Math.cos(sweepAng) * 6, radY + Math.sin(sweepAng) * 6);
  ctx.stroke();
  if (Math.floor(tick / 14) % 2 === 0) {
    ctx.fillStyle = '#fde047';
    ctx.fillRect(radX + 2, radY - 3, 2, 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(radX - 4, radY + 2, 2, 2);
  }
  // Right half Kafka throughput mini-bars
  for (let col = 0; col < 3; col++) {
    const barH = 2 + Math.round((Math.sin(tick * 0.14 + col * 1.3) + 1) * 4);
    ctx.fillStyle = col % 2 === 0 ? theme.color : C_GREEN;
    ctx.fillRect(11 * TILE_SIZE + 27 + col * 5, 9 * TILE_SIZE + 25 - barH, 3, barH);
  }

  // 2e. UPGRADED! Apex Holo 3D Floating Holographic Spire & Master Ball Crown at (1..3, 12..13)
  const hCx = 1 * TILE_SIZE + 24;
  const hCy = 12 * TILE_SIZE + 6 + Math.sin(tick * 0.1) * 1.6;
  // Projection cyan light cone
  ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
  ctx.beginPath();
  ctx.moveTo(hCx - 10, 12 * TILE_SIZE + 14);
  ctx.lineTo(hCx - 5, hCy - 4);
  ctx.lineTo(hCx + 5, hCy - 4);
  ctx.lineTo(hCx + 10, 12 * TILE_SIZE + 14);
  ctx.closePath();
  ctx.fill();
  // Floating 3D Holographic Master Ball / Crown Orb
  ctx.fillStyle = '#a855f7';
  ctx.beginPath();
  ctx.arc(hCx, hCy, 5, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#e0f2fe';
  ctx.beginPath();
  ctx.arc(hCx, hCy, 5, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(hCx - 5, hCy - 0.5, 10, 1.2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(hCx - 1, hCy - 1, 2, 2);

  // 2f. Sky Lounge Glass Lift Up-Chevron & Shimmer at (11..13, 12..13)
  const liftCx = 12 * TILE_SIZE + 8;
  const liftY = 13 * TILE_SIZE + 6 + Math.round(Math.sin(tick * 0.14) * 1.4);
  ctx.fillStyle = 'rgba(254, 240, 138, 0.92)';
  ctx.fillRect(liftCx - 1, liftY - 2, 2, 1.5);
  ctx.fillRect(liftCx - 2, liftY - 0.5, 4, 1.5);
  ctx.fillRect(liftCx - 3, liftY + 1, 6, 1.5);
  // Subtle glass reflection sweep
  const glintY = 12 * TILE_SIZE + 12 + Math.floor((tick * 0.35) % 16);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
  ctx.fillRect(12 * TILE_SIZE + 1, glintY, 14, 1.5);

  // 4. 5F APEX Mode Golden Electric Surge around Xurkitree
  if (activeFloor === '5F') {
    const apexPulse = 0.5 + 0.35 * Math.sin(tick * 0.16);
    ctx.strokeStyle = `rgba(250, 204, 21, ${apexPulse.toFixed(2)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, 20 + Math.sin(tick * 0.14) * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fillRect(5 * TILE_SIZE + 14, 4 * TILE_SIZE + 22, 52, 8);
    drawPixelText(ctx, '5F APEX!', 7 * TILE_SIZE + 8, 4 * TILE_SIZE + 23, '#fde047', 1, 'center', '#0f172a');
  }

  // 5. Continuous Radio Swarm Broadcast Waves when Mass Outbreak is ON AIR
  if (towerVisualState.outbreakSpecies) {
    const dishX = 12 * TILE_SIZE + 8;
    const dishY = 5 * TILE_SIZE + 8;
    for (let r = 0; r < 2; r++) {
      const p = (tick * 0.02 + r * 0.5) % 1;
      ctx.strokeStyle = `rgba(56, 189, 248, ${(Math.max(0, 1 - p) * 0.65).toFixed(2)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(dishX, dishY, 6 + p * 26, 0, Math.PI * 2);
      ctx.stroke();
    }
    const onAirBlink = tick % 36 < 20;
    ctx.fillStyle = onAirBlink ? '#ef4444' : '#7f1d1d';
    ctx.fillRect(5 * TILE_SIZE + 4, 4, 3, 3);
    ctx.fillRect(10 * TILE_SIZE - 7, 4, 3, 3);
  }

  // 6. Cloud Stratos Badge Triumph Glint, Overclock Wave Tag & Daily LIVE! Signal
  if (towerVisualState.hasStratosBadge) {
    const sp = tick * 0.11;
    ctx.fillStyle = '#fde047';
    ctx.fillRect(Math.round(hCx + Math.cos(sp) * 12), Math.round(hCy + Math.sin(sp) * 4), 2, 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(Math.round(hCx - Math.cos(sp) * 12), Math.round(hCy - Math.sin(sp) * 4), 2, 2);
  }
  if ((towerVisualState.overclockBest || 0) > 0) {
    const ocX = 1 * TILE_SIZE + 24;
    const ocY = 12 * TILE_SIZE - 6;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.fillRect(ocX - 11, ocY, 22, 8);
    drawPixelText(ctx, `W${towerVisualState.overclockBest}`, ocX, ocY + 1, '#fde047', 1, 'center', '#0f172a');
  }
  if (towerVisualState.dailyReady) {
    const liveX = 12 * TILE_SIZE + 8;
    const liveY = 9 * TILE_SIZE - 8 + Math.round(Math.sin(tick * 0.14) * 1.4);
    ctx.fillStyle = 'rgba(21, 128, 61, 0.94)';
    ctx.fillRect(liveX - 14, liveY, 28, 8);
    drawPixelText(ctx, 'LIVE!', liveX, liveY + 1, '#fef08a', 1, 'center', '#052e16');
  }

  // 7. Interactive Spire FX
  if (towerEffectTimer > 0) {
    const progress = (towerEffectMax - towerEffectTimer) / Math.max(1, towerEffectMax);
    const alpha = Math.max(0, 1 - progress * 0.88);

    if (towerEffectKind === 'battle') {
      ctx.strokeStyle = `rgba(250, 204, 21, ${alpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sealCx - 16, sealCy - 10);
      ctx.lineTo(sealCx - 4, sealCy - 2);
      ctx.lineTo(sealCx + 5, sealCy - 8);
      ctx.lineTo(sealCx + 16, sealCy + 4);
      ctx.stroke();
      ctx.strokeStyle = `rgba(56, 189, 248, ${(alpha * 0.75).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sealCx, sealCy, 8 + progress * 26, 0, Math.PI * 2);
      ctx.stroke();
      drawPixelText(ctx, towerEffectText, sealCx, sealCy - 18, towerEffectColor, 1, 'center', '#0f172a');
    } else if (towerEffectKind === 'overclock') {
      ctx.strokeStyle = `rgba(192, 132, 252, ${alpha.toFixed(2)})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(sealCx, sealCy, 8 + progress * 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = `rgba(250, 204, 21, ${(alpha * 0.85).toFixed(2)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(sealCx, sealCy, 4 + progress * 22, 0, Math.PI * 2);
      ctx.stroke();
      drawPixelText(ctx, towerEffectText, sealCx, sealCy - 22, '#e9d5ff', 1, 'center', '#3b0764');
    } else if (towerEffectKind === 'bp') {
      const vx = Math.round(2.5 * TILE_SIZE);
      const vy = Math.round(9.5 * TILE_SIZE);
      for (let i = 0; i < 6; i++) {
        const ang = progress * 8 + (i * Math.PI) / 3;
        const r = 6 + progress * 20;
        ctx.fillStyle = i % 2 === 0 ? '#fbbf24' : '#fef08a';
        ctx.fillRect(Math.round(vx + Math.cos(ang) * r), Math.round(vy - progress * 10 + Math.sin(ang) * 9), 2, 2);
      }
      drawPixelText(ctx, towerEffectText, vx, vy - 18, '#fef08a', 1, 'center', '#78350f');
    } else if (towerEffectKind === 'victory') {
      ctx.strokeStyle = `rgba(250, 204, 21, ${alpha})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(sealCx, sealCy, 10 + progress * 36, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const ang = progress * 8 + (i * Math.PI) / 3;
        const r = 8 + progress * 28;
        ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#34d399';
        ctx.fillRect(Math.round(sealCx + Math.cos(ang) * r), Math.round(sealCy - progress * 16 + Math.sin(ang) * 10), 2, 2);
      }
      drawPixelText(ctx, towerEffectText, sealCx, sealCy - 22, '#fde047', 1, 'center', '#0f172a');
    } else if (towerEffectKind === 'radio') {
      const rx2 = 12 * TILE_SIZE + 8;
      const ry2 = 5 * TILE_SIZE + 8;
      for (let ring = 0; ring < 2; ring++) {
        const rr = ((progress + ring * 0.35) % 1) * 44;
        ctx.strokeStyle = `rgba(56, 189, 248, ${(Math.max(0, 1 - rr / 44) * 0.85).toFixed(2)})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(rx2, ry2, 5 + rr, 0, Math.PI * 2);
        ctx.stroke();
      }
      drawPixelText(ctx, towerEffectText, rx2 - 8, ry2 - 22, '#7dd3fc', 1, 'center', '#082f49');
    } else {
      for (let i = 0; i < 6; i++) {
        const ang = progress * 9 + (i * Math.PI) / 3;
        const r = 6 + progress * 22;
        ctx.fillStyle = i % 2 === 0 ? '#34d399' : '#fde047';
        ctx.fillRect(Math.round(cx + Math.cos(ang) * r), Math.round(cy + Math.sin(ang) * 10), 2, 2);
      }
      drawPixelText(ctx, towerEffectText, cx, cy - 22, '#34d399', 1, 'center', '#052e16');
    }

    towerEffectTimer--;
  }

  // 8. Active UI Station Spotlight Bracket
  if (highlightedTowerPropId) {
    const activeProp = TOWER_PROPS.find((p) => p.id === highlightedTowerPropId);
    if (activeProp) {
      const px = activeProp.x * TILE_SIZE;
      const py = activeProp.y * TILE_SIZE;
      const pw = activeProp.w * TILE_SIZE;
      const ph = activeProp.h * TILE_SIZE;
      const pulse = 0.55 + Math.sin(tick * 0.14) * 0.35;

      ctx.strokeStyle = `rgba(56, 189, 248, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(px - 1.5, py - 1.5, pw + 3, ph + 3);

      ctx.fillStyle = '#fde047';
      const corner = 5;
      ctx.fillRect(px - 2, py - 2, corner, 2);
      ctx.fillRect(px - 2, py - 2, 2, corner);
      ctx.fillRect(px + pw + 2 - corner, py - 2, corner, 2);
      ctx.fillRect(px + pw, py - 2, 2, corner);
      ctx.fillRect(px - 2, py + ph, corner, 2);
      ctx.fillRect(px - 2, py + ph + 2 - corner, 2, corner);
      ctx.fillRect(px + pw + 2 - corner, py + ph, corner, 2);
      ctx.fillRect(px + pw, py + ph + 2 - corner, 2, corner);

      const arrowX = Math.floor(px + pw / 2);
      const arrowY = Math.floor(Math.max(10, py - 6) + Math.sin(tick * 0.18) * 1.8);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(arrowX - 4, arrowY - 3, 8, 2);
      ctx.fillRect(arrowX - 3, arrowY - 1, 6, 2);
      ctx.fillRect(arrowX - 1, arrowY + 1, 2, 2);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(arrowX - 3, arrowY - 2, 6, 1.5);
      ctx.fillRect(arrowX - 2, arrowY - 0.5, 4, 1.5);
      ctx.fillRect(arrowX - 0.5, arrowY + 1, 1, 1);
    }
  }

  ctx.restore();
}
