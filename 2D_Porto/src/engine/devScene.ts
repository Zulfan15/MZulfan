import type { Dir } from './types';
import { drawNpcCharacterOverworld } from './npcCharacterSprites';

export const DEV_COLS = 15;
export const DEV_ROWS = 19;
export const DEV_SPAWN: { x: number; y: number; dir: Dir } = { x: 7, y: 17, dir: 'up' };

export interface DevPropTarget {
  type: 'event' | 'note' | 'place';
  name?: string;
  text?: string;
  id?: string;
}

export interface DevProp {
  id: string;
  kind: 'prop' | 'npc' | 'exit';
  x: number;
  y: number;
  w: number;
  h: number;
  target: DevPropTarget;
  label: string;
  style: string;
  labelLift?: number;
  hint?: string;
  hideLabel?: boolean;
  door?: { x: number; y: number };
}

// Variable-width 5px-tall Pixel Bitmap Font (crisp 1px-snapped glyphs; distinct N/K/M/W/V)
const FONT: Record<string, string[]> = {
  A: ['.#.', '#.#', '###', '#.#', '#.#'],
  B: ['##.', '#.#', '##.', '#.#', '##.'],
  C: ['.##', '#..', '#..', '#..', '.##'],
  D: ['##.', '#.#', '#.#', '#.#', '##.'],
  E: ['###', '#..', '##.', '#..', '###'],
  F: ['###', '#..', '##.', '#..', '#..'],
  G: ['.###', '#...', '#.##', '#..#', '.###'],
  H: ['#.#', '#.#', '###', '#.#', '#.#'],
  I: ['###', '.#.', '.#.', '.#.', '###'],
  J: ['..#', '..#', '..#', '#.#', '.#.'],
  K: ['#..#', '#.#.', '##..', '#.#.', '#..#'],
  L: ['#..', '#..', '#..', '#..', '###'],
  M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'],
  N: ['#..#', '##.#', '#.##', '#..#', '#..#'],
  O: ['.#.', '#.#', '#.#', '#.#', '.#.'],
  P: ['##.', '#.#', '##.', '#..', '#..'],
  Q: ['.##..', '#..#.', '#..#.', '#.##.', '.##.#'],
  R: ['##.', '#.#', '##.', '#.#', '#.#'],
  S: ['.##', '#..', '.#.', '..#', '##.'],
  T: ['###', '.#.', '.#.', '.#.', '.#.'],
  U: ['#.#', '#.#', '#.#', '#.#', '###'],
  V: ['#...#', '#...#', '.#.#.', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#.#.#', '##.##', '#...#'],
  X: ['#.#', '#.#', '.#.', '#.#', '#.#'],
  Y: ['#.#', '#.#', '.#.', '.#.', '.#.'],
  Z: ['###', '..#', '.#.', '#..', '###'],
  0: ['###', '#.#', '#.#', '#.#', '###'],
  1: ['.#.', '##.', '.#.', '.#.', '###'],
  2: ['###', '..#', '###', '#..', '###'],
  3: ['###', '..#', '.##', '..#', '###'],
  4: ['#.#', '#.#', '###', '..#', '..#'],
  5: ['###', '#..', '###', '..#', '##.'],
  6: ['.##', '#..', '###', '#.#', '###'],
  7: ['###', '..#', '.#.', '.#.', '.#.'],
  8: ['###', '#.#', '###', '#.#', '###'],
  9: ['###', '#.#', '###', '..#', '##.'],
  ':': ['.', '#', '.', '#', '.'],
  '-': ['..', '..', '##', '..', '..'],
  '.': ['.', '.', '.', '.', '#'],
  ',': ['..', '..', '..', '.#', '#.'],
  '!': ['#', '#', '#', '.', '#'],
  '?': ['###', '..#', '.#.', '...', '.#.'],
  "'": ['#', '#', '.', '.', '.'],
  '/': ['..#', '..#', '.#.', '#..', '#..'],
  '&': ['.##..', '#..#.', '.##..', '#.#.#', '.##.#'],
  '+': ['...', '.#.', '###', '.#.', '...'],
  '%': ['##..#', '##.#.', '..#..', '.#.##', '#..##'],
  '#': ['.#.#.', '#####', '.#.#.', '#####', '.#.#.'],
  '(': ['.#', '#.', '#.', '#.', '.#'],
  ')': ['#.', '.#', '.#', '.#', '#.'],
  ' ': ['.', '.', '.', '.', '.'],
};

export function drawPixelText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  scale = 1,
  align: 'left' | 'center' | 'right' = 'left',
  shadowColor?: string
) {
  const upper = text.toUpperCase();
  const totalW = textPixelWidth(upper) * scale;
  const startX = Math.round(
    align === 'center' ? x - totalW / 2 : align === 'right' ? x - totalW : x
  );
  const startY = Math.round(y);

  const renderPass = (fillColor: string, ox: number, oy: number) => {
    ctx.fillStyle = fillColor;
    let cursorX = 0;
    for (let s = 0; s < upper.length; s++) {
      const char = upper[s];
      const glyph = FONT[char];
      const charW = glyph ? glyph[0].length : 3;
      if (glyph) {
        for (let row = 0; row < glyph.length; row++) {
          const line = glyph[row];
          for (let col = 0; col < line.length; col++) {
            if (line[col] === '#') {
              ctx.fillRect(
                startX + (cursorX + col) * scale + ox,
                startY + row * scale + oy,
                scale,
                scale
              );
            }
          }
        }
      }
      cursorX += charW + 1;
    }
  };

  if (shadowColor) {
    renderPass(shadowColor, scale, scale);
  }
  renderPass(color, 0, 0);
}

export function textPixelWidth(text: string): number {
  const upper = text.toUpperCase();
  if (!upper.length) return 0;
  let width = 0;
  for (let s = 0; s < upper.length; s++) {
    const glyph = FONT[upper[s]];
    width += glyph ? glyph[0].length : 3;
    if (s < upper.length - 1) width += 1;
  }
  return width;
}

export type DevEffectKind = 'ev' | 'tutor' | 'gym' | 'sparring' | 'belt' | 'sim';

let floatingDevFx: { text: string; color: string; y: number; timer: number; maxTimer: number; kind: DevEffectKind } | null = null;
let highlightedDevPropId: string | null = null;
let devVisualState: {
  hasCascadeBadge: boolean;
  drillsDone: number;
  gymWins: number;
  beltRank: string;
  claimableBelts: number;
  sparFreeLeft: number;
} = {
  hasCascadeBadge: false,
  drillsDone: 0,
  gymWins: 0,
  beltRank: 'WHITE',
  claimableBelts: 0,
  sparFreeLeft: 5,
};

export function setHighlightedDevStation(propId: string | null) {
  highlightedDevPropId = propId;
}

export function syncDevVisualState(next: {
  hasCascadeBadge?: boolean;
  drillsDone?: number;
  gymWins?: number;
  beltRank?: string;
  claimableBelts?: number;
  sparFreeLeft?: number;
}) {
  if (typeof next.hasCascadeBadge === 'boolean') devVisualState.hasCascadeBadge = next.hasCascadeBadge;
  if (typeof next.drillsDone === 'number') devVisualState.drillsDone = next.drillsDone;
  if (typeof next.gymWins === 'number') devVisualState.gymWins = next.gymWins;
  if (typeof next.beltRank === 'string') devVisualState.beltRank = next.beltRank;
  if (typeof next.claimableBelts === 'number') devVisualState.claimableBelts = next.claimableBelts;
  if (typeof next.sparFreeLeft === 'number') devVisualState.sparFreeLeft = next.sparFreeLeft;
}

export function triggerDevDojoAnimation(text = 'DOJO TRAINING!', color = '#fde047', kind: DevEffectKind = 'ev') {
  const maxTimer = kind === 'gym' || kind === 'belt' ? 92 : 76;
  floatingDevFx = {
    text,
    color,
    y: kind === 'gym' ? 196 : kind === 'belt' || kind === 'sim' ? 96 : 124,
    timer: maxTimer,
    maxTimer,
    kind,
  };
}

// Deterministic fast hash [0, 1)
function hashNoise(x: number, y: number, seed = 0): number {
  let r = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0;
  r = Math.imul(r ^ (r >>> 13), 1274126177);
  return ((r ^ (r >>> 16)) >>> 0) / 4294967296;
}

// Draw pixel sprite grid
function drawSpriteMatrix(
  ctx: CanvasRenderingContext2D,
  matrix: string[],
  x: number,
  y: number,
  palette: Record<string, string>
) {
  for (let r = 0; r < matrix.length; r++) {
    const row = matrix[r];
    for (let c = 0; c < row.length; c++) {
      const char = row[c];
      const color = palette[char];
      if (color) {
        ctx.fillStyle = color;
        ctx.fillRect(x + c, y + r, 1, 1);
      }
    }
  }
}

// Midpoint circle fill
function fillCircle(
  ctx: CanvasRenderingContext2D,
  color: string,
  cx: number,
  cy: number,
  radius: number
) {
  ctx.fillStyle = color;
  for (let dy = -radius; dy <= radius; dy++) {
    const dx = Math.floor(Math.sqrt(radius * radius - dy * dy));
    ctx.fillRect(cx - dx, cy + dy, dx * 2 + 1, 1);
  }
}

export const DEV_PROPS: DevProp[] = [
  {
    id: 'timeline',
    kind: 'prop',
    x: 4,
    y: 0,
    w: 7,
    h: 2,
    target: { type: 'event', name: 'dojo-gym' },
    label: 'Cascade Gym Board',
    style: 'timeline',
    labelLift: 28,
    hint: 'Open Cascade Gym Trial ▶',
  },
  {
    id: 'dev-clock',
    kind: 'prop',
    x: 12,
    y: 0,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'dev-clock' },
    label: 'Dojo Chronometer',
    style: 'dev-clock',
    hideLabel: true,
  },
  {
    id: 'radar',
    kind: 'prop',
    x: 1,
    y: 3,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'dojo-ev' },
    label: 'EV Stat Radar',
    style: 'radar',
    labelLift: 0,
    hint: 'Inspect Party EV Growth ◎',
  },
  {
    id: 'telemetry',
    kind: 'prop',
    x: 12,
    y: 3,
    w: 2,
    h: 3,
    target: { type: 'event', name: 'dojo-tutor' },
    label: 'Move Tutor Vault',
    style: 'telemetry',
    labelLift: -6,
    hint: 'Open Move Tutor Forge 💿',
  },
  {
    id: 'dojo-coach',
    kind: 'npc',
    x: 11,
    y: 6,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'dojo-coach' },
    label: 'Coach Julian',
    style: 'dojo-coach',
    labelLift: 0.25,
    hint: 'Talk to Dojo Coach Julian (Mastery & DPS Sim) 🥋',
  },
  {
    id: 'console-wasm',
    kind: 'prop',
    x: 2,
    y: 8,
    w: 3,
    h: 1,
    target: { type: 'event', name: 'dojo-drill-hp' },
    label: 'Iron Guard Drill (+HP)',
    style: 'console-wasm',
    hideLabel: true,
  },
  {
    id: 'console-edge',
    kind: 'prop',
    x: 6,
    y: 8,
    w: 3,
    h: 1,
    target: { type: 'event', name: 'dojo-drill-atk' },
    label: 'Power Punch Drill (+ATK)',
    style: 'console-edge',
    hideLabel: true,
  },
  {
    id: 'console-static',
    kind: 'prop',
    x: 10,
    y: 8,
    w: 3,
    h: 1,
    target: { type: 'event', name: 'dojo-drill-crit' },
    label: 'Agility Dash Drill (+CRIT)',
    style: 'console-static',
    hideLabel: true,
  },
  {
    id: 'whiteboard',
    kind: 'prop',
    x: 1,
    y: 11,
    w: 1,
    h: 2,
    target: { type: 'event', name: 'dojo-tutor' },
    label: 'Dojo Syllabus',
    style: 'whiteboard',
    hideLabel: true,
  },
  {
    id: 'rack',
    kind: 'prop',
    x: 13,
    y: 11,
    w: 1,
    h: 2,
    target: { type: 'event', name: 'dojo-tutor' },
    label: 'TM Matrix Rack',
    style: 'rack',
    hideLabel: true,
  },
  {
    id: 'eternatus',
    kind: 'npc',
    x: 11,
    y: 11,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'eternatus' },
    label: 'Eternatus Core',
    style: 'eternatus',
    labelLift: -4,
    hint: 'Dojo Guardian · Eternatus ⚡',
    hideLabel: false,
  },
  {
    id: 'coffee',
    kind: 'prop',
    x: 13,
    y: 14,
    w: 1,
    h: 1,
    target: {
      type: 'event',
      name: 'coffee',
    },
    label: 'Espresso Samovar',
    style: 'coffee',
    labelLift: -2,
    hint: 'Drink Robusta Coffee ☕',
  },
  {
    id: 'plant',
    kind: 'prop',
    x: 1,
    y: 16,
    w: 1,
    h: 1,
    target: {
      type: 'note',
      text: 'Dojo Bonsai: A steady green sentinel beside the Cascade tatami mats.',
    },
    label: 'Plant',
    style: 'plant',
    hideLabel: true,
  },
  {
    id: 'snorlax',
    kind: 'npc',
    x: 6,
    y: 13,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'snorlax' },
    label: 'Master Snorlax',
    style: 'snorlax',
    labelLift: -2,
    hint: 'Challenge Grandmaster Snorlax ⚡',
  },
  {
    id: 'exit',
    kind: 'exit',
    x: 7,
    y: 18,
    w: 1,
    h: 1,
    door: { x: 7, y: 18 },
    target: { type: 'place', id: 'town' },
    label: 'Exit',
    style: 'exit',
    hideLabel: true,
  },
];

// Collision Map (15x19)
export const DEV_COLLISION: Uint8Array = new Uint8Array(DEV_COLS * DEV_ROWS);

// Initialize walls & borders
for (let y = 0; y < DEV_ROWS; y++) {
  for (let x = 0; x < DEV_COLS; x++) {
    // Back wall rows 0 & 1
    if (y < 2) DEV_COLLISION[y * DEV_COLS + x] = 1;
    // Left & Right walls
    if (x === 0 || x === DEV_COLS - 1) DEV_COLLISION[y * DEV_COLS + x] = 1;
    // Bottom wall row 18 (except exit mat at 7, 18)
    if (y === DEV_ROWS - 1 && x !== 7) DEV_COLLISION[y * DEV_COLS + x] = 1;
  }
}

function markDevSolid(x: number, y: number, w: number, h: number) {
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) {
      const idx = (y + dy) * DEV_COLS + (x + dx);
      if (idx >= 0 && idx < DEV_COLLISION.length) {
        DEV_COLLISION[idx] = 1;
      }
    }
  }
}

// Mark solid interior props
markDevSolid(1, 3, 2, 2);   // Stack radar
markDevSolid(12, 3, 2, 3);  // Telemetry wall
markDevSolid(11, 6, 1, 1);  // Dojo Coach Julian NPC at (11, 6)
markDevSolid(2, 8, 3, 1);   // Console WASM
markDevSolid(6, 8, 3, 1);   // Console Edge
markDevSolid(10, 8, 3, 1);  // Console Static
markDevSolid(1, 11, 1, 2);  // Whiteboard
markDevSolid(13, 11, 1, 2); // Server rack
markDevSolid(11, 11, 2, 2); // Eternatus server assistant
markDevSolid(13, 14, 1, 1); // Coffee machine
markDevSolid(1, 16, 1, 1);  // Plant
markDevSolid(6, 13, 3, 2);  // Snorlax desk

// Color Constants — Grand Dev Manor Palette (matches renderPokemonDevManor exterior)
const C_BG = '#1a2236';          // Deep Slate-Blue Outline / Exterior Mansard Trim
const C_WALL = '#f7f3e8';        // Warm Sunlit Ivory Limestone
const C_WALL_MID = '#efe9dc';    // Wing Limestone Ashlar
const C_WALL_DARK = '#1e2942';   // Cutaway Slate-Blue Structural Wall
const C_WALL_LINE = '#dcd3c1';   // Limestone Mortar Line
const C_SLATE_DEEP = '#2c3d63';  // Deep Royal Slate-Blue Velvet / Roof Tone
const C_SLATE_MID = '#465985';   // Manor Slate-Blue Paneling
const C_SLATE_LIT = '#647cb0';   // Sunlit Slate-Blue Trim
const C_WOOD_DARK = '#4a2511';   // Dark Mahogany Outline / Shadow
const C_WOOD_MID = '#6e3b1b';    // Rich Mahogany Body
const C_WOOD_TOP = '#8f5128';    // Warm Oak / Mahogany Top Highlight
const C_WOOD_LIGHT = '#b06d3b';  // Satin Wood Trim
const C_FLOOR_A = '#f4efe3';     // Polished Cream Marble Light
const C_FLOOR_B = '#eae1ce';     // Travertine Limestone Alternate
const C_GROUT = '#d6ccb8';       // Champagne Marble Grout
const C_FLOOR_ACCENT = '#fbf8f1';// Marble Veining Specular
const C_PARQUET_A = '#9c5e34';   // Honey-Oak Parquet Light
const C_PARQUET_B = '#854d27';   // Walnut-Oak Parquet Shade
const C_PARQUET_LINE = '#6b3b1b';
const C_FRAME = '#d8cfb8';       // Carved Cream Stone Pilaster / Trim
const C_BLOTTER = '#1b5e28';     // Classic Banker Emerald Desk Blotter
const C_SCREEN_BG = '#0d1b33';   // Deep Sapphire Illuminated Display
const C_SKY_GLASS = '#38bdf8';   // Exterior Clerestory Window Glass
const C_SKY_LIT = '#7dd3fc';
const C_GREEN = '#7dffb0';
const C_AMBER = '#facc15';       // Manor Frieze Gold
const C_GOLD_DARK = '#b45309';   // Antique Brass
const C_GOLD = '#eab308';        // Gilded Brass Trim
const C_GOLD_LIGHT = '#fef08a';  // Candlelight / Sun Glint
const C_WHITE = '#f8f6f0';

// Manor Checkered Marble & Parquet Floor Renderer
function drawFloorTile(ctx: CanvasRenderingContext2D, tx: number, ty: number) {
  const x = tx * 16;
  const y = ty * 16;

  // Inner Salon Herringbone Parquet Deck (x: 2..12, y: 6..15)
  const inSalon = tx >= 2 && tx <= 12 && ty >= 6 && ty <= 15;
  if (inSalon) {
    ctx.fillStyle = (tx + ty) % 2 === 0 ? C_PARQUET_A : C_PARQUET_B;
    ctx.fillRect(x, y, 16, 16);
    // Herringbone horizontal / vertical plank grooves
    ctx.fillStyle = C_PARQUET_LINE;
    ctx.fillRect(x, y + 7, 16, 1);
    ctx.fillRect(x, y + 15, 16, 1);
    ctx.fillRect(x + ((tx + ty) % 2 === 0 ? 7 : 3), y, 1, 7);
    ctx.fillRect(x + ((tx + ty) % 2 === 0 ? 11 : 9), y + 8, 1, 7);
    // Subtle honey sheen along plank top
    ctx.fillStyle = 'rgba(254, 240, 138, 0.08)';
    ctx.fillRect(x + 1, y + 1, 14, 1);
    ctx.fillRect(x + 1, y + 9, 14, 1);
    return;
  }

  // Outer Gallery Polished Ivory & Travertine Marble Checkers
  const isLight = (tx + ty) % 2 === 0;
  ctx.fillStyle = isLight ? C_FLOOR_A : C_FLOOR_B;
  ctx.fillRect(x, y, 16, 16);

  // Delicate top/left stone bevel & champagne grout seam
  ctx.fillStyle = C_FLOOR_ACCENT;
  ctx.fillRect(x, y, 15, 1);
  ctx.fillRect(x, y, 1, 15);
  ctx.fillStyle = C_GROUT;
  ctx.fillRect(x, y + 15, 16, 1);
  ctx.fillRect(x + 15, y, 1, 16);

  // Subtle diagonal marble veining
  if (hashNoise(tx, ty, 41) < 0.35) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.fillRect(x + 3, y + 4, 4, 1);
    ctx.fillRect(x + 6, y + 5, 3, 1);
    ctx.fillStyle = 'rgba(180, 168, 145, 0.25)';
    ctx.fillRect(x + 9, y + 10, 4, 1);
  }
}

// Mission Log Gallery Frame Area (centered in North Pavilion Pediment)
const VIEWSCREEN = { x: 67, y: 7, w: 106, h: 20 };
// Rosewood Chronometer Area
const CLOCK = { x: 194, y: 8, w: 28, h: 11 };
// Celestial Astrolabe Stack Radar Circle
const RADAR = { cx: 32, cy: 57, r: 11 };
// Analytics Cabinet Telemetry Box
const TELEM = { x: 192, y: 40, w: 32, h: 52 };

// Snorlax Avatar Sprite (Diamond / Pearl authentic sprite)
export const SNORLAX_IMAGE_SRC =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAFAAAABQCAMAAAC5zwKfAAAAAXNSR0IArs4c6QAAADBQTFRFAAAAAAAAEDlBYkEgMVp7c1ogc3NzpHNSUousaqS0xZxa5sWszc3N9t69/+7F////UFXDjQAAAAF0Uk5TAEDm2GYAAAJlSURBVHja7djrrqMgFEBhFwVkzvby/m87gNFNNaKV/po5K+kl6fbrNtE0affbP5AxX+ZCMF/cx9jQBtoQDN0WIWYtDaAeb4DwHdACmGS1gyYkLrxlW0SsDX9SJdgikrmceikee9oY20DLU3CaFm5KRbIJNCE7m5dF2yCasDDRU1AaQDJYFj2RBnCqgA9EY6cy7wEvseegh43Dj3FDaQGxea9Jawd3jd8EvYLqNYh+ZrfgIzEXOQfIWICGSJrPvRCCnXEuYZunmc+5JJIx9Z6IyuUV957Gba/8CTlyGp97BuecbD0SUS4tKO89EFmxFNO0Iz8GsUVsN51GVayDpryTRwU/Eik8FFTShvAMVE/F7KU+FwGlVFzBcA1qoNoeTJ6C5p7olDiKbwtyD+xrIAfP8tBTMDMKWhpAbJFpBvdeK+ixFfCBN3P0cjwDgZ3XAB5WxN4FXQUEjHp3wbFy1fh5IZFr0PvlwTiegzD4ARCRa3AmPxAV9150fNbugMwzzFlUcs/lWECogJ4IDs7NSZXc+J5sMbO8VMEBnBvdHFWknp/Jzxfg4PIeURUuvEi5+DwQJVBwJzo9uarIEKnlXGAYyN4xoqegq3iONCsOxA03QcHKSeVYAjm/asa+75fBLFY8FdEFD9H/xPoNtHdAQcFD/KResoTt5RillyN5NbB/bYP9+YJpsgaq2BegOfV6/WYM3Vn0KQUtJ+ArcsukOOjOQ70MWnYkEjl5xbEVhK4WIoUHdBTm+r4AXXcR6MF0S6ytH790QSqWkpVBXfGl3lW63LkYOfXaQtZQrylQ7kuR+v07+j/uL9CEXbPoSJqbAAAAAElFTkSuQmCC';

let snorlaxImg: HTMLImageElement | null = null;
if (typeof Image !== 'undefined') {
  snorlaxImg = new Image();
  snorlaxImg.src = SNORLAX_IMAGE_SRC;
}

// Eternatus Server Assistant Sprite
export const ETERNATUS_IMAGE_SRC = '/assets/pokemon-sprites/eternatus.png';

let eternatusImg: HTMLImageElement | null = null;
if (typeof Image !== 'undefined') {
  eternatusImg = new Image();
  eternatusImg.src = ETERNATUS_IMAGE_SRC;
}

// Draw a miniature gilded Pokéball medallion crest (echoing Dev Manor's exterior gable!)
function drawManorPokeballCrest(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number
) {
  ctx.fillStyle = C_BG;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C_SLATE_MID;
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = C_WHITE;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = C_BG;
  ctx.fillRect(cx - r, cy - 1, r * 2, 2);
  ctx.fillStyle = C_AMBER;
  ctx.fillRect(cx - 2, cy - 2, 4, 4);
  ctx.fillStyle = C_GOLD_LIGHT;
  ctx.fillRect(cx - 1, cy - 1, 2, 2);
}

// Draw an exterior-matched Sky-Blue Lattice Manor Window with royal curtains
function drawManorWindow(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  ww: number,
  wh: number,
  withCurtains = true
) {
  ctx.fillStyle = C_BG;
  ctx.fillRect(wx - 1, wy - 1, ww + 2, wh + 2);
  ctx.fillStyle = '#fef9ec';
  ctx.fillRect(wx, wy, ww, wh);
  // Sky-blue tinted glazing
  ctx.fillStyle = C_SKY_GLASS;
  ctx.fillRect(wx + 2, wy + 2, ww - 4, wh - 4);
  ctx.fillStyle = C_SKY_LIT;
  ctx.fillRect(wx + 2, wy + 2, ww - 6, 4);
  // Diagonal sun glint
  ctx.fillStyle = C_GOLD_LIGHT;
  ctx.fillRect(wx + 4, wy + 4, 2, 5);
  ctx.fillRect(wx + 7, wy + 8, 2, 3);
  // Lattice mullions
  ctx.fillStyle = '#f8f5ec';
  ctx.fillRect(wx + Math.floor(ww / 2) - 1, wy + 2, 2, wh - 4);
  ctx.fillRect(wx + 2, wy + Math.floor(wh / 2), ww - 4, 1);
  // Window sill & brass brackets
  ctx.fillStyle = C_FRAME;
  ctx.fillRect(wx - 2, wy + wh, ww + 4, 2);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(wx - 1, wy - 2, ww + 2, 1);

  if (withCurtains) {
    ctx.fillStyle = C_SLATE_DEEP;
    ctx.fillRect(wx - 2, wy, 4, wh);
    ctx.fillRect(wx + ww - 2, wy, 4, wh);
    ctx.fillStyle = C_SLATE_LIT;
    ctx.fillRect(wx - 1, wy + 1, 1, wh - 2);
    ctx.fillRect(wx + ww - 1, wy + 1, 1, wh - 2);
    // Golden curtain tiebacks
    ctx.fillStyle = C_GOLD;
    ctx.fillRect(wx - 2, wy + Math.floor(wh * 0.62), 4, 2);
    ctx.fillRect(wx + ww - 2, wy + Math.floor(wh * 0.62), 4, 2);
  }
}

// Static Prop Drawers — Grand Dev Manor Furniture & Instruments
function drawRadarHousing(ctx: CanvasRenderingContext2D, p: DevProp) {
  const rx = p.x * 16;
  const ry = p.y * 16 - 6;
  const rw = p.w * 16;

  // Soft Manor floor drop shadow
  ctx.fillStyle = 'rgba(26, 34, 54, 0.25)';
  ctx.fillRect(rx + 2, ry + 38, rw - 2, 3);

  // Carved Walnut Pedestal Cabinet with Ivory Marble Deck & Brass Corner Studs
  ctx.fillStyle = C_WOOD_DARK;
  ctx.fillRect(rx, ry, rw, 38);
  ctx.fillStyle = C_WOOD_MID;
  ctx.fillRect(rx + 1, ry + 1, rw - 2, 36);
  ctx.fillStyle = C_WALL;
  ctx.fillRect(rx + 2, ry + 2, rw - 4, 25); // Ivory marble top inlaid surface
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(rx + 1, ry + 1, rw - 2, 1);
  ctx.fillRect(rx + 2, ry + 2, 2, 2);
  ctx.fillRect(rx + rw - 4, ry + 2, 2, 2);

  // Brass Celestial Astrolabe Ring surrounding the Stack Radar
  fillCircle(ctx, C_WOOD_DARK, RADAR.cx, RADAR.cy, RADAR.r + 3);
  fillCircle(ctx, C_GOLD, RADAR.cx, RADAR.cy, RADAR.r + 2);
  fillCircle(ctx, C_SCREEN_BG, RADAR.cx, RADAR.cy, RADAR.r);

  // Mahogany apron panel with jewel indicators & brass drawer pulls
  ctx.fillStyle = C_WOOD_DARK;
  ctx.fillRect(rx + 2, ry + 28, rw - 4, 8);
  ctx.fillStyle = C_WOOD_TOP;
  ctx.fillRect(rx + 3, ry + 29, rw - 6, 6);
  ctx.fillStyle = C_AMBER;
  ctx.fillRect(rx + 5, ry + 31, 2, 2);
  ctx.fillStyle = C_GREEN;
  ctx.fillRect(rx + 10, ry + 31, 2, 2);
  ctx.fillStyle = C_GOLD_LIGHT;
  ctx.fillRect(rx + 15, ry + 31, 2, 2);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(rx + 21, ry + 30, 6, 4);
  ctx.fillStyle = C_SLATE_DEEP;
  ctx.fillRect(rx + 22, ry + 31, 4, 2);
}

function drawTelemetryHousing(ctx: CanvasRenderingContext2D) {
  const { x, y, w, h } = TELEM;
  ctx.fillStyle = 'rgba(26, 34, 54, 0.25)';
  ctx.fillRect(x + 2, y + h, w - 2, 3);

  // Tall Mahogany & Brass Analytics Armoire
  ctx.fillStyle = C_WOOD_DARK;
  ctx.fillRect(x, y - 3, w, h + 3);
  // Gilded brass arched cornice crown
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(x + 1, y - 2, w - 2, 2);
  ctx.fillStyle = C_GOLD_LIGHT;
  ctx.fillRect(x + 6, y - 4, w - 12, 2);

  ctx.fillStyle = C_WOOD_MID;
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  ctx.fillStyle = C_GOLD_DARK;
  ctx.fillRect(x + 1, y + 25, w - 2, 1);
  ctx.fillRect(x + 1, y + 36, w - 2, 1);

  ctx.fillStyle = C_SCREEN_BG;
  ctx.fillRect(x + 1, y + 2, w - 2, 23);
  ctx.fillRect(x + 1, y + 27, w - 2, 9);
  ctx.fillRect(x + 1, y + 38, w - 2, h - 40);
  drawPixelText(ctx, 'LC', x + 2, y + 40, C_AMBER);
}

function drawConsole(
  ctx: CanvasRenderingContext2D,
  p: DevProp,
  kind: 'wasm' | 'edge' | 'static'
) {
  const cx = p.x * 16 + 1;
  const cw = p.w * 16 - 2;
  const cy = p.y * 16 - 14;

  // Ambient floor shadow beneath mahogany scholar desk
  ctx.fillStyle = 'rgba(26, 34, 54, 0.28)';
  ctx.fillRect(cx + 2, p.y * 16 + 15, cw, 3);

  // Brass-framed dual manor monitors perched on mahogany desk
  for (const mx of [cx + 4, cx + cw / 2 + 2]) {
    ctx.fillStyle = C_WOOD_DARK;
    ctx.fillRect(mx, cy, cw / 2 - 6, 13);
    ctx.fillStyle = C_GOLD;
    ctx.fillRect(mx + 1, cy + 1, cw / 2 - 8, 11);
    ctx.fillStyle = C_SCREEN_BG;
    ctx.fillRect(mx + 2, cy + 2, cw / 2 - 10, 9);
    // Brass monitor pedestal neck
    ctx.fillStyle = C_GOLD_DARK;
    ctx.fillRect(mx + cw / 4 - 4, cy + 13, 3, 3);
  }

  const leftMon = cx + 6;
  const rightMon = cx + cw / 2 + 4;
  const topMon = cy + 3;

  if (kind === 'wasm') {
    drawSpriteMatrix(
      ctx,
      ['r.r..r.r', '.rrrrrr.', 'rrwrrwrr', '.rrrrrr.', 'r.r..r.r'],
      leftMon + 3,
      topMon + 1,
      { r: '#f74c00', w: C_WHITE }
    );
    ctx.fillStyle = '#654ff0';
    ctx.fillRect(rightMon + 4, topMon, 8, 8);
    drawPixelText(ctx, 'WA', rightMon + 5, topMon + 2, C_WHITE);
  } else if (kind === 'edge') {
    ctx.fillStyle = '#f38020';
    ctx.fillRect(leftMon + 2, topMon + 3, 10, 4);
    ctx.fillRect(leftMon + 4, topMon + 1, 5, 2);
    ctx.fillStyle = '#fbad41';
    ctx.fillRect(leftMon + 8, topMon + 2, 4, 2);
    for (let r = 0; r < 5; r++) {
      ctx.fillStyle = C_GREEN;
      ctx.fillRect(
        rightMon + 1 + r * 3,
        topMon + 7 - Math.floor(hashNoise(r, 3, 9) * 5),
        2,
        1 + Math.floor(hashNoise(r, 3, 9) * 5)
      );
    }
  } else {
    for (let r = 0; r < 4; r++) {
      ctx.fillStyle = r % 2 ? C_GOLD : C_SKY_LIT;
      ctx.fillRect(
        leftMon + 1 + (r % 2) * 2,
        topMon + r * 2,
        7 + Math.floor(hashNoise(r, 7, 2) * 4),
        1
      );
    }
    drawSpriteMatrix(
      ctx,
      ['..w..', '.www.', '.wcw.', '.www.', 'ww.ww', '.o.o.'],
      rightMon + 5,
      topMon + 1,
      { w: C_WHITE, c: C_SKY_GLASS, o: C_AMBER }
    );
  }

  // Carved Mahogany Scholar Desk Surface, Emerald Wool Blotter & Brass Handles
  ctx.fillStyle = C_WOOD_DARK;
  ctx.fillRect(cx, p.y * 16, cw, 16);
  ctx.fillStyle = C_WOOD_LIGHT;
  ctx.fillRect(cx + 1, p.y * 16 + 1, cw - 2, 1);
  ctx.fillStyle = C_WOOD_TOP;
  ctx.fillRect(cx + 1, p.y * 16 + 2, cw - 2, 5);
  // Green emerald banker blotter in center of desk
  ctx.fillStyle = C_BLOTTER;
  ctx.fillRect(cx + 8, p.y * 16 + 2, cw - 16, 4);
  ctx.fillStyle = C_WOOD_MID;
  ctx.fillRect(cx + 1, p.y * 16 + 7, cw - 2, 8);
  // Paneled mahogany drawer bays with brass drawer pulls
  ctx.fillStyle = C_WOOD_DARK;
  ctx.fillRect(cx + 3, p.y * 16 + 9, cw / 2 - 5, 5);
  ctx.fillRect(cx + cw / 2 + 2, p.y * 16 + 9, cw / 2 - 5, 5);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(cx + Math.floor(cw / 4) - 1, p.y * 16 + 11, 4, 1);
  ctx.fillRect(cx + Math.floor((cw * 3) / 4) - 2, p.y * 16 + 11, 4, 1);

  // Vintage Emerald Banker's Lamp perched on right corner of scholar desk
  ctx.fillStyle = C_GOLD_DARK;
  ctx.fillRect(cx + cw - 7, p.y * 16 + 3, 3, 2);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(cx + cw - 6, p.y * 16, 1, 3);
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(cx + cw - 8, p.y * 16 - 3, 5, 3);
  ctx.fillStyle = '#86efac';
  ctx.fillRect(cx + cw - 7, p.y * 16 - 2, 3, 1);
}

function drawWhiteboard(ctx: CanvasRenderingContext2D, p: DevProp) {
  const rx = p.x * 16 + 1;
  const ry = p.y * 16 - 6;

  // Mahogany Architect's Easel & Warm Parchment Blueprint Folio
  ctx.fillStyle = 'rgba(26, 34, 54, 0.25)';
  ctx.fillRect(rx + 2, ry + 34, 12, 3);
  ctx.fillStyle = C_WOOD_DARK;
  ctx.fillRect(rx, ry, 14, 34);
  ctx.fillStyle = C_WOOD_TOP;
  ctx.fillRect(rx + 1, ry + 1, 12, 32);
  // Brass corner plaques
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(rx, ry, 2, 2);
  ctx.fillRect(rx + 12, ry, 2, 2);
  // Ivory architectural vellum blueprint
  ctx.fillStyle = '#fcf8ed';
  ctx.fillRect(rx + 2, ry + 2, 10, 29);
  ctx.fillStyle = C_SLATE_MID;
  ctx.fillRect(rx + 3, ry + 4, 8, 4);
  ctx.fillStyle = C_GOLD_DARK;
  ctx.fillRect(rx + 6, ry + 8, 1, 5);
  ctx.fillRect(rx + 3, ry + 13, 8, 1);
  const colors = [C_SLATE_LIT, '#16a34a', C_GOLD_DARK];
  for (let i = 0; i < colors.length; i++) {
    ctx.fillStyle = colors[i];
    ctx.fillRect(rx + 3, ry + 16 + i * 5, 8, 3);
  }
  ctx.fillStyle = C_WOOD_DARK;
  ctx.fillRect(rx + 2, ry + 33, 2, 3);
  ctx.fillRect(rx + 10, ry + 33, 2, 3);
}

function drawServerRack(ctx: CanvasRenderingContext2D, p: DevProp) {
  const rx = p.x * 16 + 1;
  const ry = p.y * 16 - 8;

  // Gilded Walnut Manor Compute Vault
  ctx.fillStyle = 'rgba(26, 34, 54, 0.28)';
  ctx.fillRect(rx + 2, ry + 40, 14, 3);
  ctx.fillStyle = C_WOOD_DARK;
  ctx.fillRect(rx, ry, 14, 40);
  // Gilded brass crown cap
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(rx, ry, 14, 2);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = C_SLATE_DEEP;
    ctx.fillRect(rx + 2, ry + 3 + i * 6, 10, 5);
    ctx.fillStyle = C_SLATE_LIT;
    ctx.fillRect(rx + 2, ry + 3 + i * 6, 10, 1);
  }
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(rx + 2, ry + 38, 10, 1);
}

function drawCoffeeMachine(ctx: CanvasRenderingContext2D, p: DevProp) {
  const rx = p.x * 16 + 2;
  const ry = p.y * 16 - 6;

  // Walnut Side Credenza + Vintage Brass & Copper Espresso Samovar
  ctx.fillStyle = 'rgba(26, 34, 54, 0.25)';
  ctx.fillRect(rx + 1, ry + 20, 11, 2);
  ctx.fillStyle = C_WOOD_DARK;
  ctx.fillRect(rx, ry + 12, 12, 9);
  ctx.fillStyle = C_WOOD_MID;
  ctx.fillRect(rx + 1, ry + 13, 10, 7);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(rx + 5, ry + 16, 2, 1);

  // Brass & copper samovar urn sitting atop credenza
  ctx.fillStyle = C_WOOD_DARK;
  ctx.fillRect(rx + 1, ry - 1, 10, 14);
  ctx.fillStyle = '#b45309'; // Burnished copper tank
  ctx.fillRect(rx + 2, ry + 1, 8, 9);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(rx + 3, ry, 6, 2);
  ctx.fillRect(rx + 5, ry - 2, 2, 2);
  ctx.fillStyle = C_GOLD_LIGHT;
  ctx.fillRect(rx + 3, ry + 3, 2, 4);
  // Porcelain espresso cup on brass drip tray
  ctx.fillStyle = C_WHITE;
  ctx.fillRect(rx + 4, ry + 9, 4, 3);
  ctx.fillStyle = '#5c2d0c';
  ctx.fillRect(rx + 5, ry + 9, 2, 1);
}

function drawPlant(ctx: CanvasRenderingContext2D, p: DevProp) {
  const rx = p.x * 16;
  const ry = p.y * 16;

  // Sculpted Manor Boxwood Urn Topiary (matching Dev Manor front courtyard planters)
  ctx.fillStyle = 'rgba(26, 34, 54, 0.25)';
  ctx.fillRect(rx + 4, ry + 14, 9, 2);
  ctx.fillStyle = C_BG;
  ctx.fillRect(rx + 4, ry + 6, 8, 9);
  ctx.fillStyle = C_FRAME;
  ctx.fillRect(rx + 5, ry + 7, 6, 7);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(rx + 4, ry + 6, 8, 2);
  // Lush layered boxwood topiary globe
  ctx.fillStyle = '#1b5e28';
  ctx.fillRect(rx + 3, ry - 4, 10, 9);
  ctx.fillStyle = '#43a846';
  ctx.fillRect(rx + 4, ry - 6, 8, 7);
  ctx.fillStyle = '#82de68';
  ctx.fillRect(rx + 5, ry - 5, 4, 3);
}

function drawSnorlaxDeskBase(ctx: CanvasRenderingContext2D, cx: number, cy: number, dx: number, dw: number) {
  // Manor Floor Shadow
  ctx.fillStyle = 'rgba(26, 34, 54, 0.30)';
  ctx.fillRect(dx + 2, cy + 20, dw, 3);
  // Carved Mahogany & Brass Butler Reception Desk
  ctx.fillStyle = C_WOOD_DARK;
  ctx.fillRect(dx, cy, dw, 20);
  ctx.fillStyle = C_WOOD_LIGHT;
  ctx.fillRect(dx + 1, cy + 1, dw - 2, 1);
  ctx.fillStyle = C_WOOD_TOP;
  ctx.fillRect(dx + 1, cy + 2, dw - 2, 2);
  // Royal sapphire leather desk blotter top center
  ctx.fillStyle = C_SLATE_MID;
  ctx.fillRect(dx + 14, cy + 1, dw - 28, 3);

  // Recessed walnut/slate front wainscoting apron & gold molding
  ctx.fillStyle = C_WOOD_MID;
  ctx.fillRect(dx + 1, cy + 4, dw - 2, 15);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(dx + 2, cy + 5, dw - 4, 1);
  ctx.fillRect(dx + 2, cy + 17, dw - 4, 1);
  // Corner carved pilasters on desk apron
  ctx.fillStyle = C_WOOD_LIGHT;
  ctx.fillRect(dx + 3, cy + 6, 3, 10);
  ctx.fillRect(dx + dw - 6, cy + 6, 3, 10);

  // Leather-bound Manor Guest Ledger (left) & Golden Concierge Bell (right)
  ctx.fillStyle = C_WOOD_DARK;
  ctx.fillRect(dx + 4, cy - 8, 10, 8);
  ctx.fillStyle = C_SLATE_DEEP;
  ctx.fillRect(dx + 5, cy - 7, 8, 6);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(dx + 6, cy - 6, 6, 1);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(dx + dw - 11, cy - 3, 5, 3);
  ctx.fillStyle = C_GOLD_LIGHT;
  ctx.fillRect(dx + dw - 9, cy - 4, 2, 2);

  // "SNORLAX" Gilded Brass Nameplate
  const name = 'SNORLAX';
  const nw = textPixelWidth(name);
  ctx.fillStyle = C_WOOD_DARK;
  ctx.fillRect(cx - nw / 2 - 3, cy + 7, nw + 6, 9);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(cx - nw / 2 - 2, cy + 7, nw + 4, 1);
  ctx.fillRect(cx - nw / 2 - 2, cy + 15, nw + 4, 1);
  drawPixelText(ctx, name, Math.round(cx - nw / 2), cy + 9, C_GOLD_LIGHT);
}

function drawSnorlaxDesk(ctx: CanvasRenderingContext2D, p: DevProp) {
  const cx = (p.x + p.w / 2) * 16;
  const cy = (p.y + 1) * 16 - 4;
  const dx = p.x * 16 - 2;
  const dw = p.w * 16 + 4;

  // Snorlax avatar (seated comfortably behind manor reception desk)
  if (snorlaxImg && snorlaxImg.complete && snorlaxImg.naturalWidth > 0) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(snorlaxImg, cx - 24, cy - 25, 48, 48);
  }
  drawSnorlaxDeskBase(ctx, cx, cy, dx, dw);
}

function drawExitMat(ctx: CanvasRenderingContext2D, p: DevProp) {
  const rx = p.x * 16;
  const ry = p.y * 16;

  // Mahogany Manor Vestibule Exit Mat with Gold Piping & Marble Piers
  ctx.fillStyle = C_SLATE_DEEP;
  ctx.fillRect(rx, ry, 16, 16);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(rx + 1, ry + 1, 14, 14);
  ctx.fillStyle = C_SLATE_MID;
  ctx.fillRect(rx + 2, ry + 2, 12, 12);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = C_GOLD_LIGHT;
    ctx.fillRect(rx + 4 + i, ry + 5 + i, 1, 2);
    ctx.fillRect(rx + 11 - i, ry + 5 + i, 1, 2);
  }
}

function drawEternatusContainment(ctx: CanvasRenderingContext2D, p: DevProp) {
  const cx = (p.x + p.w / 2) * 16;
  const cy = (p.y + p.h / 2) * 16 + 4;

  // Ornate Ivory Marble & Slate-Sapphire Manor Astral Medallion Pedestal
  ctx.fillStyle = C_BG;
  ctx.fillRect(cx - 16, cy - 8, 32, 16);
  ctx.fillStyle = C_FRAME;
  ctx.fillRect(cx - 15, cy - 7, 30, 14);
  ctx.fillStyle = C_SLATE_DEEP;
  ctx.fillRect(cx - 13, cy - 5, 26, 10);

  // Brass conduit lines connecting nicely into Manor Compute Vault (rack) on the right
  ctx.fillStyle = C_GOLD_DARK;
  ctx.fillRect(cx + 13, cy - 2, 15, 4);
  ctx.fillStyle = C_GOLD_LIGHT;
  ctx.fillRect(cx + 14, cy - 1, 14, 2);

  // Gilded Corner Medallion Studs
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(cx - 15, cy - 7, 2, 2);
  ctx.fillRect(cx - 15, cy + 5, 2, 2);
  ctx.fillRect(cx + 13, cy - 7, 2, 2);
  ctx.fillRect(cx + 13, cy + 5, 2, 2);
}

/**
 * Creates the static pre-rendered background canvas for Grand Dev Manor interior.
 */
export function createDevBackgroundCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = DEV_COLS * 16;
  canvas.height = DEV_ROWS * 16;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const totalW = DEV_COLS * 16;

  // 1. Marble Checkerboard Wing Galleries & Honey-Oak Parquet Central Salon
  for (let y = 2; y < DEV_ROWS - 1; y++) {
    for (let x = 1; x < DEV_COLS - 1; x++) {
      drawFloorTile(ctx, x, y);
    }
  }

  // Polished Cream Marble Border Curb separating Salon Parquet (x: 2..12, y: 6..15)
  ctx.fillStyle = C_GROUT;
  ctx.fillRect(32, 95, 176, 2);
  ctx.fillRect(32, 255, 176, 2);
  ctx.fillRect(31, 96, 2, 160);
  ctx.fillRect(207, 96, 2, 160);

  // Classical Slate-Blue & Gold Gallery Inlay Frame along North/South Marble Promenade
  ctx.fillStyle = C_SLATE_MID;
  ctx.fillRect(20, 36, totalW - 40, 2);
  ctx.fillRect(20, 282, totalW - 40, 2);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(22, 38, totalW - 44, 1);
  ctx.fillRect(22, 281, totalW - 44, 1);

  // 2. Royal Ceremonial Slate-Blue & Gold Manor Carpet Runner (x: 6..8, y: 2..17)
  const runX = 6 * 16 + 2;
  const runW = 3 * 16 - 4;
  ctx.fillStyle = 'rgba(26, 34, 54, 0.25)';
  ctx.fillRect(runX - 1, 34, runW + 2, 254);

  // Gold piped border down carpet runner
  ctx.fillStyle = C_GOLD_DARK;
  ctx.fillRect(runX, 34, runW, 254);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(runX + 1, 35, runW - 2, 252);
  ctx.fillStyle = C_SLATE_DEEP;
  ctx.fillRect(runX + 3, 35, runW - 6, 252);
  // Subtle geometric diamond pattern woven into runner
  for (let ry = 40; ry < 282; ry += 12) {
    ctx.fillStyle = C_SLATE_MID;
    ctx.fillRect(runX + 5, ry, runW - 10, 6);
    ctx.fillStyle = 'rgba(250, 204, 21, 0.16)';
    ctx.fillRect(runX + Math.floor(runW / 2) - 2, ry + 2, 4, 2);
  }
  // Golden fringe tassels at North & South ends of runner
  for (let tx = runX + 3; tx < runX + runW - 3; tx += 4) {
    ctx.fillStyle = C_GOLD_LIGHT;
    ctx.fillRect(tx, 33, 2, 2);
    ctx.fillRect(tx, 286, 2, 2);
  }
  // Woven Pokéball Manor Crest centered on Grand Entrance Runner (y = 16.3)
  drawManorPokeballCrest(ctx, 7.5 * 16, 16.3 * 16, 7);

  // 3. Stately Cream-Limestone & Mahogany North Manor Wall (rows 0..1 = 0..32 px)
  ctx.fillStyle = C_WALL;
  ctx.fillRect(0, 0, totalW, 32);
  ctx.fillStyle = C_WALL_MID;
  ctx.fillRect(0, 12, totalW, 10);
  // Subtle limestone ashlar horizontal courses
  ctx.fillStyle = C_WALL_LINE;
  ctx.fillRect(0, 11, totalW, 1);
  ctx.fillRect(0, 21, totalW, 1);

  // Exterior-Matched Golden-Amber Frieze Band right under North Ceiling Crown
  ctx.fillStyle = C_WOOD_DARK;
  ctx.fillRect(0, 0, totalW, 2);
  ctx.fillStyle = C_GOLD_DARK;
  ctx.fillRect(0, 2, totalW, 5);
  ctx.fillStyle = C_AMBER;
  ctx.fillRect(0, 3, totalW, 3);
  for (let dx = 4; dx < totalW - 4; dx += 6) {
    ctx.fillStyle = C_WOOD_MID;
    ctx.fillRect(dx, 4, 2, 1);
  }

  // Carved Mahogany & Brass Wainscoting Dado across bottom of North Wall
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(0, 24, totalW, 2);
  ctx.fillStyle = C_WOOD_MID;
  ctx.fillRect(0, 26, totalW, 5);
  ctx.fillStyle = C_WOOD_DARK;
  ctx.fillRect(0, 31, totalW, 1);
  // Soft wall-to-floor ambient shadow
  ctx.fillStyle = 'rgba(26, 34, 54, 0.22)';
  ctx.fillRect(16, 32, totalW - 32, 3);

  // 4 Fluted Cream Limestone Pilasters dividing North Hall into Architectural Bays
  for (const px of [12, 57, 178, 223]) {
    ctx.fillStyle = C_BG;
    ctx.fillRect(px, 6, 6, 26);
    ctx.fillStyle = C_FRAME;
    ctx.fillRect(px + 1, 7, 4, 24);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px + 2, 7, 1, 22);
    // Brass Ionic capital & stone plinth
    ctx.fillStyle = C_GOLD;
    ctx.fillRect(px - 1, 7, 8, 2);
    ctx.fillRect(px - 1, 29, 8, 2);
  }

  // North-West Arched Sky-Blue Manor Window & Royal Slate "DEV MANOR" Banner
  drawManorWindow(ctx, 20, 8, 16, 16, true);
  // "DEV MANOR" Slate-Blue Tapestry Crest
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(40, 8, 15, 2);
  ctx.fillStyle = C_SLATE_MID;
  ctx.fillRect(41, 10, 13, 14);
  ctx.fillStyle = C_GOLD_LIGHT;
  ctx.fillRect(41, 10, 1, 14);
  ctx.fillRect(53, 10, 1, 14);
  drawPixelText(ctx, 'DEV', 42, 12, C_GOLD_LIGHT);
  drawPixelText(ctx, 'MNR', 42, 18, C_WHITE);

  // North-East Gold Brass Wall Sconce beside Chronometer
  ctx.fillStyle = C_WOOD_DARK;
  ctx.fillRect(185, 11, 4, 9);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(186, 13, 2, 5);
  ctx.fillStyle = C_GOLD_LIGHT;
  ctx.fillRect(186, 10, 2, 3);

  // Daylight Shafts pouring softly from Clerestory Windows onto Marble Promenade
  ctx.fillStyle = 'rgba(254, 249, 195, 0.22)';
  ctx.fillRect(20, 32, 18, 22);
  ctx.fillStyle = 'rgba(254, 249, 195, 0.11)';
  ctx.fillRect(22, 54, 18, 18);

  // 4. Cut-Away Structural Manor Perimeter Walls (West, East, South + Balustrade Entrance)
  for (let r = 0; r < DEV_ROWS; r++) {
    ctx.fillStyle = C_WALL_DARK;
    ctx.fillRect(0, r * 16, 16, 16);
    ctx.fillRect(totalW - 16, r * 16, 16, 16);
    // Warm cream & slate wainscoting trim along inner wall reveals
    if (r >= 2 && r < DEV_ROWS - 1) {
      ctx.fillStyle = C_SLATE_MID;
      ctx.fillRect(12, r * 16, 3, 16);
      ctx.fillRect(totalW - 15, r * 16, 3, 16);
      ctx.fillStyle = C_GOLD_DARK;
      ctx.fillRect(14, r * 16 + 7, 1, 2);
      ctx.fillRect(totalW - 15, r * 16 + 7, 1, 2);
    }
  }
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(15, 32, 1, (DEV_ROWS - 3) * 16);
  ctx.fillRect(totalW - 16, 32, 1, (DEV_ROWS - 3) * 16);

  // Bottom South Manor Entrance Wall & Twin Golden Carriage Lantern Piers flanking Exit
  const bottomY = (DEV_ROWS - 1) * 16;
  ctx.fillStyle = C_WALL_DARK;
  ctx.fillRect(0, bottomY, totalW, 16);
  ctx.fillStyle = C_SLATE_MID;
  ctx.fillRect(16, bottomY + 1, totalW - 32, 4);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(16, bottomY, totalW - 32, 1);
  // Flanking stone piers with carriage lanterns around exit mat (x=6 & x=8)
  for (const lx of [6 * 16 + 8, 8 * 16 + 2]) {
    ctx.fillStyle = C_FRAME;
    ctx.fillRect(lx, bottomY + 1, 6, 14);
    ctx.fillStyle = C_GOLD_LIGHT;
    ctx.fillRect(lx + 1, bottomY + 3, 4, 4);
    ctx.fillStyle = C_GOLD_DARK;
    ctx.fillRect(lx + 1, bottomY + 2, 4, 1);
  }

  // 5. Grand Manor Pediment Chronicle Viewscreen Frame (x=67..173, y=7..27)
  // Crown Triangular Pediment Cap & Pokéball Medallion (exact exterior center roof detail!)
  ctx.fillStyle = C_WOOD_DARK;
  ctx.fillRect(VIEWSCREEN.x - 4, VIEWSCREEN.y - 4, VIEWSCREEN.w + 8, VIEWSCREEN.h + 7);
  ctx.fillStyle = C_WOOD_MID;
  ctx.fillRect(VIEWSCREEN.x - 3, VIEWSCREEN.y - 3, VIEWSCREEN.w + 6, VIEWSCREEN.h + 5);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(VIEWSCREEN.x - 2, VIEWSCREEN.y - 2, VIEWSCREEN.w + 4, VIEWSCREEN.h + 3);
  ctx.fillStyle = C_SCREEN_BG;
  ctx.fillRect(VIEWSCREEN.x, VIEWSCREEN.y, VIEWSCREEN.w, VIEWSCREEN.h);
  // Central Golden Crest Emblem right above the Viewscreen frame
  drawManorPokeballCrest(ctx, VIEWSCREEN.x + VIEWSCREEN.w / 2, 4, 4);

  // 6. Rosewood & Brass Manor Chronometer Housing
  ctx.fillStyle = C_WOOD_DARK;
  ctx.fillRect(CLOCK.x - 2, CLOCK.y - 2, CLOCK.w + 4, CLOCK.h + 10);
  ctx.fillStyle = C_WOOD_TOP;
  ctx.fillRect(CLOCK.x - 1, CLOCK.y - 1, CLOCK.w + 2, CLOCK.h + 8);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(CLOCK.x - 1, CLOCK.y - 1, CLOCK.w + 2, CLOCK.h + 2);
  ctx.fillStyle = '#140e0a';
  ctx.fillRect(CLOCK.x, CLOCK.y, CLOCK.w, CLOCK.h);
  drawPixelText(ctx, 'TIME', CLOCK.x + 7, CLOCK.y - 7, C_WOOD_DARK);

  // 7. Draw All Manor Props
  for (const prop of DEV_PROPS) {
    switch (prop.style) {
      case 'radar':
        drawRadarHousing(ctx, prop);
        break;
      case 'telemetry':
        drawTelemetryHousing(ctx);
        break;
      case 'console-wasm':
        drawConsole(ctx, prop, 'wasm');
        break;
      case 'console-edge':
        drawConsole(ctx, prop, 'edge');
        break;
      case 'console-static':
        drawConsole(ctx, prop, 'static');
        break;
      case 'whiteboard':
        drawWhiteboard(ctx, prop);
        break;
      case 'rack':
        drawServerRack(ctx, prop);
        break;
      case 'eternatus':
        drawEternatusContainment(ctx, prop);
        break;
      case 'coffee':
        drawCoffeeMachine(ctx, prop);
        break;
      case 'plant':
        drawPlant(ctx, prop);
        break;
      case 'snorlax':
      case 'lebronette':
        drawSnorlaxDesk(ctx, prop);
        break;
      case 'exit':
        drawExitMat(ctx, prop);
        break;
    }
  }

  return canvas;
}

// Dynamic Animated Data State
export interface DevTimelineItem {
  label: string;
  kind: 'project' | 'role' | 'school' | 'honor';
  year: string;
  t: number;
}

export interface DevRadarBlip {
  hex: string;
  r: number;
  a: number;
}

export interface DevLeetCodeStats {
  easy: number;
  medium: number;
  hard: number;
  totals: { easy: number; medium: number; hard: number; all?: number };
}

export interface DevFeedState {
  timeline: DevTimelineItem[];
  blips: DevRadarBlip[];
  heat: number[] | null;
  streak: number | null;
  leet: DevLeetCodeStats | null;
}

const KIND_COLORS: Record<string, [string, string]> = {
  project: ['#7dd3fc', '#2a5680'],
  role: ['#facc15', '#8a6a1a'],
  school: ['#86efac', '#2f8a5a'],
  honor: ['#fde047', '#b45309'],
};

const devFeed: DevFeedState = {
  timeline: [],
  blips: [],
  heat: null,
  streak: null,
  leet: null,
};

export function setDevFeed(feed: Partial<DevFeedState>) {
  Object.assign(devFeed, feed);
}

// 1. Animate Cascade Dojo Monitor Board
function renderViewscreen(ctx: CanvasRenderingContext2D, now: number) {
  const { x, y, w, h } = VIEWSCREEN;
  ctx.fillStyle = C_SCREEN_BG;
  ctx.fillRect(x, y, w, h);
  drawPixelText(ctx, 'CASCADE DOJO', x + 3, y + 2, C_GOLD, 1, 'left', '#050914');

  const list = devFeed.timeline;
  if (!list || list.length === 0) {
    const tips = ['EV: +HP +ATK +CRIT', 'TM: AURA SPHERE', 'GYM: MASTER SNORLAX'];
    const tipIdx = Math.floor(now / 2600) % tips.length;
    drawPixelText(ctx, tips[tipIdx], x + 3, y + 9, C_GOLD_LIGHT, 1, 'left', '#050914');
    const barW = w - 8;
    const step = (tipIdx + 1) / tips.length;
    ctx.fillStyle = C_SLATE_MID;
    ctx.fillRect(x + 4, y + 17, barW, 1);
    ctx.fillStyle = C_GOLD;
    ctx.fillRect(x + 4, y + 16, Math.round(barW * step), 2);
    return;
  }

  const cycleMs = 2500;
  const idx = Math.floor(now / cycleMs) % list.length;
  const mission = list[idx];

  const counter = `${String(idx + 1).padStart(2, '0')}/${String(list.length).padStart(2, '0')}`;
  drawPixelText(ctx, counter, x + w - textPixelWidth(counter) - 3, y + 2, C_SLATE_LIT);

  const colors = KIND_COLORS[mission.kind] || KIND_COLORS.project;
  drawPixelText(ctx, mission.label.slice(0, 18), x + 3, y + 9, colors[0]);
  drawPixelText(ctx, mission.year, x + w - textPixelWidth(mission.year) - 3, y + 9, C_WHITE);

  // Progress track
  const trackX = x + 4;
  const trackW = w - 8;
  const trackY = y + 17;
  ctx.fillStyle = C_SLATE_MID;
  ctx.fillRect(trackX, trackY, trackW, 1);

  const t0 = list[0].t;
  const tRange = Math.max(1, list[list.length - 1].t - t0);

  list.forEach((m, i) => {
    const px = trackX + Math.round(((m.t - t0) / tRange) * (trackW - 1));
    const active = i === idx;
    const mColors = KIND_COLORS[m.kind] || KIND_COLORS.project;
    ctx.fillStyle = active ? C_GOLD_LIGHT : mColors[1];
    ctx.fillRect(px, trackY - (active ? 3 : 1), 1, active ? 4 : 2);
  });
}

// 2. Animate Stack Astrolabe Radar
function renderRadar(ctx: CanvasRenderingContext2D, now: number) {
  const { cx, cy, r } = RADAR;
  fillCircle(ctx, C_SCREEN_BG, cx, cy, r);

  // Dashed range ring
  for (let i = 0; i < 64; i++) {
    const angle = (i / 64) * Math.PI * 2;
    ctx.fillStyle = '#1b3b5c';
    ctx.fillRect(
      cx + Math.round((r / 2) * Math.cos(angle)),
      cy + Math.round((r / 2) * Math.sin(angle)),
      1,
      1
    );
  }
  ctx.fillStyle = '#1b3b5c';
  ctx.fillRect(cx - r, cy, r * 2 + 1, 1);
  ctx.fillRect(cx, cy - r, 1, r * 2 + 1);

  // Sweeping golden-emerald astrolabe ray
  const sweepAngle = ((now / 8000) % 1) * Math.PI * 2;
  ctx.fillStyle = C_GOLD_LIGHT;
  for (let d = 0; d <= r; d++) {
    ctx.fillRect(
      cx + Math.round(Math.cos(sweepAngle) * d),
      cy + Math.round(Math.sin(sweepAngle) * d),
      1,
      1
    );
  }

  // Radar Blips
  for (const blip of devFeed.blips) {
    const bx = cx + Math.round(Math.cos(blip.a) * blip.r * (r - 1));
    const by = cy + Math.round(Math.sin(blip.a) * blip.r * (r - 1));
    const diff = (sweepAngle - blip.a + Math.PI * 4) % (Math.PI * 2);
    ctx.fillStyle = diff < 1.6 ? blip.hex : '#2c527a';
    ctx.fillRect(bx, by, 1, 1);
  }
}

// 3. Animate Telemetry Analytics Armoire
function renderTelemetry(ctx: CanvasRenderingContext2D, now: number) {
  const { x, y, w, h } = TELEM;
  ctx.fillStyle = C_SCREEN_BG;
  ctx.fillRect(x + 1, y + 2, w - 2, 23);
  ctx.fillRect(x + 1, y + 27, w - 2, 9);
  ctx.fillRect(x + 12, y + 38, w - 13, h - 40);

  // Heat map grid (10 cols x 7 rows)
  const greenShades = ['#11253a', '#1b6b45', '#2fa765', '#5fe08e', '#b6ffcf'];
  const heat = devFeed.heat;
  for (let col = 0; col < 10; col++) {
    for (let row = 0; row < 7; row++) {
      const heatIdx = heat ? heat.length - (10 - col) * 7 + row : -1;
      const val =
        heat && heatIdx >= 0
          ? heat[heatIdx]
          : Math.floor(hashNoise(col, row, Math.floor(now / 4000)) * 2);
      ctx.fillStyle = greenShades[val] ?? greenShades[0];
      ctx.fillRect(x + 2 + col * 3, y + 3 + row * 3, 2, 2);
    }
  }

  // Streak counter (e.g. 15D) in gilded gold
  const streakText = devFeed.streak === null ? '--' : `${devFeed.streak}D`;
  const blink = Math.floor(now / 1000) % 2 === 0 || devFeed.streak === null;
  drawPixelText(
    ctx,
    streakText,
    x + Math.round((w - textPixelWidth(streakText)) / 2),
    y + 29,
    blink ? C_GOLD_LIGHT : C_GOLD
  );

  // LeetCode dials
  const leet = devFeed.leet;
  const bars: [number, string][] = leet
    ? [
        [leet.easy / Math.max(1, leet.totals.easy), '#00b8a3'],
        [leet.medium / Math.max(1, leet.totals.medium), '#ffc01e'],
        [leet.hard / Math.max(1, leet.totals.hard), '#ff375f'],
      ]
    : [
        [0.4, '#00b8a3'],
        [0.25, '#ffc01e'],
        [0.1, '#ff375f'],
      ];

  bars.forEach(([ratio, color], i) => {
    const barX = x + 12 + i * 6;
    const barY = y + 39;
    ctx.fillStyle = '#132744';
    ctx.fillRect(barX, barY, 4, 12);
    const height = Math.max(1, Math.min(12, Math.round(Math.sqrt(ratio) * 12)));
    ctx.fillStyle = color;
    ctx.fillRect(barX, barY + 12 - height, 4, height);
  });
}

// 4. Manor Compute Vault Jewel Status LEDs
function renderRackLights(ctx: CanvasRenderingContext2D, now: number) {
  const rack = DEV_PROPS.find((p) => p.id === 'rack');
  if (!rack) return;
  const rx = rack.x * 16 + 1;
  const ry = rack.y * 16 - 8;
  const step = Math.floor(now / 700);

  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 3; c++) {
      const active = hashNoise(r, c, step) < 0.55;
      ctx.fillStyle = active ? (c === 2 ? C_AMBER : C_GREEN) : '#18243c';
      ctx.fillRect(rx + 3 + c * 3, ry + 5 + r * 6, 1, 1);
    }
  }
}

// 5. Rosewood & Brass Manor Chronometer + Ticking Pendulum
function renderClock(ctx: CanvasRenderingContext2D, timeMs: number) {
  const now = new Date();
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  ctx.fillStyle = '#140e0a';
  ctx.fillRect(CLOCK.x, CLOCK.y, CLOCK.w, CLOCK.h);
  drawPixelText(
    ctx,
    timeStr,
    CLOCK.x + Math.round((CLOCK.w - textPixelWidth(timeStr)) / 2),
    CLOCK.y + 3,
    C_GOLD_LIGHT
  );

  // Pendulum swing box below clockface
  const boxX = CLOCK.x + CLOCK.w / 2 - 4;
  const boxY = CLOCK.y + CLOCK.h + 2;
  ctx.fillStyle = C_WOOD_DARK;
  ctx.fillRect(boxX, boxY, 8, 5);
  const swing = Math.round(Math.sin(timeMs * 0.004) * 2);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(CLOCK.x + CLOCK.w / 2 + swing - 1, boxY + 2, 2, 2);
}

// 6. Snorlax Sleeping Breathing Animation & Drifting "Zzz" behind Butler Desk
function renderSnorlax(ctx: CanvasRenderingContext2D, now: number) {
  const prop = DEV_PROPS.find((p) => p.id === 'snorlax' || p.id === 'lebronette');
  if (!prop) return;

  const cx = (prop.x + prop.w / 2) * 16;
  const cy = (prop.y + 1) * 16 - 4;
  const dx = prop.x * 16 - 2;
  const dw = prop.w * 16 + 4;

  // Slow, deep sleeping breathing cycle (gentle bobbing)
  const breath = Math.sin(now * 0.0022) * 1.2;

  // Draw Snorlax with breathing offset
  if (snorlaxImg && snorlaxImg.complete && snorlaxImg.naturalWidth > 0) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(snorlaxImg, cx - 24, cy - 25 + breath, 48, 48);
  }

  // Front Grand Mahogany Butler Desk overlay ensuring lower belly sits behind desk counter
  drawSnorlaxDeskBase(ctx, cx, cy, dx, dw);

  // Floating "Zzz" sleep particles drifting up from Snorlax
  const zCount = 3;
  for (let i = 0; i < zCount; i++) {
    const cycle = ((now * 0.0009) + (i * 0.75)) % 2.25;
    const progress = cycle / 2.25;
    if (progress > 0.05 && progress < 0.95) {
      const alpha = progress < 0.25 ? progress / 0.25 : progress > 0.7 ? (0.95 - progress) / 0.25 : 1;
      const zx = cx + 8 + Math.sin(cycle * 3) * 4 + progress * 6;
      const zy = cy - 20 - progress * 22;
      const zColor = `rgba(100, 124, 176, ${alpha * 0.95})`;

      // Draw crisp slate-gold pixel Z (4x4) visible on bright marble/parquet background
      ctx.fillStyle = zColor;
      const ox = Math.round(zx);
      const oy = Math.round(zy);
      ctx.fillRect(ox, oy, 4, 1);
      ctx.fillRect(ox + 2, oy + 1, 1, 1);
      ctx.fillRect(ox + 1, oy + 2, 1, 1);
      ctx.fillRect(ox, oy + 3, 4, 1);
    }
  }
}

// 7. Eternatus Manor Astral Core Floating & Plasma Aura Animation
function renderEternatus(ctx: CanvasRenderingContext2D, now: number) {
  const prop = DEV_PROPS.find((p) => p.id === 'eternatus');
  if (!prop) return;

  const cx = (prop.x + prop.w / 2) * 16;
  const cy = (prop.y + prop.h / 2) * 16 + 2;

  const floatY = Math.sin(now * 0.0028) * 3;
  const pulse = Math.sin(now * 0.004) * 0.25 + 0.75;

  // 1. Royal sapphire-rose astral halo over marble medallion
  ctx.fillStyle = `rgba(100, 124, 176, ${0.22 * pulse})`;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 6, 18, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  const auraGlow = ctx.createRadialGradient(cx, cy - 6 + floatY, 2, cx, cy - 6 + floatY, 26);
  auraGlow.addColorStop(0, `rgba(244, 63, 94, ${0.32 * pulse})`);
  auraGlow.addColorStop(0.5, `rgba(100, 124, 176, ${0.22 * pulse})`);
  auraGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = auraGlow;
  ctx.beginPath();
  ctx.arc(cx, cy - 6 + floatY, 26, 0, Math.PI * 2);
  ctx.fill();

  if (eternatusImg && eternatusImg.complete && eternatusImg.naturalWidth > 0) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(eternatusImg, cx - 22, cy - 23 + floatY, 44, 41);
  }

  // Brass-framed status plaque above Eternatus
  const badgeText = 'CORE 100%';
  const bw = textPixelWidth(badgeText);
  const badgeY = Math.round(cy - 29 + floatY);
  const bx = Math.round(cx - bw / 2);
  ctx.fillStyle = 'rgba(26, 34, 54, 0.92)';
  ctx.fillRect(bx - 2, badgeY - 1, bw + 4, 7);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(bx - 3, badgeY - 1, 1, 7);
  ctx.fillRect(bx + bw + 2, badgeY - 1, 1, 7);
  drawPixelText(ctx, badgeText, bx, badgeY, C_GOLD_LIGHT, 1, 'left', '#0f172a');

  for (let i = 0; i < 4; i++) {
    const cycle = (now * 0.0012 + i * 0.65) % 2.6;
    const progress = cycle / 2.6;
    if (progress > 0.05 && progress < 0.95) {
      const alpha = progress < 0.3 ? progress / 0.3 : progress > 0.7 ? (0.95 - progress) / 0.25 : 1;
      const px = cx + Math.sin(cycle * 4 + i) * 14;
      const py = cy - 4 + floatY - progress * 24;
      ctx.fillStyle = i % 2 === 0 ? `rgba(234, 179, 8, ${alpha * 0.85})` : `rgba(244, 63, 94, ${alpha * 0.75})`;
      ctx.fillRect(Math.round(px), Math.round(py), 1, 1);
    }
  }
}

// 8. Espresso Samovar Steam & Manor Sunlight Motes / Wall Sconce Flicker
function renderCoffeeSteam(ctx: CanvasRenderingContext2D, now: number) {
  const coffee = DEV_PROPS.find((p) => p.id === 'coffee');
  if (coffee) {
    const cx = coffee.x * 16 + 8;
    const cy = coffee.y * 16 - 4;
    for (let i = 0; i < 2; i++) {
      const cycle = (now * 0.001 + i * 0.7) % 1.8;
      const progress = cycle / 1.8;
      if (progress > 0.1 && progress < 0.9) {
        const alpha = (1 - progress) * 0.7;
        const sx = cx + Math.sin(cycle * 5) * 2;
        const sy = cy - progress * 10;
        ctx.fillStyle = `rgba(255, 250, 235, ${alpha})`;
        ctx.fillRect(Math.round(sx), Math.round(sy), 1, 2);
      }
    }
  }

  // Brass wall sconce warm candlelight halo (North-East x=186, y=10)
  const flicker = 0.28 + Math.sin(now * 0.009) * 0.08;
  ctx.fillStyle = `rgba(250, 204, 21, ${flicker})`;
  ctx.fillRect(184, 8, 6, 6);

  // Subtle floating dust motes in North-West Manor Window sunbeam
  for (let i = 0; i < 3; i++) {
    const cycle = (now * 0.0005 + i * 0.85) % 2.4;
    const mx = 22 + ((i * 5 + Math.sin(cycle * 2) * 3) | 0);
    const my = 34 + Math.round((cycle / 2.4) * 28);
    ctx.fillStyle = 'rgba(254, 240, 138, 0.55)';
    ctx.fillRect(mx, my, 1, 1);
  }
}

/**
 * Call in requestAnimationFrame to render all live instrumentation & warmth in Dev Manor.
 */
export function renderDevAnimations(ctx: CanvasRenderingContext2D, now: number) {
  renderViewscreen(ctx, now);
  renderRadar(ctx, now);
  renderTelemetry(ctx, now);
  renderRackLights(ctx, now);
  renderClock(ctx, now);
  renderSnorlax(ctx, now);
  renderEternatus(ctx, now);
  renderCoffeeSteam(ctx, now);

  if (devVisualState.hasCascadeBadge) {
    // Golden Cascade Gym Champion sparkles on North Gym Board (timeline)
    const bx = 7 * 16 + 8;
    const sp = now * 0.005;
    ctx.fillStyle = '#fde047';
    ctx.fillRect(Math.round(bx + Math.cos(sp) * 44), Math.round(12 + Math.sin(sp) * 5), 2, 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(Math.round(bx - Math.cos(sp) * 44), Math.round(12 - Math.sin(sp) * 5), 2, 2);
  }

  if (floatingDevFx && floatingDevFx.timer > 0) {
    const progress = (floatingDevFx.maxTimer - floatingDevFx.timer) / Math.max(1, floatingDevFx.maxTimer);
    const alpha = Math.min(1, floatingDevFx.timer / 20);
    const centerX = (DEV_COLS * 16) / 2;
    const burstY =
      floatingDevFx.kind === 'gym'
        ? 14 * 16
        : floatingDevFx.kind === 'belt' || floatingDevFx.kind === 'sim'
          ? 6 * 16 + 8
          : 8 * 16 + 8;

    ctx.save();
    // Shockwave ring + Dojo energy sparks
    ctx.strokeStyle = floatingDevFx.color;
    ctx.globalAlpha = alpha * 0.78;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(centerX, burstY, 8 + progress * 34, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 6; i++) {
      const ang = progress * 8 + (i * Math.PI) / 3;
      const r = 8 + progress * 26;
      ctx.fillStyle = i % 2 === 0 ? floatingDevFx.color : '#ffffff';
      ctx.fillRect(Math.round(centerX + Math.cos(ang) * r), Math.round(burstY + Math.sin(ang) * 10), 2, 2);
    }

    ctx.globalAlpha = alpha;
    drawPixelText(ctx, floatingDevFx.text, centerX, Math.round(floatingDevFx.y), floatingDevFx.color, 1, 'center', '#0f172a');
    ctx.restore();
    floatingDevFx.y -= 0.25;
    floatingDevFx.timer--;
    if (floatingDevFx.timer <= 0) floatingDevFx = null;
  }

  // Academy Engineer & Dojo Coach Julian (npc_char_28) at (11, 6)
  const julianFrame =
    floatingDevFx &&
    floatingDevFx.timer > 0 &&
    (floatingDevFx.kind === 'tutor' || floatingDevFx.kind === 'belt' || floatingDevFx.kind === 'sim')
      ? Math.floor(now / 120) % 4
      : 0;
  drawNpcCharacterOverworld(ctx, 'npc_char_28', 'down', julianFrame, 11 * 16, 6 * 16, 1, false);

  if ((devVisualState.claimableBelts || 0) > 0 || (devVisualState.sparFreeLeft || 0) > 0) {
    const isBeltCue = (devVisualState.claimableBelts || 0) > 0;
    const cueText = isBeltCue ? 'BELT!' : 'FREE EV!';
    const cueX = 11 * 16 + 8;
    const cueY = Math.round(6 * 16 - 9 + Math.sin(now * 0.008) * 1.4);
    const cueW = isBeltCue ? 26 : 36;
    ctx.fillStyle = isBeltCue ? 'rgba(120, 53, 15, 0.94)' : 'rgba(8, 47, 73, 0.92)';
    ctx.fillRect(cueX - Math.floor(cueW / 2), cueY, cueW, 8);
    drawPixelText(ctx, cueText, cueX, cueY + 1, isBeltCue ? '#fef08a' : '#7dd3fc', 1, 'center', '#0f172a');
  }

  // Active UI Station Spotlight Bracket (Synced with Right 4-Tab Dojo Panel)
  if (highlightedDevPropId) {
    const activeProp = DEV_PROPS.find((p) => p.id === highlightedDevPropId);
    if (activeProp) {
      const px = activeProp.x * 16;
      const py = activeProp.y * 16;
      const pw = activeProp.w * 16;
      const ph = activeProp.h * 16;
      const pulse = 0.55 + Math.sin(now * 0.008) * 0.35;

      ctx.save();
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
      const arrowY = Math.floor(Math.max(10, py - 6) + Math.sin(now * 0.01) * 1.8);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(arrowX - 4, arrowY - 3, 8, 2);
      ctx.fillRect(arrowX - 3, arrowY - 1, 6, 2);
      ctx.fillRect(arrowX - 1, arrowY + 1, 2, 2);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(arrowX - 3, arrowY - 2, 6, 1.5);
      ctx.fillRect(arrowX - 2, arrowY - 0.5, 4, 1.5);
      ctx.fillRect(arrowX - 0.5, arrowY + 1, 1, 1);
      ctx.restore();
    }
  }
}
