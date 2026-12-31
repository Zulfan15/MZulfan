import { TILE_SIZE } from '../sprites';
import type { PokemonPMDAnimator } from '../pokemonPMDAnimator';
import { getRoyalCrests, type KingdomInteriorProp } from '../kingdomInteriorShared';
import {
  drawKingdomGuardians,
  renderKingdomWaves,
  type GuardianPlacement,
} from './kingdomSceneBase';
import {
  drawCastShadowRect,
  drawPixelEllipse,
  drawPixelLine,
  drawPixelRadialGlow,
  hash2,
  pxRect,
} from '../skyCastle/skyCastleArtHelpers';
import type { Dir } from '../types';

export const MAGE_COLS = 23;
export const MAGE_ROWS = 20;
export const MAGE_FRAME_BG = '#090717';
export const MAGE_SPAWN: { x: number; y: number; dir: Dir } = { x: 11, y: 17, dir: 'up' };
export const MAGE_EXIT_TILE = { x: 11, y: 19 };

export interface MageLabelSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  lift?: number;
  anchorBelow?: boolean;
  belowOffset?: number;
  proximity?: boolean;
}

export const MAGE_LABELS: Record<string, MageLabelSpec> = {
  'astral-telescope': { x: 9, y: 3, w: 5, h: 2, lift: 1.65 },
  mewtwo: { x: 14, y: 7, w: 1, h: 1, lift: 1.42 },
  'arcana-grimoire': { x: 4, y: 8, w: 2, h: 2, lift: 0.85 },
  'ley-crystal': { x: 17, y: 8, w: 2, h: 2, lift: 0.85 },
  latias: { x: 6, y: 11, w: 1, h: 1, lift: 1.25 },
  latios: { x: 16, y: 11, w: 1, h: 1, lift: 1.25 },
  'rune-circle': { x: 11, y: 11, w: 1, h: 1, anchorBelow: true, belowOffset: 0.42 },
  'alchemy-alembic': { x: 4, y: 13, w: 2, h: 2, anchorBelow: true, belowOffset: 0.32 },
  'star-orrery': { x: 17, y: 13, w: 2, h: 2, anchorBelow: true, belowOffset: 0.32 },
};

export const MAGE_PROPS: KingdomInteriorProp[] = [
  {
    id: 'mewtwo',
    kind: 'npc',
    x: 14,
    y: 7,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'mewtwo' },
    label: 'Mewtwo',
    style: 'mewtwo',
    hint: 'Consult Archmage Mewtwo beside the Starlight Dais stairs to align the 5-step ML Pipeline Constellation.',
    scrollTarget: 'mage-rune-game',
  },
  {
    id: 'astral-telescope',
    kind: 'prop',
    x: 9,
    y: 3,
    w: 5,
    h: 2,
    target: { type: 'event', name: 'astral-telescope' },
    label: 'Grand Observatory',
    style: 'telescope',
    hint: 'Double-barrel brass & gold Celestial Observatory aimed through the Grand Astral Dome into indigo starfields.',
    scrollTarget: 'mage-rune-game',
  },
  {
    id: 'arcana-grimoire',
    kind: 'prop',
    x: 4,
    y: 8,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'arcana-grimoire' },
    label: 'Research Codex',
    style: 'codex',
    hint: 'Levitating Research Codex radiating golden runes — study YOLOv11, InceptionV3 & Zulfan’s thesis research papers.',
    scrollTarget: 'mage-grimoire-section',
  },
  {
    id: 'ley-crystal',
    kind: 'prop',
    x: 17,
    y: 8,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'ley-crystal' },
    label: 'Mana Prism',
    style: 'prism',
    hint: 'Faceted amethyst–cyan–gold Mana Prism channeling arcane power — claim Eon Jetstream Haste & track the Crest of Arcana.',
    scrollTarget: 'mage-relic-section',
  },
  {
    id: 'latias',
    kind: 'npc',
    x: 6,
    y: 11,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'latias' },
    label: 'Latias',
    style: 'latias',
    hint: 'Dataset & Feature Oracle Latias — guards the West Codex & Alchemical Distillation Wing.',
    scrollTarget: 'mage-grimoire-section',
  },
  {
    id: 'latios',
    kind: 'npc',
    x: 16,
    y: 11,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'latios' },
    label: 'Latios',
    style: 'latios',
    hint: 'TensorRT Jet-Inference Guide Latios — hovers beside the Mana Prism & Celestial Orrery.',
    scrollTarget: 'mage-rune-game',
  },
  {
    id: 'rune-circle',
    kind: 'prop',
    x: 11,
    y: 11,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'rune-circle' },
    label: 'Rune Nexus',
    style: 'nexus',
    hint: 'Grand Rune Nexus at the heart of the Sanctum — fed by 4 glowing ley-lines uniting all wings.',
    scrollTarget: 'mage-rune-game',
  },
  {
    id: 'alchemy-alembic',
    kind: 'prop',
    x: 4,
    y: 13,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'alchemy-alembic' },
    label: 'Royal Alembic',
    style: 'alembic',
    hint: 'Coiled copper-and-glass distillation alembic bubbling with cyan & magenta extracts beside glowing moon-herbs.',
    scrollTarget: 'mage-grimoire-section',
  },
  {
    id: 'star-orrery',
    kind: 'prop',
    x: 17,
    y: 13,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'star-orrery' },
    label: 'Celestial Orrery',
    style: 'orrery',
    hint: '2.5D mechanical brass-and-gold solar orrery tracing future R&D horizons & planetary alignment.',
    scrollTarget: 'mage-relic-section',
  },
  {
    id: 'exit',
    kind: 'exit',
    x: 11,
    y: 19,
    w: 1,
    h: 1,
    target: { type: 'place', id: 'kingdom' },
    label: 'Exit',
    style: 'exit',
    hideLabel: true,
  },
];

const GUARDIANS: GuardianPlacement[] = [
  { kind: 'pmd', id: 'mewtwo', tx: 14, ty: 7, facing: 'down', scaleFactor: 0.86, fallbackColor: '#a855f7' },
  { kind: 'pmd', id: 'latias', tx: 6, ty: 11, facing: 'right', scaleFactor: 0.88, fallbackColor: '#f43f5e' },
  { kind: 'pmd', id: 'latios', tx: 16, ty: 11, facing: 'left', scaleFactor: 0.88, fallbackColor: '#38bdf8' },
];

const SANCTUM_PILLARS: ReadonlyArray<readonly [number, number]> = [
  [7, 8],
  [7, 14],
  [15, 8],
  [15, 14],
  [8, 16],
  [14, 16],
];

const ARCANE_BRAZIERS: ReadonlyArray<readonly [number, number]> = [
  [9, 9],
  [13, 9],
  [9, 13],
  [13, 13],
];

const BALUSTRADE_TILES: ReadonlyArray<number> = [7, 8, 14, 15];

function isWalkableFloorBase(x: number, y: number): boolean {
  // Elevated Starlight Dais (x = 7..15, y = 3..5)
  if (y >= 3 && y <= 5 && x >= 7 && x <= 15) return true;
  // Wide Carved Astral Dais Stairs (x = 9..13, y = 6; balustrades at 7..8 & 14..15 stay solid)
  if (y === 6 && x >= 9 && x <= 13) return true;
  // Chamfered Octagonal Tower Hall & Wing Alcoves (y = 7..15)
  if (y === 7 && x >= 4 && x <= 18) return true;
  if (y === 8 && x >= 3 && x <= 19) return true;
  if (y >= 9 && y <= 13 && x >= 2 && x <= 20) return true;
  if (y === 14 && x >= 3 && x <= 19) return true;
  if (y === 15 && x >= 4 && x <= 18) return true;
  // South Tower Entry Vestibule (x = 8..14, y = 16..18)
  if (y >= 16 && y <= 18 && x >= 8 && x <= 14) return true;
  // Exit Threshold Tile
  if (x === MAGE_EXIT_TILE.x && y === MAGE_EXIT_TILE.y) return true;
  return false;
}

function isInsideSanctumShell(x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= MAGE_COLS || y >= MAGE_ROWS) return false;
  if (y <= 3) return x >= 5 && x <= 17;
  if (y === 4) return x >= 3 && x <= 19;
  if (y === 5) return x >= 2 && x <= 20;
  if (y <= 7) return x >= 1 && x <= 21;
  if (y <= 13) return true;
  if (y === 14) return x >= 1 && x <= 21;
  if (y === 15) return x >= 2 && x <= 20;
  if (y === 16) return x >= 3 && x <= 19;
  if (y === 17) return x >= 5 && x <= 17;
  return x >= 6 && x <= 16;
}

export function createMageTowerCollision(): Uint8Array {
  const coll = new Uint8Array(MAGE_COLS * MAGE_ROWS);
  coll.fill(1);
  const open = (x: number, y: number) => {
    if (x >= 0 && y >= 0 && x < MAGE_COLS && y < MAGE_ROWS) {
      coll[y * MAGE_COLS + x] = 0;
    }
  };
  const block = (x: number, y: number) => {
    if (x >= 0 && y >= 0 && x < MAGE_COLS && y < MAGE_ROWS) {
      coll[y * MAGE_COLS + x] = 1;
    }
  };

  for (let y = 0; y < MAGE_ROWS; y++) {
    for (let x = 0; x < MAGE_COLS; x++) {
      if (isWalkableFloorBase(x, y)) open(x, y);
    }
  }

  // Grand Observatory Telescope (9..13, 3..4) & Central Grand Rune Nexus (11, 11)
  for (let y = 3; y <= 4; y++) {
    for (let x = 9; x <= 13; x++) block(x, y);
  }
  block(11, 11);

  // NW Corner Tower Spiral Stone Staircase Alcove (7, 3)
  block(7, 3);

  // 4 Wing Stations (2x2 each)
  for (const [bx, by] of [
    [4, 8],
    [4, 13],
    [17, 8],
    [17, 13],
  ] as const) {
    for (let dy = 0; dy < 2; dy++) {
      for (let dx = 0; dx < 2; dx++) block(bx + dx, by + dy);
    }
  }

  // 6 Marble-Gold Pillars + 4 Arcane Crystal Braziers
  for (const [px, py] of SANCTUM_PILLARS) block(px, py);
  for (const [bx, by] of ARCANE_BRAZIERS) block(bx, by);

  // 3 Guardians cleanly spaced
  for (const g of GUARDIANS) block(g.tx, g.ty);

  return coll;
}

export const MAGE_COLLISION = createMageTowerCollision();

let bgCache: HTMLCanvasElement | null = null;

function drawChamferedOctagon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  cut: number,
  color: string,
): void {
  const icx = Math.round(cx);
  const icy = Math.round(cy);
  const irx = Math.max(1, Math.round(rx));
  const iry = Math.max(1, Math.round(ry));
  const icut = Math.max(0, Math.min(Math.min(irx, iry) - 1, Math.round(cut)));
  ctx.fillStyle = color;
  for (let dy = -iry; dy <= iry; dy++) {
    const ady = Math.abs(dy);
    const edgeStartY = iry - icut;
    const inset = ady > edgeStartY ? ady - edgeStartY : 0;
    const hw = Math.max(0, irx - inset);
    if (hw > 0) ctx.fillRect(icx - hw, icy + dy, hw * 2 + 1, 1);
  }
}

function drawPixelRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
): void {
  const icx = Math.round(cx);
  const icy = Math.round(cy);
  const irx = Math.max(2, Math.round(rx));
  const iry = Math.max(2, Math.round(ry));
  ctx.fillStyle = color;
  const steps = Math.max(24, (irx + iry) * 4);
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const px = Math.round(icx + Math.cos(a) * irx);
    const py = Math.round(icy + Math.sin(a) * iry);
    ctx.fillRect(px, py, 1, 1);
  }
}

function drawObsidianMasonryRow(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  tileX: number,
  tileY: number,
  subRow: number,
): void {
  const T = TILE_SIZE;
  const tones = ['#2e2759', '#362e69', '#27214d', '#3e3575'] as const;
  const h = hash2(tileX * 17 + subRow, tileY * 11);
  const w1 = subRow % 2 === 0 ? 7 : 10;
  const sy = py + subRow * 4;
  pxRect(ctx, px, sy, T, 4, '#130f2b');
  pxRect(ctx, px, sy, w1 - 1, 3, tones[h % tones.length]);
  pxRect(ctx, px, sy, w1 - 1, 1, '#524794');
  pxRect(ctx, px + w1, sy, T - w1 - 1, 3, tones[(h >> 3) % tones.length]);
  pxRect(ctx, px + w1, sy, T - w1 - 1, 1, '#524794');
}

function drawStarryGothicWindow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  w: number,
  h: number,
): void {
  const hw = Math.floor(w / 2);
  // Pointed gold finial & stepped obsidian stone arch frame
  pxRect(ctx, cx - 1, topY - 1, 2, 2, '#fde047');
  pxRect(ctx, cx - 3, topY + 1, 6, 2, '#d4a037');
  pxRect(ctx, cx - hw + 1, topY + 3, w - 2, 2, '#130f2b');
  pxRect(ctx, cx - hw - 1, topY + 5, w + 2, h - 5, '#130f2b');
  pxRect(ctx, cx - hw, topY + 5, w, h - 6, '#3e3575');
  // Violet-indigo cosmos inside glass
  pxRect(ctx, cx - hw + 1, topY + 4, w - 2, h - 6, '#0f0c2e');
  pxRect(ctx, cx - 2, topY + 2, 4, 3, '#1e1b4b');
  pxRect(ctx, cx - hw + 2, topY + 6, w - 4, Math.floor(h * 0.45), '#311b69');
  pxRect(ctx, cx - hw + 2, topY + 10, w - 5, 5, '#4c1d95');
  // Twinkling 1px stars & crescent moon
  pxRect(ctx, cx - Math.max(2, hw - 4), topY + 7, 1, 1, '#fef9c3');
  pxRect(ctx, cx + Math.max(2, hw - 4), topY + 9, 2, 2, '#fde047');
  pxRect(ctx, cx + Math.max(1, hw - 5), topY + 9, 1, 1, '#1e1b4b');
  pxRect(ctx, cx - 2, topY + Math.floor(h * 0.56), 1, 1, '#bae6fd');
  pxRect(ctx, cx + 2, topY + Math.floor(h * 0.7), 1, 1, '#e9d5ff');
  // Crisp gold tracery mullions
  pxRect(ctx, cx, topY + 4, 1, h - 6, '#d4a037');
  pxRect(ctx, cx - hw + 1, topY + Math.floor(h * 0.48), w - 2, 1, '#d4a037');
  pxRect(ctx, cx - hw - 1, topY + h - 1, w + 2, 2, '#f5c84c');
}

function drawArcaneLibraryBookcase(
  ctx: CanvasRenderingContext2D,
  px: number,
  topY: number,
  ladderSide: 'left' | 'right',
): void {
  const bw = 30;
  const bh = 25;
  // Mahogany-and-gold tall cabinet frame
  pxRect(ctx, px, topY, bw, bh, '#130f2b');
  pxRect(ctx, px + 1, topY + 1, bw - 2, bh - 2, '#6e3418');
  pxRect(ctx, px + 2, topY + 2, bw - 4, bh - 4, '#29150b');
  pxRect(ctx, px, topY, bw, 2, '#f5c84c');
  pxRect(ctx, px + 1, topY + bh - 2, bw - 2, 2, '#d4a037');

  // 3 shelves packed with 1px spine-colored spellbooks & scroll cubbies
  const bookPalette = ['#c084fc', '#38bdf8', '#ef4444', '#fbbf24', '#4ade80', '#f472b6', '#818cf8'] as const;
  for (let s = 0; s < 3; s++) {
    const sy = topY + 3 + s * 7;
    pxRect(ctx, px + 2, sy + 5, bw - 4, 2, '#78350f');
    let bx = px + 3;
    let bi = s * 5;
    while (bx < px + bw - 5) {
      if (s === 2 && bx >= px + bw - 12) {
        // Rolled parchment scroll tubes tucked cleanly in bottom-right cubby
        pxRect(ctx, bx, sy + 1, 5, 2, '#fef3c7');
        pxRect(ctx, bx + 1, sy + 3, 5, 2, '#fde68a');
        pxRect(ctx, bx + 2, sy + 1, 1, 4, '#9e1b24');
        break;
      }
      const w = (bi % 2) + 2;
      const h = bi % 3 === 0 ? 5 : 4;
      const col = bookPalette[(bi + s) % bookPalette.length];
      pxRect(ctx, bx, sy + (5 - h), w, h, col);
      pxRect(ctx, bx, sy + (5 - h), w, 1, '#fef9c3');
      bx += w + 1;
      bi++;
    }
  }

  // Brass top rail & wooden sliding library ladder
  pxRect(ctx, px + 1, topY + 2, bw - 2, 1, '#fde047');
  const lxTop = ladderSide === 'left' ? px + 7 : px + bw - 11;
  const lxBot = ladderSide === 'left' ? px + 3 : px + bw - 7;
  drawPixelLine(ctx, lxTop, topY + 2, lxBot, topY + bh, '#a66734', 1);
  drawPixelLine(ctx, lxTop + 4, topY + 2, lxBot + 4, topY + bh, '#a66734', 1);
  for (let r = 0; r < 4; r++) {
    const ry = topY + 6 + r * 5;
    const rx = Math.round(lxTop + ((lxBot - lxTop) * r) / 4);
    pxRect(ctx, rx, ry, 5, 1, '#f5c84c');
  }
}

function drawSpiralStairwellAlcove(ctx: CanvasRenderingContext2D): void {
  const T = TILE_SIZE;
  const px = 7 * T;
  const py = 3 * T;
  // Carved arched stone tower stairwell recessed against NW wall (7, 2..3)
  pxRect(ctx, px + 1, py - 8, T - 2, T + 7, '#090717');
  pxRect(ctx, px + 2, py - 7, T - 4, T + 5, '#1e1b4b');
  pxRect(ctx, px + 1, py - 8, T - 2, 2, '#d4a037');
  // Central stone newel column
  pxRect(ctx, px + 6, py - 5, 4, T + 2, '#524794');
  pxRect(ctx, px + 7, py - 5, 2, T + 2, '#818cf8');
  // Sweeping descending stone wedge treads spiraling around newel
  const steps: ReadonlyArray<[number, number, number, number, string]> = [
    [px + 2, py - 4, 5, 3, '#312e81'],
    [px + 2, py, 6, 3, '#4338ca'],
    [px + 3, py + 4, 8, 3, '#524794'],
    [px + 7, py + 7, 7, 3, '#6366f1'],
    [px + 8, py + 11, 7, 3, '#7c76b8'],
  ];
  for (const [sx, sy, sw, sh, sc] of steps) {
    pxRect(ctx, sx, sy, sw, sh, sc);
    pxRect(ctx, sx, sy, sw, 1, '#a5b4fc');
    pxRect(ctx, sx, sy + sh, sw, 1, '#130f2b');
  }
  // Wrought gold-bronze handrail + small glowing wall crystal sconce
  pxRect(ctx, px + 2, py - 6, 1, 12, '#d4a037');
  pxRect(ctx, px + 12, py - 4, 2, 3, '#c084fc');
  pxRect(ctx, px + 12, py - 5, 2, 1, '#fef08a');
}

function drawWallPilaster(ctx: CanvasRenderingContext2D, cx: number, topY: number, h: number): void {
  pxRect(ctx, cx - 2, topY, 4, h, '#1c1840');
  pxRect(ctx, cx - 1, topY + 1, 2, h - 2, '#6c63ab');
  pxRect(ctx, cx - 2, topY, 4, 2, '#f5c84c');
  pxRect(ctx, cx - 2, topY + h - 2, 4, 2, '#d4a037');
}

function drawBalustradeSpan(ctx: CanvasRenderingContext2D, xTiles: ReadonlyArray<number>, yTile: number): void {
  const T = TILE_SIZE;
  for (const bx of xTiles) {
    const px = bx * T;
    const py = yTile * T;
    pxRect(ctx, px, py + T, T, 4, 'rgba(9, 7, 23, 0.36)');
    pxRect(ctx, px, py + 9, T, 7, '#1c1840');
    pxRect(ctx, px, py + 10, T, 5, '#352e6b');
    pxRect(ctx, px, py + 15, T, 1, '#0d0a1e');
    pxRect(ctx, px, py + 1, T, 10, '#130f2b');
    pxRect(ctx, px, py + 2, T, 8, '#524794');
    pxRect(ctx, px, py + 1, T, 2, '#f5c84c');
    for (let cx = 2; cx < T; cx += 5) {
      pxRect(ctx, px + cx, py + 4, 2, 5, '#1e1b4b');
    }
  }
}

function drawStaticSanctumShell(ctx: CanvasRenderingContext2D): void {
  const T = TILE_SIZE;
  const W = MAGE_COLS * T;
  const H = MAGE_ROWS * T;

  // 1. Clean Midnight Violet Void
  pxRect(ctx, 0, 0, W, H, MAGE_FRAME_BG);

  // 2. Stepped-Octagonal Dark Cutaway Wall Cap, 32px Obsidian-Indigo Masonry & Muted Indigo Marble Floor
  for (let y = 0; y < MAGE_ROWS; y++) {
    for (let x = 0; x < MAGE_COLS; x++) {
      if (!isInsideSanctumShell(x, y)) continue;
      const px = x * T;
      const py = y * T;

      if (!isWalkableFloorBase(x, y)) {
        const floorAtY1 = y + 1 < MAGE_ROWS && isWalkableFloorBase(x, y + 1);
        const floorAtY2 = y + 2 < MAGE_ROWS && isWalkableFloorBase(x, y + 2);
        const isBalustrade = y === 6 && BALUSTRADE_TILES.includes(x);
        const isApseShoulder = (y === 3 || y === 4) && (x === 6 || x === 16);

        if (floorAtY1 && !isBalustrade && !isApseShoulder) {
          // Lower 16px of 32px Carved Obsidian-Indigo Wall + Dark Amethyst-Gold Plinth
          for (let sr = 0; sr < 2; sr++) drawObsidianMasonryRow(ctx, px, py, x, y, sr);
          pxRect(ctx, px, py + T - 8, T, 1, '#d4a037');
          pxRect(ctx, px, py + T - 7, T, 6, '#151133');
          pxRect(ctx, px, py + T - 6, T, 3, '#261f59');
          pxRect(ctx, px, py + T - 1, T, 1, '#070512');
          // Cap chamfered octagon right/left wall corners cleanly
          if (x < 11 && isWalkableFloorBase(x + 1, y)) {
            pxRect(ctx, px + T - 2, py, 2, T, '#130f2b');
            pxRect(ctx, px + T - 1, py, 1, T, '#d4a037');
          }
          if (x > 11 && isWalkableFloorBase(x - 1, y)) {
            pxRect(ctx, px, py, 2, T, '#130f2b');
            pxRect(ctx, px, py, 1, T, '#d4a037');
          }
        } else if (floorAtY2 && !isApseShoulder) {
          // Upper 16px of 32px Carved Obsidian-Indigo Wall + Gold Cornice
          for (let sr = 1; sr < 4; sr++) drawObsidianMasonryRow(ctx, px, py, x, y, sr);
          pxRect(ctx, px, py, T, 2, '#f5c84c');
          pxRect(ctx, px, py + 2, T, 1, 'rgba(9, 7, 23, 0.4)');
          if (x < 11 && y >= 6 && !isWalkableFloorBase(x + 1, y + 1) && isWalkableFloorBase(x + 1, y + 2)) {
            // Smooth chamfer continuity
          } else if (x < 11 && isWalkableFloorBase(x + 1, y + 1)) {
            pxRect(ctx, px + T - 2, py, 2, T, '#130f2b');
            pxRect(ctx, px + T - 1, py + 2, 1, T - 2, '#d4a037');
          }
          if (x > 11 && isWalkableFloorBase(x - 1, y + 1)) {
            pxRect(ctx, px, py, 2, T, '#130f2b');
            pxRect(ctx, px, py + 2, 1, T - 2, '#d4a037');
          }
        } else {
          // Monolithic Dark Obsidian-Indigo Cutaway Wall Cap
          pxRect(ctx, px, py, T, T, '#130f2b');
          const innerFloorN = y > 0 && isWalkableFloorBase(x, y - 1);
          const innerFloorS = y + 1 < MAGE_ROWS && isWalkableFloorBase(x, y + 1);
          const innerFloorW = x > 0 && isWalkableFloorBase(x - 1, y);
          const innerFloorE = x + 1 < MAGE_COLS && isWalkableFloorBase(x + 1, y);
          const innerClerestoryS =
            y + 1 < MAGE_ROWS &&
            isInsideSanctumShell(x, y + 1) &&
            !isWalkableFloorBase(x, y + 1) &&
            y + 3 < MAGE_ROWS &&
            isWalkableFloorBase(x, y + 3) &&
            !((y + 1 === 3 || y + 1 === 4) && (x === 6 || x === 16));

          if (innerFloorN) {
            pxRect(ctx, px, py, T, 3, '#261e57');
            pxRect(ctx, px, py, T, 1, '#d4a037');
          }
          if (innerFloorS || innerClerestoryS) {
            pxRect(ctx, px, py + T - 3, T, 3, '#261e57');
            pxRect(ctx, px, py + T - 2, T, 1, '#f5c84c');
            pxRect(ctx, px, py + T - 1, T, 1, '#070512');
          }
          if (innerFloorW) {
            pxRect(ctx, px, py, 3, T, '#261e57');
            pxRect(ctx, px, py, 1, T, '#d4a037');
          }
          if (innerFloorE) {
            pxRect(ctx, px + T - 3, py, 3, T, '#261e57');
            pxRect(ctx, px + T - 1, py, 1, T, '#d4a037');
          }

          if (!isInsideSanctumShell(x, y - 1)) pxRect(ctx, px, py, T, 2, '#070512');
          if (!isInsideSanctumShell(x, y + 1)) pxRect(ctx, px, py + T - 2, T, 2, '#070512');
          if (!isInsideSanctumShell(x - 1, y)) pxRect(ctx, px, py, 2, T, '#070512');
          if (!isInsideSanctumShell(x + 1, y)) pxRect(ctx, px + T - 2, py, 2, T, '#070512');
        }
        continue;
      }

      // Walkable Obsidian-Indigo Marble Floor (toned glare, crisp joints, soft ambient shadow)
      const isDais = y <= 5;
      const checker = (x + y) % 2 === 0;
      const toneVar = (hash2(x * 3, y * 5) % 3) - 1;
      const col = isDais
        ? checker
          ? '#423a78'
          : '#383169'
        : checker
          ? toneVar > 0
            ? '#363066'
            : '#322c5e'
          : toneVar < 0
            ? '#292452'
            : '#2d2856';

      pxRect(ctx, px, py, T, T, col);
      pxRect(ctx, px + 1, py + 1, T - 2, 1, 'rgba(224, 231, 255, 0.10)');
      pxRect(ctx, px, py + T - 1, T, 1, 'rgba(9, 7, 23, 0.28)');
      pxRect(ctx, px + T - 1, py, 1, T, 'rgba(9, 7, 23, 0.22)');

      // Ambient Wall-Base Shadow & Obsidian-Gold Perimeter Border Inlay
      if (!isWalkableFloorBase(x, y - 1)) {
        pxRect(ctx, px, py, T, 3, 'rgba(9, 7, 23, 0.36)');
        pxRect(ctx, px, py + 3, T, 2, 'rgba(9, 7, 23, 0.18)');
        pxRect(ctx, px, py + 5, T, 2, 'rgba(9, 7, 23, 0.08)');
      }
      if (!isWalkableFloorBase(x - 1, y)) {
        pxRect(ctx, px, py, 3, T, 'rgba(9, 7, 23, 0.24)');
        pxRect(ctx, px + 2, py, 1, T, '#130f2b');
        pxRect(ctx, px + 3, py, 1, T, '#d4a037');
      }
      if (!isWalkableFloorBase(x + 1, y)) {
        pxRect(ctx, px + T - 3, py, 3, T, 'rgba(9, 7, 23, 0.20)');
        pxRect(ctx, px + T - 3, py, 1, T, '#130f2b');
        pxRect(ctx, px + T - 4, py, 1, T, '#d4a037');
      }
      if (!isWalkableFloorBase(x, y + 1)) {
        pxRect(ctx, px, py + T - 2, T, 1, '#130f2b');
        pxRect(ctx, px, py + T - 3, T, 1, '#d4a037');
      }
    }
  }

  // Vertical Engraved Gold Mosaic Seams Separating East & West Tower Wings from Central Nave
  for (const seamX of [7 * T - 1, 16 * T]) {
    pxRect(ctx, seamX, 7 * T, 1, 9 * T - 3, '#d4a037');
    pxRect(ctx, seamX + (seamX < 11 * T ? 1 : -1), 7 * T, 1, 9 * T - 3, 'rgba(19, 15, 43, 0.45)');
  }

  // 3. Elevated Starlight Dais Balustrades & 5-Tile Shaded Carved Stone Stairs (y = 6)
  drawBalustradeSpan(ctx, BALUSTRADE_TILES, 6);
  for (let s = 0; s < 4; s++) {
    const sy = 6 * T + s * 4;
    pxRect(ctx, 9 * T, sy, 5 * T, 3, s % 2 === 0 ? '#5b5399' : '#4a4282');
    pxRect(ctx, 9 * T, sy, 5 * T, 1, '#7c74ba');
    pxRect(ctx, 9 * T, sy + 3, 5 * T, 1, 'rgba(9, 7, 23, 0.36)');
  }

  // 4. Royal Purple-and-Gold Velvet Processional Runner Carpet
  {
    const cx = 10 * T + 4;
    const cw = 3 * T - 8;
    const drawCarpetSeg = (sy: number, sh: number) => {
      pxRect(ctx, cx - 1, sy, cw + 2, sh, '#1c0f38');
      pxRect(ctx, cx, sy, cw, sh, '#4c1d95');
      pxRect(ctx, cx + 3, sy, cw - 6, sh, '#6d28d9');
      pxRect(ctx, cx + 1, sy, 2, sh, '#f5c84c');
      pxRect(ctx, cx + cw - 3, sy, 2, sh, '#f5c84c');
    };
    drawCarpetSeg(5 * T, 3 * T);
    drawCarpetSeg(15 * T, 4 * T);

    for (let s = 0; s < 4; s++) {
      pxRect(ctx, cx - 1, 6 * T + s * 4 + 3, cw + 2, 1, 'rgba(19, 15, 43, 0.42)');
    }
    for (let ry = 15 * T; ry <= 18 * T; ry += T) {
      pxRect(ctx, Math.round(cx + cw / 2 - 2), ry + 6, 4, 4, '#d4a037');
      pxRect(ctx, Math.round(cx + cw / 2 - 1), ry + 7, 2, 2, '#fef08a');
    }
    // Fringed antique gold tassels at south vestibule threshold
    pxRect(ctx, cx, 18 * T + 12, cw, 2, '#f5c84c');
    for (let fx = cx + 2; fx < cx + cw - 2; fx += 4) {
      pxRect(ctx, fx, 18 * T + 14, 2, 2, '#d4a037');
    }
  }

  // 5. Four Carved Recessed Ley-Line Floor Conduits Linking Wing Stations to Central Nexus (184, 184)
  {
    const cx = 184;
    const cy = 184;
    for (const [wx, wy] of [
      [5 * T + 8, 9 * T],
      [17 * T + 8, 9 * T],
      [5 * T + 8, 14 * T],
      [17 * T + 8, 14 * T],
    ] as const) {
      drawPixelLine(ctx, wx, wy, cx, cy, '#130f2b', 5);
      drawPixelLine(ctx, wx, wy, cx, cy, '#d4a037', 3);
      drawPixelLine(ctx, wx, wy, cx, cy, '#581c87', 1);
    }
  }

  // 6. Central Indigo-Obsidian Octagonal Grand Rune Nexus Platform (centered 184, 184)
  {
    const ox = Math.round(11.5 * T);
    const oy = Math.round(11.5 * T);
    drawChamferedOctagon(ctx, ox + 2, oy + 4, 54, 49, 18, 'rgba(9, 7, 23, 0.38)');
    drawChamferedOctagon(ctx, ox, oy + 1, 53, 48, 18, '#130f2b');
    drawChamferedOctagon(ctx, ox, oy, 52, 47, 17, '#312a63');
    drawChamferedOctagon(ctx, ox, oy, 50, 45, 17, '#d4a037');
    drawChamferedOctagon(ctx, ox, oy, 48, 43, 16, '#1e1945');
    drawChamferedOctagon(ctx, ox, oy, 45, 40, 15, '#2b245e');

    // Crisp 1px pixel-stepped concentric amethyst & gold ritual rings (ZERO ctx.arc!)
    drawPixelRing(ctx, ox, oy, 38, 34, '#a855f7');
    drawPixelRing(ctx, ox, oy, 36, 32, '#f5c84c');
    drawPixelRing(ctx, ox, oy, 26, 23, '#38bdf8');
    drawPixelRing(ctx, ox, oy, 24, 21, '#d4a037');
    // 8-point celestial star glyph inlaid on central stone
    drawPixelLine(ctx, ox - 34, oy, ox + 34, oy, 'rgba(245, 200, 76, 0.55)', 1);
    drawPixelLine(ctx, ox, oy - 30, ox, oy + 30, 'rgba(245, 200, 76, 0.55)', 1);
    drawPixelLine(ctx, ox - 23, oy - 21, ox + 23, oy + 21, 'rgba(192, 132, 252, 0.65)', 1);
    drawPixelLine(ctx, ox - 23, oy + 21, ox + 23, oy - 21, 'rgba(192, 132, 252, 0.65)', 1);
    // Octagonal center diamond frame
    drawPixelLine(ctx, ox, oy - 22, ox + 25, oy, '#f5c84c', 1);
    drawPixelLine(ctx, ox + 25, oy, ox, oy + 22, '#f5c84c', 1);
    drawPixelLine(ctx, ox, oy + 22, ox - 25, oy, '#f5c84c', 1);
    drawPixelLine(ctx, ox - 25, oy, ox, oy - 22, '#f5c84c', 1);
  }

  // 7. North Dais Wall: Grand Observatory Dome Sky Arch, Twin Mahogany Bookcases & Spiral Stairwell
  drawWallPilaster(ctx, 114, 17, 23);
  drawArcaneLibraryBookcase(ctx, 129, 17, 'right');
  // Grand Arched Starry Observatory Dome Window centered behind Observatory (166..202)
  {
    const cx = 184;
    pxRect(ctx, cx - 19, 13, 38, 28, '#130f2b');
    pxRect(ctx, cx - 17, 11, 34, 4, '#d4a037');
    pxRect(ctx, cx - 18, 14, 36, 26, '#f5c84c');
    pxRect(ctx, cx - 16, 15, 32, 24, '#0c0a29');
    // Nebula clouds & violet cosmos
    pxRect(ctx, cx - 14, 17, 28, 10, '#2e1065');
    pxRect(ctx, cx - 10, 21, 20, 6, '#4c1d95');
    pxRect(ctx, cx - 6, 23, 12, 4, '#0284c7');
    // Crisp 1px stars + arch mullions
    for (const [sx, sy, col] of [
      [cx - 12, 18, '#fef9c3'],
      [cx - 4, 16, '#bae6fd'],
      [cx + 6, 19, '#fde047'],
      [cx + 12, 24, '#e9d5ff'],
      [cx - 9, 28, '#38bdf8'],
      [cx + 3, 29, '#fef08a'],
    ] as const) {
      pxRect(ctx, sx, sy, 1, 1, col);
    }
    pxRect(ctx, cx - 1, 15, 2, 24, '#d4a037');
    pxRect(ctx, cx - 16, 26, 32, 1, '#d4a037');
  }
  drawArcaneLibraryBookcase(ctx, 209, 17, 'left');
  // Symmetrical Astral Scroll Velvet Banner on right shoulder beside bookcase
  pxRect(ctx, 242, 18, 9, 19, '#130f2b');
  pxRect(ctx, 243, 19, 7, 16, '#4c1d95');
  pxRect(ctx, 242, 18, 9, 2, '#f5c84c');
  pxRect(ctx, 246, 23, 1, 7, '#fde047');
  pxRect(ctx, 245, 25, 3, 2, '#38bdf8');
  drawWallPilaster(ctx, 254, 17, 23);

  // NW Starlight Tower Spiral Staircase Alcove (7, 3)
  drawSpiralStairwellAlcove(ctx);

  // NW & NE Wing North Walls (x = 4..6 & 16..18, y = 5..6): Pointed Gothic Starry Windows
  drawWallPilaster(ctx, 66, 5 * T + 1, 23);
  drawStarryGothicWindow(ctx, 88, 5 * T + 1, 13, 22);
  drawWallPilaster(ctx, 109, 5 * T + 1, 23);

  drawWallPilaster(ctx, 259, 5 * T + 1, 23);
  drawStarryGothicWindow(ctx, 280, 5 * T + 1, 13, 22);
  drawWallPilaster(ctx, 302, 5 * T + 1, 23);

  // 8. Carved Marble-Gold Station Plinths, Observatory Apron & Guardian Aura Floor Rings
  {
    const hx = 9 * T + 2;
    const hy = 3 * T + 2;
    const hw = 5 * T - 4;
    const hh = 2 * T - 3;
    drawCastShadowRect(ctx, hx, hy + 4, hw, hh - 2, 4, 4, 0.34);
    pxRect(ctx, hx, hy, hw, hh, '#130f2b');
    pxRect(ctx, hx + 1, hy + 1, hw - 2, hh - 2, '#d4a037');
    pxRect(ctx, hx + 2, hy + 2, hw - 4, hh - 4, '#312a63');
  }
  for (const [bx, by, trimCol, faceCol] of [
    [4, 8, '#f5c84c', '#3b2430'],
    [17, 8, '#c084fc', '#2a2259'],
    [4, 13, '#38bdf8', '#223059'],
    [17, 13, '#d4a037', '#2b2459'],
  ] as const) {
    const px = bx * T + 1;
    const py = by * T + 2;
    const pw = 2 * T - 2;
    const ph = 2 * T - 3;
    drawCastShadowRect(ctx, px, py + 4, pw, ph - 2, 3, 4, 0.32);
    pxRect(ctx, px, py, pw, ph, '#130f2b');
    pxRect(ctx, px + 1, py + 1, pw - 2, ph - 2, trimCol);
    pxRect(ctx, px + 2, py + 2, pw - 4, ph - 5, faceCol);
    pxRect(ctx, px + 2, py + ph - 4, pw - 4, 2, '#1a153a');
  }
  // Guardian Rune Aura Rings under Mewtwo, Latias & Latios
  for (const [gx, gy, ringCol, innerCol] of [
    [14 * T + 8, 7 * T + 12, '#c084fc', '#2e1065'],
    [6 * T + 8, 11 * T + 12, '#f43f5e', '#4c0519'],
    [16 * T + 8, 11 * T + 12, '#38bdf8', '#0c4a6e'],
  ] as const) {
    drawPixelEllipse(ctx, gx, gy, 11, 6, '#130f2b');
    drawPixelEllipse(ctx, gx, gy, 10, 5, ringCol);
    drawPixelEllipse(ctx, gx, gy, 8, 3, innerCol);
  }

  // 9. South Carved Obsidian-Gold Tower Gatehouse Archway (11, 19) — NO "EXIT" text!
  {
    const ex = MAGE_EXIT_TILE.x * T;
    const ey = MAGE_EXIT_TILE.y * T;
    pxRect(ctx, ex - 6, ey, 6, T, '#130f2b');
    pxRect(ctx, ex - 5, ey + 1, 4, T - 2, '#524794');
    pxRect(ctx, ex - 4, ey + 2, 2, T - 4, '#261f59');
    pxRect(ctx, ex - 6, ey + 1, 5, 2, '#f5c84c');

    pxRect(ctx, ex + T, ey, 6, T, '#130f2b');
    pxRect(ctx, ex + T + 1, ey + 1, 4, T - 2, '#524794');
    pxRect(ctx, ex + T + 2, ey + 2, 2, T - 4, '#261f59');
    pxRect(ctx, ex + T + 1, ey + 1, 5, 2, '#f5c84c');

    pxRect(ctx, ex, ey, T, T, '#130f2b');
    pxRect(ctx, ex + 1, ey + 1, T - 2, T - 1, '#311b69');
    pxRect(ctx, ex + 2, ey + 2, T - 4, T - 3, '#4c1d95');
    pxRect(ctx, ex + 1, ey, T - 2, 2, '#f5c84c');
  }
}

function drawAnimatedLeyLinesAndNexus(ctx: CanvasRenderingContext2D, tick: number): void {
  const T = TILE_SIZE;
  const cx = 184;
  const cy = 184;
  const pulse = (tick * 0.03) % 1;

  // Flowing arcane photon pulses along all 4 ley-lines from Wing Stations to Central Nexus
  const wings: ReadonlyArray<[number, number, string]> = [
    [5 * T + 8, 9 * T, '#f5c84c'],
    [17 * T + 8, 9 * T, '#c084fc'],
    [5 * T + 8, 14 * T, '#38bdf8'],
    [17 * T + 8, 14 * T, '#fde047'],
  ];
  for (const [wx, wy, glowCol] of wings) {
    drawPixelLine(ctx, wx, wy, cx, cy, 'rgba(168, 85, 247, 0.45)', 1);
    const t2 = (pulse + 0.5) % 1;
    for (const u of [pulse, t2]) {
      const px = Math.round(wx + (cx - wx) * u);
      const py = Math.round(wy + (cy - wy) * u);
      pxRect(ctx, px - 1, py - 1, 2, 2, glowCol);
      pxRect(ctx, px, py, 1, 1, '#ffffff');
    }
  }

  // Animated 4 rotating celestial star points around Grand Rune Nexus ring
  const ang = tick * 0.04;
  for (let k = 0; k < 4; k++) {
    const a = ang + (k * Math.PI) / 2;
    const rx = Math.round(cx + Math.cos(a) * 37);
    const ry = Math.round(cy + Math.sin(a) * 33);
    pxRect(ctx, rx - 1, ry - 1, 2, 2, k % 2 === 0 ? '#fde047' : '#e879f9');
  }

  // Center Faceted Bobbing Amethyst Crystal over Carved Pedestal (11, 11)
  const bob = Math.round(Math.sin(tick * 0.08) * 1.5);
  drawPixelRadialGlow(ctx, cx, cy - 3, 18, 12, 168, 85, 247, 0.28, 3);
  pxRect(ctx, cx - 7, cy - 1, 14, 9, '#130f2b');
  pxRect(ctx, cx - 6, cy, 12, 7, '#312e81');
  pxRect(ctx, cx - 6, cy, 12, 2, '#f5c84c');

  // Crisp pixel faceted diamond crystal (zero path fills)
  const py = cy - 7 + bob;
  pxRect(ctx, cx - 1, py - 5, 2, 12, '#ffffff');
  pxRect(ctx, cx - 2, py - 3, 4, 8, '#e879f9');
  pxRect(ctx, cx - 3, py - 1, 6, 4, '#a855f7');
  pxRect(ctx, cx - 4, py, 8, 2, '#6d28d9');
  pxRect(ctx, cx - 2, py - 2, 2, 4, '#fae8ff');
}

function drawGrandObservatory25D(ctx: CanvasRenderingContext2D, tick: number): void {
  const T = TILE_SIZE;
  const cx = Math.round(11.5 * T); // 184
  const baseY = 5 * T - 2; // 78
  const sheen = Math.sin(tick * 0.1) > 0;

  // Starlight & Sapphire Objective Glow
  drawPixelRadialGlow(ctx, cx, baseY - 14, 24, 14, 56, 189, 248, 0.20, 3);

  // Carved Octagonal Marble & Brass Astrolabe Gimbal Pedestal
  pxRect(ctx, cx - 11, baseY - 9, 22, 9, '#130f2b');
  pxRect(ctx, cx - 10, baseY - 8, 20, 7, '#d1c7e0');
  pxRect(ctx, cx - 9, baseY - 7, 18, 2, '#f5c84c');
  pxRect(ctx, cx - 5, baseY - 18, 10, 10, '#130f2b');
  pxRect(ctx, cx - 4, baseY - 17, 8, 8, '#d4a037');
  pxRect(ctx, cx - 2, baseY - 16, 4, 6, '#fde047');

  // Monumental Double-Barrel Brass & Mahogany Telescope Tilted North-East Toward Dome Window
  // Primary upper optical brass tube + secondary brass guide scope
  for (let i = 0; i < 26; i++) {
    const tx = cx - 10 + i;
    const ty = baseY - 15 - Math.floor(i * 0.65);
    pxRect(ctx, tx - 1, ty - 4, 3, 9, '#130f2b');
    pxRect(ctx, tx, ty - 3, 2, 7, i % 7 === 0 ? '#f5c84c' : '#b45309');
    pxRect(ctx, tx, ty - 3, 2, 2, '#fde047');
    // Guide tube underneath
    pxRect(ctx, tx, ty + 4, 2, 3, '#92400e');
    pxRect(ctx, tx, ty + 4, 2, 1, '#f5c84c');
  }
  // Eyepiece (bottom-left) & Shimmering Cyan-Sapphire Objective Lens Hood (top-right)
  pxRect(ctx, cx - 13, baseY - 14, 4, 4, '#cbd5e1');
  pxRect(ctx, cx + 14, baseY - 37, 7, 9, '#130f2b');
  pxRect(ctx, cx + 15, baseY - 36, 5, 7, '#f5c84c');
  pxRect(ctx, cx + 17, baseY - 35, 3, 5, '#0284c7');
  pxRect(ctx, cx + 18, baseY - 34, 2, 3, sheen ? '#e0f2fe' : '#38bdf8');

  // Left Flank (x = 9): Brass Armillary Star-Globe
  {
    const gx = 9 * T + 9;
    const gy = 4 * T + 2;
    pxRect(ctx, gx - 5, gy + 5, 10, 6, '#130f2b');
    pxRect(ctx, gx - 4, gy + 6, 8, 4, '#78350f');
    drawPixelRing(ctx, gx, gy, 5, 5, '#f5c84c');
    drawPixelRing(ctx, gx, gy, 3, 5, '#d4a037');
    pxRect(ctx, gx - 1, gy - 1, 2, 2, '#38bdf8');
  }

  // Right Flank (x = 13): Illuminated Celestial Sky-Chart Lectern
  {
    const rx = 13 * T + 2;
    const ry = 4 * T - 2;
    pxRect(ctx, rx, ry + 3, 14, 12, '#130f2b');
    pxRect(ctx, rx + 1, ry + 4, 12, 10, '#451a03');
    pxRect(ctx, rx + 2, ry + 4, 10, 7, '#1e1b4b');
    pxRect(ctx, rx + 4, ry + 6, 2, 1, '#fde047');
    pxRect(ctx, rx + 8, ry + 5, 1, 1, '#38bdf8');
    pxRect(ctx, rx + 6, ry + 8, 3, 1, '#c084fc');
  }
}

function drawResearchCodex25D(ctx: CanvasRenderingContext2D, tick: number): void {
  const T = TILE_SIZE;
  const x = 4 * T + 2;
  const y = 8 * T + 1;
  const hover = Math.round(Math.sin(tick * 0.08));
  const flick = tick % 12 < 6 ? 0 : -1;

  drawPixelRadialGlow(ctx, x + 14, y + 6, 16, 11, 250, 204, 21, 0.18, 3);

  // Carved Mahogany-and-Gold Lectern Desk
  pxRect(ctx, x + 3, y + 8, 22, 14, '#130f2b');
  pxRect(ctx, x + 4, y + 9, 20, 12, '#6e3418');
  pxRect(ctx, x + 5, y + 9, 18, 9, '#92400e');
  pxRect(ctx, x + 4, y + 8, 20, 2, '#f5c84c');

  // Giant Hovering Open Research Grimoire radiating Golden Rune Sparks
  pxRect(ctx, x + 6, y + 1 + hover, 16, 10, '#130f2b');
  pxRect(ctx, x + 7, y + 2 + hover, 6, 8, '#fef3c7');
  pxRect(ctx, x + 15, y + 2 + hover, 6, 8, '#fde68a');
  pxRect(ctx, x + 13, y + 2 + hover, 2, 8, '#d4a037');
  // Glowing golden rune lines inside open book
  pxRect(ctx, x + 8, y + 4 + hover, 4, 1, '#a855f7');
  pxRect(ctx, x + 8, y + 6 + hover, 3, 1, '#d97706');
  pxRect(ctx, x + 16, y + 4 + hover, 4, 1, '#0284c7');
  pxRect(ctx, x + 16, y + 6 + hover, 4, 1, '#7e22ce');

  // Stacked Rolled Parchment Scrolls (bottom-left) + Ink Bottle & Feather Quill (bottom-right)
  pxRect(ctx, x + 2, y + 16, 7, 3, '#fef3c7');
  pxRect(ctx, x + 4, y + 16, 1, 3, '#dc2626');
  pxRect(ctx, x + 20, y + 15, 4, 4, '#130f2b');
  pxRect(ctx, x + 21, y + 16, 2, 2, '#38bdf8');
  pxRect(ctx, x + 22, y + 12, 2, 4, '#f8fafc');

  // Flickering brass candlestick on upper-left corner
  pxRect(ctx, x + 2, y + 3, 2, 5, '#d4a037');
  pxRect(ctx, x + 2, y + 1 + flick, 2, 2, '#fde047');
}

function drawRoyalAlembic25D(ctx: CanvasRenderingContext2D, tick: number): void {
  const T = TILE_SIZE;
  const x = 4 * T + 2;
  const y = 13 * T + 1;
  const bubbleY = (tick >> 2) % 4;

  drawPixelRadialGlow(ctx, x + 13, y + 11, 16, 11, 56, 189, 248, 0.20, 3);

  // Oak-and-Marble Alchemy Workbench
  pxRect(ctx, x + 1, y + 8, 26, 14, '#130f2b');
  pxRect(ctx, x + 2, y + 9, 24, 11, '#4b4573');
  pxRect(ctx, x + 3, y + 12, 22, 8, '#6e3418');
  pxRect(ctx, x + 2, y + 8, 24, 2, '#d4a037');

  // Left Primary Cyan Distillation Flask + Neck
  pxRect(ctx, x + 4, y + 2, 4, 6, '#130f2b');
  pxRect(ctx, x + 5, y + 2, 2, 6, '#bae6fd');
  drawPixelEllipse(ctx, x + 6, y + 11, 5, 4, '#130f2b');
  drawPixelEllipse(ctx, x + 6, y + 11, 4, 3, '#0284c7');
  pxRect(ctx, x + 4, y + 9, 4, 2, '#38bdf8');
  pxRect(ctx, x + 6, y + 11 - bubbleY, 1, 1, '#ffffff');

  // Coiled Copper Distillation Pipe Connecting Cyan & Magenta Flasks
  pxRect(ctx, x + 7, y + 1, 10, 2, '#d97706');
  pxRect(ctx, x + 9, y, 2, 3, '#f5c84c');
  pxRect(ctx, x + 13, y, 2, 3, '#f5c84c');

  // Center-Right Magenta Boiling Alembic Flask over Small Burner
  pxRect(ctx, x + 15, y + 2, 4, 5, '#130f2b');
  pxRect(ctx, x + 16, y + 2, 2, 5, '#f5d0fe');
  drawPixelEllipse(ctx, x + 17, y + 10, 4, 4, '#130f2b');
  drawPixelEllipse(ctx, x + 17, y + 10, 3, 3, '#a855f7');
  pxRect(ctx, x + 16, y + 9, 2, 2, tick % 12 < 6 ? '#f472b6' : '#fef08a');

  // Small Potion Vials Rack (bottom-left) & Glowing Potted Moon-Herb (right corner)
  pxRect(ctx, x + 2, y + 16, 10, 4, '#381d0b');
  pxRect(ctx, x + 3, y + 15, 2, 4, '#ef4444');
  pxRect(ctx, x + 6, y + 15, 2, 4, '#38bdf8');
  pxRect(ctx, x + 9, y + 15, 2, 4, '#fde047');

  pxRect(ctx, x + 21, y + 13, 5, 6, '#92400e');
  pxRect(ctx, x + 20, y + 10, 7, 4, '#15803d');
  pxRect(ctx, x + 22, y + 8, 3, 3, '#34d399');
  pxRect(ctx, x + 23, y + 9, 1, 1, '#e0f2fe');
}

function drawManaPrism25D(ctx: CanvasRenderingContext2D, tick: number): void {
  const T = TILE_SIZE;
  const x = 17 * T + 2;
  const y = 8 * T + 1;
  const ok = Boolean(getRoyalCrests().arcana);
  const bob = Math.round(Math.sin(tick * 0.09) * 2);
  const shimmer = Math.sin(tick * 0.14) > 0;

  drawPixelRadialGlow(
    ctx,
    x + 14,
    y + 10,
    18,
    13,
    ok ? 74 : 192,
    ok ? 222 : 132,
    ok ? 128 : 252,
    0.28,
    4,
  );

  // Carved Obsidian-Gold Base Pedestal with Crystal Clusters
  pxRect(ctx, x + 5, y + 15, 18, 8, '#130f2b');
  pxRect(ctx, x + 6, y + 16, 16, 6, '#312e81');
  pxRect(ctx, x + 6, y + 15, 16, 2, '#f5c84c');
  // Base mini crystal shards
  pxRect(ctx, x + 3, y + 12, 3, 6, '#38bdf8');
  pxRect(ctx, x + 22, y + 13, 3, 5, '#c084fc');

  // Large Floating Faceted Mana Prism Monolith (Amethyst-Cyan-Gold)
  const cx = x + 14;
  const cy = y + 8 + bob;
  pxRect(ctx, cx - 1, cy - 11, 2, 22, '#ffffff');
  pxRect(ctx, cx - 3, cy - 9, 6, 18, '#130f2b');
  pxRect(ctx, cx - 5, cy - 6, 10, 12, '#130f2b');
  pxRect(ctx, cx - 2, cy - 8, 4, 16, ok ? '#4ade80' : '#38bdf8');
  pxRect(ctx, cx - 4, cy - 5, 8, 10, ok ? '#10b981' : '#a855f7');
  pxRect(ctx, cx - 3, cy - 5, 3, 10, ok ? '#bbf7d0' : '#e0f2fe');
  pxRect(ctx, cx - 5, cy - 1, 10, 2, '#f5c84c');
  // Crisp diamond star glints
  if (shimmer) {
    pxRect(ctx, cx - 7, cy - 6, 2, 2, '#fef08a');
    pxRect(ctx, cx + 6, cy + 3, 2, 2, '#38bdf8');
  }
}

function drawCelestialOrrery25D(ctx: CanvasRenderingContext2D, tick: number): void {
  const T = TILE_SIZE;
  const cx = 17 * T + 16; // center of 2x2 tile (17..18, 13..14)
  const cy = 13 * T + 15;

  drawPixelRadialGlow(ctx, cx, cy - 2, 17, 13, 250, 204, 21, 0.22, 3);

  // Sculpted Round Marble-and-Gold Orrery Podium
  drawPixelEllipse(ctx, cx, cy + 4, 13, 8, '#130f2b');
  drawPixelEllipse(ctx, cx, cy + 3, 12, 7, '#6c63ab');
  drawPixelEllipse(ctx, cx, cy + 1, 12, 7, '#d4a037');
  drawPixelEllipse(ctx, cx, cy + 1, 10, 5, '#261f59');

  // Crisp Pixel-Stepped Brass Concentric Orbit Rings
  drawPixelRing(ctx, cx, cy - 2, 11, 7, '#d4a037');
  drawPixelRing(ctx, cx, cy - 2, 7, 4, '#f5c84c');

  // Central Glowing Brass & Amber Sun Core
  pxRect(ctx, cx - 2, cy - 4, 4, 4, '#f59e0b');
  pxRect(ctx, cx - 1, cy - 3, 2, 2, '#fef9c3');

  // 3 Pixel Planets Orbiting Smoothly Along Concentric Brass Rings
  const planets: ReadonlyArray<[number, number, number, string]> = [
    [7, 4, 0.08, '#38bdf8'],
    [11, 7, -0.05, '#c084fc'],
    [11, 7, 0.05 + 2.2, '#f43f5e'],
  ];
  for (const [rx, ry, spd, col] of planets) {
    const a = tick * spd + rx;
    const px = Math.round(cx + Math.cos(a) * rx);
    const py = Math.round(cy - 2 + Math.sin(a) * ry);
    pxRect(ctx, px - 1, py - 1, 3, 3, '#130f2b');
    pxRect(ctx, px - 1, py - 1, 2, 2, col);
  }
}

function drawArcaneCrystalBrazier(ctx: CanvasRenderingContext2D, bx: number, by: number, tick: number): void {
  const T = TILE_SIZE;
  const cx = bx * T + 8;
  const baseY = by * T + 13;
  const bob = Math.round(Math.sin(tick * 0.12 + bx * 1.4 + by));

  // Crisp stepped 3-ring pixel glow (zero soft-blur circles)
  drawPixelRadialGlow(ctx, cx, baseY - 10, 15, 10, 192, 132, 252, 0.25, 3);
  drawPixelEllipse(ctx, cx + 1, baseY + 1, 6, 2, 'rgba(9, 7, 23, 0.36)');

  // Obsidian-and-Gold Tripod Censer
  pxRect(ctx, cx - 5, baseY - 2, 2, 3, '#130f2b');
  pxRect(ctx, cx + 3, baseY - 2, 2, 3, '#130f2b');
  pxRect(ctx, cx - 1, baseY - 3, 2, 4, '#3e3575');
  pxRect(ctx, cx - 6, baseY - 9, 12, 7, '#130f2b');
  pxRect(ctx, cx - 5, baseY - 8, 10, 5, '#2b245e');
  pxRect(ctx, cx - 6, baseY - 10, 12, 2, '#d4a037');
  pxRect(ctx, cx - 4, baseY - 10, 8, 1, '#f5c84c');

  // Floating Arcane Crystal Shard inside brazier bowl
  pxRect(ctx, cx - 2, baseY - 17 + bob, 4, 7, '#a855f7');
  pxRect(ctx, cx - 1, baseY - 18 + bob, 2, 9, '#e879f9');
  pxRect(ctx, cx - 1, baseY - 15 + bob, 1, 3, '#ffffff');
}

function drawSanctumPillar(ctx: CanvasRenderingContext2D, lx: number, ly: number, tick: number): void {
  const T = TILE_SIZE;
  const cx = lx * T + 8;
  const by = ly * T + 14;
  const glint = tick % 24 < 6;
  drawPixelLine(ctx, cx + 4, by - 1, cx + 13, by + 5, 'rgba(9, 7, 23, 0.34)', 6);
  // Base plinth
  pxRect(ctx, cx - 7, by - 4, 14, 5, '#130f2b');
  pxRect(ctx, cx - 6, by - 3, 12, 3, '#4b4387');
  pxRect(ctx, cx - 6, by - 5, 12, 2, '#d4a037');
  // Fluted indigo-marble shaft
  pxRect(ctx, cx - 5, by - 25, 10, 20, '#130f2b');
  pxRect(ctx, cx - 4, by - 24, 8, 19, '#6c63ab');
  pxRect(ctx, cx - 2, by - 24, 1, 19, '#3e3575');
  pxRect(ctx, cx + 1, by - 24, 1, 19, '#3e3575');
  // Gold Capital + Top Small Gleaming Amethyst Crystal Sphere
  pxRect(ctx, cx - 7, by - 29, 14, 4, '#130f2b');
  pxRect(ctx, cx - 6, by - 28, 12, 2, '#f5c84c');
  pxRect(ctx, cx - 3, by - 34, 6, 5, '#130f2b');
  pxRect(ctx, cx - 2, by - 33, 4, 3, '#c084fc');
  pxRect(ctx, cx - 1, by - 33, 1, 2, glint ? '#ffffff' : '#fae8ff');
}

function drawSanctumProps25D(ctx: CanvasRenderingContext2D, tick: number): void {
  const T = TILE_SIZE;

  // 1. Diagonal Stepped Violet & Starlight Shafts from Gothic Starry Windows
  for (let i = 0; i < 20; i++) {
    const sy = 3 * T + i * 3;
    pxRect(ctx, Math.round(11.0 * T) + Math.floor(i * 0.5), sy, 22, 2, 'rgba(186, 230, 253, 0.08)');
    pxRect(ctx, Math.round(4.9 * T) + Math.floor(i * 0.7), 7 * T + i * 3, 16, 2, 'rgba(192, 132, 252, 0.08)');
    pxRect(ctx, Math.round(17.1 * T) + Math.floor(i * 0.7), 7 * T + i * 3, 16, 2, 'rgba(167, 139, 250, 0.08)');
  }

  // 2. Animated Ley-Lines & Central Rune Nexus Crystal
  drawAnimatedLeyLinesAndNexus(ctx, tick);

  // 3. Upper Colonnade Pillars
  drawSanctumPillar(ctx, SANCTUM_PILLARS[0][0], SANCTUM_PILLARS[0][1], tick);
  drawSanctumPillar(ctx, SANCTUM_PILLARS[2][0], SANCTUM_PILLARS[2][1], tick);

  // 4. Grand Observatory Telescope & 4 Wing Arcane Stations
  drawGrandObservatory25D(ctx, tick);
  drawResearchCodex25D(ctx, tick);
  drawManaPrism25D(ctx, tick);
  drawRoyalAlembic25D(ctx, tick);
  drawCelestialOrrery25D(ctx, tick);

  // 5. Four Corner Arcane Crystal Braziers & Lower Pillars
  for (const [bx, by] of ARCANE_BRAZIERS) {
    drawArcaneCrystalBrazier(ctx, bx, by, tick);
  }
  drawSanctumPillar(ctx, SANCTUM_PILLARS[1][0], SANCTUM_PILLARS[1][1], tick);
  drawSanctumPillar(ctx, SANCTUM_PILLARS[3][0], SANCTUM_PILLARS[3][1], tick);
  drawSanctumPillar(ctx, SANCTUM_PILLARS[4][0], SANCTUM_PILLARS[4][1], tick);
  drawSanctumPillar(ctx, SANCTUM_PILLARS[5][0], SANCTUM_PILLARS[5][1], tick);

  // 6. Subtle Animated Golden Chevron Indicator inside Carved Exit Gatehouse (NO "EXIT" text)
  {
    const ex = MAGE_EXIT_TILE.x * T + 8;
    const bob = Math.round(Math.sin(tick * 0.12));
    const ey = MAGE_EXIT_TILE.y * T + 6 + bob;
    pxRect(ctx, ex - 3, ey, 6, 1, '#fef08a');
    pxRect(ctx, ex - 2, ey + 1, 4, 1, '#f5c84c');
    pxRect(ctx, ex - 1, ey + 2, 2, 1, '#d4a037');
  }
}

export function renderMageTowerScene(
  ctx: CanvasRenderingContext2D,
  tick: number,
  pmdAnimator?: PokemonPMDAnimator,
  _playerTileY = 12,
): void {
  const W = MAGE_COLS * TILE_SIZE;
  const H = MAGE_ROWS * TILE_SIZE;
  if (typeof document !== 'undefined') {
    if (!bgCache) {
      bgCache = document.createElement('canvas');
      bgCache.width = W;
      bgCache.height = H;
      const octx = bgCache.getContext('2d');
      if (octx) drawStaticSanctumShell(octx);
    }
    ctx.drawImage(bgCache, 0, 0);
  } else {
    drawStaticSanctumShell(ctx);
  }

  drawSanctumProps25D(ctx, tick);
  drawKingdomGuardians(ctx, GUARDIANS, tick, pmdAnimator);
  renderKingdomWaves(ctx, 'kingdom-mage-tower', 11.5, 11.5);
}

export function renderMageTowerOverhead(
  ctx: CanvasRenderingContext2D,
  tick: number,
  _playerTileY = 12,
): void {
  const T = TILE_SIZE;

  // 1. Enchanted Floating Taper Candles Bobbing Gently in Upper Sanctuary Alcoves
  const candles: ReadonlyArray<[number, number, number]> = [
    [8.2 * T, 4.2 * T, 0],
    [14.8 * T, 4.2 * T, 1.5],
    [6.6 * T, 8.6 * T, 2.7],
    [16.4 * T, 8.6 * T, 4.1],
  ];
  for (const [cx, cy, ph] of candles) {
    const bob = Math.round(Math.sin(tick * 0.08 + ph) * 2);
    const ix = Math.round(cx);
    const iy = Math.round(cy + bob);
    drawPixelRadialGlow(ctx, ix, iy - 5, 7, 5, 253, 224, 71, 0.16, 2);
    pxRect(ctx, ix - 1, iy - 4, 2, 5, '#fef3c7');
    pxRect(ctx, ix - 1, iy - 6 + (tick % 10 < 5 ? 0 : -1), 2, 2, '#f59e0b');
    pxRect(ctx, ix, iy - 6, 1, 1, '#ffffff');
  }

  // 2. Rising Cyan & Magenta Bubbles / Vapor from West Lower Royal Alembic (4..5, 13..14)
  for (let i = 0; i < 6; i++) {
    const progress = (tick * 0.24 + i * 4.5) % 20;
    const bx = Math.round(4.4 * T + ((i * 6) % 20) + Math.sin(tick * 0.09 + i) * 2);
    const by = Math.round(13.3 * T - progress);
    const alpha = Math.max(0.18, 0.72 - progress / 22);
    const col = i % 2 === 0 ? `rgba(56, 189, 248, ${alpha.toFixed(2)})` : `rgba(232, 121, 249, ${alpha.toFixed(2)})`;
    pxRect(ctx, bx, by, 2, 2, col);
  }

  // 3. Golden Rune Sparkles Rising Above Research Codex (4..5, 8..9) & Fine Starlight Motes
  for (let i = 0; i < 14; i++) {
    const isCodex = i < 4;
    const progress = (tick * (0.28 + (i % 3) * 0.08) + i * 9) % (isCodex ? 22 : 120);
    const mx = isCodex
      ? Math.round(4.6 * T + ((i * 5) % 18) + Math.sin(tick * 0.07 + i) * 2)
      : Math.round(((i * 41 + tick * 0.22) % 256) + 48);
    const my = isCodex
      ? Math.round(8.2 * T - progress)
      : Math.round(((i * 29 + tick * 0.16) % 176) + 56);
    if (!isWalkableFloorBase(Math.floor(mx / T), Math.floor(my / T))) continue;
    const alpha = isCodex ? Math.max(0.2, 0.8 - progress / 24) : 0.34 + 0.24 * Math.sin(tick * 0.08 + i);
    const col = isCodex
      ? `rgba(253, 224, 71, ${alpha.toFixed(2)})`
      : i % 3 === 0
        ? `rgba(192, 132, 252, ${alpha.toFixed(2)})`
        : `rgba(186, 230, 253, ${alpha.toFixed(2)})`;
    pxRect(ctx, mx, my, isCodex || i % 3 === 0 ? 2 : 1, isCodex || i % 3 === 0 ? 2 : 1, col);
  }
}
