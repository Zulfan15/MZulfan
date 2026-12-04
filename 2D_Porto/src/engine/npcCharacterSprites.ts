import type { Dir } from './types';

export interface CharacterNpcSpec {
  id: string;
  index: number;
  name: string;
  roleTag: string;
  icon: string;
  url: string;
  defaultDialogue: string;
}

const BASE_PATH = '/assets/Character%20NPC/DS%20_%20DSi%20-%20Digimon%20World%20DS%20-%20Characters%20-%20NPC%20Characters%20';

function makeUrl(index: number): string {
  return `${BASE_PATH}${index}.png`;
}

/**
 * Full verified catalog of all 34 Digimon World DS Character NPC sprite sheets
 * located in `public/assets/Character NPC/`.
 */
export const CHARACTER_NPC_CATALOG: readonly CharacterNpcSpec[] = [
  {
    id: 'npc_char_1',
    index: 1,
    name: 'Tamer Kaien (Cobalt Scout)',
    roleTag: 'Scout',
    icon: '🧢',
    url: makeUrl(1),
    defaultDialogue: 'Cobalt Scout Kaien: "Looking for adventure? Check the northern trails and coastal piers!"',
  },
  {
    id: 'npc_char_2',
    index: 2,
    name: 'Ruby (Town Villager)',
    roleTag: 'Villager',
    icon: '🎀',
    url: makeUrl(2),
    defaultDialogue: 'Ruby: "The cherry blossoms around Mirror Lake look magical at sunset!"',
  },
  {
    id: 'npc_char_3',
    index: 3,
    name: 'Bren (Headband Forgemaster)',
    roleTag: 'Craftsman',
    icon: '⚒️',
    url: makeUrl(3),
    defaultDialogue: 'Forgemaster Bren: "Strong tools and clean architecture are forged one careful strike at a time!"',
  },
  {
    id: 'npc_char_4',
    index: 4,
    name: 'Dante (Golden Ace Noble)',
    roleTag: 'Elite Ace',
    icon: '👑',
    url: makeUrl(4),
    defaultDialogue: 'Ace Trainer Dante: "Only disciplined teams make it past the Summit Trial—keep training!"',
  },
  {
    id: 'npc_char_5',
    index: 5,
    name: 'Viola (Contest Idol)',
    roleTag: 'Coordinator',
    icon: '💜',
    url: makeUrl(5),
    defaultDialogue: 'Viola: "Stop by the Contest Hall for Appeal showcases and ribbon challenges!"',
  },
  {
    id: 'npc_char_6',
    index: 6,
    name: 'Iris (Starlight Coordinator)',
    roleTag: 'Coordinator',
    icon: '🌸',
    url: makeUrl(6),
    defaultDialogue: 'Iris: "Have you tried mixing fresh Berries at the Conservatory yet?"',
  },
  {
    id: 'npc_char_7',
    index: 7,
    name: 'Sora (Sunny Youngster)',
    roleTag: 'Youngster',
    icon: '☀️',
    url: makeUrl(7),
    defaultDialogue: 'Sora: "Whoa, is that your partner Pokémon following behind you? So cool!"',
  },
  {
    id: 'npc_char_8',
    index: 8,
    name: 'Toby (Meadow Camper)',
    roleTag: 'Camper',
    icon: '🏕️',
    url: makeUrl(8),
    defaultDialogue: 'Toby: "The campfire by Viridian Ranger Station warms you right up after exploring!"',
  },
  {
    id: 'npc_char_9',
    index: 9,
    name: 'Hana (Twinleaf Villager)',
    roleTag: 'Villager',
    icon: '🌼',
    url: makeUrl(9),
    defaultDialogue: 'Hana: "Twinleaf Hamlet is peaceful—drop a lucky coin into the courtyard well!"',
  },
  {
    id: 'npc_char_10',
    index: 10,
    name: 'Amber (Sunset Tamer)',
    roleTag: 'Tamer',
    icon: '🧡',
    url: makeUrl(10),
    defaultDialogue: 'Amber: "Try switching the sky to Sunset from the HUD to watch the lanterns glow!"',
  },
  {
    id: 'npc_char_11',
    index: 11,
    name: 'Ren (Tech Cadet)',
    roleTag: 'Engineer',
    icon: '💻',
    url: makeUrl(11),
    defaultDialogue: 'Tech Cadet Ren: "Cascade Dojo has live deep-dives on distributed systems and Edge AI!"',
  },
  {
    id: 'npc_char_12',
    index: 12,
    name: 'Ignis (Crimson Arbiter)',
    roleTag: 'Champion',
    icon: '🔥',
    url: makeUrl(12),
    defaultDialogue: 'Crimson Arbiter Ignis: "Step into the Battle Arena if you want a true tactical test!"',
  },
  {
    id: 'npc_char_13',
    index: 13,
    name: 'Garrick (Field Ranger)',
    roleTag: 'Ranger',
    icon: '🌲',
    url: makeUrl(13),
    defaultDialogue: 'Field Ranger Garrick: "Keep your eyes peeled for hidden Poké Balls tucked along the cliffs!"',
  },
  {
    id: 'npc_char_14',
    index: 14,
    name: 'Marina (Coral Swimmer)',
    roleTag: 'Swimmer',
    icon: '🌊',
    url: makeUrl(14),
    defaultDialogue: 'Marina: "Mount Poké Ride (R) to glide across Turquoise Bay toward Coral Islet!"',
  },
  {
    id: 'npc_char_15',
    index: 15,
    name: 'Leo (Route 201 Forest Scout)',
    roleTag: 'Scout',
    icon: '🍃',
    url: makeUrl(15),
    defaultDialogue: 'Forest Scout Leo: "Grass-type Pokémon thrive in the sunlit southern routes!"',
  },
  {
    id: 'npc_char_16',
    index: 16,
    name: 'Milo (Town Explorer)',
    roleTag: 'Explorer',
    icon: '🧭',
    url: makeUrl(16),
    defaultDialogue: 'Milo: "You can Fast-Travel anywhere in Town from the World Map!"',
  },
  {
    id: 'npc_char_17',
    index: 17,
    name: 'Chloe (Boutique Stylist)',
    roleTag: 'Stylist',
    icon: '✨',
    url: makeUrl(17),
    defaultDialogue: 'Chloe: "The 6F Executive Sky Lounge atop Silph Spire has the best sunset view in town!"',
  },
  {
    id: 'npc_char_18',
    index: 18,
    name: 'Nox (Twilight Student)',
    roleTag: 'Student',
    icon: '🔮',
    url: makeUrl(18),
    defaultDialogue: 'Nox: "Rumors say Lunala’s Anistar Sundial aligns straight with Arceus and Solgaleo!"',
  },
  {
    id: 'npc_char_19',
    index: 19,
    name: 'Luna (Newmoon Mystic)',
    roleTag: 'Mystic',
    icon: '🌙',
    url: makeUrl(19),
    defaultDialogue: 'Mystic Luna: "Beneath the crescent moon on Newmoon Island, every aura tells a story..."',
  },
  {
    id: 'npc_char_20',
    index: 20,
    name: 'Volt (Neon Arcade Tamer)',
    roleTag: 'Gamer',
    icon: '🕹️',
    url: makeUrl(20),
    defaultDialogue: 'Volt: "Spin the Neon Twin Gachapon outside Game Corner for a free daily capsule!"',
  },
  {
    id: 'npc_char_21',
    index: 21,
    name: 'Kael (Shadow Rival)',
    roleTag: 'Rival',
    icon: '⚡',
    url: makeUrl(21),
    defaultDialogue: 'Shadow Rival Kael: "Have you crossed the South Portal into Digi-Sanctuary yet?"',
  },
  {
    id: 'npc_char_22',
    index: 22,
    name: 'Celine (Sapphire Guide)',
    roleTag: 'Guide',
    icon: '💎',
    url: makeUrl(22),
    defaultDialogue: 'Celine: "Check the Sapphire Cliff Grotto west of Fountain Plaza for hidden crystals!"',
  },
  {
    id: 'npc_char_23',
    index: 23,
    name: 'Raiden (Thunder Ace)',
    roleTag: 'Ace',
    icon: '🌩️',
    url: makeUrl(23),
    defaultDialogue: 'Thunder Ace Raiden: "High speed and crisp timing win every battle!"',
  },
  {
    id: 'npc_char_24',
    index: 24,
    name: 'Mei (Lakeside Host)',
    roleTag: 'Host',
    icon: '🍵',
    url: makeUrl(24),
    defaultDialogue: 'Mei: "Hot Uji Matcha at the Lakeside Tea Pavilion restores your whole party’s spirit!"',
  },
  {
    id: 'npc_char_25',
    index: 25,
    name: 'Kai (Coral Coast Diver)',
    roleTag: 'Diver',
    icon: '🤿',
    url: makeUrl(25),
    defaultDialogue: 'Mariner Kai: "The Coral Coast surf is crystal clear today—great weather for Water-types!"',
  },
  {
    id: 'npc_char_26',
    index: 26,
    name: 'Zeph (Cyber Visor Guardian)',
    roleTag: 'Cyber',
    icon: '🕶️',
    url: makeUrl(26),
    defaultDialogue: 'Cyber Guardian Zeph: "Monitoring all dimensional relays between Zulfan Town and Digi-World."',
  },
  {
    id: 'npc_char_27',
    index: 27,
    name: 'Aqua (Harbour Navigator)',
    roleTag: 'Navigator',
    icon: '⚓',
    url: makeUrl(27),
    defaultDialogue: 'Aqua: "The sea breeze from Harbour Town carries tales of sunken galleons and sea charts!"',
  },
  {
    id: 'npc_char_28',
    index: 28,
    name: 'Julian (Academy Prefect)',
    roleTag: 'Academy',
    icon: '🎓',
    url: makeUrl(28),
    defaultDialogue: 'Julian: "The Research Lab revives ancient fossils and evaluates your Pokédex milestones."',
  },
  {
    id: 'npc_char_29',
    index: 29,
    name: 'Prof. Alden (Lead Scientist)',
    roleTag: 'Professor',
    icon: '🔬',
    url: makeUrl(29),
    defaultDialogue: 'Prof. Alden: "Fascinating! Edge computer vision running at 99.56% accuracy right in this town!"',
  },
  {
    id: 'npc_char_30',
    index: 30,
    name: 'Dr. Clara (Senior Researcher)',
    roleTag: 'Researcher',
    icon: '🩺',
    url: makeUrl(30),
    defaultDialogue: 'Dr. Clara: "Always visit the Poké Center or use a Wishing Bell before tough boss battles!"',
  },
  {
    id: 'npc_char_31',
    index: 31,
    name: 'Rina (Pokéathlon Sprinter)',
    roleTag: 'Athlete',
    icon: '🏅',
    url: makeUrl(31),
    defaultDialogue: 'Rina: "Race Scorbunny around the Pokéathlon clay track and grab an Aprijuice boost!"',
  },
  {
    id: 'npc_char_32',
    index: 32,
    name: 'Nora (Homestead Neighbor)',
    roleTag: 'Neighbor',
    icon: '🌻',
    url: makeUrl(32),
    defaultDialogue: 'Nora: "The sunflowers outside Home Manor are in full bloom today!"',
  },
  {
    id: 'npc_char_33',
    index: 33,
    name: 'Riku (Coastal Runner)',
    roleTag: 'Mariner',
    icon: '🏃',
    url: makeUrl(33),
    defaultDialogue: 'Riku: "Stop by the Starlight Yatai Stall for sizzling takoyaki and Alolan Malasadas!"',
  },
  {
    id: 'npc_char_34',
    index: 34,
    name: 'Vance (Victory Road Ace)',
    roleTag: 'Trainer',
    icon: '⚔️',
    url: makeUrl(34),
    defaultDialogue: 'Vance: "Collect all 8 Gym Badges and challenge the Grand Worlds across the realm!"',
  },
] as const;

const SPEC_BY_ID = new Map<string, CharacterNpcSpec>(
  CHARACTER_NPC_CATALOG.map((spec) => [spec.id, spec])
);

export type CharacterNpcId = `npc_char_${number}`;

export function isCharacterNpcId(subType?: string | null): subType is CharacterNpcId {
  return Boolean(subType && SPEC_BY_ID.has(subType));
}

export function getCharacterNpcSpec(idOrIndex: string | number): CharacterNpcSpec | undefined {
  if (typeof idOrIndex === 'number') {
    const clamped = Math.max(1, Math.min(CHARACTER_NPC_CATALOG.length, Math.round(idOrIndex)));
    return CHARACTER_NPC_CATALOG[clamped - 1];
  }
  if (SPEC_BY_ID.has(idOrIndex)) return SPEC_BY_ID.get(idOrIndex);
  const m = idOrIndex.match(/^npc_char_(\d+)$/);
  if (m) {
    const idx = Number(m[1]);
    return CHARACTER_NPC_CATALOG[idx - 1];
  }
  return undefined;
}

/** Deterministically maps any legacy/generic NPC identifier to one of the 34 Digimon DS NPC sheets. */
export function pickDefaultCharacterNpcId(seed?: string): string {
  if (!seed) return 'npc_char_1';
  if (SPEC_BY_ID.has(seed)) return seed;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash + seed.charCodeAt(i)) | 0;
  }
  const idx = Math.abs(hash) % CHARACTER_NPC_CATALOG.length;
  return CHARACTER_NPC_CATALOG[idx].id;
}

interface ParsedCell {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  /** Tight bounding box inside cell for crisp foot alignment */
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

interface ProcessedNpcSheet {
  canvas: HTMLCanvasElement;
  /** 4 rows (0=SW/down-left, 1=SE/down-right, 2=NW/up-left, 3=NE/up-right) x 3 walk cols */
  cells: ParsedCell[][];
  portrait: { sx: number; sy: number; sw: number; sh: number } | null;
  thumbDataUrl: string | null;
}

const processedCache = new Map<string, ProcessedNpcSheet>();
const loadingSet = new Set<string>();
const pendingCallbacks = new Map<string, Array<() => void>>();

const BG_TOL = 10;

function colorNear(
  r: number,
  g: number,
  b: number,
  tr: number,
  tg: number,
  tb: number,
  tol = BG_TOL
): boolean {
  return Math.abs(r - tr) <= tol && Math.abs(g - tg) <= tol && Math.abs(b - tb) <= tol;
}

/**
 * Strips the connected exterior background color from a rectangular region using
 * 4-neighbor BFS flood-fill starting strictly from the region's border edges.
 * Preserves interior pixels of the character even when clothes match the cell BG hue.
 */
function floodClearCellBg(
  data: Uint8ClampedArray,
  sheetW: number,
  x0: number,
  y0: number,
  w: number,
  h: number,
  outerRgb: readonly [number, number, number]
): { minX: number; maxX: number; minY: number; maxY: number } {
  const topLeftIdx = (y0 * sheetW + x0) * 4;
  const cellRgb: readonly [number, number, number] = [
    data[topLeftIdx],
    data[topLeftIdx + 1],
    data[topLeftIdx + 2],
  ];

  const isBg = (lx: number, ly: number): boolean => {
    const idx = ((y0 + ly) * sheetW + (x0 + lx)) * 4;
    if (data[idx + 3] === 0) return true;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    return (
      colorNear(r, g, b, cellRgb[0], cellRgb[1], cellRgb[2], BG_TOL) ||
      colorNear(r, g, b, outerRgb[0], outerRgb[1], outerRgb[2], 6)
    );
  };

  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const enqueue = (lx: number, ly: number) => {
    const k = ly * w + lx;
    if (visited[k]) return;
    if (!isBg(lx, ly)) return;
    visited[k] = 1;
    queue[tail++] = k;
  };

  // Seed flood-fill from all 4 outer edges of this sprite cell
  for (let lx = 0; lx < w; lx++) {
    enqueue(lx, 0);
    enqueue(lx, h - 1);
  }
  for (let ly = 0; ly < h; ly++) {
    enqueue(0, ly);
    enqueue(w - 1, ly);
  }

  while (head < tail) {
    const k = queue[head++];
    const lx = k % w;
    const ly = (k - lx) / w;
    const idx = ((y0 + ly) * sheetW + (x0 + lx)) * 4;
    data[idx + 3] = 0;

    if (lx > 0) enqueue(lx - 1, ly);
    if (lx + 1 < w) enqueue(lx + 1, ly);
    if (ly > 0) enqueue(lx, ly - 1);
    if (ly + 1 < h) enqueue(lx, ly + 1);
  }

  // Compute tight opaque bounding box inside cell
  let minX = w;
  let maxX = -1;
  let minY = h;
  let maxY = -1;
  for (let ly = 0; ly < h; ly++) {
    for (let lx = 0; lx < w; lx++) {
      const idx = ((y0 + ly) * sheetW + (x0 + lx)) * 4;
      if (data[idx + 3] > 16) {
        if (lx < minX) minX = lx;
        if (lx > maxX) maxX = lx;
        if (ly < minY) minY = ly;
        if (ly > maxY) maxY = ly;
      }
    }
  }
  if (maxX < minX || maxY < minY) {
    return { minX: 0, maxX: w - 1, minY: 0, maxY: h - 1 };
  }
  return { minX, maxX, minY, maxY };
}

function processNpcSheetImage(img: HTMLImageElement): ProcessedNpcSheet | null {
  const width = img.naturalWidth || img.width;
  const height = img.naturalHeight || img.height;
  if (width < 40 || height < 120) return null;

  const offscreen = document.createElement('canvas');
  offscreen.width = width;
  offscreen.height = height;
  const octx = offscreen.getContext('2d', { willReadFrequently: true });
  if (!octx) return null;

  octx.drawImage(img, 0, 0);
  const imgData = octx.getImageData(0, 0, width, height);
  const data = imgData.data;

  const outerRgb: readonly [number, number, number] = [data[0], data[1], data[2]];
  const isOuter = (x: number, y: number): boolean => {
    const i = (y * width + x) * 4;
    return colorNear(data[i], data[i + 1], data[i + 2], outerRgb[0], outerRgb[1], outerRgb[2], 5);
  };

  // 1. Detect vertical row bands (band 0 = portrait, next 4 bands of ~32px = directional rows)
  const bands: Array<[number, number]> = [];
  let inBand = false;
  let startY = 0;
  const scanXMax = Math.min(28, width);
  for (let y = 0; y < height; y++) {
    let nonOuter = 0;
    for (let x = 2; x < scanXMax; x++) {
      if (!isOuter(x, y)) nonOuter++;
    }
    const active = nonOuter >= 10;
    if (active && !inBand) {
      inBand = true;
      startY = y;
    } else if (!active && inBand) {
      inBand = false;
      bands.push([startY, y - 1]);
    }
  }
  if (inBand) bands.push([startY, height - 1]);

  // First 4 bands starting at y > 24 with height >= 28 are always the 4 directional sprite rows
  // (ignores any bonus 5th knocked-down row such as on NPC Characters 4.png!)
  const spriteRowBands = bands.filter(([y0, y1]) => y0 >= 24 && y1 - y0 + 1 >= 28).slice(0, 4);
  if (spriteRowBands.length < 4) return null;

  // 2. Detect the 3 walk-frame columns from row 0's horizontal midpoint
  const midY = Math.floor((spriteRowBands[0][0] + spriteRowBands[0][1]) / 2);
  const colBands: Array<[number, number]> = [];
  let inCol = false;
  let startX = 0;
  for (let x = 0; x < width; x++) {
    const active = !isOuter(x, midY);
    if (active && !inCol) {
      inCol = true;
      startX = x;
    } else if (!active && inCol) {
      inCol = false;
      if (x - startX >= 12) colBands.push([startX, x - 1]);
    }
  }
  if (inCol && width - startX >= 12) colBands.push([startX, width - 1]);
  const spriteColBands = colBands.slice(0, 3);
  if (spriteColBands.length < 3) return null;

  // 3. Per-cell border flood-fill transparency across all 4x3 cells
  const cells: ParsedCell[][] = [];
  for (let r = 0; r < 4; r++) {
    const [ry0, ry1] = spriteRowBands[r];
    const sh = ry1 - ry0 + 1;
    const rowCells: ParsedCell[] = [];
    for (let c = 0; c < 3; c++) {
      const [cx0, cx1] = spriteColBands[c];
      const sw = cx1 - cx0 + 1;
      const bounds = floodClearCellBg(data, width, cx0, ry0, sw, sh, outerRgb);
      rowCells.push({ sx: cx0, sy: ry0, sw, sh, ...bounds });
    }
    cells.push(rowCells);
  }

  // 4. Strip outer teal BG from top portrait area as well
  const portraitH = Math.max(0, spriteRowBands[0][0] - 1);
  let portrait: { sx: number; sy: number; sw: number; sh: number } | null = null;
  if (portraitH >= 20) {
    const pBounds = floodClearCellBg(data, width, 0, 0, width, portraitH, outerRgb);
    if (pBounds.maxX >= pBounds.minX && pBounds.maxY >= pBounds.minY) {
      portrait = {
        sx: pBounds.minX,
        sy: pBounds.minY,
        sw: pBounds.maxX - pBounds.minX + 1,
        sh: pBounds.maxY - pBounds.minY + 1,
      };
    }
  }

  // Clear remaining outer gutter pixels so the offscreen sheet is 100% transparent outside art
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] > 0 && colorNear(data[i], data[i + 1], data[i + 2], outerRgb[0], outerRgb[1], outerRgb[2], 4)) {
      data[i + 3] = 0;
    }
  }

  octx.putImageData(imgData, 0, 0);

  // 5. Generate crisp 48x48 transparent preview thumbnail (overworld idle sprite!)
  let thumbDataUrl: string | null = null;
  try {
    const cell = cells[0][0];
    const bw = Math.max(1, cell.maxX - cell.minX + 1);
    const bh = Math.max(1, cell.maxY - cell.minY + 1);
    const tCanvas = document.createElement('canvas');
    tCanvas.width = 48;
    tCanvas.height = 48;
    const tctx = tCanvas.getContext('2d');
    if (tctx) {
      tctx.imageSmoothingEnabled = false;
      const fitScale = Math.max(1, Math.min(Math.floor(42 / bw), Math.floor(42 / bh)));
      const dw = bw * fitScale;
      const dh = bh * fitScale;
      tctx.drawImage(
        offscreen,
        cell.sx + cell.minX,
        cell.sy + cell.minY,
        bw,
        bh,
        Math.floor((48 - dw) / 2),
        Math.floor((48 - dh) / 2),
        dw,
        dh
      );
      thumbDataUrl = tCanvas.toDataURL('image/png');
    }
  } catch {
    thumbDataUrl = null;
  }

  return { canvas: offscreen, cells, portrait, thumbDataUrl };
}

/**
 * Lazily loads and processes a Digimon World DS Character NPC sprite sheet.
 * Calls `onReady` once the transparent offscreen sheet is ready to render.
 */
export function ensureNpcCharacterLoaded(
  idOrIndex: string | number,
  onReady?: () => void
): ProcessedNpcSheet | null {
  const spec = getCharacterNpcSpec(idOrIndex);
  if (!spec) return null;

  const cached = processedCache.get(spec.id);
  if (cached) {
    onReady?.();
    return cached;
  }

  if (onReady) {
    const list = pendingCallbacks.get(spec.id) ?? [];
    list.push(onReady);
    pendingCallbacks.set(spec.id, list);
  }

  if (loadingSet.has(spec.id) || typeof Image === 'undefined' || typeof document === 'undefined') {
    return null;
  }

  loadingSet.add(spec.id);
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    const parsed = processNpcSheetImage(img);
    loadingSet.delete(spec.id);
    if (parsed) {
      processedCache.set(spec.id, parsed);
    }
    const cbs = pendingCallbacks.get(spec.id);
    if (cbs) {
      pendingCallbacks.delete(spec.id);
      for (const cb of cbs) cb();
    }
  };
  img.onerror = () => {
    loadingSet.delete(spec.id);
    pendingCallbacks.delete(spec.id);
  };
  img.src = spec.url;
  return null;
}

/**
 * Renders a crisp Digimon World DS Character NPC sprite anchored neatly to tile `(x, y)`
 * with feet aligned on `(x + 8 * scale, y + 15 * scale)` to match Hero Male proportions.
 */
export function drawNpcCharacterOverworld(
  ctx: CanvasRenderingContext2D,
  idOrIndex: string | number,
  dir: Dir,
  stepFrame: number,
  x: number,
  y: number,
  scale = 1,
  noShadow = false,
  onReady?: () => void
): boolean {
  const sheet = ensureNpcCharacterLoaded(idOrIndex, onReady);
  if (!sheet) return false;

  // Digimon World DS NPC sheet rows:
  // 0 = SW (front-left), 1 = SE (front-right), 2 = NW (back-left), 3 = NE (back-right)
  const rowIdx = dir === 'right' ? 1 : dir === 'up' ? 2 : 0;
  const walkCycle = ((stepFrame % 4) + 4) % 4;
  const colIdx = walkCycle === 1 ? 1 : walkCycle === 3 ? 2 : 0;
  const cell = sheet.cells[rowIdx]?.[colIdx] ?? sheet.cells[0][0];

  const bw = Math.max(1, cell.maxX - cell.minX + 1);
  const bh = Math.max(1, cell.maxY - cell.minY + 1);
  const dw = Math.round(bw * scale);
  const dh = Math.round(bh * scale);

  // Center horizontally on tile center (x + 8*scale), plant feet at y + 15.5*scale
  const destX = Math.round(x + 8 * scale - dw / 2);
  const destY = Math.round(y + 15.5 * scale - dh);

  if (!noShadow) {
    ctx.fillStyle = 'rgba(28, 23, 38, 0.34)';
    ctx.beginPath();
    ctx.ellipse(x + 8 * scale, y + 15 * scale, 6.2 * scale, 3 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    sheet.canvas,
    cell.sx + cell.minX,
    cell.sy + cell.minY,
    bw,
    bh,
    destX,
    destY,
    dw,
    dh
  );
  ctx.restore();
  return true;
}

/**
 * Renders the top RPG dialogue portrait for a Character NPC into `(dx, dy, dw, dh)`.
 */
export function drawNpcCharacterPortrait(
  ctx: CanvasRenderingContext2D,
  idOrIndex: string | number,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  onReady?: () => void
): boolean {
  const sheet = ensureNpcCharacterLoaded(idOrIndex, onReady);
  if (!sheet?.portrait) return false;

  const p = sheet.portrait;
  const fit = Math.min(dw / p.sw, dh / p.sh);
  const rw = Math.round(p.sw * fit);
  const rh = Math.round(p.sh * fit);
  const rx = Math.round(dx + (dw - rw) / 2);
  const ry = Math.round(dy + (dh - rh) / 2);

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sheet.canvas, p.sx, p.sy, p.sw, p.sh, rx, ry, rw, rh);
  ctx.restore();
  return true;
}

/**
 * Returns a cached transparent PNG thumbnail data URL for Town Editor cards & Inspector.
 */
export function requestNpcCharacterThumbUrl(
  idOrIndex: string | number,
  onReady: (dataUrl: string | null) => void
): string | null {
  const spec = getCharacterNpcSpec(idOrIndex);
  if (!spec) {
    onReady(null);
    return null;
  }
  const cached = processedCache.get(spec.id);
  if (cached) {
    onReady(cached.thumbDataUrl);
    return cached.thumbDataUrl;
  }
  ensureNpcCharacterLoaded(spec.id, () => {
    onReady(processedCache.get(spec.id)?.thumbDataUrl ?? null);
  });
  return null;
}
