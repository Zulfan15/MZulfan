import type { Dir } from './types';
import { drawPixelText } from './devScene';
import type { PokemonPMDAnimator } from './pokemonPMDAnimator';

export const HOME_COLS = 15;
export const HOME_ROWS = 15;
export const HOME_SPAWN: { x: number; y: number; dir: Dir } = { x: 7, y: 13, dir: 'up' };

export interface RoomProp {
  id: string;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  lines: string[];
  action?: { label: string; href?: string; onClick?: () => void };
}

// 15x15 room collision map (0 = walkable, 1 = solid)
export const HOME_COLLISION: Uint8Array = new Uint8Array(HOME_COLS * HOME_ROWS);

// Populate solid walls
for (let y = 0; y < HOME_ROWS; y++) {
  for (let x = 0; x < HOME_COLS; x++) {
    // Back wall rows 0 & 1
    if (y < 2) HOME_COLLISION[y * HOME_COLS + x] = 1;
    // Left & Right border walls
    if (x === 0 || x === HOME_COLS - 1) HOME_COLLISION[y * HOME_COLS + x] = 1;
    // Bottom wall row 14, except exit door mat at (7, 14)
    if (y === HOME_ROWS - 1 && x !== 7) HOME_COLLISION[y * HOME_COLS + x] = 1;
  }
}

// Solid interior props
function markSolid(x: number, y: number, w: number, h: number) {
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) {
      const idx = (y + dy) * HOME_COLS + (x + dx);
      if (idx >= 0 && idx < HOME_COLLISION.length) {
        HOME_COLLISION[idx] = 1;
      }
    }
  }
}

// Mark props solid (Redesigned 1F Crate & Closet Balanced Boutique + Vinyl Lounge Layout)
markSolid(1, 3, 2, 2);   // Vintage Jukebox (Top-Left)
// (12..13, 2) is walkable stairs to 2F
markSolid(5, 4, 3, 1);   // Record Crates (Upper-Center on Stage Rug)
markSolid(9, 4, 3, 1);   // The Closet (Upper-Right on Boutique Checkered Floor)
markSolid(1, 7, 2, 2);   // Vinyl Listening Lounge (Mid-Left on Lo-Fi Rug)
markSolid(4, 7, 5, 1);   // DJ Booth + Twin Hi-Fi Tower Speakers (Center Stage)
markSolid(10, 8, 2, 1);  // Sneaker & Cap Showcase (Mid-Right Boutique Zone)
markSolid(13, 7, 1, 2);  // Full-Length Gold Mirror (Right Boutique Wall)
markSolid(1, 11, 3, 1);  // Storefront Reception & Vinyl Counter (Bottom-Left)
markSolid(10, 12, 2, 1); // Vintage Bandung Scooter on Garage Pad (Bottom-Right)
markSolid(13, 12, 1, 1); // Lush Monstera Shop Plant (Bottom-Right Corner)

export const HOME_PROPS: RoomProp[] = [
  {
    id: 'shop-posters',
    name: 'Gig posters',
    x: 1,
    y: 1,
    w: 4,
    h: 1,
    lines: [
      'Concert posters from classic live shows, indie gigs, and coding hackathons.',
      'A mix of synthwave, funk, lo-fi beats, and retro computer graphics.',
    ],
  },
  {
    id: 'shop-polaroids',
    name: 'Polaroids',
    x: 8,
    y: 1,
    w: 4,
    h: 1,
    lines: [
      'Snapshots from campus robotics workshops, tech competitions, and student festivals.',
      'Memories from ITENAS Bandung and IDEA FEST 2024!',
    ],
  },
  {
    id: 'shop-jukebox',
    name: 'Jukebox',
    x: 1,
    y: 3,
    w: 2,
    h: 2,
    lines: [
      'A vintage illuminated jukebox with bubbling rainbow light tubes.',
      'Spin any of 6 procedural chiptune vinyl tracks live in the 1F Studio!',
    ],
  },
  {
    id: 'crates',
    name: 'Record crates',
    x: 5,
    y: 4,
    w: 3,
    h: 1,
    lines: [
      'Wooden crates packed with classic vinyl records right beneath the neon sign.',
      'Dig through the crates or launch the 1F Fullscreen DJ & Vinyl Studio!',
    ],
  },
  {
    id: 'shop-closet',
    name: 'The Closet',
    x: 9,
    y: 4,
    w: 3,
    h: 1,
    lines: [
      'The Closet — vintage varsity jackets, TensorRT techwear, and curated Bandung streetwear.',
      'Step onto the checkered boutique floor to try on 5 signature outfits!',
    ],
  },
  {
    id: 'lounge',
    name: 'Vinyl Listening Lounge',
    x: 1,
    y: 7,
    w: 2,
    h: 2,
    lines: [
      'A plush velvet listening sofa with studio headphones and a warm amber floor lamp.',
      'Sink in with your Partner Pokémon for a cozy lo-fi vinyl break!',
    ],
  },
  {
    id: 'decks',
    name: 'DJ booth',
    x: 4,
    y: 7,
    w: 5,
    h: 1,
    lines: [
      'Dual direct-drive turntables flanked by twin Hi-Fi tower speakers and an 8-pad synth mixer.',
      'Scratch live decks, adjust EQ filters, or play BEAT DROP for Game Coins!',
    ],
  },
  {
    id: 'sneaker-rack',
    name: 'Sneaker & Cap Showcase',
    x: 10,
    y: 8,
    w: 2,
    h: 1,
    lines: [
      'Curated display of retro high-top kicks, trainer caps, and collectible Poké Balls.',
      'Mix and match your Trainer drip in the Gold Mirror Fitting Room!',
    ],
  },
  {
    id: 'mirror',
    name: 'Mirror',
    x: 13,
    y: 7,
    w: 1,
    h: 2,
    lines: [
      'A full-length mirror in an ornate gold frame overlooking the boutique floor.',
      'Looking sharp! Try on all 5 outfits in the Fullscreen Fitting Room.',
    ],
  },
  {
    id: 'counter',
    name: 'Counter',
    x: 1,
    y: 11,
    w: 3,
    h: 1,
    lines: [
      'The Crate & Closet front counter with vintage brass register, vinyl mailers, and a Gold LP trophy.',
      "Claim Mom's Care Package or inspect Muhammad Zulfan's Portfolio & CV!",
    ],
  },
  {
    id: 'plant',
    name: 'Plant',
    x: 13,
    y: 12,
    w: 1,
    h: 1,
    lines: ['A lush green shop monstera, thriving on a steady diet of lo-fi crackle and compiler logs.'],
  },
  {
    id: 'motorbike',
    name: 'Motorbike',
    x: 10,
    y: 12,
    w: 2,
    h: 1,
    lines: [
      'A custom vintage red Bandung scooter parked on its showroom pad. Rev it for a +60s Turbo Speed Boost!',
    ],
  },
  {
    id: 'stairs-up',
    name: 'Upstairs',
    x: 12,
    y: 2,
    w: 2,
    h: 1,
    lines: [
      "Stairs leading up to Zulfan's private 2F studio, Zulfan-OS Fullscreen PC, and Digital Twin.",
      'Head upstairs anytime!',
    ],
  },
  {
    id: 'exit',
    name: 'Exit to Town Square',
    x: 7,
    y: 14,
    w: 1,
    h: 1,
    lines: ['Step on this mat with the down arrow [ ▼ ] to head back outside to Town Square.'],
  },
];

export function isHomeWalkable(x: number, y: number): boolean {
  if (x < 0 || x >= HOME_COLS || y < 0 || y >= HOME_ROWS) return false;
  return HOME_COLLISION[y * HOME_COLS + x] === 0;
}

// ─────────────────────────────────────────────────────────────────────────────
// Floor Rendering: Parquet wood tiles
// ─────────────────────────────────────────────────────────────────────────────
export function drawParquetTile(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const rx = x * 16;
  const ry = y * 16;

  ctx.fillStyle = '#9a6236';
  ctx.fillRect(rx, ry, 16, 16);

  // Parquet plank slats
  for (let a = 0; a < 4; a++) {
    const py = ry + a * 4;
    ctx.fillStyle = '#7d4c28';
    ctx.fillRect(rx, py + 3, 16, 1);

    const hash = Math.sin(x * 12.9898 + y * 78.233 + a) * 43758.5453;
    const r1 = hash - Math.floor(hash);
    ctx.fillRect(rx + Math.floor(r1 * 15), py, 1, 3);

    const hash2 = Math.sin(x * 12.9898 + y * 78.233 + a + 9) * 43758.5453;
    const r2 = hash2 - Math.floor(hash2);
    if (r2 < 0.35) {
      ctx.fillStyle = '#b0743f';
      const hash3 = Math.sin(x * 12.9898 + y * 78.233 + a + 4) * 43758.5453;
      const r3 = hash3 - Math.floor(hash3);
      ctx.fillRect(rx + Math.floor(r3 * 12), py + 1, 3, 1);
    }
  }
}

function drawStudioWoodTile(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const rx = x * 16;
  const ry = y * 16;
  // Smooth warm espresso-walnut hardwood planks (sleeker & warmer than harsh brick lines)
  const baseTone = (x + y) % 2 === 0 ? '#8c5832' : '#83512d';
  ctx.fillStyle = baseTone;
  ctx.fillRect(rx, ry, 16, 16);

  // Subtle plank seams (8px wide horizontal boards, staggered vertical joints)
  ctx.fillStyle = '#734524';
  ctx.fillRect(rx, ry + 7, 16, 1);
  ctx.fillRect(rx, ry + 15, 16, 1);

  const jointA = (x * 5 + y * 3) % 12 + 2;
  const jointB = (x * 7 + y * 11 + 6) % 12 + 2;
  ctx.fillRect(rx + jointA, ry, 1, 7);
  ctx.fillRect(rx + jointB, ry + 8, 1, 7);

  // Gentle warm sheen highlights
  ctx.fillStyle = '#9e683e';
  if ((x * 3 + y) % 3 === 0) ctx.fillRect(rx + 2, ry + 2, 5, 1);
  if ((x + y * 5) % 4 === 0) ctx.fillRect(rx + 7, ry + 10, 6, 1);
}

export function renderHomeFloor(ctx: CanvasRenderingContext2D) {
  // 1. Rich Walnut Hardwood Base Floor (walkable interior x: 1..13, y: 2..13)
  for (let y = 2; y < HOME_ROWS - 1; y++) {
    for (let x = 1; x < HOME_COLS - 1; x++) {
      drawStudioWoodTile(ctx, x, y);
    }
  }

  // 2. Ambient Wall Occlusion Shadows (gives instant 2.5D depth)
  ctx.fillStyle = 'rgba(20, 8, 8, 0.28)';
  ctx.fillRect(16, 32, (HOME_COLS - 2) * 16, 4);
  ctx.fillRect(16, 32, 3, (HOME_ROWS - 3) * 16);
  ctx.fillRect((HOME_COLS - 1) * 16 - 3, 32, 3, (HOME_ROWS - 3) * 16);
  ctx.fillRect(16, (HOME_ROWS - 1) * 16 - 3, (HOME_COLS - 2) * 16, 3);

  // 3. ZONE A — Boutique Streetwear Checkered Tile Floor (x: 9..13, y: 4..9 -> 144..224, 64..160)
  const btX = 9 * 16;
  const btY = 4 * 16;
  const btW = 5 * 16;
  const btH = 6 * 16;
  ctx.fillStyle = '#2b1818';
  ctx.fillRect(btX - 2, btY - 2, btW + 4, btH + 4);
  ctx.fillStyle = '#e0a526'; // Polished brass floor inlay trim
  ctx.fillRect(btX - 1, btY - 1, btW + 2, btH + 2);
  for (let ty = 0; ty < btH; ty += 8) {
    for (let tx = 0; tx < btW; tx += 8) {
      const isLight = ((tx / 8) + (ty / 8)) % 2 === 0;
      ctx.fillStyle = isLight ? '#efe3cb' : '#3d2230';
      ctx.fillRect(btX + tx, btY + ty, 8, 8);
      if (isLight) {
        ctx.fillStyle = '#f8f0df';
        ctx.fillRect(btX + tx + 1, btY + ty + 1, 2, 1);
      }
    }
  }

  // 4. ZONE B — Grand Center Vinyl Stage Rug (x: 4..8, y: 4..9 -> 64..144, 64..160)
  const rgX = 4 * 16;
  const rgY = 4 * 16;
  const rgW = 5 * 16;
  const rgH = 6 * 16;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.fillRect(rgX + 2, rgY + 2, rgW, rgH);
  ctx.fillStyle = '#2b1218';
  ctx.fillRect(rgX, rgY, rgW, rgH);
  ctx.fillStyle = '#6b2033'; // Deep royal burgundy border
  ctx.fillRect(rgX + 1, rgY + 1, rgW - 2, rgH - 2);
  ctx.fillStyle = '#e0a526'; // Double gold filigree frame
  ctx.fillRect(rgX + 3, rgY + 3, rgW - 6, rgH - 6);
  ctx.fillStyle = '#7e2a3f'; // Rich velvet inner field
  ctx.fillRect(rgX + 5, rgY + 5, rgW - 10, rgH - 10);
  // Subtle woven diamond border & gold tassels
  ctx.fillStyle = '#e0a526';
  for (let i = 0; i < rgW - 12; i += 8) {
    ctx.fillRect(rgX + 6 + i, rgY - 2, 3, 2);
    ctx.fillRect(rgX + 6 + i, rgY + rgH, 3, 2);
  }
  // Corner gold medallions
  for (const [cx, cy] of [
    [rgX + 8, rgY + 8],
    [rgX + rgW - 11, rgY + 8],
    [rgX + 8, rgY + rgH - 11],
    [rgX + rgW - 11, rgY + rgH - 11],
  ]) {
    ctx.fillStyle = '#e0a526';
    ctx.fillRect(cx, cy, 3, 3);
    ctx.fillStyle = '#6b2033';
    ctx.fillRect(cx + 1, cy + 1, 1, 1);
  }
  // Woven Vinyl Disc motif in front of DJ Booth (center x: 104, y: 141)
  ctx.fillStyle = '#5a1a2b';
  ctx.beginPath();
  ctx.arc(rgX + rgW / 2, rgY + rgH - 17, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(224, 165, 38, 0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(rgX + rgW / 2, rgY + rgH - 17, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#e0a526';
  ctx.fillRect(rgX + rgW / 2 - 2, rgY + rgH - 19, 4, 4);

  // 5. ZONE C — Left Lo-Fi Vinyl Listening Lounge Rug (x: 1..3, y: 6..9 -> 18..60, 98..156)
  const lgX = 18;
  const lgY = 98;
  const lgW = 42;
  const lgH = 58;
  ctx.fillStyle = '#143336';
  ctx.fillRect(lgX, lgY, lgW, lgH);
  ctx.fillStyle = '#1f5e61';
  ctx.fillRect(lgX + 2, lgY + 2, lgW - 4, lgH - 4);
  ctx.fillStyle = '#2d7d7c';
  ctx.fillRect(lgX + 5, lgY + 6, lgW - 10, lgH - 12);
  // Mid-century amber & coral end stripes
  ctx.fillStyle = '#e0a526';
  ctx.fillRect(lgX + 3, lgY + 4, lgW - 6, 2);
  ctx.fillRect(lgX + 3, lgY + lgH - 6, lgW - 6, 2);
  ctx.fillStyle = '#ff8a3d';
  ctx.fillRect(lgX + 5, lgY + 8, lgW - 10, 1);
  ctx.fillRect(lgX + 5, lgY + lgH - 9, lgW - 10, 1);

  // 6. ZONE D — Welcome Runner Carpet from Exit Mat to DJ Stage (x: 6..8, y: 10..13)
  const rnX = 102;
  const rnY = 164;
  const rnW = 36;
  const rnH = 58;
  ctx.fillStyle = '#2b1218';
  ctx.fillRect(rnX, rnY, rnW, rnH);
  ctx.fillStyle = '#8b2635';
  ctx.fillRect(rnX + 1, rnY + 1, rnW - 2, rnH - 2);
  ctx.fillStyle = '#e0a526';
  ctx.fillRect(rnX + 3, rnY + 1, 2, rnH - 2);
  ctx.fillRect(rnX + rnW - 5, rnY + 1, 2, rnH - 2);
  // Gold diamond motifs down the runner center
  for (let dy = rnY + 9; dy < rnY + rnH - 6; dy += 14) {
    ctx.fillStyle = '#e0a526';
    ctx.fillRect(rnX + rnW / 2 - 2, dy, 4, 4);
    ctx.fillStyle = '#ff6fae';
    ctx.fillRect(rnX + rnW / 2 - 1, dy + 1, 2, 2);
  }

  // 7. ZONE E — Vintage Scooter Showroom Garage Pad (x: 10..12, y: 11..13)
  const gpX = 156;
  const gpY = 186;
  const gpW = 46;
  const gpH = 26;
  ctx.fillStyle = '#181820';
  ctx.fillRect(gpX, gpY, gpW, gpH);
  ctx.fillStyle = '#2d2d3a';
  ctx.fillRect(gpX + 2, gpY + 2, gpW - 4, gpH - 4);
  ctx.fillStyle = '#3f3f50';
  for (let gx = gpX + 4; gx < gpX + gpW - 4; gx += 6) {
    ctx.fillRect(gx, gpY + 4, 2, gpH - 8);
  }
  // Yellow showroom corner chevrons
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(gpX + 2, gpY + 2, 5, 2);
  ctx.fillRect(gpX + 2, gpY + 2, 2, 5);
  ctx.fillRect(gpX + gpW - 7, gpY + 2, 5, 2);
  ctx.fillRect(gpX + gpW - 4, gpY + 2, 2, 5);
  ctx.fillRect(gpX + 2, gpY + gpH - 4, 5, 2);
  ctx.fillRect(gpX + 2, gpY + gpH - 7, 2, 5);
  ctx.fillRect(gpX + gpW - 7, gpY + gpH - 4, 5, 2);
  ctx.fillRect(gpX + gpW - 4, gpY + gpH - 7, 2, 5);

  // 8. Front Counter Cozy Welcome Mat (x: 1..3, y: 10)
  ctx.fillStyle = '#4a2618';
  ctx.fillRect(20, 162, 42, 10);
  ctx.fillStyle = '#b97a45';
  ctx.fillRect(21, 163, 40, 8);
  ctx.fillStyle = '#e0a526';
  ctx.fillRect(23, 165, 36, 1);
  ctx.fillRect(23, 168, 36, 1);

  // 9. Soft Warm Ceiling Spotlight Pools
  ctx.save();
  ctx.fillStyle = 'rgba(255, 224, 150, 0.08)';
  ctx.beginPath();
  ctx.arc(32, 64, 20, 0, Math.PI * 2); // Jukebox pool
  ctx.arc(104, 120, 28, 0, Math.PI * 2); // DJ stage pool
  ctx.arc(176, 80, 22, 0, Math.PI * 2); // Closet boutique pool
  ctx.arc(178, 198, 18, 0, Math.PI * 2); // Scooter display pool
  ctx.fill();
  ctx.restore();
}

// ─────────────────────────────────────────────────────────────────────────────
// Wall Rendering: Burgundy slatted walls with gold molding and neon sign
// ─────────────────────────────────────────────────────────────────────────────
export function renderHomeWalls(ctx: CanvasRenderingContext2D, tick: number) {
  const totalW = HOME_COLS * 16; // 240

  // 1. Back Wall burgundy slats
  ctx.fillStyle = '#6b2a2a';
  ctx.fillRect(0, 0, totalW, 32);

  for (let n = 2; n < totalW; n += 6) {
    ctx.fillStyle = '#5f2525';
    ctx.fillRect(n, 0, 2, 26);
  }

  // Gold trim molding
  ctx.fillStyle = '#4a1b1b';
  ctx.fillRect(0, 0, totalW, 2);
  ctx.fillStyle = '#e0a526';
  ctx.fillRect(0, 26, totalW, 1);

  // Wall baseboard
  ctx.fillStyle = '#4a1b1b';
  ctx.fillRect(0, 27, totalW, 5);
  for (let n = 4; n < totalW; n += 8) {
    ctx.fillStyle = '#33110f';
    ctx.fillRect(n, 28, 1, 4);
  }

  // 2. Left & Right border walls
  for (let n = 2; n < HOME_ROWS; n++) {
    ctx.fillStyle = '#4a1b1b';
    ctx.fillRect(0, n * 16, 16, 16);
    ctx.fillRect(totalW - 16, n * 16, 16, 16);
  }
  ctx.fillStyle = '#33110f';
  ctx.fillRect(15, 32, 1, (HOME_ROWS - 3) * 16);
  ctx.fillRect(totalW - 16, 32, 1, (HOME_ROWS - 3) * 16);

  // 3. Bottom wall
  const bottomY = (HOME_ROWS - 1) * 16;
  ctx.fillStyle = '#4a1b1b';
  ctx.fillRect(0, bottomY, totalW, 16);
  ctx.fillStyle = '#33110f';
  ctx.fillRect(0, bottomY, totalW, 1);

  // 4. Glowing Neon Sign: CRATE & CLOSET
  const signX = 81;
  const signW = 46;
  ctx.fillStyle = '#1d1414';
  ctx.fillRect(signX - 1, 2, signW + 2, 22);
  ctx.fillStyle = '#1a1020';
  ctx.fillRect(signX, 3, signW, 20);

  // Hanging chains
  ctx.fillStyle = '#9a9aa8';
  ctx.fillRect(signX + 6, 0, 1, 3);
  ctx.fillRect(signX + signW - 7, 0, 1, 3);

  // Neon text (crisp 5px bitmap pixel font with subtle neon glow)
  ctx.save();
  const flicker = Math.sin(tick * 0.08) > 0.88;
  const neonColor = flicker ? '#ffd6ea' : '#ff6fae';
  const glow = flicker ? 'rgba(255, 111, 174, 0.9)' : 'rgba(255, 111, 174, 0.5)';

  ctx.shadowColor = glow;
  ctx.shadowBlur = 4;
  drawPixelText(ctx, 'CRATE &', signX + signW / 2, 7, neonColor, 1, 'center', '#3b0722');
  drawPixelText(ctx, 'CLOSET', signX + signW / 2, 15, neonColor, 1, 'center', '#3b0722');
  ctx.restore();

  // Warm Brass Wall Sconces flanking the Neon Sign
  for (const sx of [76, 131]) {
    ctx.fillStyle = '#2b1d14';
    ctx.fillRect(sx - 1, 10, 3, 7);
    ctx.fillStyle = '#e0a526';
    ctx.fillRect(sx, 11, 1, 5);
    ctx.fillStyle = '#fff3c4';
    ctx.fillRect(sx - 1, 8, 3, 3);
    const sAlpha = 0.14 + Math.sin(tick * 0.08 + sx) * 0.04;
    ctx.fillStyle = `rgba(255, 214, 120, ${sAlpha})`;
    ctx.fillRect(sx - 5, 4, 11, 12);
  }

  // 5. Wooden staircase leading up to 2F at x: 12, y: 1..3 (width: 32px, height: 42px)
  const stX = 12 * 16;
  ctx.fillStyle = '#100a06';
  ctx.fillRect(stX, 0, 32, 42);
  for (let s = 0; s < 5; s++) {
    const sy = 8 + s * 6;
    ctx.fillStyle = '#3a2214';
    ctx.fillRect(stX + 2, sy, 28, 5);
    ctx.fillStyle = '#6e4326';
    ctx.fillRect(stX + 2, sy, 28, 1);
  }
  // Handrail
  ctx.fillStyle = '#8a5530';
  ctx.fillRect(stX, 0, 2, 42);
  ctx.fillRect(stX + 30, 0, 2, 42);
  ctx.fillStyle = '#b07545';
  ctx.fillRect(stX, 0, 1, 42);
  ctx.fillRect(stX + 30, 0, 1, 42);
}

// ─────────────────────────────────────────────────────────────────────────────
// Props Rendering: Jukebox, Posters, Polaroids, Decks, Crates, Motorbike, Exit
// ─────────────────────────────────────────────────────────────────────────────
export function renderHomeProps(ctx: CanvasRenderingContext2D, tick: number) {
  // 1. Gig posters (x: 1, y: 1, w: 4, h: 1)
  const posterX = 1 * 16 + 2;
  const posterW = 4 * 16 - 4;
  const posters = [
    { bg: '#e0a526', ink: '#33110f', art: '#ff6fae' },
    { bg: '#3aa6a0', ink: '#f6e7c8', art: '#ff8a3d' },
    { bg: '#f6e7c8', ink: '#1d1414', art: '#4a7fd1' },
    { bg: '#ff6fae', ink: '#1d1414', art: '#f6e7c8' },
  ];
  const pw = Math.floor(posterW / posters.length);
  posters.forEach((p, idx) => {
    const px = posterX + idx * pw + 1;
    const py = 3 + (idx % 2) * 2;
    const width = pw - 2;
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(px + 1, py + 1, width, 20);
    ctx.fillStyle = p.bg;
    ctx.fillRect(px, py, width, 20);
    ctx.fillStyle = p.art;
    ctx.fillRect(px + 3, py + 3, width - 6, 7);
    ctx.fillStyle = p.bg;
    ctx.fillRect(px + 5, py + 5, width - 10, 3);
    ctx.fillStyle = p.ink;
    ctx.fillRect(px + 2, py + 12, width - 4, 2);
    ctx.fillRect(px + 3, py + 16, width - 6, 1);
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fillRect(px + width / 2 - 2, py - 1, 4, 2);
  });

  // 2. Polaroids on wire (x: 8, y: 1, w: 4, h: 1)
  const polaroidX = 8 * 16 + 2;
  const polaroidW = 4 * 16 - 4;
  ctx.fillStyle = '#9a9aa8';
  ctx.fillRect(polaroidX, 5, polaroidW, 1);
  const polaroidColors = ['#ff8a3d', '#3aa6a0', '#ff6fae', '#4a7fd1'];
  polaroidColors.forEach((col, idx) => {
    const px = polaroidX + 2 + idx * 15;
    const py = 6 + (idx % 2);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(px + 1, py + 1, 12, 15);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px, py, 12, 15);
    ctx.fillStyle = col;
    ctx.fillRect(px + 1, py + 1, 10, 9);
    ctx.fillStyle = '#1d1414';
    ctx.fillRect(px + 5, py + 3, 2, 2);
    ctx.fillRect(px + 4, py + 5, 4, 5);
    ctx.fillStyle = '#e0a526';
    ctx.fillRect(px + 5, py - 1, 2, 2);
  });

  // 3. Stairs up (x: 12, y: 2)
  const stairX = 12 * 16;
  const stairY = 3 * 16;
  ctx.fillStyle = '#33110f';
  ctx.fillRect(stairX, 0, 32, stairY);
  const steps = ['#c4844f', '#b0743f', '#9a6236', '#8a5530', '#7d4c28', '#5e3a22'];
  steps.forEach((c, idx) => {
    const sy = stairY - (idx + 1) * 8;
    ctx.fillStyle = c;
    ctx.fillRect(stairX + 3, sy, 28, 6);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(stairX + 3, sy + 6, 28, 2);
  });
  ctx.fillStyle = '#1d1414';
  ctx.fillRect(stairX + 1, 0, 2, stairY);
  ctx.fillStyle = '#8a5530';
  ctx.fillRect(stairX + 1, 0, 1, stairY - 8);
  ctx.fillStyle = '#1d1414';
  ctx.fillRect(stairX, stairY - 11, 4, 11);
  ctx.fillStyle = '#e0a526';
  ctx.fillRect(stairX, stairY - 11, 4, 2);

  // 4. Jukebox (x: 1, y: 3, w: 2, h: 2)
  const jx = 1 * 16;
  const jy = 3 * 16 - 10;
  const jw = 2 * 16;
  const jh = 2 * 16 + 10;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(jx + 3, jy + jh, jw - 2, 3);
  ctx.fillStyle = '#1d1414';
  ctx.fillRect(jx + 5, jy, jw - 10, 2);
  ctx.fillRect(jx + 2, jy + 2, jw - 4, 2);
  ctx.fillRect(jx + 1, jy + 4, jw - 2, jh - 4);
  ctx.fillStyle = '#8a4a24';
  ctx.fillRect(jx + 3, jy + 3, jw - 6, jh - 4);
  ctx.fillStyle = '#a65e30';
  ctx.fillRect(jx + 6, jy + 1, jw - 12, 2);
  ctx.fillStyle = '#d8d8e0';
  ctx.fillRect(jx + 6, jy + 4, jw - 12, 1);
  ctx.fillRect(jx + 6, jy + jh - 3, jw - 12, 1);
  // Display window
  ctx.fillStyle = '#1d1414';
  ctx.fillRect(jx + 7, jy + 14, jw - 14, 9);
  ctx.fillStyle = '#f6e7c8';
  ctx.fillRect(jx + 8, jy + 15, jw - 16, 7);
  for (let t = 0; t < 3; t++) {
    ctx.fillStyle = '#a08060';
    ctx.fillRect(jx + 9, jy + 16 + t * 2, jw - 18, 1);
  }
  // Speaker grille
  ctx.fillStyle = '#3a2015';
  ctx.fillRect(jx + 7, jy + 26, jw - 14, 12);
  for (let t = 0; t < 5; t++) {
    ctx.fillStyle = '#9a9aa8';
    ctx.fillRect(jx + 9 + t * 3, jy + 27, 1, 10);
  }
  ctx.fillStyle = '#d8d8e0';
  ctx.fillRect(jx + jw / 2 - 3, jy + 24, 6, 1);

  // Animated jukebox neon tubes
  const neonPalette = ['#ff6fae', '#e0a526', '#3aa6a0', '#ff8a3d'];
  const tubeColor = neonPalette[Math.floor(tick * 0.05) % neonPalette.length];
  ctx.fillStyle = tubeColor;
  ctx.fillRect(jx + 7, jy + 6, jw - 14, 6);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(jx + 8, jy + 7, 4, 1);
  for (const lx of [jx + 3, jx + jw - 5]) {
    ctx.fillStyle = '#2a1a10';
    ctx.fillRect(lx, jy + 6, 2, 30);
    for (let s = 0; s < 4; s++) {
      const ly = jy + 34 - (Math.floor(tick * 0.05) * 3 + s * 8) % 28;
      ctx.fillStyle = neonPalette[(s + Math.floor(tick * 0.05)) % neonPalette.length];
      ctx.fillRect(lx, ly, 2, 2);
    }
  }

  // 5. The Closet (clothes rack at x: 9, y: 4, w: 3, h: 1 — Boutique Checkered Zone)
  const cx = 9 * 16;
  const cy = 4 * 16;
  const cw = 3 * 16;
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(cx + 2, cy + 15, cw - 2, 3);
  ctx.fillStyle = '#1d1414';
  ctx.fillRect(cx + 1, cy - 12, cw - 2, 3);
  ctx.fillStyle = '#e0a526'; // Brass boutique rail
  ctx.fillRect(cx + 2, cy - 11, cw - 4, 1);
  for (const leg of [cx + 2, cx + cw - 4]) {
    ctx.fillStyle = '#1d1414';
    ctx.fillRect(leg, cy - 12, 2, 28);
    ctx.fillStyle = '#e0a526';
    ctx.fillRect(leg, cy + 14, 3, 2);
  }
  const garments = [
    { c: '#2bb3a3', long: false },
    { c: '#7f1d1d', long: true },
    { c: '#ff6fae', long: false },
    { c: '#f6e7c8', long: false },
    { c: '#312e81', long: true },
    { c: '#ea580c', long: false },
  ];
  garments.forEach((g, idx) => {
    const a = cx + 6 + idx * 6;
    const o = g.long ? 22 : 15;
    ctx.fillStyle = '#d8d8e0';
    ctx.fillRect(a + 2, cy - 10, 1, 2);
    ctx.fillStyle = '#1d1414';
    ctx.fillRect(a - 1, cy - 8, 7, o + 1);
    ctx.fillStyle = g.c;
    ctx.fillRect(a, cy - 7, 5, o - 1);
  });
  ctx.fillStyle = '#f6e7c8';
  ctx.fillRect(cx + cw - 9, cy - 6, 4, 5);
  ctx.fillStyle = '#6b2a2a';
  ctx.fillRect(cx + cw - 8, cy - 4, 2, 1);

  // 6. Record Crates (x: 5, y: 4, w: 3, h: 1 — Upper Center Stage Rug)
  const rcX = 5 * 16;
  const rcY = 4 * 16;
  const rcW = 3 * 16;
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(rcX + 1, rcY + 15, rcW, 3);
  const spineColors = ['#e0a526', '#3aa6a0', '#ff6fae', '#f6e7c8', '#4a7fd1', '#ff8a3d', '#8a6fbf', '#ffffff'];
  for (let t = 0; t < 3; t++) {
    const boxX = rcX + t * 16;
    for (let v = 0; v < 5; v++) {
      const o = 7 + ((t * 7 + v * 3) % 4);
      ctx.fillStyle = '#1d1414';
      ctx.fillRect(boxX + 1 + v * 3, rcY + 6 - o + 4, 3, o);
      ctx.fillStyle = spineColors[(t * 3 + v) % spineColors.length];
      ctx.fillRect(boxX + 1 + v * 3, rcY + 7 - o + 4, 2, o - 1);
    }
    ctx.fillStyle = '#1d1414';
    ctx.fillRect(boxX, rcY + 4, 16, 12);
    ctx.fillStyle = '#c98f5c';
    ctx.fillRect(boxX + 1, rcY + 5, 14, 10);
    ctx.fillStyle = '#9c6a3f';
    ctx.fillRect(boxX + 1, rcY + 9, 14, 1);
    ctx.fillRect(boxX + 1, rcY + 12, 14, 1);
    ctx.fillStyle = '#7a4f2a';
    ctx.fillRect(boxX + 5, rcY + 6, 6, 2);
  }

  // 7. NEW! Vinyl Listening Lounge (x: 1, y: 7, w: 2, h: 2 — Mid-Left Lo-Fi Rug)
  const lx = 1 * 16;
  const ly = 7 * 16;
  // Tall brass floor lamp behind sofa corner
  ctx.fillStyle = '#1d1414';
  ctx.fillRect(lx + 1, ly - 10, 4, 24);
  ctx.fillStyle = '#e0a526';
  ctx.fillRect(lx + 2, ly - 9, 2, 22);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(lx - 1, ly - 14, 8, 6);
  ctx.fillStyle = '#fff3c4';
  ctx.fillRect(lx + 1, ly - 13, 4, 4);
  // Plush teal-emerald velvet loveseat facing right
  ctx.fillStyle = 'rgba(0,0,0,0.24)';
  ctx.fillRect(lx + 4, ly + 28, 16, 3);
  ctx.fillStyle = '#1d1414';
  ctx.fillRect(lx + 3, ly - 1, 16, 30);
  ctx.fillStyle = '#1b5e5a'; // Backrest
  ctx.fillRect(lx + 4, ly, 6, 28);
  ctx.fillStyle = '#2a857e'; // Seat cushions
  ctx.fillRect(lx + 10, ly + 2, 8, 11);
  ctx.fillRect(lx + 10, ly + 15, 8, 11);
  ctx.fillStyle = '#38a69d'; // Cushion highlights
  ctx.fillRect(lx + 11, ly + 3, 5, 2);
  ctx.fillRect(lx + 11, ly + 16, 5, 2);
  ctx.fillStyle = '#ff6fae'; // Accent throw pillow
  ctx.fillRect(lx + 8, ly + 4, 4, 6);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(lx + 9, ly + 6, 2, 2);
  // Small round walnut side table + headphones & vinyl LP (at x:2, y:7..8 right edge)
  ctx.fillStyle = '#1d1414';
  ctx.fillRect(lx + 20, ly + 8, 12, 16);
  ctx.fillStyle = '#8a522a';
  ctx.fillRect(lx + 21, ly + 9, 10, 14);
  ctx.fillStyle = '#141010'; // Mini vinyl LP
  ctx.fillRect(lx + 23, ly + 11, 6, 6);
  ctx.fillStyle = '#ff6fae';
  ctx.fillRect(lx + 25, ly + 13, 2, 2);
  ctx.fillStyle = '#38bdf8'; // Studio headphones
  ctx.fillRect(lx + 23, ly + 19, 6, 2);
  ctx.fillRect(lx + 22, ly + 19, 2, 3);
  ctx.fillRect(lx + 28, ly + 19, 2, 3);

  // 8. Full-Length Ornate Gold Mirror (x: 13, y: 7, w: 1, h: 2 — Right Boutique Wall)
  const mx = 13 * 16 + 2;
  const my = 7 * 16 - 8;
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(mx + 2, my + 40, 12, 3);
  ctx.fillStyle = '#1d1414';
  ctx.fillRect(mx, my, 12, 40);
  ctx.fillStyle = '#e0a526';
  ctx.fillRect(mx + 1, my + 1, 10, 38);
  ctx.fillStyle = '#bcd8e0';
  ctx.fillRect(mx + 2, my + 3, 8, 34);
  ctx.fillStyle = '#e6f4f7';
  ctx.fillRect(mx + 3, my + 5, 2, 10);
  ctx.fillRect(mx + 6, my + 8, 1, 4);

  // 9. UPGRADED DJ Booth + Twin Hi-Fi Studio Tower Speakers (x: 4..8, y: 7)
  const dx = 5 * 16;
  const dy = 7 * 16;
  const dw = 3 * 16;
  // Twin Tower Speakers at x = 4 (dx - 16) and x = 8 (dx + dw)
  const wooferThump = homeVisualState.bgmPlaying && Math.floor(tick / 6) % 2 === 0 ? 1 : 0;
  for (const spX of [4 * 16 + 2, 8 * 16 + 2]) {
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(spX + 1, dy + 15, 12, 3);
    ctx.fillStyle = '#140e12';
    ctx.fillRect(spX, dy - 10, 12, 26);
    ctx.fillStyle = '#2d242e';
    ctx.fillRect(spX + 1, dy - 9, 10, 24);
    ctx.fillStyle = '#e0a526';
    ctx.fillRect(spX + 1, dy - 9, 10, 1);
    // Top tweeter
    ctx.fillStyle = '#141010';
    ctx.fillRect(spX + 3, dy - 6, 6, 5);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(spX + 5, dy - 4, 2, 2);
    // Main Bass Woofer (pulses when BGM plays!)
    ctx.fillStyle = '#e0a526';
    ctx.fillRect(spX + 2, dy + 2, 8, 9);
    ctx.fillStyle = '#110d12';
    ctx.fillRect(spX + 3, dy + 3, 6, 7);
    ctx.fillStyle = wooferThump ? '#ff6fae' : '#4a4048';
    ctx.fillRect(spX + 4 - wooferThump, dy + 5 - wooferThump, 4 + wooferThump * 2, 3 + wooferThump);
  }

  // Center DJ Turntable Booth (x: 5..7, y: 7)
  ctx.fillStyle = 'rgba(0,0,0,0.24)';
  ctx.fillRect(dx + 2, dy + 15, dw, 3);
  ctx.fillStyle = '#1d1414';
  ctx.fillRect(dx, dy - 4, dw, 20);
  ctx.fillStyle = '#2b2228';
  ctx.fillRect(dx + 1, dy - 3, dw - 2, 9);
  ctx.fillStyle = '#6b2a2a';
  ctx.fillRect(dx + 1, dy + 6, dw - 2, 9);
  ctx.fillStyle = '#e0a526';
  ctx.fillRect(dx + 1, dy + 6, dw - 2, 1);

  drawPixelText(ctx, 'DJ', dx + dw / 2, dy + 8, '#f6e7c8', 1, 'center', '#381010');

  for (const tx of [dx + 3, dx + dw - 19]) {
    ctx.fillStyle = '#4a4048';
    ctx.fillRect(tx, dy - 3, 16, 9);
    ctx.fillStyle = '#9a9aa8';
    ctx.fillRect(tx + 13, dy - 2, 1, 6);
    ctx.fillStyle = '#141010';
    ctx.beginPath();
    ctx.arc(tx + 7, dy + 1.5, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = tx === dx + 3 ? '#ff6fae' : '#e0a526';
    ctx.fillRect(tx + 6, dy + 1, 2, 2);
  }
  ctx.fillStyle = '#4a4048';
  ctx.fillRect(dx + 20, dy - 3, 8, 9);
  for (let s = 0; s < 3; s++) {
    ctx.fillStyle = s === 1 ? '#ff6fae' : '#f6e7c8';
    ctx.fillRect(dx + 21 + s * 2, dy - 1 + (s % 2) * 2, 1, 2);
  }

  // 10. NEW! Sneaker & Cap Showcase Shelf (x: 10, y: 8, w: 2, h: 1 — Boutique Checkered Zone)
  const skX = 10 * 16;
  const skY = 8 * 16;
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(skX + 2, skY + 15, 30, 3);
  ctx.fillStyle = '#1d1414';
  ctx.fillRect(skX, skY - 6, 32, 22);
  ctx.fillStyle = '#5c3a1e';
  ctx.fillRect(skX + 1, skY - 5, 30, 20);
  // Glass shelf dividers
  ctx.fillStyle = '#8b5a34';
  ctx.fillRect(skX + 2, skY + 4, 28, 2);
  ctx.fillStyle = '#e0a526';
  ctx.fillRect(skX + 1, skY - 5, 30, 1);
  // Top shelf: Red/White High-Top Sneaker + Teal Runner
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(skX + 4, skY - 2, 8, 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(skX + 4, skY + 2, 9, 2);
  ctx.fillStyle = '#2bb3a3';
  ctx.fillRect(skX + 18, skY - 2, 8, 4);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(skX + 18, skY + 2, 9, 2);
  // Bottom shelf: Trainer Cap + Poké Ball Collectible
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(skX + 5, skY + 8, 7, 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(skX + 7, skY + 9, 3, 2);
  ctx.fillStyle = '#1d1414';
  ctx.fillRect(skX + 12, skY + 10, 3, 2);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(skX + 21, skY + 7, 5, 3);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(skX + 21, skY + 10, 5, 3);
  ctx.fillStyle = '#1d1414';
  ctx.fillRect(skX + 21, skY + 9, 5, 1);

  // 11. UPGRADED Register & Vinyl Front Counter (x: 1, y: 11, w: 3, h: 1)
  const cntX = 1 * 16;
  const cntY = 11 * 16;
  const cntW = 3 * 16;
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(cntX + 2, cntY + 15, cntW, 3);
  ctx.fillStyle = '#1d1414';
  ctx.fillRect(cntX, cntY - 2, cntW, 18);
  ctx.fillStyle = '#7a4f2a';
  ctx.fillRect(cntX + 1, cntY - 1, cntW - 2, 4);
  ctx.fillStyle = '#5c3a1e';
  ctx.fillRect(cntX + 1, cntY + 3, cntW - 2, 12);
  ctx.fillStyle = '#6e4626';
  ctx.fillRect(cntX + 4, cntY + 6, cntW - 8, 6);
  ctx.fillStyle = '#e0a526';
  ctx.fillRect(cntX + 4, cntY + 5, cntW - 8, 1);
  // Brass cash register
  ctx.fillStyle = '#1d1414';
  ctx.fillRect(cntX + 4, cntY - 7, 10, 6);
  ctx.fillStyle = '#e0a526';
  ctx.fillRect(cntX + 5, cntY - 6, 8, 4);
  ctx.fillStyle = '#bfe6c0';
  ctx.fillRect(cntX + 6, cntY - 5, 6, 2);
  // Vinyl mailer box
  ctx.fillStyle = '#1d1414';
  ctx.fillRect(cntX + 19, cntY - 6, 9, 6);
  ctx.fillStyle = '#c9a46a';
  ctx.fillRect(cntX + 20, cntY - 5, 7, 5);
  // Gold LP Record Trophy Stand
  ctx.fillStyle = '#1d1414';
  ctx.fillRect(cntX + 34, cntY - 8, 10, 8);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(cntX + 36, cntY - 7, 6, 6);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(cntX + 38, cntY - 5, 2, 2);

  // 12. Lush Shop Monstera Plant (x: 13, y: 12, w: 1, h: 1)
  const plX = 13 * 16;
  const plY = 12 * 16;
  ctx.fillStyle = '#2f8a55';
  ctx.fillRect(plX + 3, plY - 4, 10, 8);
  ctx.fillStyle = '#47b06f';
  ctx.fillRect(plX + 5, plY - 6, 6, 6);
  ctx.fillStyle = '#236b42';
  ctx.fillRect(plX + 2, plY + 1, 3, 3);
  ctx.fillRect(plX + 11, plY + 1, 3, 3);
  ctx.fillStyle = '#1d1414';
  ctx.fillRect(plX + 4, plY + 6, 8, 9);
  ctx.fillStyle = '#e0a526';
  ctx.fillRect(plX + 5, plY + 7, 6, 7);

  // 13. Vintage Red Bandung Scooter on Showroom Pad (x: 10, y: 12, w: 2, h: 1)
  const mbX = 10 * 16;
  const mbY = 12 * 16;
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(mbX + 2, mbY + 13, 26, 3);
  ctx.fillStyle = '#141010';
  ctx.fillRect(mbX + 3, mbY + 8, 6, 6);
  ctx.fillRect(mbX + 19, mbY + 8, 6, 6);
  ctx.fillStyle = '#d8d8e0';
  ctx.fillRect(mbX + 5, mbY + 10, 2, 2);
  ctx.fillRect(mbX + 21, mbY + 10, 2, 2);
  ctx.fillStyle = '#c4472a';
  ctx.fillRect(mbX + 7, mbY + 4, 14, 6);
  ctx.fillStyle = '#ff7a59';
  ctx.fillRect(mbX + 9, mbY + 2, 8, 4);
  ctx.fillStyle = '#2b1a10';
  ctx.fillRect(mbX + 8, mbY + 1, 6, 2);
  ctx.fillStyle = '#9a9aa8';
  ctx.fillRect(mbX + 19, mbY - 1, 2, 6);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(mbX + 22, mbY + 2, 3, 2);

  // 14. Door Exit Mat (x: 7, y: 14, w: 1, h: 1)
  const emX = 7 * 16;
  const emY = 14 * 16;
  ctx.fillStyle = '#9a6236';
  ctx.fillRect(emX, emY, 16, 16);
  ctx.fillStyle = '#33110f';
  ctx.fillRect(emX + 1, emY + 1, 14, 13);
  ctx.fillStyle = '#6b2a2a';
  ctx.fillRect(emX + 2, emY + 2, 12, 11);
  for (let t = 0; t < 4; t++) {
    ctx.fillStyle = '#e0a526';
    ctx.fillRect(emX + 4 + t, emY + 4 + t, 1, 2);
    ctx.fillRect(emX + 11 - t, emY + 4 + t, 1, 2);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// HOME 2F — ZULFAN'S PLACE (Lounge, Workstation, TV & Balcony)
// ─────────────────────────────────────────────────────────────────────────────

export const HOME2F_COLS = 15;
export const HOME2F_ROWS = 13;
export const HOME2F_SPAWN: { x: number; y: number; dir: Dir } = { x: 12, y: 4, dir: 'down' };

export const HOME2F_COLLISION: Uint8Array = new Uint8Array(HOME2F_COLS * HOME2F_ROWS);

// Populate 2F walls (Rows 0-1 are top wall, row 12 is bottom wall, col 0 & 14 are side borders)
for (let y = 0; y < HOME2F_ROWS; y++) {
  for (let x = 0; x < HOME2F_COLS; x++) {
    if (y < 2) HOME2F_COLLISION[y * HOME2F_COLS + x] = 1;
    if (x === 0 || x === HOME2F_COLS - 1) HOME2F_COLLISION[y * HOME2F_COLS + x] = 1;
    if (y === HOME2F_ROWS - 1) HOME2F_COLLISION[y * HOME2F_COLS + x] = 1;
  }
}

function mark2FSolid(x: number, y: number, w: number, h: number) {
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) {
      const idx = (y + dy) * HOME2F_COLS + (x + dx);
      if (idx >= 0 && idx < HOME2F_COLLISION.length) {
        HOME2F_COLLISION[idx] = 1;
      }
    }
  }
}

// Solid 2F furniture (Redesigned 2F Zulfan's Place — 4 Cozy Loft Zones, Zero Overlap!)
mark2FSolid(1, 2, 1, 2);   // Smart Mint Fridge (Kitchenette Left)
mark2FSolid(2, 2, 1, 1);   // Mini Espresso & Ramen Kitchenette Counter
mark2FSolid(5, 2, 3, 1);   // Retro CRT TV & Console
mark2FSolid(9, 2, 2, 1);   // Dev Bookshelf & Gym Trophy Shelf
// (12..13, 2) is walkable stairs down to 1F
mark2FSolid(3, 6, 1, 1);   // Iced Coffee Side Table (Left of Sofa)
mark2FSolid(4, 6, 3, 1);   // Comfy Retro Teal Sofa
mark2FSolid(7, 6, 2, 1);   // Digital Twin Lucario (Animated PMD) on Cyan Aura Pad
mark2FSolid(1, 9, 2, 2);   // Trainer's Bed with Poké Ball Quilt (Bedroom Zone)
mark2FSolid(9, 9, 1, 1);   // Jetson / Kafka Edge AI Server Mini-Rack
mark2FSolid(10, 9, 3, 1);  // Wide Dual-Screen Zulfan-OS Workstation Desk (chair tucked at 11,10 walkable!)
mark2FSolid(1, 11, 1, 1);  // Areca Palm Plant
mark2FSolid(13, 11, 1, 1); // Lucky Bamboo Plant

export const HOME2F_PROPS: RoomProp[] = [
  {
    id: 'home2f-fridge',
    name: 'Fridge',
    x: 1,
    y: 2,
    w: 1,
    h: 2,
    lines: [
      "Zulfan's retro mint fridge, packed with Chilled Fresh Water, Oran Berries, and visitor sticky notes!",
      'Grab free chilled snacks every 5 minutes or pin a note to the fridge door.',
    ],
  },
  {
    id: 'home2f-kitchen',
    name: 'Snack Bar',
    x: 2,
    y: 2,
    w: 1,
    h: 1,
    lines: [
      'A cozy midnight kitchenette counter with an electric pour-over kettle, matcha mug, and instant ramen!',
      'Open the Fridge Chilled Snack Shelf or grab an Iced Coffee boost.',
    ],
  },
  {
    id: 'home2f-tv',
    name: 'TV',
    x: 5,
    y: 2,
    w: 3,
    h: 1,
    lines: [
      'A retro CRT television hooked up to a classic game console.',
      'Watch 4 live Town News channels or jump straight into EKANS.EXE!',
    ],
  },
  {
    id: 'home2f-bookshelf',
    name: 'Dev & Trophy Shelf',
    x: 9,
    y: 2,
    w: 2,
    h: 1,
    lines: [
      'Stacked with AI/Computer Vision journals, distributed systems books, and glowing Gym Badge cases!',
      'Inspect your Hall of Fame Trophies or browse Zulfan\'s verified portfolio archive.',
    ],
  },
  {
    id: 'home2f-coffee',
    name: 'Coffee',
    x: 3,
    y: 6,
    w: 1,
    h: 1,
    lines: ['A freshly brewed Bandung iced coffee with a metal phin dripper. Sip for +45s Speed & +25 Lead HP!'],
  },
  {
    id: 'home2f-couch',
    name: 'Couch',
    x: 4,
    y: 6,
    w: 3,
    h: 1,
    lines: ['A comfy retro teal sofa with crimson and gold pillows — perfect for watching 2F Retro TV or resting.'],
  },
  {
    id: 'home2f-twin',
    name: 'Lucario (AI Twin)',
    x: 7,
    y: 6,
    w: 2,
    h: 1,
    lines: [
      "Lucario — Zulfan's Aura-sensing AI Digital Twin standing on a Cyan Holographic Pad!",
      'He senses Aura telemetry and knows all about YOLOv11 Computer Vision, IoT, robotics, and cloud-native backends.',
    ],
  },
  {
    id: 'home2f-bed',
    name: "Trainer's Bed",
    x: 1,
    y: 9,
    w: 2,
    h: 2,
    lines: [
      "Zulfan's cozy Trainer Bed with a crisp Poké Ball quilt and warm amber bedside lamp.",
      'Rest here anytime to restore 100% HP for every Pokémon in your Active Party!',
    ],
  },
  {
    id: 'home2f-server',
    name: 'Edge AI Rack',
    x: 9,
    y: 9,
    w: 1,
    h: 1,
    lines: [
      'Compact matte-black Jetson Orin Nano + Kafka/Redis Edge AI cluster humming beside the desk.',
      'Launch the TensorRT INT8/FP16 benchmark profiler or inspect live Digital Twin traces!',
    ],
  },
  {
    id: 'home2f-computer',
    name: 'Computer',
    x: 10,
    y: 9,
    w: 3,
    h: 1,
    lines: [
      "Zulfan's dual-screen developer workstation running Zulfan-OS v2.7 Fullscreen (Arch · Neovim · Poké-Link).",
      'Sit down to run CLI commands, TensorRT benchmarks, Bill\'s PC Box, or play EKANS.EXE!',
    ],
  },
  {
    id: 'home2f-palm',
    name: 'Areca Palm',
    x: 1,
    y: 11,
    w: 1,
    h: 1,
    lines: ['An areca palm plant in an indigo ceramic pot beside the bedroom corner.'],
  },
  {
    id: 'home2f-bamboo',
    name: 'Lucky Bamboo',
    x: 13,
    y: 11,
    w: 1,
    h: 1,
    lines: ['Lucky bamboo in a decorative ceramic container, thriving beside the dev workstation.'],
  },
  {
    id: 'home2f-stairs-down',
    name: 'Downstairs',
    x: 12,
    y: 2,
    w: 2,
    h: 1,
    lines: [
      'Stairs leading back down to 1F Crate & Closet (DJ Studio, Vinyl Lounge & Streetwear Boutique).',
      'Head downstairs anytime!',
    ],
    action: { label: 'Go Downstairs' },
  },
];

function drawLoftWoodTile(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const rx = x * 16;
  const ry = y * 16;
  // Warm honey-oak loft hardwood (brighter & cozier than 1F espresso walnut)
  const baseTone = (x + y) % 2 === 0 ? '#b67d47' : '#ad7540';
  ctx.fillStyle = baseTone;
  ctx.fillRect(rx, ry, 16, 16);

  ctx.fillStyle = '#976334';
  ctx.fillRect(rx, ry + 7, 16, 1);
  ctx.fillRect(rx, ry + 15, 16, 1);
  const jA = (x * 7 + y * 5) % 12 + 2;
  const jB = (x * 3 + y * 11 + 5) % 12 + 2;
  ctx.fillRect(rx + jA, ry, 1, 7);
  ctx.fillRect(rx + jB, ry + 8, 1, 7);

  ctx.fillStyle = '#c89056';
  if ((x * 5 + y) % 3 === 0) ctx.fillRect(rx + 2, ry + 2, 5, 1);
  if ((x + y * 3) % 4 === 0) ctx.fillRect(rx + 6, ry + 10, 6, 1);
}

/**
 * Render Home 2F Honey-Oak Loft Floor with 4 Distinct Themed Zones & Bottom Baseboard
 */
export function renderHome2FFloor(ctx: CanvasRenderingContext2D) {
  // 1. Honey-Oak Loft Hardwood Base (rows 2 to 11)
  for (let r = 2; r < 12; r++) {
    for (let c = 1; c < HOME2F_COLS - 1; c++) {
      drawLoftWoodTile(ctx, c, r);
    }
  }

  // 2. Ambient 2.5D Wall Occlusion Shadows
  ctx.fillStyle = 'rgba(35, 18, 10, 0.24)';
  ctx.fillRect(16, 32, (HOME2F_COLS - 2) * 16, 4);
  ctx.fillRect(16, 32, 3, 10 * 16);
  ctx.fillRect((HOME2F_COLS - 1) * 16 - 3, 32, 3, 10 * 16);
  ctx.fillRect(16, 12 * 16 - 3, (HOME2F_COLS - 2) * 16, 3);

  // 3. ZONE A — Smart Kitchenette Mint-Cream Checkered Ceramic Floor (x: 1..3, y: 2..4)
  const ktX = 16;
  const ktY = 32;
  const ktW = 48;
  const ktH = 44;
  ctx.fillStyle = '#5e3a22';
  ctx.fillRect(ktX, ktY, ktW + 2, ktH + 2);
  for (let ty = 0; ty < ktH; ty += 8) {
    for (let tx = 0; tx < ktW; tx += 8) {
      const isLight = ((tx / 8) + (ty / 8)) % 2 === 0;
      ctx.fillStyle = isLight ? '#eef7f4' : '#9cc8be';
      ctx.fillRect(ktX + tx, ktY + ty, 8, Math.min(8, ktH - ty));
    }
  }

  // 4. ZONE B — Grand Retro Living Room & Aura Lounge Carpet (x: 3..8, y: 3..7 -> 46..146, 52..118)
  const lrX = 46;
  const lrY = 52;
  const lrW = 100;
  const lrH = 66;
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(lrX + 2, lrY + 2, lrW, lrH);
  ctx.fillStyle = '#e0b040'; // Gold fringe border
  ctx.fillRect(lrX, lrY, lrW, lrH);
  ctx.fillStyle = '#a8322d'; // Deep crimson frame
  ctx.fillRect(lrX + 2, lrY + 2, lrW - 4, lrH - 4);
  ctx.fillStyle = '#c4473d'; // Rich warm rug center
  ctx.fillRect(lrX + 6, lrY + 6, lrW - 12, lrH - 12);
  // Stitched gold trim & corner geometric motifs
  ctx.fillStyle = '#e0b040';
  for (let t = lrX + 6; t < lrX + lrW - 6; t += 6) {
    ctx.fillRect(t, lrY + 3, 2, 1);
    ctx.fillRect(t, lrY + lrH - 4, 2, 1);
  }
  for (const [cx, cy] of [
    [lrX + 8, lrY + 8],
    [lrX + lrW - 12, lrY + 8],
    [lrX + 8, lrY + lrH - 12],
    [lrX + lrW - 12, lrY + lrH - 12],
  ]) {
    ctx.fillStyle = '#f5d076';
    ctx.fillRect(cx, cy, 4, 4);
    ctx.fillStyle = '#a8322d';
    ctx.fillRect(cx + 1, cy + 1, 2, 2);
  }

  // 5. ZONE C — Cozy Trainer Bedroom Tufted Indigo-Cream Rug (x: 1..4, y: 8..11 -> 18..76, 132..186)
  const bdX = 18;
  const bdY = 132;
  const bdW = 58;
  const bdH = 54;
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(bdX, bdY, bdW, bdH);
  ctx.fillStyle = '#2d4675';
  ctx.fillRect(bdX + 2, bdY + 2, bdW - 4, bdH - 4);
  ctx.fillStyle = '#3b5c96';
  ctx.fillRect(bdX + 5, bdY + 5, bdW - 10, bdH - 10);
  // Warm cream stitched border
  ctx.fillStyle = '#f8efd4';
  for (let i = 4; i < bdW - 6; i += 6) {
    ctx.fillRect(bdX + i, bdY + 3, 3, 1);
    ctx.fillRect(bdX + i, bdY + bdH - 4, 3, 1);
  }

  // 6. ZONE D — Cyber Edge-AI Workstation Anti-Static Tech Mat (x: 9..13, y: 8..11 -> 142..220, 134..186)
  const dvX = 142;
  const dvY = 134;
  const dvW = 78;
  const dvH = 52;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(dvX, dvY, dvW, dvH);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(dvX + 2, dvY + 2, dvW - 4, dvH - 4);
  // Subtle cyan circuit border & traces
  ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
  ctx.fillRect(dvX + 2, dvY + 2, dvW - 4, 1);
  ctx.fillRect(dvX + 2, dvY + dvH - 3, dvW - 4, 1);
  ctx.fillRect(dvX + 2, dvY + 2, 1, dvH - 4);
  ctx.fillRect(dvX + dvW - 3, dvY + 2, 1, dvH - 4);
  ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
  ctx.fillRect(dvX + 10, dvY + 12, dvW - 20, 1);
  ctx.fillRect(dvX + 10, dvY + 38, dvW - 20, 1);
  ctx.fillRect(dvX + 38, dvY + 12, 1, 26);

  // 7. Staircase Landing Welcome Mat (x: 12..13, y: 4)
  ctx.fillStyle = '#5e3a22';
  ctx.fillRect(190, 62, 30, 16);
  ctx.fillStyle = '#c4844f';
  ctx.fillRect(191, 63, 28, 14);
  ctx.fillStyle = '#e0b040';
  ctx.fillRect(193, 65, 24, 1);
  ctx.fillRect(193, 74, 24, 1);

  // 8. Soft Warm Overhead Ambient Pools
  ctx.save();
  ctx.fillStyle = 'rgba(255, 232, 175, 0.08)';
  ctx.beginPath();
  ctx.arc(104, 82, 34, 0, Math.PI * 2); // Living lounge glow
  ctx.arc(46, 158, 22, 0, Math.PI * 2); // Bedroom warm glow
  ctx.fill();
  ctx.fillStyle = 'rgba(56, 189, 248, 0.07)';
  ctx.beginPath();
  ctx.arc(180, 158, 28, 0, Math.PI * 2); // Dev workstation cyan glow
  ctx.fill();
  ctx.restore();

  // 9. Bottom baseboard wall at row 12
  const botY = 12 * 16;
  const fullW = HOME2F_COLS * 16;
  ctx.fillStyle = '#5e3a22';
  ctx.fillRect(0, botY, fullW, 16);
  ctx.fillStyle = '#e9b949';
  ctx.fillRect(0, botY + 3, fullW, 10);
  ctx.fillStyle = '#7a4d2e';
  ctx.fillRect(0, botY, fullW, 1);

  // Decorative panel inserts on bottom wall
  for (const c of [3, 10]) {
    const px = c * 16;
    ctx.fillStyle = '#2b1d14';
    ctx.fillRect(px, botY + 2, 32, 12);
    ctx.fillStyle = '#bfe3ee';
    ctx.fillRect(px + 1, botY + 3, 30, 10);
    for (const subX of [px + 1, px + 16]) {
      ctx.fillStyle = '#2f6b4f';
      ctx.fillRect(subX, botY + 3, 15, 10);
      for (let s = 0; s < 4; s++) {
        ctx.fillStyle = '#22503a';
        ctx.fillRect(subX, botY + 4 + s * 2, 15, 1);
      }
    }
  }
}

/**
 * Render Home 2F Walls, Flags, Analogue Clock, Window, Lanterns & Stairwell
 */
export function renderHome2FWalls(ctx: CanvasRenderingContext2D, tick: number) {
  const fullW = HOME2F_COLS * 16;

  // 1. Top slatted wall (rows 0 & 1 = 32px height)
  ctx.fillStyle = '#e9b949';
  ctx.fillRect(0, 0, fullW, 32);

  // Horizontal wood plank slats
  for (let i = 0; i < 32 / 3; i++) {
    const rx = ((i * 37) % fullW);
    const ry = 5 + ((i * 19) % 20);
    ctx.fillStyle = '#d6a63c';
    ctx.fillRect(rx, ry, 2, 1);
  }
  ctx.fillStyle = '#5e3a22';
  ctx.fillRect(0, 0, fullW, 4);
  ctx.fillStyle = '#432817';
  ctx.fillRect(0, 4, fullW, 1);
  ctx.fillStyle = '#5e3a22';
  ctx.fillRect(0, 28, fullW, 4);
  ctx.fillStyle = '#7a4d2e';
  ctx.fillRect(0, 28, fullW, 1);

  // Left and right wall pillars
  for (let r = 2; r < HOME2F_ROWS - 1; r++) {
    ctx.fillStyle = '#5e3a22';
    ctx.fillRect(0, r * 16, 16, 16);
    ctx.fillRect(fullW - 16, r * 16, 16, 16);
    ctx.fillStyle = '#7a4d2e';
    ctx.fillRect(15, 32, 1, (HOME2F_ROWS - 3) * 16);
    ctx.fillRect(fullW - 16, 32, 1, (HOME2F_ROWS - 3) * 16);
  }

  // 2. Hanging Lanterns (x: 24, x: 84)
  for (const lx of [24, 84]) {
    ctx.fillStyle = '#2b1d14';
    ctx.fillRect(lx, 4, 1, 4);
    ctx.fillStyle = '#e0b040';
    ctx.fillRect(lx - 2, 8, 5, 1);
    ctx.fillStyle = '#c8322b';
    ctx.fillRect(lx - 4, 9, 9, 7);
    ctx.fillRect(lx - 3, 8, 7, 9);
    ctx.fillStyle = '#e85a3c';
    ctx.fillRect(lx - 2, 9, 2, 7);
    ctx.fillStyle = '#a8231c';
    ctx.fillRect(lx + 2, 9, 1, 7);
    ctx.fillStyle = '#e0b040';
    ctx.fillRect(lx - 2, 17, 5, 1);
    ctx.fillRect(lx, 18, 1, 4);

    // Warm ambient flicker
    const fAlpha = 0.12 + Math.sin(tick * 0.1 + lx) * 0.03;
    ctx.fillStyle = `rgba(255, 190, 90, ${fAlpha})`;
    ctx.fillRect(lx - 9, 4, 19, 20);
    ctx.fillRect(lx - 6, 1, 13, 26);
  }

  // 3. Indonesian Flag (Merah Putih) at x: 34, y: 7, w: 28, h: 18
  const f1X = 34;
  const f1Y = 7;
  // Rod and finials
  ctx.fillStyle = '#2b1d14';
  ctx.fillRect(f1X - 2, f1Y - 2, 32, 2);
  ctx.fillStyle = '#e0b040';
  ctx.fillRect(f1X - 3, f1Y - 2, 1, 2);
  ctx.fillRect(f1X + 30, f1Y - 2, 1, 2);
  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(f1X + 1, f1Y + 1, 28, 19);
  // Top half: Red
  ctx.fillStyle = '#da251d';
  ctx.fillRect(f1X, f1Y, 28, 9);
  // Bottom half: White
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(f1X, f1Y + 9, 28, 9);
  ctx.fillStyle = '#b81d16';
  ctx.fillRect(f1X, f1Y + 8, 28, 1);

  // 4. Analogue Wall Clock at (72, 15)
  const clkX = 72;
  const clkY = 15;
  for (let dy = -7; dy <= 7; dy++) {
    for (let dx = -7; dx <= 7; dx++) {
      const distSq = dx * dx + dy * dy;
      if (distSq <= 49) {
        if (distSq > 36) ctx.fillStyle = '#2b1d14';
        else if (distSq > 25) ctx.fillStyle = '#7a4d2e';
        else ctx.fillStyle = '#fffaf0';
        ctx.fillRect(clkX + dx, clkY + dy, 1, 1);
      }
    }
  }
  // Clock ticks at 12, 3, 6, 9
  ctx.fillStyle = '#2b1d14';
  ctx.fillRect(clkX, clkY - 4, 1, 1);
  ctx.fillRect(clkX + 4, clkY, 1, 1);
  ctx.fillRect(clkX, clkY + 4, 1, 1);
  ctx.fillRect(clkX - 4, clkY, 1, 1);

  // Clock hands (animated with real time)
  const now = new Date();
  const h = now.getHours();
  const m = now.getMinutes();
  const hourAngle = ((h % 12 + m / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minAngle = (m / 60) * Math.PI * 2 - Math.PI / 2;
  // Hour hand (length 3)
  for (let i = 1; i <= 3; i++) {
    ctx.fillRect(clkX + Math.round(Math.cos(hourAngle) * i), clkY + Math.round(Math.sin(hourAngle) * i), 1, 1);
  }
  // Minute hand (length 5, crimson)
  ctx.fillStyle = '#da251d';
  for (let i = 1; i <= 5; i++) {
    ctx.fillRect(clkX + Math.round(Math.sin(minAngle + Math.PI / 2) * i), clkY + Math.round(Math.cos(minAngle - Math.PI / 2) * i), 1, 1);
  }
  ctx.fillStyle = '#2b1d14';
  ctx.fillRect(clkX, clkY, 1, 1);

  // 5. Poké Ball Crest Pennant Flag at x: 130, y: 7 (matches 2F DeskModal banner)
  const f2X = 130;
  const f2Y = 7;
  ctx.fillStyle = '#2b1d14';
  ctx.fillRect(f2X - 2, f2Y - 2, 32, 2);
  ctx.fillStyle = '#e0b040';
  ctx.fillRect(f2X - 3, f2Y - 2, 1, 2);
  ctx.fillRect(f2X + 30, f2Y - 2, 1, 2);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(f2X + 1, f2Y + 1, 28, 19);
  ctx.fillStyle = '#1d1160';
  ctx.fillRect(f2X, f2Y, 28, 18);
  ctx.fillStyle = '#00788c';
  ctx.fillRect(f2X, f2Y, 28, 2);
  ctx.fillRect(f2X, f2Y + 16, 28, 2);
  // Crisp pixel Poké Ball crest
  ctx.fillStyle = '#18181b';
  ctx.fillRect(f2X + 9, f2Y + 3, 10, 12);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(f2X + 10, f2Y + 4, 8, 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(f2X + 11, f2Y + 5, 2, 1);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(f2X + 10, f2Y + 10, 8, 4);
  ctx.fillStyle = '#18181b';
  ctx.fillRect(f2X + 9, f2Y + 8, 10, 2);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(f2X + 13, f2Y + 8, 2, 2);

  // 6. Guild / Informatics Flag at x: 164, y: 7
  const f3X = 164;
  const f3Y = 7;
  ctx.fillStyle = '#2b1d14';
  ctx.fillRect(f3X - 2, f3Y - 2, 32, 2);
  ctx.fillStyle = '#e0b040';
  ctx.fillRect(f3X - 3, f3Y - 2, 1, 2);
  ctx.fillRect(f3X + 30, f3Y - 2, 1, 2);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(f3X + 1, f3Y + 1, 28, 19);
  ctx.fillStyle = '#0b4f8a';
  ctx.fillRect(f3X, f3Y, 28, 18);
  ctx.fillStyle = '#fed141';
  ctx.fillRect(f3X, f3Y + 16, 28, 1);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(f3X, f3Y + 17, 28, 1);
  // Pixel emblem (∑ X or IF)
  ctx.fillStyle = '#fed141';
  // Sigma / I
  ctx.fillRect(f3X + 7, f3Y + 5, 5, 1);
  ctx.fillRect(f3X + 7, f3Y + 6, 2, 1);
  ctx.fillRect(f3X + 9, f3Y + 7, 2, 1);
  ctx.fillRect(f3X + 7, f3Y + 8, 2, 1);
  ctx.fillRect(f3X + 7, f3Y + 9, 5, 1);
  // Chi / F
  ctx.fillRect(f3X + 15, f3Y + 5, 2, 2);
  ctx.fillRect(f3X + 19, f3Y + 5, 2, 2);
  ctx.fillRect(f3X + 16, f3Y + 7, 4, 2);
  ctx.fillRect(f3X + 15, f3Y + 9, 2, 2);
  ctx.fillRect(f3X + 19, f3Y + 9, 2, 2);

  // 7. Window with Night View at x: 198, y: 7, w: 20, h: 16
  const winX = 198;
  const winY = 7;
  // Wooden frame
  ctx.fillStyle = '#432817';
  ctx.fillRect(winX - 2, winY - 2, 24, 20);
  // Night sky background
  ctx.fillStyle = '#141b3a';
  ctx.fillRect(winX, winY, 20, 8);
  ctx.fillStyle = '#2a3266';
  ctx.fillRect(winX, winY + 8, 20, 8);
  // Stars
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(winX + 2, winY + 2, 1, 1);
  ctx.fillRect(winX + 7, winY + 4, 1, 1);
  ctx.fillRect(winX + 11, winY + 1, 1, 1);
  ctx.fillRect(winX + 3, winY + 6, 1, 1);
  // Crescent moon
  ctx.fillStyle = '#fff3c4';
  ctx.fillRect(winX + 14, winY + 2, 3, 3);
  ctx.fillStyle = '#141b3a';
  ctx.fillRect(winX + 15, winY + 2, 2, 1);
  // Distant building rooftops with glowing windows
  ctx.fillStyle = '#2a2340';
  ctx.fillRect(winX + 1, winY + 10, 5, 6);
  ctx.fillStyle = '#352c4f';
  ctx.fillRect(winX + 7, winY + 8, 6, 8);
  ctx.fillStyle = '#2a2340';
  ctx.fillRect(winX + 14, winY + 11, 5, 5);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(winX + 9, winY + 10, 1, 1);
  ctx.fillRect(winX + 9, winY + 13, 1, 1);
  // Window mullions
  ctx.fillStyle = '#432817';
  ctx.fillRect(winX + 9, winY, 2, 16);
  ctx.fillRect(winX, winY + 7, 20, 1);
  // Green side curtains
  ctx.fillStyle = '#24533d';
  ctx.fillRect(winX - 6, winY - 2, 5, 20);
  ctx.fillRect(winX + 21, winY - 2, 5, 20);
  ctx.fillStyle = '#3f8a64';
  for (let cy = winY; cy < winY + 16; cy += 2) {
    ctx.fillRect(winX - 5, cy, 3, 1);
    ctx.fillRect(winX + 22, cy, 3, 1);
  }
  // Terracotta flower planter underneath
  ctx.fillStyle = '#7a4d2e';
  ctx.fillRect(winX - 4, winY + 18, 28, 2);
  ctx.fillStyle = '#4f9d4a';
  ctx.fillRect(winX + 1, winY + 16, 4, 2);
  ctx.fillRect(winX + 15, winY + 16, 4, 2);
  ctx.fillStyle = '#c9786a';
  ctx.fillRect(winX + 1, winY + 18, 4, 1);
  ctx.fillRect(winX + 15, winY + 18, 4, 1);

  // 8. Stairwell Down at x: 192 (Col 12), y: 32 (Row 2), w: 32, h: 32
  const swX = 12 * 16;
  const swY = 2 * 16;
  const swH = 32;
  ctx.fillStyle = '#2b1d14';
  ctx.fillRect(swX, swY, 32, swH);
  // Wooden steps descending
  const stepColors = ['#c4844f', '#b0703f', '#965a30', '#7a4d2e', '#5e3a22'];
  stepColors.forEach((color, idx) => {
    const sy = swY + swH - (idx + 1) * 6;
    ctx.fillStyle = color;
    ctx.fillRect(swX + 3, sy, 28, 4);
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(swX + 3, sy + 4, 28, 2);
  });
  // Handrail
  ctx.fillStyle = '#432817';
  ctx.fillRect(swX, swY, 3, swH);
  ctx.fillStyle = '#7a4d2e';
  ctx.fillRect(swX + 1, swY, 1, swH - 2);
  ctx.fillStyle = '#432817';
  ctx.fillRect(swX - 1, swY + swH - 9, 4, 9);
  ctx.fillStyle = '#e0b040';
  ctx.fillRect(swX, swY + swH - 9, 2, 1);
}

let homeLucarioAuraUntil = 0;

export function triggerHomeLucarioAura(durationMs = 1500) {
  homeLucarioAuraUntil = Date.now() + durationMs;
  triggerHomeAnimation('LUCARIO AURA SPHERE! 🌀', '#38bdf8', 'pc', 'home2f-twin', '2F');
}

/**
 * Render Home 2F Props (Fridge, Kitchenette, TV, Dev Bookshelf, Coffee, Sofa,
 * Animated PMD Lucario Digital Twin, Trainer's Bed, Edge AI Rack, Dual-Screen Workstation, Plants)
 */
export function renderHome2FProps(ctx: CanvasRenderingContext2D, tick: number, pmdAnimator?: PokemonPMDAnimator) {
  // 1. Fridge at x: 1, y: 2 (w: 1, h: 2)
  const frX = 1 * 16;
  const frY = 2 * 16 - 8;
  const frH = 2 * 16 + 6;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(frX + 2, frY + frH, 14, 2);
  ctx.fillStyle = '#2b1d14';
  ctx.fillRect(frX + 1, frY, 14, frH);
  ctx.fillStyle = '#9fd3c7';
  ctx.fillRect(frX + 2, frY + 1, 12, frH - 2);
  ctx.fillStyle = '#d4f0e8';
  ctx.fillRect(frX + 2, frY + 1, 1, frH - 2);
  ctx.fillStyle = '#7fb8ab';
  ctx.fillRect(frX + 13, frY + 1, 1, frH - 2);
  ctx.fillStyle = '#2b1d14';
  ctx.fillRect(frX + 2, frY + 11, 12, 1);
  ctx.fillStyle = '#c0c6cc';
  ctx.fillRect(frX + 11, frY + 4, 1, 5);
  ctx.fillRect(frX + 11, frY + 14, 1, 7);
  const notes = [
    { dx: 3, dy: 3, bg: '#fff6b8', pin: '#da251d' },
    { dx: 4, dy: 15, bg: '#ffd1dc', pin: '#e0b040' },
    { dx: 7, dy: 22, bg: '#cfe8ff', pin: '#6aa89f' },
    { dx: 3, dy: 28, bg: '#fff6b8', pin: '#2f6db5' },
  ];
  for (const n of notes) {
    ctx.fillStyle = n.bg;
    ctx.fillRect(frX + n.dx, frY + n.dy, 5, 5);
    ctx.fillStyle = '#7fb8ab';
    ctx.fillRect(frX + n.dx + 1, frY + n.dy + 2, 3, 1);
    ctx.fillStyle = n.pin;
    ctx.fillRect(frX + n.dx + 2, frY + n.dy, 1, 1);
  }

  // 2. NEW! Mini Espresso & Ramen Kitchenette Counter at x: 2, y: 2 (w: 1, h: 1)
  const knX = 2 * 16;
  const knY = 2 * 16;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(knX + 1, knY + 14, 14, 2);
  ctx.fillStyle = '#2b1d14';
  ctx.fillRect(knX, knY, 16, 15);
  ctx.fillStyle = '#eef7f4'; // Marble countertop
  ctx.fillRect(knX + 1, knY + 1, 14, 4);
  ctx.fillStyle = '#8b5a34'; // Warm oak cabinet
  ctx.fillRect(knX + 1, knY + 5, 14, 9);
  ctx.fillStyle = '#e0b040';
  ctx.fillRect(knX + 6, knY + 9, 4, 1);
  // Gooseneck electric kettle + matcha cup
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(knX + 2, knY - 5, 6, 6);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(knX + 3, knY - 4, 4, 4);
  ctx.fillStyle = '#10b981';
  ctx.fillRect(knX + 10, knY - 3, 4, 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(knX + 11, knY - 2, 2, 1);

  // 3. Media Console & Retro CRT TV at x: 5, y: 2 (w: 3, h: 1)
  const tvX = 5 * 16;
  const tvY = 2 * 16;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(tvX + 3, tvY + 14, 44, 3);
  ctx.fillStyle = '#2b1d14';
  ctx.fillRect(tvX + 1, tvY + 1, 46, 15);
  ctx.fillStyle = '#b0703f';
  ctx.fillRect(tvX + 2, tvY + 2, 44, 12);
  ctx.fillStyle = '#965a30';
  ctx.fillRect(tvX + 2, tvY + 8, 44, 1);
  ctx.fillRect(tvX + 23, tvY + 2, 1, 12);
  ctx.fillStyle = '#e0b040';
  ctx.fillRect(tvX + 20, tvY + 5, 2, 1);
  ctx.fillRect(tvX + 26, tvY + 5, 2, 1);
  ctx.fillRect(tvX + 20, tvY + 11, 2, 1);
  ctx.fillRect(tvX + 26, tvY + 11, 2, 1);

  const crtX = tvX + 8;
  const crtY = tvY - 20;
  ctx.fillStyle = '#2b1d14';
  ctx.fillRect(crtX, crtY, 32, 22);
  ctx.fillStyle = '#cfc6b4';
  ctx.fillRect(crtX + 1, crtY + 1, 30, 20);
  ctx.fillStyle = '#2b1d14';
  ctx.fillRect(crtX + 3, crtY + 3, 20, 16);
  ctx.fillStyle = '#22303f';
  ctx.fillRect(crtX + 4, crtY + 4, 18, 14);
  ctx.fillStyle = '#3d5266';
  ctx.fillRect(crtX + 5, crtY + 5, 3, 1);
  ctx.fillRect(crtX + 5, crtY + 6, 1, 2);
  ctx.fillStyle = '#ffffff';
  for (let t = -3; t <= 3; t++) {
    ctx.fillRect(crtX + 11, crtY + 11 + t, 4 - Math.abs(t), 1);
  }
  ctx.fillStyle = '#2b1d14';
  ctx.fillRect(crtX + 25, crtY + 4, 3, 3);
  ctx.fillStyle = '#e0b040';
  ctx.fillRect(crtX + 26, crtY + 5, 1, 1);
  ctx.fillStyle = '#2b1d14';
  ctx.fillRect(crtX + 25, crtY + 9, 3, 3);
  ctx.fillStyle = '#e0b040';
  ctx.fillRect(crtX + 26, crtY + 10, 1, 1);
  ctx.fillStyle = '#9a917f';
  for (let s = 0; s < 3; s++) {
    ctx.fillRect(crtX + 24, crtY + 14 + s * 2, 5, 1);
  }
  const antX = crtX + 16;
  ctx.fillStyle = '#2b1d14';
  ctx.fillRect(antX - 3, crtY - 2, 6, 2);
  for (let a = 1; a <= 9; a++) {
    ctx.fillRect(antX - 2 - a, crtY - 2 - a, 1, 1);
    ctx.fillRect(antX + 1 + a, crtY - 2 - a, 1, 1);
  }
  ctx.fillStyle = '#c0c6cc';
  ctx.fillRect(antX - 12, crtY - 12, 2, 2);
  ctx.fillRect(antX + 10, crtY - 12, 2, 2);

  // 4. NEW! Dev & Gym Trophy Bookshelf at x: 9, y: 2 (w: 2, h: 1)
  const bsX = 9 * 16;
  const bsY = 2 * 16;
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(bsX + 2, bsY + 15, 28, 2);
  ctx.fillStyle = '#2b1d14';
  ctx.fillRect(bsX + 1, bsY - 14, 30, 30);
  ctx.fillStyle = '#7a4d2e';
  ctx.fillRect(bsX + 2, bsY - 13, 28, 28);
  // 3 recessed shelves
  for (const sy of [bsY - 11, bsY - 3, bsY + 5]) {
    ctx.fillStyle = '#3d2415';
    ctx.fillRect(bsX + 4, sy, 24, 6);
  }
  // Row 1: Golden Gym Trophy + Poké Ball display
  ctx.fillStyle = '#fde047';
  ctx.fillRect(bsX + 7, bsY - 10, 5, 4);
  ctx.fillRect(bsX + 8, bsY - 6, 3, 1);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(bsX + 17, bsY - 10, 4, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(bsX + 17, bsY - 8, 4, 2);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(bsX + 23, bsY - 9, 3, 4);
  // Row 2 & 3: Colorful AI / Robotics / Algorithms books
  const bookCols = ['#dc2626', '#38bdf8', '#f59e0b', '#10b981', '#a855f7', '#ec4899', '#f8fafc'];
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = bookCols[i % bookCols.length];
    ctx.fillRect(bsX + 5 + i * 3, bsY - 2, 2, 5);
    ctx.fillStyle = bookCols[(i + 3) % bookCols.length];
    ctx.fillRect(bsX + 5 + i * 3, bsY + 6, 2, 5);
  }

  // 5. Iced Coffee Side Table & Phin Dripper at x: 3, y: 6 (Left of Sofa)
  const cfX = 3 * 16;
  const cfY = 6 * 16;
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(cfX + 3, cfY + 14, 10, 2);
  ctx.fillStyle = '#2b1d14';
  ctx.fillRect(cfX + 1, cfY + 2, 14, 3);
  ctx.fillStyle = '#b0703f';
  ctx.fillRect(cfX + 2, cfY + 2, 12, 2);
  ctx.fillStyle = '#5e3a22';
  ctx.fillRect(cfX + 7, cfY + 5, 2, 9);
  ctx.fillRect(cfX + 4, cfY + 13, 8, 2);
  ctx.fillStyle = '#2b1d14';
  ctx.fillRect(cfX + 2, cfY - 7, 5, 9);
  ctx.fillStyle = '#5a3420';
  ctx.fillRect(cfX + 3, cfY - 6, 3, 4);
  ctx.fillStyle = '#f2e6cc';
  ctx.fillRect(cfX + 3, cfY - 2, 3, 3);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cfX + 3, cfY - 6, 1, 1);
  ctx.fillStyle = '#fffaf0';
  ctx.fillRect(cfX + 9, cfY - 2, 5, 4);
  ctx.fillStyle = '#c0c6cc';
  ctx.fillRect(cfX + 9, cfY - 7, 5, 5);
  ctx.fillStyle = '#8a929a';
  ctx.fillRect(cfX + 10, cfY - 8, 3, 1);

  // 6. Comfy Retro Teal Sofa at x: 4, y: 6 (w: 3, h: 1)
  const couchX = 4 * 16;
  const couchW = 3 * 16;
  const couchY = 6 * 16;
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(couchX + 2, couchY + 13, couchW - 2, 3);
  // Throw pillows
  ctx.fillStyle = '#2b1d14';
  ctx.fillRect(couchX + 8, couchY - 5, 8, 6);
  ctx.fillStyle = '#c4473d';
  ctx.fillRect(couchX + 9, couchY - 4, 6, 5);
  ctx.fillStyle = '#2b1d14';
  ctx.fillRect(couchX + couchW - 16, couchY - 5, 8, 6);
  ctx.fillStyle = '#e0b040';
  ctx.fillRect(couchX + couchW - 15, couchY - 4, 6, 5);
  const cInX = couchX + 4;
  const cInW = couchW - 8;
  ctx.fillStyle = '#2b1d14';
  ctx.fillRect(cInX, couchY - 1, cInW, 15);
  ctx.fillStyle = '#2e6b5a';
  ctx.fillRect(cInX + 1, couchY, cInW - 2, 13);
  ctx.fillStyle = '#3f8a74';
  ctx.fillRect(cInX + 1, couchY, cInW - 2, 2);
  ctx.fillStyle = '#22503f';
  ctx.fillRect(cInX + 1, couchY + 12, cInW - 2, 1);
  ctx.fillRect(cInX + Math.round(cInW / 2), couchY + 2, 1, 10);
  ctx.fillStyle = '#2b1d14';
  ctx.fillRect(cInX + 3, couchY + 14, 2, 2);
  ctx.fillRect(cInX + cInW - 5, couchY + 14, 2, 2);
  for (const armX of [couchX, couchX + couchW - 6]) {
    ctx.fillStyle = '#2b1d14';
    ctx.fillRect(armX, couchY - 4, 6, 18);
    ctx.fillStyle = '#22503f';
    ctx.fillRect(armX + 1, couchY - 3, 4, 16);
    ctx.fillStyle = '#2e6b5a';
    ctx.fillRect(armX + 1, couchY - 3, 4, 3);
  }

  // 7. UPGRADED! Digital Twin AI — REAL ANIMATED PMD LUCARIO on Cyan Holographic Aura Pad (x: 7..8, y: 6)
  const padCx = 7 * 16 + 14;
  const padCy = 6 * 16 + 10;
  const isAuraFiring = Date.now() < homeLucarioAuraUntil;
  const ringPulse = 0.45 + 0.35 * Math.sin(tick * 0.12);
  ctx.save();
  // Holographic Aura Base Emitter Pad
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.ellipse(padCx, padCy + 2, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = isAuraFiring ? '#7dd3fc' : `rgba(56, 189, 248, ${ringPulse})`;
  ctx.lineWidth = isAuraFiring ? 2 : 1.2;
  ctx.beginPath();
  ctx.ellipse(padCx, padCy + 2, 12, 5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = `rgba(56, 189, 248, ${isAuraFiring ? 0.32 : 0.16})`;
  ctx.beginPath();
  ctx.ellipse(padCx, padCy + 2, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Floating Mini Holographic AI Telemetry Terminal beside Lucario (x: 8*16 + 5)
  const holoBob = Math.round(Math.sin(tick * 0.1) * 1.2);
  ctx.save();
  ctx.fillStyle = 'rgba(14, 165, 233, 0.25)';
  ctx.fillRect(8 * 16 + 5, 6 * 16 - 8 + holoBob, 10, 9);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1;
  ctx.strokeRect(8 * 16 + 5.5, 6 * 16 - 7.5 + holoBob, 9, 8);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(8 * 16 + 7, 6 * 16 - 5 + holoBob, 6, 1);
  ctx.fillStyle = '#7dffb0';
  ctx.fillRect(8 * 16 + 7, 6 * 16 - 3 + holoBob, 4, 1);
  ctx.restore();

  // Real Animated PMD Lucario Sprite!
  const lucarioAction = isAuraFiring ? 'shoot' : 'idle';
  const drewLucario = pmdAnimator?.draw(ctx, 'lucario', lucarioAction, 'down', padCx, padCy - 1, tick, 0.72);
  if (!drewLucario) {
    // Brief glowing cyan Aura Orb placeholder only while PNG preloads
    ctx.save();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(padCx, padCy - 6, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(padCx - 2, padCy - 8, 3, 2);
    ctx.restore();
  }
  if (isAuraFiring) {
    const auraR = 4 + ((tick * 1.2) % 10);
    ctx.save();
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(padCx, padCy - 6, auraR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 8. NEW! Cozy Trainer's Bed with Poké Ball Quilt at x: 1, y: 9 (w: 2, h: 2)
  const bX = 1 * 16;
  const bY = 9 * 16;
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(bX + 2, bY + 29, 28, 3);
  // Wooden bed frame & headboard
  ctx.fillStyle = '#2b1d14';
  ctx.fillRect(bX + 1, bY - 4, 28, 34);
  ctx.fillStyle = '#7a4d2e';
  ctx.fillRect(bX + 2, bY - 3, 26, 6);
  ctx.fillStyle = '#b0703f';
  ctx.fillRect(bX + 3, bY - 2, 24, 3);
  // Soft white pillows
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(bX + 4, bY + 3, 10, 6);
  ctx.fillRect(bX + 16, bY + 3, 10, 6);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(bX + 4, bY + 8, 10, 1);
  ctx.fillRect(bX + 16, bY + 8, 10, 1);
  // Poké Ball Quilt (Crimson top, dark band, crisp white bottom, central button!)
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(bX + 3, bY + 10, 24, 9);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(bX + 4, bY + 11, 22, 3);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(bX + 3, bY + 19, 24, 2);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(bX + 3, bY + 21, 24, 7);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(bX + 12, bY + 17, 6, 6);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(bX + 13, bY + 18, 4, 4);
  // Warm bedside lamp perched on headboard corner
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(bX + 23, bY - 8, 5, 4);
  ctx.fillStyle = '#fff3c4';
  ctx.fillRect(bX + 24, bY - 7, 3, 2);

  // 9. NEW! Jetson / Kafka Edge AI Server Mini-Rack at x: 9, y: 9 (w: 1, h: 1)
  const svX = 9 * 16;
  const svY = 9 * 16;
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.fillRect(svX + 2, svY + 14, 13, 2);
  ctx.fillStyle = '#090d16';
  ctx.fillRect(svX + 1, svY - 12, 14, 27);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(svX + 2, svY - 11, 12, 25);
  // 4 server blade slots + cyan/green live telemetry LEDs
  for (let u = 0; u < 4; u++) {
    const uy = svY - 9 + u * 6;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(svX + 3, uy, 10, 4);
    const ledOn = Math.floor(tick / (8 + u * 3) + u) % 2 === 0;
    ctx.fillStyle = ledOn ? (u % 2 === 0 ? '#38bdf8' : '#4ade80') : '#334155';
    ctx.fillRect(svX + 4, uy + 1, 2, 2);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(svX + 11, uy + 1, 1, 2);
  }

  // 10. UPGRADED! Wide Dual-Screen Zulfan-OS Workstation Desk at x: 10..12, y: 9 (w: 3, h: 1)
  const dskX = 10 * 16;
  const dskY = 9 * 16;
  const dskW = 3 * 16;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(dskX + 2, dskY + 14, dskW - 4, 2);
  ctx.fillStyle = '#2b1d14';
  ctx.fillRect(dskX + 1, dskY - 4, dskW - 2, 5);
  ctx.fillStyle = '#b0703f';
  ctx.fillRect(dskX + 2, dskY - 4, dskW - 4, 3);
  ctx.fillStyle = '#965a30';
  ctx.fillRect(dskX + 2, dskY - 1, dskW - 4, 1);
  // Legs & drawer cabinet
  ctx.fillStyle = '#2b1d14';
  ctx.fillRect(dskX + 3, dskY + 1, 2, 14);
  ctx.fillRect(dskX + dskW - 5, dskY + 1, 2, 14);
  ctx.fillStyle = '#965a30';
  ctx.fillRect(dskX + dskW - 14, dskY + 1, 9, 8);
  ctx.fillStyle = '#e0b040';
  ctx.fillRect(dskX + dskW - 11, dskY + 4, 3, 1);

  // Main Center CRT Monitor (Zulfan-OS Terminal)
  ctx.fillStyle = '#2b1d14';
  ctx.fillRect(dskX + 14, dskY - 24, 22, 16);
  ctx.fillStyle = '#0d1b14';
  ctx.fillRect(dskX + 15, dskY - 23, 20, 13);
  const codeLines = [
    { dy: 1, w: 7, col: '#7dffb0' },
    { dy: 3, w: 14, col: '#59f0d0' },
    { dy: 5, w: 11, col: '#7dffb0' },
    { dy: 7, w: 13, col: '#ffd166' },
    { dy: 9, w: 4, col: '#7dffb0' },
  ];
  for (const cl of codeLines) {
    ctx.fillStyle = cl.col;
    ctx.fillRect(dskX + 17, dskY - 23 + cl.dy, cl.w, 1);
  }
  ctx.fillStyle = '#2b1d14';
  ctx.fillRect(dskX + 24, dskY - 8, 2, 4);
  ctx.fillRect(dskX + 21, dskY - 5, 8, 1);

  // Secondary Vertical Telemetry Display on left edge of desk
  ctx.fillStyle = '#2b1d14';
  ctx.fillRect(dskX + 3, dskY - 21, 9, 14);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(dskX + 4, dskY - 20, 7, 12);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(dskX + 5, dskY - 18, 5, 2);
  ctx.fillStyle = '#a855f7';
  ctx.fillRect(dskX + 5, dskY - 14, 4, 2);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(dskX + 5, dskY - 10, 5, 1);

  // Warm Brass Desk Lamp on right edge + Mechanical Keyboard & Coffee Mug
  ctx.fillStyle = '#2b1d14';
  ctx.fillRect(dskX + 41, dskY - 14, 2, 10);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(dskX + 38, dskY - 16, 6, 3);
  ctx.fillStyle = '#d5dde8';
  ctx.fillRect(dskX + 18, dskY - 4, 14, 2);
  ctx.fillStyle = '#fffaf0';
  ctx.fillRect(dskX + 34, dskY - 7, 3, 3);
  ctx.fillStyle = '#c4605a';
  ctx.fillRect(dskX + 34, dskY - 6, 3, 1);

  // Sleek Low-Profile Swivel Chair Tucked at (11, 10) (tile remains walkable so player can sit!)
  const chrX = 11 * 16 + 1;
  const chrY = 10 * 16 + 2;
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(chrX + 1, chrY + 8, 12, 3);
  ctx.fillStyle = '#2b1d14';
  ctx.fillRect(chrX + 2, chrY, 10, 9);
  ctx.fillStyle = '#334155';
  ctx.fillRect(chrX + 3, chrY + 1, 8, 7);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(chrX + 4, chrY + 2, 6, 1);

  // 11. Areca Palm Plant at x: 1, y: 11
  const pl1X = 1 * 16;
  const pl1Y = 11 * 16;
  const palmFronds = [
    { dx: 1, dy: -7, w: 5 },
    { dx: 10, dy: -7, w: 5 },
    { dx: 3, dy: -10, w: 4 },
    { dx: 9, dy: -10, w: 4 },
    { dx: 6, dy: -12, w: 4 },
    { dx: 0, dy: -3, w: 5 },
    { dx: 11, dy: -3, w: 5 },
  ];
  for (const f of palmFronds) {
    ctx.fillStyle = f.dy < -8 ? '#6dbb5b' : '#4f9d4a';
    ctx.fillRect(pl1X + f.dx, pl1Y + f.dy, f.w, 3);
  }
  ctx.fillStyle = '#3a7a3a';
  ctx.fillRect(pl1X + 7, pl1Y - 9, 2, 12);
  ctx.fillStyle = '#2b1d14';
  ctx.fillRect(pl1X + 4, pl1Y + 4, 8, 10);
  ctx.fillStyle = '#2f6db5';
  ctx.fillRect(pl1X + 5, pl1Y + 5, 6, 8);
  ctx.fillStyle = '#fffaf0';
  ctx.fillRect(pl1X + 5, pl1Y + 7, 6, 1);
  ctx.fillRect(pl1X + 7, pl1Y + 9, 2, 2);

  // 12. Lucky Bamboo Plant at x: 13, y: 11
  const pl2X = 13 * 16;
  const pl2Y = 11 * 16;
  const bambooStalks = [
    { dx: 5, dy: -10 },
    { dx: 8, dy: -13 },
    { dx: 11, dy: -8 },
  ];
  for (const b of bambooStalks) {
    ctx.fillStyle = '#7cb342';
    ctx.fillRect(pl2X + b.dx, pl2Y + b.dy, 2, 14 - b.dy - 10);
    for (let sy = pl2Y + b.dy + 3; sy < pl2Y + 4; sy += 4) {
      ctx.fillStyle = '#558b2f';
      ctx.fillRect(pl2X + b.dx, sy, 2, 1);
    }
    ctx.fillStyle = '#8bc34a';
    ctx.fillRect(pl2X + b.dx + 2, pl2Y + b.dy + 1, 3, 1);
  }
  ctx.fillStyle = '#2b1d14';
  ctx.fillRect(pl2X + 4, pl2Y + 4, 8, 10);
  ctx.fillStyle = '#2f6db5';
  ctx.fillRect(pl2X + 5, pl2Y + 5, 6, 8);
  ctx.fillStyle = '#fffaf0';
  ctx.fillRect(pl2X + 5, pl2Y + 7, 6, 1);
  ctx.fillRect(pl2X + 7, pl2Y + 9, 2, 2);
}

// ─────────────────────────────────────────────────────────────────────────────
// Dynamic Home 1F & 2F Animations, Station Spotlight & Celebration FX
// ─────────────────────────────────────────────────────────────────────────────

export type HomeEffectKind = 'heal' | 'gift' | 'outfit' | 'vinyl' | 'pc' | 'coffee' | 'floor';

interface HomeFloatingFx {
  text: string;
  color: string;
  x: number;
  y: number;
  floor: '1F' | '2F';
  startTick: number;
}

interface HomeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  floor: '1F' | '2F';
}

let activeHomeFx: HomeFloatingFx | null = null;
let highlightedHomePropId: string | null = null;
let homeParticles: HomeParticle[] = [];
let homeVisualState = {
  bgmPlaying: false,
  outfitId: 'classic',
  tvChannel: 1,
};

const OUTFIT_ACCENT_COLORS: Record<string, string> = {
  classic: '#2bb3a3',
  varsity: '#f59e0b',
  cyber: '#38bdf8',
  champion: '#eab308',
  lofi: '#f97316',
};

export function setHighlightedHomeStation(propId: string | null) {
  highlightedHomePropId = propId;
}

export function syncHomeVisualState(patch: {
  bgmPlaying?: boolean;
  outfitId?: string;
  tvChannel?: number;
}) {
  if (typeof patch.bgmPlaying === 'boolean') homeVisualState.bgmPlaying = patch.bgmPlaying;
  if (typeof patch.outfitId === 'string') homeVisualState.outfitId = patch.outfitId;
  if (typeof patch.tvChannel === 'number') homeVisualState.tvChannel = patch.tvChannel;
}

export function triggerHomeAnimation(
  text = 'WELCOME HOME!',
  color = '#fde047',
  kind: HomeEffectKind = 'heal',
  propId?: string,
  floorHint?: '1F' | '2F'
) {
  const defaultPropByKind: Record<HomeEffectKind, string> = {
    heal: 'home2f-couch',
    gift: 'counter',
    outfit: 'shop-closet',
    vinyl: 'shop-jukebox',
    pc: 'home2f-computer',
    coffee: 'home2f-coffee',
    floor: 'stairs-up',
  };
  const resolvedId = propId || defaultPropByKind[kind];
  const prop1F = HOME_PROPS.find((p) => p.id === resolvedId);
  const prop2F = HOME2F_PROPS.find((p) => p.id === resolvedId);
  const prop = floorHint === '2F' ? (prop2F || prop1F) : floorHint === '1F' ? (prop1F || prop2F) : (prop1F || prop2F);
  const targetFloor: '1F' | '2F' = floorHint || (prop2F && !prop1F ? '2F' : '1F');

  const totalW = (targetFloor === '2F' ? HOME2F_COLS : HOME_COLS) * 16;
  const rawX = prop ? (prop.x + prop.w / 2) * 16 : totalW / 2;
  const clampedX = Math.max(54, Math.min(totalW - 54, rawX));
  const startY = prop ? Math.max(26, prop.y * 16 - 4) : 72;

  activeHomeFx = {
    text,
    color,
    x: clampedX,
    y: startY,
    floor: targetFloor,
    startTick: performance.now(),
  };

  const palette =
    kind === 'vinyl'
      ? ['#ff6fae', '#fde047', '#38bdf8', '#4ade80']
      : kind === 'gift'
        ? ['#f472b6', '#fde047', '#fb7185', '#ffffff']
        : kind === 'outfit'
          ? [OUTFIT_ACCENT_COLORS[homeVisualState.outfitId] || '#f59e0b', '#fde047', '#ffffff']
          : ['#4ade80', '#38bdf8', '#fde047', '#ffffff'];

  const ox = prop ? (prop.x + prop.w / 2) * 16 : totalW / 2;
  const oy = prop ? (prop.y + prop.h / 2) * 16 : 80;
  for (let i = 0; i < 14; i++) {
    const ang = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.35;
    const speed = 0.45 + Math.random() * 0.9;
    homeParticles.push({
      x: ox + (Math.random() - 0.5) * 8,
      y: oy + (Math.random() - 0.5) * 6,
      vx: Math.cos(ang) * speed,
      vy: Math.sin(ang) * speed - 0.55,
      color: palette[i % palette.length],
      size: Math.random() < 0.35 ? 2 : 1.5,
      life: 26 + Math.floor(Math.random() * 18),
      floor: targetFloor,
    });
  }
  if (homeParticles.length > 56) {
    homeParticles = homeParticles.slice(-56);
  }
}

export function renderHomeAnimations(ctx: CanvasRenderingContext2D, tick: number, floor: '1F' | '2F') {
  if (floor === '1F') {
    // 1. Soft Neon Pink Ambient Halo cast under the CRATE & CLOSET sign
    ctx.save();
    ctx.globalAlpha = 0.1 + 0.05 * Math.sin(tick * 0.09);
    ctx.fillStyle = '#ff6fae';
    ctx.fillRect(79, 23, 50, 9);
    ctx.restore();

    // 2. Warm Amber Floor Lamp Glow in the Vinyl Listening Lounge (1, 7)
    ctx.save();
    ctx.globalAlpha = 0.14 + 0.06 * Math.sin(tick * 0.08);
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(1 * 16 + 3, 7 * 16 - 11, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 3. Live floating music notes from Vintage Jukebox & Dual Spinning Turntable Strobes + EQ at (5, 7)
    if (homeVisualState.bgmPlaying) {
      const noteColors = ['#ff6fae', '#fde047', '#38bdf8'];
      for (let n = 0; n < 2; n++) {
        const phase = (tick * 0.28 + n * 7) % 16;
        const noteY = 3 * 16 - 10 - phase;
        const noteX = 2 * 16 - 4 + n * 8 + Math.sin(tick * 0.12 + n * 2) * 4;
        ctx.save();
        ctx.globalAlpha = Math.max(0.15, 1 - phase / 16);
        ctx.fillStyle = noteColors[(Math.floor(tick / 20) + n) % noteColors.length];
        ctx.fillRect(Math.round(noteX), Math.round(noteY), 2, 3);
        ctx.fillRect(Math.round(noteX + 1), Math.round(noteY - 2), 2, 1);
        ctx.restore();
      }

      // Dual DJ turntable spinning platter dots + live 3-bar center EQ at y = 7
      const ang = tick * 0.18;
      ctx.save();
      ctx.fillStyle = '#fde047';
      ctx.fillRect(Math.round(5 * 16 + 10 + Math.cos(ang) * 3), Math.round(7 * 16 + 1 + Math.sin(ang) * 2), 2, 2);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(Math.round(7 * 16 + 6 + Math.cos(-ang) * 3), Math.round(7 * 16 + 1 + Math.sin(-ang) * 2), 2, 2);
      for (let b = 0; b < 3; b++) {
        const bh = 2 + Math.floor(Math.abs(Math.sin(tick * 0.22 + b * 1.3)) * 5);
        ctx.fillStyle = b === 1 ? '#ff6fae' : '#4ade80';
        ctx.fillRect(5 * 16 + 21 + b * 2, 7 * 16 + 5 - bh, 1.5, bh);
      }
      ctx.restore();
    } else {
      // Warm idle jukebox tube glow
      ctx.save();
      ctx.globalAlpha = 0.22 + 0.12 * Math.sin(tick * 0.08);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(1 * 16 + 8, 3 * 16 - 3, 16, 4);
      ctx.restore();
    }

    // 4. Sweeping Diagonal Glint on Gold-Framed Mirror (13, 7) + Outfit Accent Glint on Closet (9, 4) & Gold LP
    const accent = OUTFIT_ACCENT_COLORS[homeVisualState.outfitId] || '#2bb3a3';
    const mirrorSweep = tick % 120;
    if (mirrorSweep < 28) {
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(13 * 16 + 4, 7 * 16 - 5 + mirrorSweep, 8, 2);
      ctx.restore();
    }
    if (Math.floor(tick / 28) % 2 === 0) {
      ctx.save();
      ctx.fillStyle = accent;
      ctx.fillRect(10 * 16 + 6, 4 * 16 - 14, 2, 2);
      ctx.fillRect(13 * 16 + 6, 7 * 16 + 4, 2, 2);
      // Gold LP trophy glint on Front Counter (1, 11)
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(1 * 16 + 37, 11 * 16 - 6, 2, 2);
      ctx.restore();
    }

    // 5. Warm Pulsing Headlight on Vintage Bandung Scooter (10, 12)
    ctx.save();
    ctx.globalAlpha = 0.35 + 0.35 * Math.sin(tick * 0.12);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(10 * 16 + 24, 12 * 16 + 1, 4, 4);
    ctx.restore();

    // 6. Subtle Bobbing "▲" Upstairs Guide Beacon at 1F Staircase (12, 2)
    const stairBob = Math.round(Math.sin(tick * 0.11) * 1.5);
    ctx.save();
    ctx.globalAlpha = 0.72;
    ctx.fillStyle = '#fde047';
    ctx.fillRect(12 * 16 + 15, 2 * 16 - 2 + stairBob, 2, 1);
    ctx.fillRect(12 * 16 + 14, 2 * 16 - 1 + stairBob, 4, 1);
    ctx.fillRect(12 * 16 + 13, 2 * 16 + stairBob, 6, 1);
    ctx.restore();
  } else {
    // 2F Live Animations: Retro TV channel glow, Workstation lamp + cursor, Night Window stars, Fridge frost, Coffee steam, Lucario Aura
    const tvColors = ['#38bdf8', '#4ade80', '#f59e0b', '#c084fc'];
    const tvCol = tvColors[(homeVisualState.tvChannel - 1) % tvColors.length];
    const tvPulse = 0.2 + 0.2 * Math.sin(tick * 0.14);
    ctx.save();
    ctx.globalAlpha = tvPulse;
    ctx.fillStyle = tvCol;
    ctx.fillRect(5 * 16 + 13, 2 * 16 - 17, 22, 14);
    ctx.restore();

    // Twinkling stars in 2F Night Window (winX = 198, winY = 7)
    const winStars = [
      { x: 200, y: 9, phase: 0 },
      { x: 205, y: 11, phase: 19 },
      { x: 209, y: 8, phase: 37 },
      { x: 201, y: 13, phase: 53 },
    ];
    ctx.save();
    for (const st of winStars) {
      const tw = 0.25 + 0.75 * Math.abs(Math.sin((tick + st.phase) * 0.08));
      ctx.globalAlpha = tw;
      ctx.fillStyle = tw > 0.78 ? '#fef08a' : '#e0f2fe';
      ctx.fillRect(st.x, st.y, 1, 1);
    }
    // Subtle shooting star streak across night window every ~240 ticks
    const shootT = tick % 240;
    if (shootT < 10) {
      ctx.globalAlpha = 0.85 - shootT * 0.08;
      ctx.fillStyle = '#fde047';
      ctx.fillRect(200 + shootT, 8 + Math.floor(shootT * 0.4), 2, 1);
    }
    ctx.restore();

    // Warm breathing Desk Lamp halo + Blinking terminal cursor on 2F Wide Workstation (10..12, 9)
    ctx.save();
    ctx.globalAlpha = 0.14 + 0.08 * Math.sin(tick * 0.1);
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(10 * 16 + 10, 9 * 16 - 14, 36, 18);
    ctx.restore();
    if (Math.floor(tick / 22) % 2 === 0) {
      ctx.fillStyle = '#7dffb0';
      ctx.fillRect(10 * 16 + 22, 9 * 16 - 14, 2, 2);
    }

    // Warm Amber Bedside Lamp Glow at Trainer's Bed (1, 9)
    ctx.save();
    ctx.globalAlpha = 0.15 + 0.06 * Math.sin(tick * 0.09);
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(1 * 16 + 25, 9 * 16 - 6, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Chilled frost sparkle on 2F Retro Mint Fridge (1, 2)
    if (Math.floor(tick / 26) % 2 === 0) {
      ctx.save();
      ctx.globalAlpha = 0.75;
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(1 * 16 + 11, 2 * 16 + 4, 2, 2);
      ctx.restore();
    }

    // Rising Iced Coffee shimmer on 2F Coffee Table (3, 6)
    const steamOff = (tick * 0.22) % 8;
    ctx.save();
    ctx.globalAlpha = Math.max(0.1, 0.65 - steamOff * 0.07);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(Math.round(3 * 16 + 6 + Math.sin(tick * 0.15) * 1.2), Math.round(6 * 16 - 4 - steamOff), 1.5, 2);
    ctx.restore();

    // Orbiting Cyan Aura Sparkles around Animated PMD Lucario (7..8, 6)
    const auraAng = tick * 0.1;
    ctx.save();
    ctx.globalAlpha = 0.8;
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(Math.round(7 * 16 + 14 + Math.cos(auraAng) * 10), Math.round(6 * 16 - 6 + Math.sin(auraAng) * 4), 2, 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(Math.round(7 * 16 + 14 + Math.cos(auraAng + Math.PI) * 10), Math.round(6 * 16 - 6 + Math.sin(auraAng + Math.PI) * 4), 2, 2);
    ctx.restore();

    // Subtle Bobbing "▼" Downstairs Guide Beacon at 2F Stairwell (12, 2)
    const downBob = Math.round(Math.sin(tick * 0.11) * 1.5);
    ctx.save();
    ctx.globalAlpha = 0.72;
    ctx.fillStyle = '#fde047';
    ctx.fillRect(12 * 16 + 13, 2 * 16 + 24 + downBob, 6, 1);
    ctx.fillRect(12 * 16 + 14, 2 * 16 + 25 + downBob, 4, 1);
    ctx.fillRect(12 * 16 + 15, 2 * 16 + 26 + downBob, 2, 1);
    ctx.restore();
  }

  // Station Spotlight Bracket (only drawn if the highlighted prop lives on the current floor)
  if (highlightedHomePropId) {
    const list = floor === '2F' ? HOME2F_PROPS : HOME_PROPS;
    const hi = list.find((p) => p.id === highlightedHomePropId);
    if (hi) {
      const pulse = 0.65 + 0.35 * Math.sin(tick * 0.14);
      const bx = hi.x * 16 - 2;
      const by = hi.y * 16 - 4;
      const bw = hi.w * 16 + 4;
      const bh = hi.h * 16 + 6;
      const bob = Math.round(Math.sin(tick * 0.16) * 1.5);

      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = '#fde047';
      ctx.fillRect(bx, by, 5, 1.5);
      ctx.fillRect(bx, by, 1.5, 5);
      ctx.fillRect(bx + bw - 5, by, 5, 1.5);
      ctx.fillRect(bx + bw - 1.5, by, 1.5, 5);
      ctx.fillRect(bx, by + bh - 1.5, 5, 1.5);
      ctx.fillRect(bx, by + bh - 5, 1.5, 5);
      ctx.fillRect(bx + bw - 5, by + bh - 1.5, 5, 1.5);
      ctx.fillRect(bx + bw - 1.5, by + bh - 5, 1.5, 5);

      const cx = Math.round(bx + bw / 2);
      const ay = by - 5 + bob;
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(cx - 3, ay - 1, 7, 1.5);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(cx - 2, ay, 5, 1.5);
      ctx.fillRect(cx - 1, ay + 1.5, 3, 1.5);
      ctx.fillRect(cx, ay + 3, 1, 1);
      ctx.restore();
    }
  }

  // Burst Particles
  if (homeParticles.length > 0) {
    ctx.save();
    for (let i = homeParticles.length - 1; i >= 0; i--) {
      const pt = homeParticles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.vy += 0.035;
      pt.life--;
      if (pt.life <= 0) {
        homeParticles.splice(i, 1);
        continue;
      }
      if (pt.floor !== floor) continue;
      ctx.globalAlpha = Math.min(1, pt.life / 12);
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
    }
    ctx.restore();
  }

  // Targeted Floating Action Banner
  if (activeHomeFx) {
    const elapsed = performance.now() - activeHomeFx.startTick;
    if (elapsed < 2200) {
      if (activeHomeFx.floor === floor) {
        const progress = elapsed / 2200;
        const floatY = activeHomeFx.y - progress * 16;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - progress * 0.85);
        drawPixelText(ctx, activeHomeFx.text, activeHomeFx.x, floatY, activeHomeFx.color, 1, 'center', '#1d1414');
        ctx.restore();
      }
    } else {
      activeHomeFx = null;
    }
  }
}

