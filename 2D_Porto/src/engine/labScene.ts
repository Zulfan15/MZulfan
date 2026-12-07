import type { Dir } from './types';
import { drawPixelText } from './devScene';
import { drawNpcCharacterOverworld } from './npcCharacterSprites';
import type { PokemonPMDAnimator } from './pokemonPMDAnimator';

export const LAB_COLS = 15;
export const LAB_ROWS = 17;
export const LAB_SPAWN: { x: number; y: number; dir: Dir } = { x: 7, y: 15, dir: 'up' };
export const PHEROMOSA_TILE = { x: 10, y: 4 };
export const PROF_ZULFAN_TILE = { x: 7, y: 3 };

export type LabEffectKind = 'fossil' | 'evo' | 'scan' | 'quest' | 'gene';

let highlightedLabPropId: string | null = null;
let labVisualState: {
  starterId: string | null;
  hasShinyCharm: boolean;
  fossilsRevived: number;
  readyEvos: number;
  readyQuests: number;
} = {
  starterId: null,
  hasShinyCharm: false,
  fossilsRevived: 0,
  readyEvos: 0,
  readyQuests: 0,
};
let labEffectTimer = 0;
let labEffectMax = 90;
let labEffectKind: LabEffectKind = 'fossil';
let labEffectText = '';
let labEffectColor = '#2dd4bf';

export function setHighlightedLabStation(propId: string | null) {
  highlightedLabPropId = propId;
}

export function syncLabVisualState(next: {
  starterId?: string | null;
  hasShinyCharm?: boolean;
  fossilsRevived?: number;
  readyEvos?: number;
  readyQuests?: number;
}) {
  if (next.starterId !== undefined) labVisualState.starterId = next.starterId;
  if (typeof next.hasShinyCharm === 'boolean') labVisualState.hasShinyCharm = next.hasShinyCharm;
  if (typeof next.fossilsRevived === 'number') labVisualState.fossilsRevived = next.fossilsRevived;
  if (typeof next.readyEvos === 'number') labVisualState.readyEvos = next.readyEvos;
  if (typeof next.readyQuests === 'number') labVisualState.readyQuests = next.readyQuests;
}

export function triggerLabEffect(kind: LabEffectKind, text?: string, color?: string) {
  labEffectKind = kind;
  labEffectMax = kind === 'evo' || kind === 'fossil' ? 96 : 74;
  labEffectTimer = labEffectMax;
  labEffectText =
    text ||
    (kind === 'fossil'
      ? 'DNA RECONSTRUCTED!'
      : kind === 'evo'
        ? 'EVOLUTION COMPLETE!'
        : kind === 'gene'
          ? 'SERUM SYNTHESIS!'
          : kind === 'scan'
            ? 'FOSSIL DETECTED!'
            : 'RESEARCH COMPLETE!');
  labEffectColor =
    color ||
    (kind === 'fossil'
      ? '#2dd4bf'
      : kind === 'evo'
        ? '#fde047'
        : kind === 'gene'
          ? '#f472b6'
          : kind === 'scan'
            ? '#38bdf8'
            : '#34d399');
}

export interface LabPropTarget {
  type: 'event' | 'note' | 'place' | 'url';
  name?: string;
  text?: string;
  id?: string;
  href?: string;
  cta?: string;
}

export interface LabProp {
  id: string;
  kind: 'prop' | 'npc' | 'exit';
  x: number;
  y: number;
  w: number;
  h: number;
  target: LabPropTarget;
  label: string;
  style: string;
  labelLift?: number;
  hint?: string;
  hideLabel?: boolean;
  door?: { x: number; y: number };
}

// Deterministic fast hash [0, 1)
function hashNoise(x: number, y: number, seed = 0): number {
  let r = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0;
  r = Math.imul(r ^ (r >>> 13), 1274126177);
  return ((r ^ (r >>> 16)) >>> 0) / 4294967296;
}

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
      const color = palette[row[c]];
      if (color) {
        ctx.fillStyle = color;
        ctx.fillRect(x + c, y + r, 1, 1);
      }
    }
  }
}

// Color Palette — Conservatory Research Lab (matches exterior renderPokemonResearchLab & campus pavers)
const C_INK = '#0d2b26';          // Patina-Emerald Deep Outline
const C_WALL_TOP = '#f6f2e6';     // Warm Sunlit Cream Limestone Upper Wall
const C_WALL_SIL = '#dfd6c5';     // Limestone Sill & Molding Trim
const C_BRICK_BODY = '#b57b52';   // Warm Terracotta-Sandstone Brick Wainscoting
const C_BRICK_DARK = '#8c5835';   // Terracotta Mortar / Cap
const C_BRICK_LIT = '#ca9067';    // Terracotta Highlight
const C_TEAL_DEEP = '#115e50';    // Standing-Seam Deep Patina-Emerald
const C_TEAL_MID = '#18806d';     // Patina-Emerald Primary
const C_TEAL_LIT = '#29a890';     // Seafoam-Teal Highlight
const C_MINT_GLINT = '#99f6e4';   // Conservatory Seafoam Crown Glint
const C_SKY_GLASS = '#67ccf5';    // Arched Lab Window & Skylight Glass
const C_SKY_LIT = '#dff6ff';      // Window Daylight Glint
const C_TEAK_DARK = '#4a2511';    // Rich Teak Wood Shadow
const C_TEAK_MID = '#78350f';     // Exterior Door / Cabinet Teak
const C_TEAK_TOP = '#9c5a2c';     // Polished Warm Teak Surface
const C_TEAK_LIT = '#c88a55';     // Satin Teak Molding
const C_FLOOR_A = '#f5f2e8';      // Bright Cream Terrazzo Paver Light
const C_FLOOR_B = '#ebe6d6';      // Sandstone Terrazzo Alternate
const C_GROUT = '#d4cdb8';        // Clean Campus Paver Joint
const C_RUNNER = '#156657';       // Patina-Teal Woven Research Runner
const C_RUNNER_DARK = '#0f4c41';  // Runner Shadow Seam
const C_BRASS_DARK = '#b45309';   // Antique Copper / Brass
const C_BRASS = '#f59e0b';        // Weather Anemometer Brass Gold
const C_GOLD_LIGHT = '#fef08a';   // Specular Gold Highlight
const C_STEEL_DARK = '#334155';   // Anodized Lab Instrument Housing
const C_STEEL = '#94a3b8';        // Brushed Stainless Steel
const C_STEEL_LIGHT = '#e2e8f0';  // Corian / Enamel Highlight
const C_SCREEN_BG = '#0b1d1b';    // Deep Emerald Lab Screen
const C_GREEN = '#10b981';        // Poké-Science Emerald Crest
const C_GREEN_LIGHT = '#a7f3d0';  // Emerald Vapor / Glow
const C_BLUE = '#38bdf8';         // Cyan Optical Reagent
const C_RED = '#ef4444';          // Reagent Ruby
const C_PURPLE = '#a855f7';       // Violet Reagent
const C_WHITE = '#fbfaf5';        // Warm Conservatory White

export const LAB_PROPS: LabProp[] = [
  {
    id: 'lab-posters',
    kind: 'prop',
    x: 2,
    y: 0,
    w: 4,
    h: 2,
    target: { type: 'event', name: 'lab-posters' },
    label: 'Dex Board',
    style: 'lab-posters',
    labelLift: -1.1,
    hint: 'Pokédex Evaluation & Milestone Rewards 📖',
  },
  {
    id: 'lab-crest',
    kind: 'prop',
    x: 6,
    y: 0,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'lab-crest' },
    label: 'Lab Charter',
    style: 'lab-crest',
    hideLabel: true,
    hint: "Inspect Professor Zulfan's Lab Crest 🔬",
  },
  {
    id: 'lab-whiteboard',
    kind: 'prop',
    x: 9,
    y: 0,
    w: 4,
    h: 2,
    target: { type: 'event', name: 'lab-whiteboard' },
    label: 'Evo Chart',
    style: 'lab-whiteboard',
    labelLift: -1.1,
    hint: 'Open Evolution & Mega Ascension Chart ✨',
  },
  {
    id: 'starter-tray',
    kind: 'prop',
    x: 2,
    y: 4,
    w: 2,
    h: 1,
    target: { type: 'event', name: 'starter-tray' },
    label: 'Starter Pod',
    style: 'starter-tray',
    labelLift: -1.05,
    hint: 'Open 3-Poké Ball Starter Briefcase 🔴',
  },
  {
    id: 'prof-zulfan',
    kind: 'npc',
    x: PROF_ZULFAN_TILE.x,
    y: PROF_ZULFAN_TILE.y,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'prof-zulfan' },
    label: 'Prof. Zulfan',
    style: 'prof-zulfan',
    labelLift: -1.1,
    hint: 'Talk to Prof. Zulfan (Dex Evaluation, Research & Team Lab) 🧪',
  },
  {
    id: 'pheromosa',
    kind: 'npc',
    x: PHEROMOSA_TILE.x,
    y: PHEROMOSA_TILE.y,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'pheromosa' },
    label: 'Pheromosa',
    style: 'pheromosa',
    labelLift: -1.1,
    hint: 'Talk to Pheromosa (Lab Assistant & Fossil Scan) ✨',
  },
  {
    id: 'dr-clara',
    kind: 'npc',
    x: 10,
    y: 12,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'dr-clara' },
    label: 'Dr. Clara',
    style: 'dr-clara',
    labelLift: -1.1,
    hint: 'Talk to Dr. Clara (Gene Lab, EV Serums & Bio-Vivarium) 🧬',
  },
  {
    id: 'hood',
    kind: 'prop',
    x: 13,
    y: 3,
    w: 1,
    h: 2,
    target: {
      type: 'note',
      text: 'Pressurized sterile Fossil DNA Extraction Chamber. Its sapphire beam preserves Omanyte, Kabuto, and Old Amber specimens before reconstruction.',
    },
    label: 'DNA Fume Hood',
    style: 'hood',
    hideLabel: true,
  },
  {
    id: 'jetson-rig',
    kind: 'prop',
    x: 1,
    y: 7,
    w: 2,
    h: 1,
    target: { type: 'event', name: 'jetson-rig' },
    label: 'DNA Scanner',
    style: 'jetson-rig',
    hideLabel: true,
    hint: 'Ancient Fossil DNA & Specimen Scanner 🧬',
  },
  {
    id: 'lab-bench',
    kind: 'prop',
    x: 5,
    y: 8,
    w: 5,
    h: 2,
    target: { type: 'event', name: 'lab-bench' },
    label: 'Fossil Lab',
    style: 'lab-bench',
    labelLift: -2.05,
    hint: 'Fossil Reviver Machine & Evolution Desk 🦴',
  },
  {
    id: 'fridge',
    kind: 'prop',
    x: 13,
    y: 8,
    w: 1,
    h: 2,
    target: {
      type: 'note',
      text: 'A -80°C cryogenic vault holding ancient DNA samples and Evolution Stone tubes. A sticky note from the Professor reads: "DO NOT STORE POFFINS IN HERE!"',
    },
    label: 'Cryo Vault',
    style: 'fridge',
    hideLabel: true,
  },
  {
    id: 'book-aeroscan',
    kind: 'prop',
    x: 1,
    y: 12,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'book-fossil' },
    label: 'Fossil Guide',
    style: 'book-aeroscan',
    hideLabel: true,
  },
  {
    id: 'book-spam',
    kind: 'prop',
    x: 2,
    y: 12,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'book-evo' },
    label: 'Lab Books',
    style: 'book-spam',
    labelLift: -1.1,
    hint: 'Read Fossil & Evolution Encyclopedia 📚',
  },
  {
    id: 'book-omr',
    kind: 'prop',
    x: 3,
    y: 12,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'book-dex' },
    label: 'Pokédex Manual',
    style: 'book-omr',
    hideLabel: true,
  },
  {
    id: 'vivarium',
    kind: 'prop',
    x: 11,
    y: 12,
    w: 2,
    h: 1,
    target: { type: 'event', name: 'vivarium' },
    label: 'Habitat Pod',
    style: 'vivarium',
    hideLabel: true,
    hint: 'Observe Bio-Vivarium Pokémon Habitat 🌿',
  },
  {
    id: 'plant',
    kind: 'prop',
    x: 13,
    y: 14,
    w: 1,
    h: 1,
    target: {
      type: 'note',
      text: 'A conservatory fern in a terracotta pot. Its crisp scent keeps Grass- and Bug-type Pokémon relaxed inside the Professor’s Lab.',
    },
    label: 'Lab Fern',
    style: 'plant',
    hideLabel: true,
  },
  {
    id: 'exit',
    kind: 'exit',
    x: 7,
    y: 16,
    w: 1,
    h: 1,
    door: { x: 7, y: 16 },
    target: { type: 'place', id: 'town' },
    label: 'Exit',
    style: 'exit',
    hideLabel: true,
  },
];

// Lab Collision Matrix: 15 cols x 17 rows
export const LAB_COLLISION = new Uint8Array(LAB_COLS * LAB_ROWS);

for (let y = 0; y < LAB_ROWS; y++) {
  for (let x = 0; x < LAB_COLS; x++) {
    // North architectural wall rows 0 & 1
    if (y < 2) LAB_COLLISION[y * LAB_COLS + x] = 1;
    // West & East cutaway walls
    if (x === 0 || x === LAB_COLS - 1) LAB_COLLISION[y * LAB_COLS + x] = 1;
    // South cutaway wall row 16 (except double doorway exit at 7, 16)
    if (y === LAB_ROWS - 1 && x !== 7) LAB_COLLISION[y * LAB_COLS + x] = 1;
  }
}

function markLabSolid(x: number, y: number, w: number, h: number) {
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) {
      const idx = (y + dy) * LAB_COLS + (x + dx);
      if (idx >= 0 && idx < LAB_COLLISION.length) {
        LAB_COLLISION[idx] = 1;
      }
    }
  }
}

markLabSolid(2, 4, 2, 1);   // Poké-Science Specimen Pod
markLabSolid(7, 3, 1, 1);   // Professor Zulfan (Head Researcher)
markLabSolid(10, 4, 1, 1);  // Pheromosa Ultra Beast Researcher
markLabSolid(10, 12, 1, 1); // Senior Researcher Dr. Clara
markLabSolid(13, 3, 1, 2);  // Ventilated Fume Hood
markLabSolid(1, 7, 2, 1);   // Jetson Edge AI Calibration Rig
markLabSolid(5, 8, 5, 2);   // Grand Central Research Island
markLabSolid(13, 8, 1, 2);  // Cryo Sample Fridge
markLabSolid(1, 12, 3, 1);  // Thesis & Papers Library
markLabSolid(11, 12, 2, 1); // Conservatory Bio-Vivarium
markLabSolid(13, 14, 1, 1); // Conservatory Fern Planter

// Clean Conservatory Terrazzo & Patina-Teal Runner Floor
function renderFloorTile(ctx: CanvasRenderingContext2D, col: number, row: number) {
  const rx = col * 16;
  const ry = row * 16;

  // Central Patina-Teal Research Runner (cols 6..8, rows 2..15)
  const inRunner = col >= 6 && col <= 8 && row >= 2 && row <= 15;
  if (inRunner) {
    ctx.fillStyle = (col + row) % 2 === 0 ? C_RUNNER : C_RUNNER_DARK;
    ctx.fillRect(rx, ry, 16, 16);

    // Cream limestone & copper-brass edge piping along outer runner edges
    if (col === 6) {
      ctx.fillStyle = C_WALL_TOP;
      ctx.fillRect(rx, ry, 1, 16);
      ctx.fillStyle = C_BRASS;
      ctx.fillRect(rx + 2, ry, 1, 16);
    }
    if (col === 8) {
      ctx.fillStyle = C_WALL_TOP;
      ctx.fillRect(rx + 15, ry, 1, 16);
      ctx.fillStyle = C_BRASS;
      ctx.fillRect(rx + 13, ry, 1, 16);
    }
    if (row === 2 || row === 15) {
      ctx.fillStyle = C_BRASS;
      ctx.fillRect(rx + (col === 6 ? 2 : 0), ry + (row === 2 ? 2 : 13), col === 6 || col === 8 ? 14 : 16, 1);
    }
    if (col === 7) {
      ctx.fillStyle = 'rgba(153, 246, 228, 0.12)';
      ctx.fillRect(rx + 4, ry + 7, 8, 2);
    }
    return;
  }

  // Warm Cream & Sandstone Terrazzo Grid Pavers
  const isLight = (col + row) % 2 === 0;
  ctx.fillStyle = isLight ? C_FLOOR_A : C_FLOOR_B;
  ctx.fillRect(rx, ry, 16, 16);

  // Clean architectural paver highlights & joints
  ctx.fillStyle = C_WHITE;
  ctx.fillRect(rx, ry, 15, 1);
  ctx.fillRect(rx, ry, 1, 15);
  ctx.fillStyle = C_GROUT;
  ctx.fillRect(rx, ry + 15, 16, 1);
  ctx.fillRect(rx + 15, ry, 1, 16);

  // Subtle terrazzo mineral flecks & sky-window sunlit wash along North tiles
  if (hashNoise(col, row, 23) < 0.28) {
    ctx.fillStyle = 'rgba(24, 128, 109, 0.14)';
    ctx.fillRect(rx + 4, ry + 5, 2, 2);
    ctx.fillStyle = 'rgba(181, 123, 82, 0.14)';
    ctx.fillRect(rx + 10, ry + 11, 2, 2);
  }
}

// Draw an exterior-matched Poké-Science Emerald Crest Medallion
function drawSciencePokeballCrest(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.fillStyle = C_INK;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C_TEAL_LIT;
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = C_WHITE;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = C_INK;
  ctx.fillRect(cx - r, cy - 1, r * 2, 2);
  ctx.fillStyle = C_GREEN;
  ctx.fillRect(cx - 2, cy - 2, 4, 4);
  ctx.fillStyle = C_GREEN_LIGHT;
  ctx.fillRect(cx - 1, cy - 1, 2, 2);
}

// Exterior-Matched Multi-Pane Arched Conservatory Window
function drawLabArchedWindow(ctx: CanvasRenderingContext2D, wx: number, wy: number, ww: number, wh: number) {
  ctx.fillStyle = C_INK;
  ctx.fillRect(wx - 1, wy - 1, ww + 2, wh + 2);
  ctx.fillStyle = C_TEAL_MID;
  ctx.fillRect(wx, wy, ww, 2);
  ctx.fillStyle = C_WALL_SIL;
  ctx.fillRect(wx, wy + 2, ww, wh - 2);
  ctx.fillStyle = C_SKY_GLASS;
  ctx.fillRect(wx + 2, wy + 2, ww - 4, wh - 4);
  ctx.fillStyle = C_SKY_LIT;
  ctx.fillRect(wx + 3, wy + 3, 4, 5);
  ctx.fillRect(wx + 3, wy + 10, 3, 4);
  // Crisp muntin crossbars
  ctx.fillStyle = C_WHITE;
  ctx.fillRect(wx + Math.floor(ww / 2), wy + 2, 1, wh - 4);
  ctx.fillRect(wx + 2, wy + Math.floor(wh / 2), ww - 4, 1);
  // Terracotta-stone window sill
  ctx.fillStyle = C_WALL_SIL;
  ctx.fillRect(wx - 1, wy + wh, ww + 2, 2);
}

// Lab Walls Rendering (Cream Limestone + Terracotta Brick Wainscot + Patina-Teal Crown)
function renderLabWalls(ctx: CanvasRenderingContext2D) {
  const totalW = LAB_COLS * 16;
  const totalH = LAB_ROWS * 16;

  // 1. North Facade Upper Limestone + Standing-Seam Patina Crown
  ctx.fillStyle = C_TEAL_DEEP;
  ctx.fillRect(0, 0, totalW, 5);
  ctx.fillStyle = C_TEAL_LIT;
  ctx.fillRect(0, 1, totalW, 2);
  ctx.fillStyle = C_MINT_GLINT;
  ctx.fillRect(16, 1, totalW - 32, 1);
  ctx.fillStyle = C_WALL_TOP;
  ctx.fillRect(16, 5, totalW - 32, 17);

  // Warm Terracotta-Sandstone Brick Wainscoting along bottom of North wall
  ctx.fillStyle = C_BRICK_DARK;
  ctx.fillRect(16, 22, totalW - 32, 2);
  ctx.fillStyle = C_BRICK_BODY;
  ctx.fillRect(16, 24, totalW - 32, 7);
  ctx.fillStyle = C_BRICK_LIT;
  for (let bx = 18; bx < totalW - 18; bx += 8) {
    ctx.fillRect(bx, 25, 6, 2);
    ctx.fillRect(bx + 3, 28, 4, 2);
  }
  ctx.fillStyle = C_INK;
  ctx.fillRect(16, 31, totalW - 32, 1);

  // Twin Exterior-Matched Arched Sun Windows (cols 1 and 13)
  drawLabArchedWindow(ctx, 18, 6, 12, 18);
  drawLabArchedWindow(ctx, totalW - 30, 6, 12, 18);

  // 2. Cutaway Side Walls (Patina-Teal cap + Terracotta trim molding)
  ctx.fillStyle = C_INK;
  ctx.fillRect(0, 0, 16, totalH);
  ctx.fillRect(totalW - 16, 0, 16, totalH);

  ctx.fillStyle = C_TEAL_DEEP;
  ctx.fillRect(2, 2, 11, totalH - 4);
  ctx.fillStyle = C_TEAL_MID;
  ctx.fillRect(4, 4, 7, totalH - 8);
  ctx.fillStyle = C_WALL_SIL;
  ctx.fillRect(13, 16, 2, totalH - 30);
  ctx.fillRect(totalW - 15, 16, 2, totalH - 30);
  ctx.fillStyle = C_INK;
  ctx.fillRect(15, 16, 1, totalH - 30);
  ctx.fillRect(totalW - 16, 16, 1, totalH - 30);

  // Side Wall Decorative Pilaster Sconces & Emerald Accents
  for (const sy of [88, 176]) {
    for (const sx of [5, totalW - 11]) {
      ctx.fillStyle = C_INK;
      ctx.fillRect(sx, sy, 6, 10);
      ctx.fillStyle = C_BRASS;
      ctx.fillRect(sx + 1, sy + 1, 4, 8);
      ctx.fillStyle = C_MINT_GLINT;
      ctx.fillRect(sx + 2, sy + 2, 2, 5);
    }
  }

  // 3. South Cutaway Wall + Central Teak & Cyan-Glass Entrance Transom Piers
  const bottomY = (LAB_ROWS - 1) * 16;
  ctx.fillStyle = C_INK;
  ctx.fillRect(0, bottomY, totalW, 16);
  ctx.fillStyle = C_TEAL_DEEP;
  ctx.fillRect(2, bottomY + 2, totalW - 4, 12);
  ctx.fillStyle = C_WALL_SIL;
  ctx.fillRect(15, bottomY, totalW - 30, 2);

  // Twin Teak & Brass Entrance Door Jambs framing col 7 exit mat
  for (const px of [104, 130]) {
    ctx.fillStyle = C_TEAK_MID;
    ctx.fillRect(px, bottomY, 6, 15);
    ctx.fillStyle = C_BRASS;
    ctx.fillRect(px + 2, bottomY + 3, 2, 8);
  }
}

// Soft Conservatory Skylight Rays & Central Floor Medallion
function renderFloorAccents(ctx: CanvasRenderingContext2D) {
  // Subtle sunlit pools from North windows & Skylight Atrium
  const beamCols = [1, 7, 13];
  for (const col of beamCols) {
    const bx = col * 16 + 2;
    ctx.fillStyle = col === 7 ? 'rgba(153, 246, 228, 0.16)' : 'rgba(223, 246, 255, 0.25)';
    ctx.fillRect(bx, 34, col === 7 ? 20 : 12, 22);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.fillRect(bx + 2, 36, col === 7 ? 12 : 8, 12);
  }

  // Central Conservatory Poké-Science Brass/Teal Compass Inlay at (7, 5)
  const cx = 7 * 16 + 8;
  const cy = 5 * 16 + 8;
  ctx.fillStyle = C_TEAL_DEEP;
  ctx.beginPath();
  ctx.arc(cx, cy, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C_WALL_TOP;
  ctx.beginPath();
  ctx.arc(cx, cy, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C_TEAL_MID;
  ctx.fillRect(cx - 8, cy - 1, 16, 2);
  ctx.fillStyle = C_BRASS;
  ctx.fillRect(cx - 2, cy - 2, 4, 4);
}

// North Center Emerald Poké-Science Crest Plaque & Skylight Atrium
function renderScienceCrest(ctx: CanvasRenderingContext2D, prop: LabProp) {
  const x = prop.x * 16 + 1;
  const w = prop.w * 16 - 2; // 46px (centered at 120)
  const cx = prop.x * 16 + Math.floor((prop.w * 16) / 2);

  // Arched Teak & Brass Display Frame
  ctx.fillStyle = C_INK;
  ctx.fillRect(x, 2, w, 28);
  ctx.fillStyle = C_TEAK_MID;
  ctx.fillRect(x + 1, 3, w - 2, 26);
  ctx.fillStyle = C_SKY_GLASS;
  ctx.fillRect(x + 3, 5, w - 6, 17);
  ctx.fillStyle = C_SKY_LIT;
  ctx.fillRect(x + 5, 6, 10, 6);
  ctx.fillStyle = C_WHITE;
  ctx.fillRect(cx - 1, 5, 1, 17);

  // Brass Ribbon Plate "LAB"
  ctx.fillStyle = C_TEAL_DEEP;
  ctx.fillRect(x + 4, 22, w - 8, 7);
  ctx.fillStyle = C_BRASS;
  ctx.fillRect(x + 4, 22, w - 8, 1);
  drawPixelText(ctx, 'ZULFAN', cx, 24, C_WHITE, 1, 'center', '#0f172a');

  // Emerald Poké-Science Crest Badge Perched at Crown
  drawSciencePokeballCrest(ctx, cx, 7, 5);
}

// Poster Gallery Board (cols 2..5, rows 0..1)
function renderPosterWall(ctx: CanvasRenderingContext2D, prop: LabProp) {
  const x = prop.x * 16 + 2;
  const w = prop.w * 16 - 4;
  ctx.fillStyle = C_INK;
  ctx.fillRect(x - 1, 3, w + 2, 26);
  ctx.fillStyle = C_TEAK_TOP;
  ctx.fillRect(x, 4, w, 24);
  ctx.fillStyle = C_BRASS;
  ctx.fillRect(x + 1, 4, w - 2, 1);
  ctx.fillStyle = '#e8dfd1';
  ctx.fillRect(x + 2, 6, w - 4, 20);

  const ribbons = [C_BLUE, C_GREEN, C_PURPLE];
  for (let t = 0; t < 3; t++) {
    const px = x + 3 + t * 18;
    ctx.fillStyle = 'rgba(13, 43, 38, 0.22)';
    ctx.fillRect(px + 1, 8, 15, 17);
    ctx.fillStyle = C_WHITE;
    ctx.fillRect(px, 7, 15, 17);
    ctx.fillStyle = ribbons[t];
    ctx.fillRect(px, 7, 15, 3);
    for (let l = 0; l < 3; l++) {
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(px + 2, 12 + l * 2, 5, 1);
    }
    if (t === 1) {
      for (let n = 0; n < 3; n++) {
        ctx.fillStyle = ribbons[t];
        ctx.fillRect(px + 9 + n * 2, 17 - n * 2, 1, 2 + n * 2);
      }
    } else {
      ctx.fillStyle = ribbons[t];
      ctx.fillRect(px + 9, 12, 4, 4);
      ctx.fillStyle = C_WHITE;
      ctx.fillRect(px + 10, 13, 2, 2);
    }
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(px + 2, 19, 11, 1);
    ctx.fillRect(px + 2, 21, 9, 1);
    ctx.fillStyle = C_RED;
    ctx.fillRect(px + 6, 7, 2, 1);
  }
}

// Brushed-Teal Glass Research Whiteboard (cols 9..12, rows 0..1)
function renderWhiteboard(ctx: CanvasRenderingContext2D, prop: LabProp) {
  const x = prop.x * 16 + 2;
  const w = prop.w * 16 - 4;
  ctx.fillStyle = C_INK;
  ctx.fillRect(x - 1, 3, w + 2, 26);
  ctx.fillStyle = C_TEAL_MID;
  ctx.fillRect(x, 4, w, 24);
  ctx.fillStyle = '#fcfdfb';
  ctx.fillRect(x + 2, 6, w - 4, 19);

  // Brass Marker Tray
  ctx.fillStyle = C_STEEL;
  ctx.fillRect(x + 6, 25, 22, 2);
  ctx.fillStyle = C_RED;
  ctx.fillRect(x + 8, 25, 4, 1);
  ctx.fillStyle = C_TEAL_MID;
  ctx.fillRect(x + 15, 25, 4, 1);
  ctx.fillStyle = C_BRASS;
  ctx.fillRect(x + 22, 25, 3, 1);

  drawPixelText(ctx, 'EVO:', x + 4, 8, C_TEAL_DEEP);
  for (let t = 0; t < 3; t++) {
    ctx.fillStyle = C_GREEN;
    ctx.fillRect(x + 4, 15 + t * 3, 2, 1);
    ctx.fillStyle = '#475569';
    ctx.fillRect(x + 7, 15 + t * 3, 12 + Math.floor(hashNoise(t, 2, 5) * 9), 1);
  }

  // Throughput Speedup Curve
  const gx = x + w - 26;
  ctx.fillStyle = C_INK;
  ctx.fillRect(gx, 9, 1, 13);
  ctx.fillRect(gx, 21, 22, 1);
  for (let t = 0; t < 20; t++) {
    ctx.fillStyle = C_TEAL_LIT;
    ctx.fillRect(gx + 1 + t, 20 - Math.round((t * t) / 36), 1, 1);
  }
  for (let t = 0; t < 4; t++) {
    ctx.fillStyle = C_RED;
    ctx.fillRect(gx + 3 + t * 5, 19 - t * 2, 1, 1);
  }
}

// Professor's 3-Capsule Poké-Science Specimen Pod (cols 2..3, row 4)
function renderStarterTray(ctx: CanvasRenderingContext2D, prop: LabProp) {
  const x = prop.x * 16 + 1;
  const y = prop.y * 16 - 5;
  const w = prop.w * 16 - 2;

  ctx.fillStyle = 'rgba(13, 43, 38, 0.22)';
  ctx.fillRect(x + 2, y + 19, w - 2, 3);

  // Teakwood & Stainless Containment Pedestal
  ctx.fillStyle = C_INK;
  ctx.fillRect(x, y + 5, w, 15);
  ctx.fillStyle = C_TEAK_MID;
  ctx.fillRect(x + 1, y + 6, w - 2, 13);
  ctx.fillStyle = C_STEEL_LIGHT;
  ctx.fillRect(x + 2, y + 6, w - 4, 5);
  ctx.fillStyle = C_BRASS;
  ctx.fillRect(x + 2, y + 12, w - 4, 1);
  ctx.fillStyle = C_INK;
  ctx.fillRect(x + 5, y + 14, w - 10, 4);

  // Three Illuminated Dome Capsules (Vision / NLP / Distributed)
  const capTop = ['#38bdf8', '#f59e0b', '#10b981'];
  for (let i = 0; i < 3; i++) {
    const cx = x + 6 + i * 9;
    ctx.fillStyle = C_INK;
    ctx.fillRect(cx - 3, y - 1, 6, 8);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(cx - 2, y, 4, 6);
    ctx.fillStyle = capTop[i];
    ctx.fillRect(cx - 2, y + 1, 4, 2);
    ctx.fillStyle = C_INK;
    ctx.fillRect(cx - 2, y + 3, 4, 1);
    ctx.fillStyle = C_WHITE;
    ctx.fillRect(cx - 2, y + 4, 4, 2);
  }
}

// NVIDIA Jetson Orin Edge AI & Optical Calibration Rig (cols 1..2, row 7)
function renderJetsonRig(ctx: CanvasRenderingContext2D, prop: LabProp) {
  const x = prop.x * 16 + 1;
  const y = prop.y * 16 - 4;
  const w = prop.w * 16 - 2;

  ctx.fillStyle = 'rgba(13, 43, 38, 0.22)';
  ctx.fillRect(x + 2, y + 18, w - 2, 3);

  ctx.fillStyle = C_INK;
  ctx.fillRect(x, y + 3, w, 16);
  ctx.fillStyle = C_TEAK_TOP;
  ctx.fillRect(x + 1, y + 4, w - 2, 14);
  ctx.fillStyle = C_STEEL_DARK;
  ctx.fillRect(x + 2, y + 4, w - 4, 6);

  // Dual Stereo Aerial Calibration Camera + Heatsink Block
  ctx.fillStyle = C_INK;
  ctx.fillRect(x + 3, y - 2, 12, 8);
  ctx.fillStyle = C_TEAL_MID;
  ctx.fillRect(x + 4, y - 1, 10, 6);
  ctx.fillStyle = C_GREEN;
  ctx.fillRect(x + 5, y, 8, 3);
  ctx.fillStyle = C_INK;
  ctx.fillRect(x + 18, y - 1, 9, 7);
  ctx.fillStyle = C_SKY_GLASS;
  ctx.fillRect(x + 19, y, 3, 3);
  ctx.fillRect(x + 23, y, 3, 3);

  // Front GPU Telemetry Plate
  ctx.fillStyle = C_BRASS;
  ctx.fillRect(x + 4, y + 13, 6, 2);
  ctx.fillRect(x + 20, y + 13, 6, 2);
}

// Grand Central Botanical & AI Research Island (cols 5..9, rows 8..9)
function renderLabBench(ctx: CanvasRenderingContext2D, prop: LabProp) {
  const x = prop.x * 16;
  const y = prop.y * 16;
  const w = prop.w * 16;
  const h = prop.h * 16;

  // Crisp Floor Drop Shadow
  ctx.fillStyle = 'rgba(13, 43, 38, 0.24)';
  ctx.fillRect(x + 2, y + h, w - 2, 4);

  // Teak-Trimmed Corian Lab Island & Patina Cabinets
  ctx.fillStyle = C_INK;
  ctx.fillRect(x, y + 3, w, h - 3);
  ctx.fillStyle = C_STEEL_LIGHT;
  ctx.fillRect(x + 1, y + 4, w - 2, 12);
  ctx.fillStyle = C_WHITE;
  ctx.fillRect(x + 2, y + 4, w - 4, 2);
  ctx.fillStyle = C_TEAK_MID;
  ctx.fillRect(x + 1, y + 16, w - 2, 3);
  ctx.fillStyle = C_TEAL_DEEP;
  ctx.fillRect(x + 1, y + 19, w - 2, h - 20);

  // Brushed Brass Cabinet Bay Doors & Pulls
  for (let t = 0; t < 3; t++) {
    const cx = x + 5 + t * 25;
    ctx.fillStyle = C_INK;
    ctx.fillRect(cx, y + 20, 20, 9);
    ctx.fillStyle = C_TEAL_MID;
    ctx.fillRect(cx + 1, y + 21, 18, 7);
    ctx.fillStyle = C_BRASS;
    ctx.fillRect(cx + 6, y + 24, 8, 1);
  }

  // Optical Microscope on left side
  const microPalette: Record<string, string> = { k: C_INK, s: C_STEEL_LIGHT, g: C_BRASS };
  drawSpriteMatrix(
    ctx,
    ['..kk..', '..kk..', '.kkkk.', '..kg.k', '..kkkk', '.ssss.', 'kkkkkk'],
    x + 6,
    y - 2,
    microPalette
  );

  // Dual Telemetry Scope Stand & Frame (waveform animated dynamically!)
  ctx.fillStyle = C_INK;
  ctx.fillRect(x + 22, y - 4, 20, 12);
  ctx.fillStyle = C_BRASS;
  ctx.fillRect(x + 23, y - 3, 18, 10);
  ctx.fillStyle = C_SCREEN_BG;
  ctx.fillRect(x + 24, y - 2, 16, 8);
  ctx.fillStyle = C_STEEL;
  ctx.fillRect(x + 20, y + 8, 24, 3);

  // Copper Distillation Coil + Beaker with Cyan Solution
  ctx.fillStyle = C_BRASS_DARK;
  ctx.fillRect(x + 56, y - 2, 1, 7);
  ctx.fillRect(x + 56, y - 2, 5, 1);
  ctx.fillStyle = C_INK;
  ctx.fillRect(x + 57, y + 2, 7, 9);
  ctx.fillStyle = '#dff6ff';
  ctx.fillRect(x + 58, y + 3, 5, 7);
  ctx.fillStyle = C_BLUE;
  ctx.fillRect(x + 58, y + 6, 5, 4);

  // Brass & Teak Test Tube Rack
  ctx.fillStyle = C_TEAK_MID;
  ctx.fillRect(x + 66, y + 6, 11, 3);
  const tubeColors = [C_RED, C_BRASS, C_GREEN];
  for (let t = 0; t < 3; t++) {
    ctx.fillStyle = C_INK;
    ctx.fillRect(x + 67 + t * 3, y - 1, 2, 8);
    ctx.fillStyle = tubeColors[t];
    ctx.fillRect(x + 67 + t * 3, y + 3, 2, 4);
  }
}

// Ventilated Sapphire-Glass Fume Hood (East wall, col 13, rows 3..4)
function renderFumeHood(ctx: CanvasRenderingContext2D, prop: LabProp) {
  const x = prop.x * 16;
  const y = prop.y * 16 - 8;
  ctx.fillStyle = 'rgba(13, 43, 38, 0.24)';
  ctx.fillRect(x - 1, y + 39, 16, 3);
  ctx.fillStyle = C_INK;
  ctx.fillRect(x, y, 16, 40);
  ctx.fillStyle = C_WALL_TOP;
  ctx.fillRect(x + 1, y + 1, 14, 38);
  ctx.fillStyle = C_TEAL_MID;
  ctx.fillRect(x + 1, y + 1, 14, 5);
  // Glass sash chamber
  ctx.fillStyle = C_INK;
  ctx.fillRect(x + 2, y + 7, 12, 18);
  ctx.fillStyle = C_SKY_GLASS;
  ctx.fillRect(x + 3, y + 8, 10, 16);
  ctx.fillStyle = C_SKY_LIT;
  ctx.fillRect(x + 4, y + 9, 2, 6);
  // Lower reagent cabinet
  ctx.fillStyle = C_BRICK_BODY;
  ctx.fillRect(x + 2, y + 26, 12, 12);
  ctx.fillStyle = C_TEAL_DEEP;
  ctx.fillRect(x + 3, y + 28, 10, 9);
  ctx.fillStyle = C_BRASS;
  ctx.fillRect(x + 6, y + 31, 4, 1);
}

// Cryo Sample Fridge (East wall, col 13, rows 8..9)
function renderSampleFridge(ctx: CanvasRenderingContext2D, prop: LabProp) {
  const x = prop.x * 16 + 1;
  const y = prop.y * 16 - 6;
  ctx.fillStyle = 'rgba(13, 43, 38, 0.24)';
  ctx.fillRect(x - 1, y + 37, 15, 3);
  ctx.fillStyle = C_INK;
  ctx.fillRect(x, y, 14, 38);
  ctx.fillStyle = C_WALL_TOP;
  ctx.fillRect(x + 1, y + 1, 12, 36);
  ctx.fillStyle = C_TEAL_MID;
  ctx.fillRect(x + 1, y + 1, 12, 3);
  ctx.fillRect(x + 1, y + 15, 12, 2);
  // Chrome Handles
  ctx.fillStyle = C_STEEL_DARK;
  ctx.fillRect(x + 3, y + 6, 1, 6);
  ctx.fillRect(x + 3, y + 19, 1, 8);
  // LN2 Coolant Warning Placard
  ctx.fillStyle = C_BRASS;
  ctx.fillRect(x + 6, y + 7, 5, 4);
  ctx.fillStyle = C_SKY_GLASS;
  ctx.fillRect(x + 7, y + 20, 4, 2);
}

// Professor's Teak & Brass Archive Bookcase ("PAPERS", cols 1..3, row 12)
function renderBookshelf(ctx: CanvasRenderingContext2D, books: LabProp[]) {
  const minX = Math.min(...books.map((b) => b.x)) * 16;
  const y = books[0].y * 16;
  const w = books.length * 16;

  ctx.fillStyle = 'rgba(13, 43, 38, 0.24)';
  ctx.fillRect(minX + 2, y + 14, w - 2, 3);

  ctx.fillStyle = C_INK;
  ctx.fillRect(minX + 1, y - 26, w - 2, 41);
  ctx.fillStyle = C_TEAK_MID;
  ctx.fillRect(minX + 2, y - 25, w - 4, 39);
  ctx.fillStyle = C_TEAK_DARK;
  ctx.fillRect(minX + 4, y - 23, w - 8, 35);

  const shelves = [y - 23, y - 10, y + 3];
  for (const s of shelves) {
    ctx.fillStyle = C_TEAK_TOP;
    ctx.fillRect(minX + 3, s + 10, w - 6, 2);
    ctx.fillStyle = C_TEAK_LIT;
    ctx.fillRect(minX + 3, s + 10, w - 6, 1);
  }

  // Top Shelf Folios
  const binderColors = [C_BLUE, C_TEAL_LIT, C_PURPLE, C_BRASS, C_RED, C_GREEN];
  binderColors.forEach((color, r) => {
    const bx = minX + 5 + r * 4;
    ctx.fillStyle = color;
    ctx.fillRect(bx, shelves[0], 3, 10);
    ctx.fillStyle = C_WHITE;
    ctx.fillRect(bx, shelves[0] + 2, 3, 2);
  });
  [C_RED, C_WHITE, C_BLUE, C_BRASS].forEach((color, idx) => {
    ctx.fillStyle = color;
    ctx.fillRect(minX + w - 17, shelves[0] + 8 - idx * 2, 12, 2);
  });

  // Middle Shelf Research Manuscripts
  const paperColors = [C_BLUE, C_GREEN, C_PURPLE];
  books.forEach((b, idx) => {
    const px = b.x * 16 + 8;
    const py = shelves[1];
    ctx.fillStyle = C_INK;
    ctx.fillRect(px - 4, py - 1, 9, 11);
    ctx.fillStyle = C_WHITE;
    ctx.fillRect(px - 3, py, 7, 10);
    ctx.fillStyle = paperColors[idx % paperColors.length];
    ctx.fillRect(px - 3, py, 7, 3);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(px - 2, py + 5, 5, 1);
    ctx.fillRect(px - 2, py + 7, 3, 1);
  });

  // Bottom Shelf "DATA" Box & Folios
  ctx.fillStyle = C_INK;
  ctx.fillRect(minX + 5, shelves[2] + 1, 21, 9);
  ctx.fillStyle = C_WALL_SIL;
  ctx.fillRect(minX + 6, shelves[2] + 2, 19, 8);
  drawPixelText(ctx, 'DEX', minX + 10, shelves[2] + 3, C_INK);

  [C_GREEN, C_TEAL_LIT, C_BRASS].forEach((color, idx) => {
    ctx.fillStyle = color;
    ctx.fillRect(minX + w - 18 + idx * 4, shelves[2] + 2, 3, 8);
  });

  // Crown Header Plaque
  const badgeX = minX + Math.floor(w / 2);
  ctx.fillStyle = C_INK;
  ctx.fillRect(badgeX - 14, y - 31, 29, 8);
  ctx.fillStyle = C_TEAL_MID;
  ctx.fillRect(badgeX - 13, y - 30, 27, 6);
  drawPixelText(ctx, 'BOOKS', badgeX - 10, y - 30, C_WHITE, 1, 'left', '#0f172a');
}

// Botanical Bio-Vivarium Terrarium (cols 11..12, row 12)
function renderVivarium(ctx: CanvasRenderingContext2D, prop: LabProp) {
  const x = prop.x * 16 + 1;
  const y = prop.y * 16 - 10;
  const w = prop.w * 16 - 2;

  ctx.fillStyle = 'rgba(13, 43, 38, 0.22)';
  ctx.fillRect(x + 1, y + 25, w - 1, 3);

  // Teak Cabinet Base
  ctx.fillStyle = C_INK;
  ctx.fillRect(x, y + 14, w, 12);
  ctx.fillStyle = C_TEAK_MID;
  ctx.fillRect(x + 1, y + 15, w - 2, 10);
  ctx.fillStyle = C_BRASS;
  ctx.fillRect(x + 6, y + 19, 6, 1);
  ctx.fillRect(x + w - 12, y + 19, 6, 1);

  // Glass Conservatory Bio-Tank
  ctx.fillStyle = C_INK;
  ctx.fillRect(x + 1, y, w - 2, 15);
  ctx.fillStyle = '#0f362d';
  ctx.fillRect(x + 2, y + 1, w - 4, 13);
  ctx.fillStyle = C_TEAL_LIT;
  ctx.fillRect(x + 2, y + 1, w - 4, 2);
  // Rich Moss Floor & Ferns
  ctx.fillStyle = '#15803d';
  ctx.fillRect(x + 3, y + 10, w - 6, 4);
  ctx.fillStyle = C_GREEN;
  ctx.fillRect(x + 5, y + 5, 6, 6);
  ctx.fillRect(x + 16, y + 4, 8, 7);
  ctx.fillStyle = C_SKY_LIT;
  ctx.fillRect(x + 4, y + 3, 2, 6);
}

// Terracotta Conservatory Fern Urn (col 13, row 14)
function renderPlant(ctx: CanvasRenderingContext2D, prop: LabProp) {
  const x = prop.x * 16;
  const y = prop.y * 16;
  ctx.fillStyle = 'rgba(13, 43, 38, 0.22)';
  ctx.fillRect(x + 4, y + 14, 9, 2);
  ctx.fillStyle = C_INK;
  ctx.fillRect(x + 4, y + 6, 8, 9);
  ctx.fillStyle = C_BRICK_BODY;
  ctx.fillRect(x + 5, y + 7, 6, 7);
  ctx.fillStyle = C_BRASS;
  ctx.fillRect(x + 4, y + 6, 8, 2);
  // Lush layered fronds
  ctx.fillStyle = C_TEAL_DEEP;
  ctx.fillRect(x + 2, y - 4, 12, 9);
  ctx.fillStyle = C_GREEN;
  ctx.fillRect(x + 4, y - 7, 8, 8);
  ctx.fillStyle = C_GREEN_LIGHT;
  ctx.fillRect(x + 5, y - 5, 4, 3);
}

// Exterior-Matched Teak & Patina Doorway Mat (col 7, row 16)
function renderExitMat(ctx: CanvasRenderingContext2D, prop: LabProp) {
  const x = prop.x * 16;
  const y = prop.y * 16;
  ctx.fillStyle = C_TEAL_DEEP;
  ctx.fillRect(x, y, 16, 16);
  ctx.fillStyle = C_BRASS;
  ctx.fillRect(x + 1, y + 1, 14, 14);
  ctx.fillStyle = C_TEAL_MID;
  ctx.fillRect(x + 2, y + 2, 12, 12);
  for (let t = 0; t < 4; t++) {
    ctx.fillStyle = C_GOLD_LIGHT;
    ctx.fillRect(x + 4 + t, y + 5 + t, 1, 2);
    ctx.fillRect(x + 11 - t, y + 5 + t, 1, 2);
  }
}

// Ornate Telemetry Base under Pheromosa (col 10, row 4)
function renderPheromosaPad(ctx: CanvasRenderingContext2D, prop: LabProp) {
  const cx = prop.x * 16 + 8;
  const cy = prop.y * 16 + 8;
  ctx.fillStyle = C_INK;
  ctx.beginPath();
  ctx.arc(cx, cy, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C_TEAL_LIT;
  ctx.beginPath();
  ctx.arc(cx, cy, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C_SCREEN_BG;
  ctx.beginPath();
  ctx.arc(cx, cy, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C_GOLD_LIGHT;
  ctx.fillRect(cx - 2, cy - 1, 4, 2);
}

/**
 * Creates static background offscreen canvas for the Conservatory Research Lab.
 */
export function createLabBackgroundCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = LAB_COLS * 16;
  canvas.height = LAB_ROWS * 16;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // 1. Terrazzo & Patina-Teal Runner Floor
  for (let r = 2; r < LAB_ROWS - 1; r++) {
    for (let c = 1; c < LAB_COLS - 1; c++) {
      renderFloorTile(ctx, c, r);
    }
  }

  // 2. Soft Skylight Beams & Poké-Science Compass Inlay
  renderFloorAccents(ctx);

  // 3. Limestone + Terracotta Brick + Patina-Teal Exterior-Matched Walls
  renderLabWalls(ctx);

  // 4. Archive Bookcase ("PAPERS")
  const books = LAB_PROPS.filter((p) => p.id.startsWith('book-'));
  if (books.length > 0) {
    renderBookshelf(ctx, books);
  }

  // 5. All Static Lab Furniture & Apparatus
  for (const prop of LAB_PROPS) {
    switch (prop.style) {
      case 'lab-crest':
        renderScienceCrest(ctx, prop);
        break;
      case 'lab-posters':
        renderPosterWall(ctx, prop);
        break;
      case 'lab-whiteboard':
        renderWhiteboard(ctx, prop);
        break;
      case 'starter-tray':
        renderStarterTray(ctx, prop);
        break;
      case 'jetson-rig':
        renderJetsonRig(ctx, prop);
        break;
      case 'lab-bench':
        renderLabBench(ctx, prop);
        break;
      case 'hood':
        renderFumeHood(ctx, prop);
        break;
      case 'fridge':
        renderSampleFridge(ctx, prop);
        break;
      case 'vivarium':
        renderVivarium(ctx, prop);
        break;
      case 'plant':
        renderPlant(ctx, prop);
        break;
      case 'exit':
        renderExitMat(ctx, prop);
        break;
      case 'pheromosa':
        renderPheromosaPad(ctx, prop);
        break;
    }
  }

  return canvas;
}

/**
 * Renders dynamic animations in the Conservatory Research Lab:
 * Pheromosa NPC, Bench GPU Waveform + Bubbling Flask, Hood Vapor, Specimen LEDs & Vivarium Spores.
 */
export function renderLabAnimations(
  ctx: CanvasRenderingContext2D,
  now: number,
  pmdAnimator?: PokemonPMDAnimator,
  tick?: number
) {
  const animTick = tick ?? Math.floor(now / 16.6);
  const sec = Math.floor(now / 1000);

  // 1. Pheromosa Ultra Beast Optimizer
  const pheromosa = LAB_PROPS.find((p) => p.id === 'pheromosa');
  if (pheromosa) {
    const px = pheromosa.x * 16 + 8;
    const py = pheromosa.y * 16 + 16;
    const floatY = Math.sin(animTick * 0.055) * 1.6;

    ctx.fillStyle = 'rgba(13, 43, 38, 0.32)';
    ctx.beginPath();
    ctx.ellipse(px, py, 11, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    const auraR = 13 + Math.sin(animTick * 0.07) * 1.8;
    const grad = ctx.createRadialGradient(px, py - 10 + floatY, 2, px, py - 10 + floatY, auraR + 4);
    grad.addColorStop(0, 'rgba(254, 240, 138, 0.32)');
    grad.addColorStop(0.55, 'rgba(41, 168, 144, 0.18)');
    grad.addColorStop(1, 'rgba(41, 168, 144, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(px, py - 10 + floatY, auraR + 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(245, 158, 11, 0.48)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(px, py - 1 + floatY * 0.25, auraR * 0.85, 3.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    const pmdDrawn = pmdAnimator?.draw(
      ctx,
      'pheromosa',
      'idle',
      'down',
      px,
      py + floatY * 0.35,
      animTick
    );

    if (!pmdDrawn) {
      ctx.fillStyle = '#fefce8';
      ctx.fillRect(px - 3, py - 18 + floatY, 6, 16);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(px - 2, py - 21 + floatY, 4, 3);
    }

    for (let i = 0; i < 2; i++) {
      const ang = animTick * 0.05 + i * Math.PI;
      const mx = px + Math.cos(ang) * 12;
      const my = py - 10 + floatY + Math.sin(ang) * 4.5;
      ctx.fillStyle = i === 0 ? '#fef08a' : '#29a890';
      ctx.fillRect(Math.round(mx), Math.round(my), 1.5, 1.5);
    }
  }

  // 2. Central Lab Bench Flask & Waveform Scope
  const bench = LAB_PROPS.find((p) => p.id === 'lab-bench');
  if (bench) {
    const bx = bench.x * 16;
    const by = bench.y * 16;
    const flaskX = bx + 49;
    const flaskY = by - 1;

    drawSpriteMatrix(
      ctx,
      ['..oo..', '..oo..', '.o..o.', 'oggggo', 'oggggo', '.oooo.'],
      flaskX - 2,
      flaskY,
      { o: C_INK, g: C_GREEN }
    );

    for (let t = 0; t < 2; t++) {
      const offset = (sec + t * 2) % 4;
      ctx.fillStyle = C_GREEN_LIGHT;
      ctx.fillRect(flaskX + (t ? 1 : 0), flaskY - 1 - offset, 1, 1);
    }

    ctx.fillStyle = C_SCREEN_BG;
    ctx.fillRect(bx + 24, by - 2, 16, 8);
    const chartLength = (sec % 8) + 1;
    for (let t = 0; t < chartLength; t++) {
      ctx.fillStyle = C_TEAL_LIT;
      ctx.fillRect(
        bx + 25 + t * 2,
        by + 4 - Math.round(hashNoise(t, 4, 2) * 2 + t * 0.45),
        2,
        1
      );
    }
  }

  // 3. Specimen Pod Pulse LEDs
  const pod = LAB_PROPS.find((p) => p.id === 'starter-tray');
  if (pod) {
    const px = pod.x * 16 + 7;
    const py = pod.y * 16 + 10;
    const activeLed = Math.floor(animTick / 24) % 3;
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i === activeLed ? C_GREEN_LIGHT : C_TEAL_DEEP;
      ctx.fillRect(px + i * 7, py, 2, 2);
    }
  }

  // 4. Jetson Rig Telemetry Sweep
  const jetson = LAB_PROPS.find((p) => p.id === 'jetson-rig');
  if (jetson) {
    const jx = jetson.x * 16 + 10;
    const jy = jetson.y * 16 + 10;
    const barW = 2 + ((Math.floor(animTick / 12)) % 5) * 2;
    ctx.fillStyle = C_SCREEN_BG;
    ctx.fillRect(jx, jy, 11, 2);
    ctx.fillStyle = C_MINT_GLINT;
    ctx.fillRect(jx, jy, barW, 2);
  }

  // 5. Fume Hood Vapor Motes & Vivarium Firefly
  const hood = LAB_PROPS.find((p) => p.id === 'hood');
  if (hood) {
    const hx = hood.x * 16 + 6;
    const hy = hood.y * 16 + 12;
    const rise = Math.floor(animTick / 16) % 6;
    ctx.fillStyle = C_GREEN_LIGHT;
    ctx.fillRect(hx + (rise % 2), hy - rise, 2, 1);
  }

  const viv = LAB_PROPS.find((p) => p.id === 'vivarium');
  if (viv) {
    const vx = viv.x * 16 + 10 + Math.round(Math.sin(animTick * 0.06) * 5);
    const vy = viv.y * 16 - 5 + Math.round(Math.cos(animTick * 0.08) * 2);
    ctx.fillStyle = C_GOLD_LIGHT;
    ctx.fillRect(vx, vy, 2, 2);
  }

  // 6. Dynamic Starter Pod Taken Slot Indicator (lucario=0, charizard=1, samurott=2)
  if (pod && labVisualState.starterId) {
    const takenIdx =
      labVisualState.starterId === 'lucario'
        ? 0
        : labVisualState.starterId === 'charizard'
          ? 1
          : labVisualState.starterId === 'samurott'
            ? 2
            : -1;
    if (takenIdx >= 0) {
      const px = pod.x * 16 + 1;
      const py = pod.y * 16 - 5;
      const cx = px + 6 + takenIdx * 9;
      // Replace taken Poké Ball inside dome with empty illuminated pedestal glow
      ctx.fillStyle = '#0f2d28';
      ctx.fillRect(cx - 2, py, 4, 6);
      ctx.fillStyle = animTick % 40 < 20 ? '#5eead4' : '#14b8a6';
      ctx.fillRect(cx - 1, py + 4, 2, 2);
    }
  }

  // 7. Professor Zulfan NPC (npc_char_29 — Senior Scientist in white lab coat & glasses) at (7, 3)
  const prof = LAB_PROPS.find((p) => p.id === 'prof-zulfan');
  if (prof) {
    const zx = prof.x * 16;
    const zy = prof.y * 16;
    const bob = Math.sin(animTick * 0.06) > 0.45 ? -1 : 0;
    const celebrating = labEffectTimer > 0 && (labEffectKind === 'quest' || labEffectKind === 'evo' || labEffectKind === 'fossil');
    const profStep = celebrating ? Math.floor(animTick / 10) % 4 : 0;

    const drewProf = drawNpcCharacterOverworld(ctx, 'npc_char_29', 'down', profStep, zx, zy, 1, false);
    if (!drewProf) {
      ctx.fillStyle = 'rgba(13, 43, 38, 0.28)';
      ctx.beginPath();
      ctx.ellipse(zx + 8, zy + 15, 6, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(zx + 4, zy + 4 + bob, 8, 7);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(zx + 5, zy - 1 + bob, 6, 4);
    }
  }

  // 7b. Senior Researcher Dr. Clara (npc_char_30) tending the Bio-Vivarium at (10, 12)
  const claraCelebrating = labEffectTimer > 0 && labEffectKind === 'gene';
  const claraStep = claraCelebrating ? Math.floor(animTick / 10) % 4 : 0;
  drawNpcCharacterOverworld(
    ctx,
    'npc_char_30',
    claraCelebrating ? 'down' : 'right',
    claraStep,
    10 * 16,
    12 * 16,
    1,
    false
  );

  // 8. Shiny Charm Trophy Shimmer & Live Ready Badges
  if (labVisualState.hasShinyCharm) {
    const crestX = 7 * 16 + 8;
    const spPhase = animTick * 0.1;
    ctx.fillStyle = '#fde047';
    ctx.fillRect(Math.round(crestX + Math.cos(spPhase) * 14), Math.round(9 + Math.sin(spPhase) * 4), 2, 2);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(Math.round(crestX - Math.cos(spPhase) * 14), Math.round(9 - Math.sin(spPhase) * 4), 2, 2);
  }
  if (labVisualState.readyEvos > 0) {
    const evoBob = Math.round(Math.sin(animTick * 0.14) * 1.4);
    drawPixelText(ctx, 'EVO!', 11 * 16, 1 * 16 + 10 + evoBob, '#fde047', 1, 'center', '#0d2b26');
  }
  if (labVisualState.readyQuests > 0 && prof) {
    const qBob = Math.round(Math.sin(animTick * 0.14 + 1.2) * 1.4);
    drawPixelText(ctx, 'QUEST!', prof.x * 16 + 8, prof.y * 16 - 6 + qBob, '#34d399', 1, 'center', '#052e16');
  }

  // 9. Active Interactive Lab Effect (DNA Beam / Evolution Pillar / Radar Sweep / Quest Starburst)
  if (labEffectTimer > 0) {
    const progress = (labEffectMax - labEffectTimer) / Math.max(1, labEffectMax);
    const alpha = Math.max(0, 1 - progress * 0.88);
    ctx.save();

    if (labEffectKind === 'fossil' && bench) {
      const cx = (bench.x + bench.w / 2) * 16;
      const cy = bench.y * 16 + 4;
      // Dual cyan/emerald DNA double-helix vortex rising above Fossil Lab bench
      for (let i = 0; i < 14; i++) {
        const yOff = i * 2.2;
        const phase = progress * 14 + i * 0.65;
        const x1 = cx + Math.sin(phase) * 10;
        const x2 = cx - Math.sin(phase) * 10;
        ctx.fillStyle = `rgba(45, 212, 191, ${alpha})`;
        ctx.fillRect(Math.round(x1) - 1, Math.round(cy - yOff), 2, 2);
        ctx.fillStyle = `rgba(56, 189, 248, ${alpha})`;
        ctx.fillRect(Math.round(x2) - 1, Math.round(cy - yOff), 2, 2);
        if (i % 3 === 0) {
          ctx.fillStyle = `rgba(254, 240, 138, ${alpha * 0.8})`;
          ctx.fillRect(Math.round(Math.min(x1, x2)), Math.round(cy - yOff), Math.round(Math.abs(x1 - x2)), 1);
        }
      }
      ctx.strokeStyle = `rgba(45, 212, 191, ${alpha * 0.8})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy + 4, 8 + progress * 34, 0, Math.PI * 2);
      ctx.stroke();
      drawPixelText(ctx, labEffectText, cx, cy - 34, labEffectColor, 1, 'center', '#052e16');
    } else if (labEffectKind === 'evo') {
      const cx = 7 * 16 + 8;
      const cy = 5 * 16 + 8;
      // Ascending golden evolution beam on central compass medallion
      const beamW = Math.max(6, Math.round(28 * Math.sin(Math.min(1, progress * 1.4) * Math.PI)));
      const grad = ctx.createLinearGradient(cx, cy - 52, cx, cy + 12);
      grad.addColorStop(0, `rgba(254, 240, 138, 0)`);
      grad.addColorStop(0.5, `rgba(254, 240, 138, ${(alpha * 0.72).toFixed(2)})`);
      grad.addColorStop(1, `rgba(56, 189, 248, ${(alpha * 0.85).toFixed(2)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(cx - Math.floor(beamW / 2), cy - 52, beamW, 64);

      for (let i = 0; i < 6; i++) {
        const ang = progress * 10 + (i * Math.PI) / 3;
        const r = 10 + progress * 24;
        ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#ffffff';
        ctx.fillRect(Math.round(cx + Math.cos(ang) * r), Math.round(cy - progress * 22 + Math.sin(ang) * 8), 2, 2);
      }
      drawPixelText(ctx, labEffectText, cx, cy - 36, '#fde047', 1, 'center', '#1e1b4b');
    } else if (labEffectKind === 'scan' && pheromosa) {
      const cx = pheromosa.x * 16 + 8;
      const cy = pheromosa.y * 16 + 8;
      // Expanding cyan radar rings from Pheromosa
      for (let ring = 0; ring < 2; ring++) {
        const r = ((progress + ring * 0.35) % 1) * 46;
        ctx.strokeStyle = `rgba(56, 189, 248, ${(Math.max(0, 1 - r / 46) * 0.85).toFixed(2)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(cx, cy, 4 + r, 0, Math.PI * 2);
        ctx.stroke();
      }
      drawPixelText(ctx, labEffectText, cx, cy - 22, '#7dd3fc', 1, 'center', '#082f49');
    } else if (labEffectKind === 'gene' && jetson) {
      const cx = (jetson.x + jetson.w / 2) * 16;
      const cy = jetson.y * 16 + 6;
      for (let i = 0; i < 6; i++) {
        const ang = progress * 10 + (i * Math.PI) / 3;
        const r = 7 + progress * 22;
        ctx.fillStyle = i % 2 === 0 ? '#f472b6' : '#38bdf8';
        ctx.fillRect(Math.round(cx + Math.cos(ang) * r), Math.round(cy - 6 + Math.sin(ang) * 9), 2, 2);
      }
      ctx.strokeStyle = `rgba(244, 114, 182, ${(alpha * 0.85).toFixed(2)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, 5 + progress * 24, 0, Math.PI * 2);
      ctx.stroke();
      drawPixelText(ctx, labEffectText, cx, cy - 22, labEffectColor, 1, 'center', '#500724');
    } else if (prof) {
      const cx = prof.x * 16 + 8;
      const cy = prof.y * 16 + 4;
      for (let i = 0; i < 6; i++) {
        const ang = progress * 8 + (i * Math.PI) / 3;
        const r = 6 + progress * 20;
        ctx.fillStyle = i % 2 === 0 ? '#34d399' : '#fde047';
        ctx.fillRect(Math.round(cx + Math.cos(ang) * r), Math.round(cy - 6 + Math.sin(ang) * 10), 2, 2);
      }
      drawPixelText(ctx, labEffectText, cx, cy - 20, '#34d399', 1, 'center', '#052e16');
    }

    ctx.restore();
    labEffectTimer--;
  }

  // 10. Active UI Station Spotlight Bracket (Synced with Right 4-Tab Lab Panel)
  if (highlightedLabPropId) {
    const activeProp = LAB_PROPS.find((p) => p.id === highlightedLabPropId);
    if (activeProp) {
      const px = activeProp.x * 16;
      const py = activeProp.y * 16;
      const pw = activeProp.w * 16;
      const ph = activeProp.h * 16;
      const pulse = 0.55 + Math.sin(animTick * 0.14) * 0.35;

      ctx.save();
      ctx.strokeStyle = `rgba(20, 184, 166, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(px - 1.5, py - 1.5, pw + 3, ph + 3);

      // Crisp golden corner brackets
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

      // Bouncing golden arrow above active station
      const arrowX = Math.floor(px + pw / 2);
      const arrowY = Math.floor(Math.max(10, py - 6) + Math.sin(animTick * 0.18) * 1.8);
      ctx.fillStyle = '#0d2b26';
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

/**
 * Architectural frame colour surrounding the 15x17 Research Lab canvas.
 */
export const LAB_FRAME_BG = C_INK;
