import type { Dir } from './types';
import { TILE_SIZE, drawPixelMatrix } from './sprites';
import { drawNpcCharacterOverworld } from './npcCharacterSprites';
import { drawPixelText } from './devScene';
import type { PokemonPMDAnimator } from './pokemonPMDAnimator';

export const RECEPTION_COLS = 15;
export const RECEPTION_ROWS = 16;
export const RECEPTION_SPAWN: { x: number; y: number; dir: Dir } = { x: 7, y: 14, dir: 'up' };

// Architectural Palette — HGSS / Platinum Poké Center HQ
const C_INK = '#1b1f2b';
const C_DOME_DARK = '#2b090e';
const C_RED_DEEP = '#9e1924';
const C_RED = '#d92332';
const C_RED_BRIGHT = '#ef233c';
const C_ROSE_LIT = '#ffd6da';
const C_WALL_WHITE = '#f8fafc';
const C_WALL_CHAMFER = '#cbd5e1';
const C_PLINTH = '#64748b';
const C_FLOOR_A = '#f8fafc';
const C_FLOOR_B = '#f1f5f9';
const C_GROUT = '#dce4ee';
const C_SKY_DOOR = '#2994d8';
const C_SKY_GLASS = '#38bdf8';
const C_SKY_LIT = '#bae6fd';
const C_SKY_SOFT = '#e0f2fe';
const C_WARM_WINDOW = '#fef08a';
const C_TEAK_DARK = '#78350f';
const C_BIRCH = '#fde68a';
const C_STEEL_DARK = '#0f172a';
const C_STEEL = '#334155';
const C_GREEN = '#10b981';
const C_GREEN_LIT = '#34d399';

export const RECEPTION_FRAME_BG = C_INK;

export interface ReceptionPropTarget {
  type: 'event' | 'note' | 'place' | 'url';
  name?: string;
  text?: string;
  id?: string;
  href?: string;
  cta?: string;
}

export interface ReceptionProp {
  id: string;
  kind: 'prop' | 'npc' | 'exit';
  x: number;
  y: number;
  w: number;
  h: number;
  target: ReceptionPropTarget;
  label: string;
  style: string;
  labelLift?: number;
  hint?: string;
  hideLabel?: boolean;
  door?: { x: number; y: number };
}

export const RECEPTION_PROPS: ReceptionProp[] = [
  {
    id: 'directory-board',
    kind: 'prop',
    x: 2,
    y: 0,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'directory-board' },
    label: 'Town Board',
    style: 'directory-board',
    labelLift: -0.95,
    hint: 'Read the Pokémon Town Directory 🗺️',
  },
  {
    id: 'mira',
    kind: 'npc',
    x: 6,
    y: 3,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'mira' },
    label: 'Nurse Mira',
    style: 'mira',
    labelLift: 1.15,
    hint: 'Talk to Nurse Mira (Heal & Care) 👩‍⚕️',
  },
  {
    id: 'chansey',
    kind: 'npc',
    x: 8,
    y: 3,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'chansey' },
    label: 'Chansey · Medical Asst',
    style: 'chansey',
    hideLabel: true,
    hint: 'Greet Chansey & Lucky Egg Care 🥚',
  },
  {
    id: 'healing-machine',
    kind: 'prop',
    x: 10,
    y: 2,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'healing-machine' },
    label: 'Heal Station',
    style: 'healing-machine',
    labelLift: 0.35,
    hint: 'Restore 100% Party HP & Poké Ball Refill 💖',
  },
  {
    id: 'partner-pod',
    kind: 'prop',
    x: 1,
    y: 4,
    w: 2,
    h: 1,
    target: { type: 'event', name: 'partner-pod' },
    label: 'Move & Partner Pod',
    style: 'partner-pod',
    labelLift: 0.45,
    hint: 'Arrange Partner & Move Relearner Desk 🐾',
  },
  {
    id: 'pc-terminal',
    kind: 'prop',
    x: 13,
    y: 5,
    w: 1,
    h: 2,
    target: { type: 'event', name: 'pc-terminal' },
    label: "Bill's PC",
    style: 'pc-terminal',
    labelLift: 0.35,
    hint: "Open Bill's PC Storage Box (60 Slots) 🖥️",
  },
  {
    id: 'warp-globe',
    kind: 'prop',
    x: 1,
    y: 7,
    w: 2,
    h: 1,
    target: { type: 'event', name: 'warp-globe' },
    label: 'Holo Globe',
    style: 'warp-globe',
    labelLift: 0.55,
    hint: 'Fast-Travel Map & Hall of Fame 🌐',
  },
  {
    id: 'triage-scanner',
    kind: 'prop',
    x: 13,
    y: 9,
    w: 1,
    h: 2,
    target: { type: 'event', name: 'triage-scanner' },
    label: 'Party Scanner',
    style: 'triage-scanner',
    labelLift: 0.35,
    hint: 'Diagnose Party HP, Friendship & Status 🩺',
  },
  {
    id: 'waiting-couch',
    kind: 'prop',
    x: 1,
    y: 10,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'waiting-couch' },
    label: 'Trainer Lounge',
    style: 'waiting-couch',
    labelLift: 0.35,
    hint: 'Rest on the Lounge Couch & Lucky Egg 🛋️',
  },
  {
    id: 'lounge-trainer',
    kind: 'npc',
    x: 10,
    y: 12,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'lounge-trainer' },
    label: 'Backpacker Ken',
    style: 'npc',
    hideLabel: true,
    hint: 'Chat with Backpacker Ken about PC Box, STAB Moves & Egg Care! 🎒',
  },
  {
    id: 'latias-medic',
    kind: 'npc',
    x: 12,
    y: 12,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'latias-medic' },
    label: 'Latias · Recovery Guardian',
    style: 'latias-medic',
    labelLift: 1.15,
    hint: 'Greet Latias for a Mist Recovery Blessing! 💖',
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

// Collision matrix (0 = walkable, 1 = blocked) — 15 cols x 16 rows
export const RECEPTION_COLLISION = new Uint8Array(RECEPTION_COLS * RECEPTION_ROWS).fill(0);
const cIdx = (x: number, y: number) => y * RECEPTION_COLS + x;

function markReceptionSolid(x: number, y: number, w: number, h: number) {
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) {
      const tx = x + dx;
      const ty = y + dy;
      if (tx >= 0 && tx < RECEPTION_COLS && ty >= 0 && ty < RECEPTION_ROWS) {
        RECEPTION_COLLISION[cIdx(tx, ty)] = 1;
      }
    }
  }
}

for (let x = 0; x < RECEPTION_COLS; x++) {
  RECEPTION_COLLISION[cIdx(x, 0)] = 1;
  RECEPTION_COLLISION[cIdx(x, 1)] = 1;
  RECEPTION_COLLISION[cIdx(x, RECEPTION_ROWS - 1)] = 1;
}
for (let y = 0; y < RECEPTION_ROWS; y++) {
  RECEPTION_COLLISION[cIdx(0, y)] = 1;
  RECEPTION_COLLISION[cIdx(RECEPTION_COLS - 1, y)] = 1;
}

RECEPTION_COLLISION[cIdx(7, RECEPTION_ROWS - 1)] = 0;

// Solid Medical & Reception Stations
markReceptionSolid(5, 4, 5, 2);   // Curved Pearl & Crimson Reception Counter
markReceptionSolid(5, 3, 5, 1);   // Behind counter bay (Nurse Mira & Chansey)
markReceptionSolid(10, 2, 3, 2);  // 6-Slot Poké Ball Healing Station
markReceptionSolid(1, 4, 2, 1);   // Move & Partner Care Pod
markReceptionSolid(13, 5, 1, 2);  // Bill's PC Terminal
markReceptionSolid(1, 7, 2, 1);   // Holographic 13-Zone Town Globe
markReceptionSolid(13, 9, 1, 2);  // Party Vitality Scanner Booth
markReceptionSolid(1, 10, 3, 2);  // Plush Crimson Visitor Lounge & Coffee Table
markReceptionSolid(13, 2, 1, 1);  // North-East Palm Planter
markReceptionSolid(1, 13, 1, 1);  // South-West Palm Planter
markReceptionSolid(13, 13, 1, 1); // South-East Palm Planter
markReceptionSolid(10, 12, 1, 1); // Backpacker Ken
markReceptionSolid(12, 12, 1, 1); // Animated PMD Latias Recovery Guardian

function drawPokeballMedicalCrest(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.fillStyle = C_INK;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C_RED_BRIGHT;
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = C_WALL_WHITE;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = C_INK;
  ctx.fillRect(cx - r, cy - 1, r * 2, 2);
  ctx.fillStyle = C_WALL_WHITE;
  ctx.fillRect(cx - 2, cy - 2, 4, 4);
  ctx.fillStyle = C_ROSE_LIT;
  ctx.fillRect(cx - 1, cy - 1, 2, 2);
}

function drawPottedPalm(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
  ctx.fillRect(x + 3, y + 13, 10, 3);
  // Sleek Poké Center Pearl Ceramic Pot w/ Crimson Trim Band
  ctx.fillStyle = C_INK;
  ctx.fillRect(x + 3, y + 6, 10, 9);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x + 4, y + 7, 8, 7);
  ctx.fillStyle = C_RED_BRIGHT;
  ctx.fillRect(x + 4, y + 9, 8, 2);
  // Layered Emerald Palm Fronds
  ctx.fillStyle = '#14532d';
  ctx.fillRect(x + 2, y + 1, 12, 5);
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(x + 3, y - 2, 10, 6);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(x + 5, y - 3, 6, 3);
  ctx.fillRect(x + 1, y + 2, 3, 2);
  ctx.fillRect(x + 12, y + 2, 3, 2);
}

/**
 * Procedural static background renderer for Upgraded HGSS/DS Poké Center HQ
 */
export function createReceptionBackgroundCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = RECEPTION_COLS * TILE_SIZE;
  canvas.height = RECEPTION_ROWS * TILE_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.imageSmoothingEnabled = false;
  const midX = Math.floor(canvas.width / 2);

  // 1. Polished Pearl-Ceramic Composite Lobby Floor + Rose-Crimson Center Runner
  for (let y = 2; y < RECEPTION_ROWS - 1; y++) {
    for (let x = 1; x < RECEPTION_COLS - 1; x++) {
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;
      const isAlt = (x + y) % 2 === 0;
      const inRunner = x >= 6 && x <= 8;

      if (inRunner) {
        ctx.fillStyle = isAlt ? '#fff5f6' : '#ffe4e6';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        if (x === 6) {
          ctx.fillStyle = C_RED_BRIGHT;
          ctx.fillRect(px, py, 2, TILE_SIZE);
          ctx.fillStyle = C_SKY_GLASS;
          ctx.fillRect(px + 3, py, 1, TILE_SIZE);
        }
        if (x === 8) {
          ctx.fillStyle = C_RED_BRIGHT;
          ctx.fillRect(px + 14, py, 2, TILE_SIZE);
          ctx.fillStyle = C_SKY_GLASS;
          ctx.fillRect(px + 12, py, 1, TILE_SIZE);
        }
      } else {
        ctx.fillStyle = isAlt ? C_FLOOR_A : C_FLOOR_B;
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(px, py, 15, 1);
        ctx.fillRect(px, py, 1, 15);
        ctx.fillStyle = C_GROUT;
        ctx.fillRect(px, py + 15, TILE_SIZE, 1);
        ctx.fillRect(px + 15, py, 1, TILE_SIZE);
      }
    }
  }

  // Ambient 2.5D Wall Occlusion Shadows along perimeter
  ctx.fillStyle = 'rgba(15, 23, 42, 0.1)';
  ctx.fillRect(16, 32, (RECEPTION_COLS - 2) * TILE_SIZE, 4);
  ctx.fillRect(16, 32, 3, (RECEPTION_ROWS - 3) * TILE_SIZE);
  ctx.fillRect((RECEPTION_COLS - 1) * TILE_SIZE - 3, 32, 3, (RECEPTION_ROWS - 3) * TILE_SIZE);
  ctx.fillRect(16, (RECEPTION_ROWS - 1) * TILE_SIZE - 3, (RECEPTION_COLS - 2) * TILE_SIZE, 3);

  // Soft Radial Sunlit Window Glows (replaces old hard yellow rectangle glitch!)
  for (const gx of [24, canvas.width - 24]) {
    const wg = ctx.createRadialGradient(gx, 34, 2, gx, 42, 24);
    wg.addColorStop(0, 'rgba(254, 240, 138, 0.24)');
    wg.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.arc(gx, 42, 24, 0, Math.PI * 2);
    ctx.fill();
  }

  const skylightWash = ctx.createLinearGradient(0, 32, 0, 96);
  skylightWash.addColorStop(0, 'rgba(56, 189, 248, 0.14)');
  skylightWash.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = skylightWash;
  ctx.fillRect(midX - 42, 32, 84, 64);

  // 2. DEDICATED FUNCTIONAL ZONE FLOOR PADS (gives structure & depth to the whole lobby!)
  // Zone A (Upper-Left): Sky-Blue Medical Move & Partner Care Bay Pad (x: 1..3, y: 3..5)
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(18, 52, 42, 34);
  ctx.strokeStyle = '#7dd3fc';
  ctx.lineWidth = 1;
  ctx.strokeRect(18.5, 52.5, 41, 33);

  // Zone B (Mid-Left): Holo-Warp Octagonal Tech Pad (x: 1..2, y: 6..8)
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(18, 106, 36, 26);
  ctx.strokeStyle = '#38bdf8';
  ctx.strokeRect(18.5, 106.5, 35, 25);

  // Zone C (Upper-Right): Healing Machine Crimson-Pearl Recovery Bay Pad (x: 10..12, y: 2..4)
  ctx.fillStyle = '#ffe4e6';
  ctx.fillRect(10 * TILE_SIZE - 2, 2 * TILE_SIZE, 3 * TILE_SIZE + 4, 2 * TILE_SIZE + 8);
  ctx.strokeStyle = '#fb7185';
  ctx.strokeRect(10 * TILE_SIZE - 1.5, 2 * TILE_SIZE + 0.5, 3 * TILE_SIZE + 3, 2 * TILE_SIZE + 7);

  // Zone D (Mid-Right): Bill's PC & Party Scanner Slate-Blue Tech Mats
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(12 * TILE_SIZE + 4, 5 * TILE_SIZE - 2, 28, 36);
  ctx.strokeStyle = '#38bdf8';
  ctx.strokeRect(12 * TILE_SIZE + 4.5, 5 * TILE_SIZE - 1.5, 27, 35);

  ctx.fillStyle = '#dcfce7';
  ctx.fillRect(12 * TILE_SIZE + 4, 9 * TILE_SIZE - 2, 28, 36);
  ctx.strokeStyle = '#34d399';
  ctx.strokeRect(12 * TILE_SIZE + 4.5, 9 * TILE_SIZE - 1.5, 27, 35);

  // Zone E (Bottom-Left): Cozy Rose-Cream Woven Waiting Lounge Carpet (x: 1..3, y: 10..12)
  const lrX = 1 * TILE_SIZE - 1;
  const lrY = 10 * TILE_SIZE - 2;
  const lrW = 3 * TILE_SIZE + 6;
  const lrH = 2 * TILE_SIZE + 12;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.1)';
  ctx.fillRect(lrX + 2, lrY + 2, lrW, lrH);
  ctx.fillStyle = '#be123c';
  ctx.fillRect(lrX, lrY, lrW, lrH);
  ctx.fillStyle = '#ffe4e6';
  ctx.fillRect(lrX + 2, lrY + 2, lrW - 4, lrH - 4);
  ctx.strokeStyle = '#fb7185';
  ctx.strokeRect(lrX + 3.5, lrY + 3.5, lrW - 7, lrH - 7);

  // Zone F (Bottom-Right): Recovery Guardian & Visitor Corner Carpet (x: 10..12, y: 11..13)
  const rrX = 10 * TILE_SIZE - 4;
  const rrY = 11 * TILE_SIZE + 2;
  const rrW = 3 * TILE_SIZE + 8;
  const rrH = 2 * TILE_SIZE + 6;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.1)';
  ctx.fillRect(rrX + 2, rrY + 2, rrW, rrH);
  ctx.fillStyle = '#be123c';
  ctx.fillRect(rrX, rrY, rrW, rrH);
  ctx.fillStyle = '#fff1f2';
  ctx.fillRect(rrX + 2, rrY + 2, rrW - 4, rrH - 4);
  ctx.strokeStyle = '#fda4af';
  ctx.strokeRect(rrX + 3.5, rrY + 3.5, rrW - 7, rrH - 7);

  // Automatic Sliding Doorway Floor Sensor Strip (cols 6..8, row 14)
  ctx.fillStyle = 'rgba(41, 148, 216, 0.18)';
  ctx.fillRect(6 * TILE_SIZE + 8, 14 * TILE_SIZE + 8, 3 * TILE_SIZE - 16, 6);
  ctx.fillStyle = C_SKY_GLASS;
  ctx.fillRect(6 * TILE_SIZE + 12, 14 * TILE_SIZE + 13, 3 * TILE_SIZE - 24, 1);

  // 3. Central Grand Glossy Pokéball Medallion Carpet (y: 7..12)
  const cx = 7.5 * TILE_SIZE;
  const cy = 9.5 * TILE_SIZE;
  const carpetR = 36;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.1)';
  ctx.beginPath();
  ctx.arc(cx, cy + 2, carpetR + 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx, cy, carpetR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = C_WALL_CHAMFER;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = C_RED_BRIGHT;
  ctx.beginPath();
  ctx.arc(cx, cy, carpetR, Math.PI, 0);
  ctx.fill();
  // Subtle glossy highlight arc on crimson top half
  ctx.strokeStyle = 'rgba(255, 214, 218, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, carpetR - 5, Math.PI + 0.35, -0.35);
  ctx.stroke();
  ctx.fillStyle = C_INK;
  ctx.fillRect(cx - carpetR, cy - 3, carpetR * 2, 6);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx, cy, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = C_INK;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = C_WALL_CHAMFER;
  ctx.lineWidth = 1;
  ctx.stroke();

  // 4. Exterior-Matched North Wall: Vermilion Crown, Pearl Wall & Red/Blue Waist Stripes
  ctx.fillStyle = C_DOME_DARK;
  ctx.fillRect(0, 0, canvas.width, 6);
  ctx.fillStyle = C_RED;
  ctx.fillRect(16, 1, canvas.width - 32, 4);
  ctx.fillStyle = C_ROSE_LIT;
  ctx.fillRect(16, 1, canvas.width - 32, 1);

  ctx.fillStyle = C_INK;
  ctx.fillRect(midX - 36, 1, 72, 5);
  ctx.fillStyle = C_SKY_GLASS;
  ctx.fillRect(midX - 35, 2, 70, 3);
  ctx.fillStyle = C_SKY_SOFT;
  ctx.fillRect(midX - 32, 2, 64, 1);

  ctx.fillStyle = C_WALL_WHITE;
  ctx.fillRect(16, 6, canvas.width - 32, 21);
  ctx.fillStyle = C_RED_BRIGHT;
  ctx.fillRect(16, 8, canvas.width - 32, 2);
  ctx.fillStyle = C_SKY_GLASS;
  ctx.fillRect(16, 25, canvas.width - 32, 2);
  ctx.fillStyle = C_PLINTH;
  ctx.fillRect(16, 27, canvas.width - 32, 4);
  ctx.fillStyle = C_INK;
  ctx.fillRect(16, 31, canvas.width - 32, 1);

  for (const wx of [18, canvas.width - 30]) {
    ctx.fillStyle = C_INK;
    ctx.fillRect(wx, 10, 12, 15);
    ctx.fillStyle = C_WALL_CHAMFER;
    ctx.fillRect(wx + 1, 11, 10, 13);
    ctx.fillStyle = C_WARM_WINDOW;
    ctx.fillRect(wx + 2, 12, 8, 11);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(wx + 3, 13, 2, 4);
  }

  const archW = 76;
  const archX = midX - archW / 2;
  ctx.fillStyle = C_INK;
  ctx.fillRect(archX - 1, 5, archW + 2, 25);
  ctx.fillStyle = C_WALL_WHITE;
  ctx.fillRect(archX, 6, archW, 23);
  ctx.fillStyle = C_STEEL_DARK;
  ctx.fillRect(archX + 8, 12, archW - 16, 15);
  ctx.fillStyle = C_SKY_GLASS;
  ctx.fillRect(archX + 8, 12, archW - 16, 1);
  drawPokeballMedicalCrest(ctx, midX, 8, 5);

  // 5. Cutaway Side Walls & Automatic Sky-Blue Sliding Entrance Doors
  ctx.fillStyle = C_INK;
  ctx.fillRect(0, 0, TILE_SIZE, canvas.height);
  ctx.fillRect(canvas.width - TILE_SIZE, 0, TILE_SIZE, canvas.height);
  ctx.fillStyle = C_RED_DEEP;
  ctx.fillRect(2, 2, 11, canvas.height - 4);
  ctx.fillRect(canvas.width - 13, 2, 11, canvas.height - 4);
  ctx.fillStyle = C_WALL_CHAMFER;
  ctx.fillRect(13, 16, 2, canvas.height - 30);
  ctx.fillRect(canvas.width - 15, 16, 2, canvas.height - 30);
  ctx.fillStyle = C_RED_BRIGHT;
  ctx.fillRect(15, 32, 1, canvas.height - 48);
  ctx.fillRect(canvas.width - 16, 32, 1, canvas.height - 48);

  const bottomY = (RECEPTION_ROWS - 1) * TILE_SIZE;
  ctx.fillStyle = C_INK;
  ctx.fillRect(0, bottomY, canvas.width, TILE_SIZE);
  ctx.fillStyle = C_RED_DEEP;
  ctx.fillRect(2, bottomY + 2, canvas.width - 4, 12);
  ctx.fillStyle = C_WALL_CHAMFER;
  ctx.fillRect(15, bottomY, canvas.width - 30, 2);

  const doorX = 6 * TILE_SIZE + 6;
  const doorW = 3 * TILE_SIZE - 12;
  ctx.fillStyle = C_SKY_DOOR;
  ctx.fillRect(doorX, bottomY + 1, doorW, 14);
  ctx.fillStyle = C_SKY_LIT;
  ctx.fillRect(doorX + 2, bottomY + 2, doorW / 2 - 3, 12);
  ctx.fillRect(midX + 1, bottomY + 2, doorW / 2 - 3, 12);
  ctx.fillStyle = C_RED_BRIGHT;
  ctx.fillRect(midX - 16, bottomY + 4, 32, 9);
  drawPixelText(ctx, 'WELCOME', midX, bottomY + 6, '#ffffff', 1, 'center', '#7f1d1d');

  // 6. Town Directory Digital Kiosk Board on North-West Wall (x: 2..4, y: 0..1)
  const dirX = 2 * TILE_SIZE + 2;
  const dirW = 3 * TILE_SIZE - 4;
  ctx.fillStyle = C_INK;
  ctx.fillRect(dirX - 1, 7, dirW + 2, 22);
  ctx.fillStyle = C_STEEL;
  ctx.fillRect(dirX, 8, dirW, 20);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(dirX + 2, 10, dirW - 4, 16);
  ctx.fillStyle = C_RED_BRIGHT;
  ctx.fillRect(dirX + 2, 10, dirW - 4, 7);
  drawPixelText(ctx, 'MAP 13', dirX + dirW / 2, 11, '#ffffff', 1, 'center', '#7f1d1d');
  // Mini pixel route map nodes
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(dirX + 6, 19, dirW - 12, 2);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(dirX + 8, 18, 3, 4);
  ctx.fillStyle = '#10b981';
  ctx.fillRect(dirX + 20, 18, 3, 4);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(dirX + 32, 18, 3, 4);

  // 7. UPGRADED! Authentic DS Poké Center Curved Pearl & Crimson Reception Counter (x: 5..9, y: 4..5)
  const cX = 5 * TILE_SIZE;
  const cY = 4 * TILE_SIZE;
  const cW = 5 * TILE_SIZE;
  const cH = 2 * TILE_SIZE;

  // Soft crimson LED underglow & shadow
  ctx.fillStyle = 'rgba(239, 35, 60, 0.16)';
  ctx.fillRect(cX + 2, cY + cH, cW - 4, 5);
  // Pearl-White Curved Clinical Counter Apron
  ctx.fillStyle = C_WALL_WHITE;
  ctx.beginPath();
  ctx.roundRect(cX, cY + 9, cW, cH - 9, [6, 6, 5, 5]);
  ctx.fill();
  ctx.strokeStyle = C_PLINTH;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Horizontal crimson clinical accent band along apron
  ctx.fillStyle = '#ffe4e6';
  ctx.fillRect(cX + 2, cY + 14, cW - 4, 13);
  ctx.fillStyle = C_RED_BRIGHT;
  ctx.fillRect(cX + 2, cY + cH - 4, cW - 4, 3);
  // Glossy Crimson-Red DS Countertop Lip w/ Rose Specular Highlight
  ctx.fillStyle = C_RED_DEEP;
  ctx.beginPath();
  ctx.roundRect(cX - 2, cY + 4, cW + 4, 10, [6, 6, 2, 2]);
  ctx.fill();
  ctx.fillStyle = C_RED_BRIGHT;
  ctx.beginPath();
  ctx.roundRect(cX - 1, cY + 5, cW + 2, 7, [5, 5, 2, 2]);
  ctx.fill();
  ctx.fillStyle = C_ROSE_LIT;
  ctx.fillRect(cX + 4, cY + 6, cW - 8, 1.5);
  // Medical Cross Reception Medallion (100% unobstructed now!)
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cX + cW / 2, cY + 21, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = C_RED_BRIGHT;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = C_RED_BRIGHT;
  ctx.fillRect(cX + cW / 2 - 4, cY + 19, 8, 4);
  ctx.fillRect(cX + cW / 2 - 2, cY + 17, 4, 8);

  // 8. 6-Slot Poké Ball Healing Station Alcove (x: 10..12, y: 2..3)
  const hmX = 10 * TILE_SIZE;
  const hmY = 2 * TILE_SIZE;
  const hmW = 3 * TILE_SIZE;
  const hmH = 2 * TILE_SIZE;

  ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
  ctx.fillRect(hmX + 2, hmY + hmH - 1, hmW - 4, 4);
  ctx.fillStyle = C_WALL_WHITE;
  ctx.fillRect(hmX, hmY, hmW, hmH);
  ctx.strokeStyle = C_PLINTH;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(hmX, hmY, hmW, hmH);
  ctx.fillStyle = C_RED_BRIGHT;
  ctx.fillRect(hmX, hmY, hmW, 8);
  drawPixelText(ctx, 'HEAL CENTER', hmX + 24, hmY + 2, '#ffffff', 1, 'center', '#7f1d1d');

  for (const sy of [hmY + 14, hmY + 24]) {
    for (const sx of [hmX + 9, hmX + 24, hmX + 39]) {
      ctx.fillStyle = C_STEEL_DARK;
      ctx.beginPath();
      ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 9. UPGRADED! Move Relearner & Partner Care Pod (x: 1..2, y: 4)
  const ppX = 1 * TILE_SIZE;
  const ppY = 4 * TILE_SIZE - 4;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
  ctx.fillRect(ppX + 2, ppY + 18, 28, 3);
  ctx.fillStyle = C_STEEL_DARK;
  ctx.fillRect(ppX + 1, ppY, 30, 19);
  ctx.fillStyle = C_WALL_WHITE;
  ctx.fillRect(ppX + 2, ppY + 1, 28, 17);
  ctx.fillStyle = C_SKY_GLASS;
  ctx.fillRect(ppX + 3, ppY + 2, 26, 3);
  ctx.fillStyle = '#0c1f38';
  ctx.fillRect(ppX + 5, ppY + 6, 22, 10);

  // 10. UPGRADED! Iconic Blue & Silver Bill's PC Storage Kiosk (x: 13, y: 5..6)
  const pcX = 13 * TILE_SIZE;
  const pcY = 5 * TILE_SIZE;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
  ctx.fillRect(pcX + 1, pcY + 30, 14, 3);
  ctx.fillStyle = C_STEEL_DARK;
  ctx.fillRect(pcX, pcY + 1, TILE_SIZE, 30);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(pcX + 1, pcY + 14, TILE_SIZE - 2, 16);
  ctx.fillStyle = '#0284c7'; // Signature Bill's PC blue casing
  ctx.fillRect(pcX + 1, pcY + 2, TILE_SIZE - 2, 12);
  ctx.fillStyle = '#94a3b8'; // Keyboard ledge & Poké Ball slot
  ctx.fillRect(pcX + 2, pcY + 16, 12, 4);
  ctx.fillStyle = C_RED_BRIGHT;
  ctx.fillRect(pcX + 6, pcY + 22, 4, 4);

  // 11. Holographic 13-Zone Town Globe Pedestal (x: 1..2, y: 7)
  const wgX = 1 * TILE_SIZE;
  const wgY = 7 * TILE_SIZE;
  ctx.fillStyle = C_STEEL;
  ctx.beginPath();
  ctx.roundRect(wgX + 4, wgY + 5, 2 * TILE_SIZE - 8, 9, 3);
  ctx.fill();
  ctx.strokeStyle = C_SKY_GLASS;
  ctx.lineWidth = 1;
  ctx.stroke();

  // 12. Party Vitality Scanner Booth (x: 13, y: 9..10)
  const trX = 13 * TILE_SIZE;
  const trY = 9 * TILE_SIZE;
  ctx.fillStyle = C_STEEL_DARK;
  ctx.fillRect(trX + 1, trY + 2, 14, 28);
  ctx.strokeStyle = C_GREEN;
  ctx.lineWidth = 1;
  ctx.strokeRect(trX + 1, trY + 2, 14, 28);
  ctx.fillStyle = '#064e3b';
  ctx.fillRect(trX + 3, trY + 5, 10, 10);

  // 13. Plush Crimson Waiting Lounge Couch & Birch Coffee Table (x: 1..3, y: 10..11)
  const sofaX = 1 * TILE_SIZE;
  const sofaY = 10 * TILE_SIZE;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
  ctx.fillRect(sofaX + 2, sofaY + 30, 3 * TILE_SIZE - 4, 3);
  ctx.fillStyle = C_RED_DEEP;
  ctx.beginPath();
  ctx.roundRect(sofaX, sofaY, 3 * TILE_SIZE, 20, 5);
  ctx.fill();
  ctx.fillStyle = C_RED_BRIGHT;
  ctx.beginPath();
  ctx.roundRect(sofaX + 3, sofaY + 3, 3 * TILE_SIZE - 6, 14, 4);
  ctx.fill();
  ctx.fillStyle = '#fb7185';
  ctx.fillRect(sofaX + 6, sofaY + 4, 10, 2);
  ctx.fillRect(sofaX + 22, sofaY + 4, 10, 2);
  ctx.fillRect(sofaX + 38, sofaY + 4, 4, 2);
  // Birch Coffee Table with Poké-Zine & Herbal Tea Mug
  ctx.fillStyle = C_TEAK_DARK;
  ctx.fillRect(sofaX + 6, sofaY + 23, 3 * TILE_SIZE - 12, 8);
  ctx.fillStyle = C_BIRCH;
  ctx.fillRect(sofaX + 5, sofaY + 22, 3 * TILE_SIZE - 10, 4);
  ctx.fillStyle = C_WALL_WHITE;
  ctx.fillRect(sofaX + 10, sofaY + 22, 8, 5);
  ctx.fillStyle = C_RED_BRIGHT;
  ctx.fillRect(sofaX + 10, sofaY + 22, 8, 1.5);
  ctx.fillStyle = C_SKY_GLASS;
  ctx.fillRect(sofaX + 12, sofaY + 24, 5, 1);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(sofaX + 29, sofaY + 22, 4, 4);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(sofaX + 30, sofaY + 23, 2, 1.5);

  // 14. Upgraded Poké Center Ceramic Potted Palms
  drawPottedPalm(ctx, 13 * TILE_SIZE, 2 * TILE_SIZE);
  drawPottedPalm(ctx, 1 * TILE_SIZE, 13 * TILE_SIZE);
  drawPottedPalm(ctx, 13 * TILE_SIZE, 13 * TILE_SIZE);

  return canvas;
}

// ─────────────────────────────────────────────────────────────────────────────
// Crisp Gen-4 Pixel-Matrix NPCs (Nurse Mira, Chansey, Backpacker Ken)
// ─────────────────────────────────────────────────────────────────────────────
const MIRA_PALETTE: Record<string, string> = {
  K: '#1b1f2b', // crisp dark outline & eyes
  W: '#ffffff', // nurse cap & crisp uniform
  G: '#cbd5e1', // uniform shading
  R: '#ef233c', // nurse red cross & ribbon
  P: '#f472b6', // bright pink hair
  D: '#db2777', // deep magenta hair loops
  S: '#ffd6bd', // warm skin tone
  I: '#e6ae8c', // skin shade
  B: '#fb7185', // rose clinic apron
};

const MIRA_SPRITE_MATRIX: string[] = [
  '.....KKKKKKK.....',
  '....KWWWRWWWK....',
  '...KWWWRRRWWWK...',
  '..KKWWWWWWWWKK...',
  '.KDPPPPPPPPPPDK..',
  'KDDPPKPPPPPKPDDK.',
  'KDDPKSISSSISKDDK.',
  'KDDPKKSSSSSKKDDK.',
  '.KDPKSSKSSKSSPDK.',
  '.KDPKSSSSSSSPDK..',
  '..KKKISSSSSI.KK..',
  '...KWWWWWWWWWK...',
  '..KWWBBBBBBBWWK..',
  '..KWWBWWWRBWWWK..',
  '.KWWBWWWRRRWWBWK.',
  '.KWWBWWWWWWWWBWK.',
  '..KKGGGGGGGGGGK..',
  '...KWWWWWWWWWK...',
  '...KK.......KK...',
];

const CHANSEY_PALETTE: Record<string, string> = {
  K: '#1b1f2b', // outline & eyes
  P: '#f9a8d4', // pastel pink body
  M: '#f472b6', // mid pink shade
  D: '#db2777', // ear-frill tips
  C: '#fce7f3', // belly pouch
  W: '#ffffff', // Lucky Egg
  Y: '#fde047', // Lucky Egg gleam
  R: '#fb7185', // rosy blush
};

const CHANSEY_SPRITE_MATRIX: string[] = [
  '....KKKKKKKK....',
  '..KKPPPPPPPPKK..',
  'KDKPPPPPPPPPPKDK',
  'KMKPPKPPPPKPPKMK',
  '.KKPPRPPPPRPPKK.',
  '.KMPPPPKKPPPPPMK',
  'KMPPPCCCCCCPPPMK',
  'KMPPCWWWWWWCPPMK',
  'KMPPCWWYWWWCPPMK',
  'KMPPCWWWWWWCPPMK',
  '.KMPCCCCCCCCPMK.',
  '.KMMMPPPPPPMMMK.',
  '..KKMMMMMMMMKK..',
  '...KKDKKKKDKK...',
  '....KK....KK....',
];

const KEN_PALETTE: Record<string, string> = {
  K: '#1b1f2b', // outline & eyes
  G: '#15803d', // cap crown
  L: '#4ade80', // cap visor highlight
  T: '#0f766e', // teal hiking backpack
  O: '#ea580c', // adventure orange vest
  C: '#fef3c7', // cream undershirt
  S: '#ffd6bd', // face
  P: '#334155', // hiking pants
  B: '#78350f', // boots
};

const KEN_SPRITE_MATRIX: string[] = [
  '....KKKKKKKK....',
  '...KGGGGGGGGK...',
  '..KLLLLLLLLLLK..',
  '..KSSSSSSSSSSK..',
  '..KSKSSSSSSKSK..',
  '..KSSSSSSSSSSK..',
  '.KTKOOCCCCOOKTK.',
  'KTTKOOCCCCOOKTTK',
  'KTTKOOOOOOOOOKTK',
  '.KKKOOOOOOOOOKK.',
  '...KPPPPPPPPK...',
  '...KPPP..PPPK...',
  '...KBBK..KBBK...',
  '...KKKK..KKKK...',
];

let healEffectTimer = 0;
let healBallCount = 6;
let healBannerText = 'RESTORED! 100% HP';
let latiasBlessingUntil = 0;
let highlightedReceptionPropId: string | null = 'healing-machine';

export type ReceptionSlotStatus = 'healthy' | 'injured' | 'fainted' | 'empty';
export type ReceptionFxKind = 'trade' | 'scan' | 'spa';

let livePartyStates: ReceptionSlotStatus[] = [];
let receptionFxKind: ReceptionFxKind = 'scan';
let receptionFxTimer = 0;
let receptionFxText = '';

export function syncReceptionVisualState(slots: ReceptionSlotStatus[]) {
  livePartyStates = slots.slice(0, 6);
}

export function triggerReceptionStationFx(kind: ReceptionFxKind, label?: string) {
  receptionFxKind = kind;
  receptionFxTimer = 64;
  receptionFxText =
    label ||
    (kind === 'trade' ? 'GTS LINK!' : kind === 'spa' ? 'SOOTHE SPA!' : 'SCAN OK!');
}

export function setHighlightedReceptionStation(propId: string | null) {
  highlightedReceptionPropId = propId;
}

export function triggerHealAnimation(partyCount = 6, bannerText?: string) {
  healEffectTimer = 76;
  healBallCount = Math.max(1, Math.min(6, Math.round(partyCount || 1)));
  healBannerText = bannerText || '100% HP RESTORED!';
}

export function triggerLatiasBlessing(durationMs = 1500) {
  latiasBlessingUntil = Date.now() + durationMs;
}

export function renderReceptionAnimations(
  ctx: CanvasRenderingContext2D,
  frameTick: number,
  pmdAnimator?: PokemonPMDAnimator
) {
  const seqTick = Math.floor(frameTick / 8);

  // 1. Crisp Digimon DS Nurse Mira (npc_char_31 — pink hair & white nurse uniform) at (6, 3)
  const mx = 6 * TILE_SIZE;
  const my = 3 * TILE_SIZE;
  const breathe = Math.round(Math.sin(frameTick * 0.08) * 0.8);
  const miraStep = healEffectTimer > 0 ? Math.floor(frameTick / 10) % 4 : 0;
  const drewMira = drawNpcCharacterOverworld(ctx, 'npc_char_31', 'down', miraStep, mx, my + 1, 1, false);
  if (!drewMira) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.2)';
    ctx.beginPath();
    ctx.ellipse(mx + 8, my + 14.5, 7, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    drawPixelMatrix(ctx, MIRA_SPRITE_MATRIX, MIRA_PALETTE, mx, my - 4 + breathe, 1, false);
  }
  if (healEffectTimer > 0 && seqTick % 2 === 0) {
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(mx + 6, my - 13 + breathe, 2, 2);
    ctx.fillRect(mx + 9, my - 13 + breathe, 2, 2);
    ctx.fillRect(mx + 7, my - 12 + breathe, 3, 2);
  }

  // 2. Crisp Gen-4 Chansey Medical Assistant at (8, 3)
  const cx = 8 * TILE_SIZE;
  const cy = 3 * TILE_SIZE;
  const chanseyBob = Math.round(Math.sin(frameTick * 0.1) * 1.0);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.2)';
  ctx.beginPath();
  ctx.ellipse(cx + 8, cy + 14.5, 7.5, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  drawPixelMatrix(ctx, CHANSEY_SPRITE_MATRIX, CHANSEY_PALETTE, cx, cy + chanseyBob, 1, false);
  if (healEffectTimer > 0) {
    ctx.fillStyle = seqTick % 2 === 0 ? '#fde047' : C_SKY_GLASS;
    ctx.beginPath();
    ctx.arc(cx + 8, cy - 3 + chanseyBob, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Crisp Digimon DS Backpacker Ken (npc_char_13 — Field Ranger) at (10, 12) facing Latias
  const bx = 10 * TILE_SIZE;
  const by = 12 * TILE_SIZE;
  const bBob = Math.round(Math.sin(frameTick * 0.075 + 2.1) * 0.7);
  const drewKen = drawNpcCharacterOverworld(ctx, 'npc_char_13', 'right', 0, bx, by, 1, false);
  if (!drewKen) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.2)';
    ctx.beginPath();
    ctx.ellipse(bx + 8, by + 14, 6.5, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    drawPixelMatrix(ctx, KEN_SPRITE_MATRIX, KEN_PALETTE, bx, by + 1 + bBob, 1, false);
  }
  // Subtle floating heart indicator cleanly above Ken's head
  if (seqTick % 32 < 6) {
    const bbY = by - 14 + Math.round(Math.sin(frameTick * 0.14) * 1.2);
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(bx + 6, bbY, 2, 2);
    ctx.fillRect(bx + 9, bbY, 2, 2);
    ctx.fillRect(bx + 7, bbY + 1, 3, 2);
  }

  // 4. NEW! Animated PMD Latias · Poké Center Recovery Guardian at (12, 12)
  const ltCx = 12 * TILE_SIZE + 8;
  const ltCy = 12 * TILE_SIZE + 8;
  const isLatiasBlessing = Date.now() < latiasBlessingUntil || healEffectTimer > 0;
  const latiasHover = Math.sin(frameTick * 0.1) * 1.6;
  const ringAlpha = 0.4 + 0.35 * Math.sin(frameTick * 0.12);
  ctx.save();
  ctx.fillStyle = 'rgba(244, 63, 94, 0.16)';
  ctx.beginPath();
  ctx.ellipse(ltCx, ltCy + 6, 10, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = isLatiasBlessing ? '#fde047' : `rgba(244, 114, 182, ${ringAlpha})`;
  ctx.lineWidth = isLatiasBlessing ? 1.8 : 1.1;
  ctx.beginPath();
  ctx.ellipse(ltCx, ltCy + 6, 9, 3.6, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  const latiasAction = isLatiasBlessing ? 'shoot' : 'idle';
  const drewLatias = pmdAnimator?.draw(ctx, 'latias', latiasAction, 'down', ltCx, ltCy + latiasHover, frameTick, 0.62);
  if (!drewLatias) {
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(ltCx, ltCy - 2 + latiasHover, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (isLatiasBlessing) {
    const r = 4 + ((frameTick * 1.1) % 10);
    ctx.save();
    ctx.strokeStyle = '#fda4af';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(ltCx, ltCy - 2, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else if (Math.floor(frameTick / 20) % 2 === 0) {
    ctx.fillStyle = '#f9a8d4';
    ctx.fillRect(ltCx - 8, ltCy - 10 + Math.round(latiasHover), 2, 2);
  }

  // 5. Healing Machine 6-Pokéball Light Sequencer at (10..12, 2..3)
  const hmX = 10 * TILE_SIZE;
  const hmY = 2 * TILE_SIZE;
  const isHealBurst = healEffectTimer > 0;
  const elapsedHeal = 76 - healEffectTimer;
  const litBurstSlots = isHealBurst ? Math.min(healBallCount, Math.floor(elapsedHeal / 6) + 1) : 0;
  const isFinalChime = isHealBurst && elapsedHeal >= 38;
  const activeSlot = seqTick % 8;

  const slotCoords = [
    { x: hmX + 9, y: hmY + 14 },
    { x: hmX + 24, y: hmY + 14 },
    { x: hmX + 39, y: hmY + 14 },
    { x: hmX + 9, y: hmY + 24 },
    { x: hmX + 24, y: hmY + 24 },
    { x: hmX + 39, y: hmY + 24 },
  ];

  const pulseSlow = Math.floor(Date.now() / 340) % 2 === 0;
  slotCoords.forEach((slot, i) => {
    const liveStatus = !isHealBurst && livePartyStates.length > 0 ? livePartyStates[i] ?? 'empty' : null;
    if (liveStatus) {
      if (liveStatus === 'empty') {
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.arc(slot.x, slot.y, 4, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.arc(slot.x, slot.y, 4, 0, Math.PI);
        ctx.fill();
        ctx.fillStyle = C_STEEL;
        ctx.beginPath();
        ctx.arc(slot.x, slot.y, 1.5, 0, Math.PI * 2);
        ctx.fill();
        return;
      }
      const isFainted = liveStatus === 'fainted';
      const isInjured = liveStatus === 'injured';
      ctx.fillStyle = isFainted ? '#64748b' : isInjured ? '#f59e0b' : C_RED_BRIGHT;
      ctx.beginPath();
      ctx.arc(slot.x, slot.y, 4, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = isFainted ? '#cbd5e1' : isInjured ? '#fef3c7' : '#ffffff';
      ctx.beginPath();
      ctx.arc(slot.x, slot.y, 4, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = isFainted ? (pulseSlow ? '#ef4444' : '#334155') : isInjured ? '#fde047' : C_SKY_GLASS;
      ctx.beginPath();
      ctx.arc(slot.x, slot.y, 1.6, 0, Math.PI * 2);
      ctx.fill();
      if (!isFainted || pulseSlow) {
        ctx.fillStyle = isFainted
          ? 'rgba(239, 68, 68, 0.35)'
          : isInjured
            ? pulseSlow
              ? 'rgba(245, 158, 11, 0.48)'
              : 'rgba(250, 204, 21, 0.2)'
            : i === activeSlot
              ? 'rgba(56, 189, 248, 0.45)'
              : 'rgba(34, 197, 94, 0.25)';
        ctx.beginPath();
        ctx.arc(slot.x, slot.y, i === activeSlot || isInjured ? 6.8 : 5.6, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    const isLit = isHealBurst
      ? i < litBurstSlots
      : i <= activeSlot && activeSlot < 6;
    const isGoldenPulse = isHealBurst && i < litBurstSlots && (isFinalChime ? seqTick % 2 === 0 : true);
    ctx.fillStyle = isLit ? (isGoldenPulse ? '#fde047' : C_RED_BRIGHT) : '#94a3b8';
    ctx.beginPath();
    ctx.arc(slot.x, slot.y, 4, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = isLit ? '#ffffff' : '#cbd5e1';
    ctx.beginPath();
    ctx.arc(slot.x, slot.y, 4, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = isLit ? (isGoldenPulse ? '#fb7185' : C_SKY_GLASS) : C_STEEL;
    ctx.beginPath();
    ctx.arc(slot.x, slot.y, 1.5, 0, Math.PI * 2);
    ctx.fill();
    if (isLit) {
      ctx.fillStyle = isGoldenPulse ? 'rgba(253, 224, 71, 0.5)' : 'rgba(56, 189, 248, 0.32)';
      ctx.beginPath();
      ctx.arc(slot.x, slot.y, isGoldenPulse ? 7.5 : 6, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  if (healEffectTimer > 0) {
    const healProgress = (76 - healEffectTimer) / 76;
    const alpha = Math.max(0, 1 - healProgress * 0.9);
    const p1Y = hmY + 10 - healProgress * 22;
    const p1X = hmX + 16 + Math.sin(healProgress * 8) * 6;
    ctx.fillStyle = `rgba(244, 63, 94, ${alpha})`;
    ctx.beginPath();
    ctx.arc(p1X - 2, p1Y, 2.5, 0, Math.PI * 2);
    ctx.arc(p1X + 2, p1Y, 2.5, 0, Math.PI * 2);
    ctx.fill();
    drawPixelText(ctx, healBannerText, hmX + 24, hmY - 7, '#16a34a', 1, 'center', '#052e16');
    ctx.strokeStyle = `rgba(52, 211, 153, ${alpha * 0.78})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(hmX + 24, hmY + TILE_SIZE, 10 + healProgress * 34, 0, Math.PI * 2);
    ctx.stroke();
    healEffectTimer--;
  }

  // 6. Bill's PC Screen Glow & Scanline at (13, 5)
  const pcX = 13 * TILE_SIZE;
  const pcY = 5 * TILE_SIZE;
  ctx.fillStyle = seqTick % 4 === 0 ? '#7dd3fc' : '#38bdf8';
  ctx.fillRect(pcX + 3, pcY + 4, 10, 8);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.fillRect(pcX + 3, pcY + 4 + (seqTick % 7), 10, 1);

  // 7. Back-Wall EKG Heartbeat Waveform + Traveling Pulse Dot
  const ekgX = 7.5 * TILE_SIZE - 26;
  const ekgY = 20;
  const ekgW = 52;
  ctx.strokeStyle = C_GREEN_LIT;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (let i = 0; i <= ekgW; i += 2) {
    const phase = (i + seqTick * 3) % 24;
    let dy = 0;
    if (phase === 10) dy = -4;
    else if (phase === 12) dy = 3;
    else if (phase === 14) dy = -1.5;
    if (i === 0) ctx.moveTo(ekgX + i, ekgY + dy);
    else ctx.lineTo(ekgX + i, ekgY + dy);
  }
  ctx.stroke();
  const pulseIdx = frameTick % ekgW;
  const pulsePhase = (pulseIdx + seqTick * 3) % 24;
  let pulseDy = 0;
  if (pulsePhase === 10) pulseDy = -4;
  else if (pulsePhase === 12) pulseDy = 3;
  else if (pulsePhase === 14) pulseDy = -1.5;
  ctx.fillStyle = '#a7f3d0';
  ctx.fillRect(ekgX + pulseIdx - 1, ekgY + pulseDy - 1, 2, 2);

  // 8. Move & Partner Care Pod Capsule Levitation at (1..2, 4)
  const ppX = 2 * TILE_SIZE;
  const ppY = 4 * TILE_SIZE + 6 + Math.sin(frameTick * 0.08) * 1.4;
  ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
  ctx.beginPath();
  ctx.arc(ppX, ppY, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = `rgba(125, 211, 252, ${0.3 + Math.abs(Math.sin(frameTick * 0.06)) * 0.4})`;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.ellipse(ppX, 4 * TILE_SIZE + 12, 6, 2, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ec4899';
  ctx.beginPath();
  ctx.arc(ppX, ppY, 3, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = C_WALL_WHITE;
  ctx.beginPath();
  ctx.arc(ppX, ppY, 3, 0, Math.PI);
  ctx.fill();

  // 9. Holographic Rotating 13-Zone Town Globe at (1..2, 7)
  const glX = 2 * TILE_SIZE;
  const glY = 7 * TILE_SIZE - 1 + Math.sin(frameTick * 0.09) * 1.4;
  ctx.fillStyle = 'rgba(14, 165, 233, 0.25)';
  ctx.beginPath();
  ctx.arc(glX, glY, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = C_SKY_GLASS;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(glX, glY, 6, 0, Math.PI * 2);
  ctx.stroke();
  const lonRadius = Math.max(1.2, Math.abs(Math.cos(frameTick * 0.045)) * 6);
  ctx.beginPath();
  ctx.ellipse(glX, glY, lonRadius, 6, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(glX, glY, 6, 2, 0, 0, Math.PI * 2);
  ctx.stroke();
  const satX = glX + Math.cos(frameTick * 0.07) * 7.5;
  const satY = glY + Math.sin(frameTick * 0.07) * 2.5;
  ctx.fillStyle = C_ROSE_LIT;
  ctx.fillRect(satX - 1, satY - 1, 2, 2);

  // 10. Triage Telemetry LEDs at (13, 9..10)
  const trX = 13 * TILE_SIZE;
  const trY = 9 * TILE_SIZE;
  const barH = 3 + ((seqTick * 2) % 6);
  ctx.fillStyle = C_GREEN_LIT;
  ctx.fillRect(trX + 4, trY + 13 - barH, 2, barH);
  ctx.fillStyle = C_SKY_GLASS;
  ctx.fillRect(trX + 7, trY + 13 - ((barH + 3) % 7), 2, (barH + 3) % 7);
  ctx.fillStyle = seqTick % 6 < 3 ? '#fbbf24' : C_STEEL;
  ctx.fillRect(trX + 10, trY + 19, 2, 2);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(trX + 4, trY + 23, 8, 2);

  // 11. Active UI Station Spotlight Bracket (Synced with Right Poké Center Panel)
  if (highlightedReceptionPropId) {
    const activeProp = RECEPTION_PROPS.find((p) => p.id === highlightedReceptionPropId);
    if (activeProp) {
      const px = activeProp.x * TILE_SIZE;
      const py = activeProp.y * TILE_SIZE;
      const pw = activeProp.w * TILE_SIZE;
      const ph = activeProp.h * TILE_SIZE;
      const pulse = 0.55 + Math.sin(frameTick * 0.14) * 0.35;

      ctx.save();
      ctx.strokeStyle = `rgba(244, 63, 94, ${pulse.toFixed(2)})`;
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
      const arrowY = Math.floor(Math.max(10, py - 5) + Math.sin(frameTick * 0.18) * 1.8);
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

  if (receptionFxTimer > 0) {
    receptionFxTimer -= 1;
    const progress = 1 - receptionFxTimer / 64;
    const fxOrigin =
      receptionFxKind === 'trade'
        ? { x: 2 * TILE_SIZE, y: 7 * TILE_SIZE, color: '#38bdf8', shadow: '#082f49' }
        : receptionFxKind === 'spa'
          ? { x: 8 * TILE_SIZE + 8, y: 3 * TILE_SIZE, color: '#f472b6', shadow: '#500724' }
          : { x: 13 * TILE_SIZE + 8, y: 9 * TILE_SIZE + 8, color: '#22c55e', shadow: '#052e16' };
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - progress);
    ctx.strokeStyle = fxOrigin.color;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(fxOrigin.x, fxOrigin.y, 6 + progress * 22, 0, Math.PI * 2);
    ctx.stroke();
    drawPixelText(
      ctx,
      receptionFxText,
      fxOrigin.x,
      fxOrigin.y - 10 - Math.round(progress * 8),
      fxOrigin.color,
      1,
      'center',
      fxOrigin.shadow,
    );
    ctx.restore();
  }
}
