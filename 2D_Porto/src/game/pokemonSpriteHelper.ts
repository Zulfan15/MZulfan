import { COMPANIONS_MAP } from '../engine/pokemonCompanions';
import { drawPmdIdleSprite, renderCritterOnCanvas, resolvePmdSpeciesId } from './critterArt';
import type { Critter } from '../lib/schema';

const imgCache = new Map<string, HTMLImageElement>();

function loadCachedImg(src: string, onLoad: (img: HTMLImageElement) => void) {
  const existing = imgCache.get(src);
  if (existing && existing.complete && existing.naturalWidth > 0) {
    onLoad(existing);
    return;
  }
  const img = existing || new Image();
  if (!existing) {
    imgCache.set(src, img);
    img.src = src;
  }
  img.addEventListener('load', () => onLoad(img), { once: true });
}

// Bespoke 12x12 pixel icons for Fossil/DayCare/GameCorner species without PMD portraits
const MINI_PIXEL_MAP: Record<string, { grid: string[]; palette: Record<string, string> }> = {
  eevee: {
    grid: [
      '..oo....oo..',
      '.o22o..o22o.',
      '..o11oo11o..',
      '..o111111o..',
      '.o1e1111e1o.',
      '.o11133111o.',
      '..o333333o..',
      '.o33111133o.',
      '..o111111o..',
      '..o11oo11o..',
      '..oo....oo..',
      '............',
    ],
    palette: { o: '#222633', '1': '#c68642', '2': '#6b3e1b', '3': '#f5e6c8', e: '#181425' },
  },
  omanyte: {
    grid: [
      '...oooooo...',
      '..o111221o..',
      '.o12211121o.',
      '.o12112211o.',
      '.o11121111o.',
      '..oooooooo..',
      '.o33e33e33o.',
      '.o33333333o.',
      '..o3o33o3o..',
      '..oo.oo.oo..',
      '............',
      '............',
    ],
    palette: { o: '#222633', '1': '#d8c39e', '2': '#a88f64', '3': '#52b2e8', e: '#181425' },
  },
  kabuto: {
    grid: [
      '............',
      '...oooooo...',
      '..o111111o..',
      '.o12111121o.',
      '.o11111111o.',
      '.o1e1111e1o.',
      '.o11111111o.',
      '..oooooooo..',
      '..o2.o2.o2..',
      '..oo.oo.oo..',
      '............',
      '............',
    ],
    palette: { o: '#222633', '1': '#a8692c', '2': '#6b3e12', e: '#ef4444' },
  },
  aerodactyl: {
    grid: [
      '.o........o.',
      'o2o..oo..o2o',
      'o12oo11oo21o',
      '.o111e1e11o.',
      '..o111111o..',
      '..o121121o..',
      '...o1111o...',
      '....o11o....',
      '...o1..1o...',
      '...oo..oo...',
      '............',
      '............',
    ],
    palette: { o: '#222633', '1': '#9488b8', '2': '#685b8e', e: '#fde047' },
  },
  porygon: {
    grid: [
      '....oooo....',
      '...o1111o...',
      '..o1e11e1o..',
      '.o22o11o22o.',
      '.o22211222o.',
      '..o221122o..',
      '...o1111o...',
      '..o22oo22o..',
      '..ooo..ooo..',
      '............',
      '............',
      '............',
    ],
    palette: { o: '#222633', '1': '#ef5b78', '2': '#42c4d6', e: '#181425' },
  },
  dratini: {
    grid: [
      '....oooo....',
      '..oo1111oo..',
      '.o221e1e12o.',
      '..oo1111oo..',
      '....o113o...',
      '...o1133o...',
      '..o11331o...',
      '..o11111o...',
      '...oo11oo...',
      '.....ooo....',
      '............',
      '............',
    ],
    palette: { o: '#222633', '1': '#5e88e8', '2': '#ffffff', '3': '#dbeafe', e: '#181425' },
  },
  riolu: {
    grid: [
      '..oo....oo..',
      '..o1o..o1o..',
      '..o11oo11o..',
      '..o2e11e2o..',
      '...o1111o...',
      '..o221122o..',
      '..o111111o..',
      '...o1111o...',
      '...o2oo2o...',
      '...oo..oo...',
      '............',
      '............',
    ],
    palette: { o: '#222633', '1': '#3b82f6', '2': '#1e293b', e: '#ef4444' },
  },
  togepi: {
    grid: [
      '...o.oo.o...',
      '..o111111o..',
      '..o1e11e1o..',
      '..o111111o..',
      '.o22222222o.',
      '.o23222422o.',
      '.o22242232o.',
      '..o222222o..',
      '...oo..oo...',
      '............',
      '............',
      '............',
    ],
    palette: { o: '#222633', '1': '#fef08a', '2': '#ffffff', '3': '#ef4444', '4': '#3b82f6', e: '#181425' },
  },
  pichu: {
    grid: [
      '.oo......oo.',
      'o22o....o22o',
      '.o21o..o12o.',
      '..o11oo11o..',
      '..o1e11e1o..',
      '..o311113o..',
      '...o2222o...',
      '...o1111o...',
      '...oo..oo...',
      '............',
      '............',
      '............',
    ],
    palette: { o: '#222633', '1': '#fde047', '2': '#1e293b', '3': '#f43f5e', e: '#181425' },
  },
  pikachu: {
    grid: [
      '.o........o.',
      '.o2o....o2o.',
      '..o1o..o1o..',
      '..o11oo11o..',
      '.o1e1111e1o.',
      '.o31111113o.',
      '..o111111o..',
      '..o111111o2o',
      '..o111111o1o',
      '..oo1oo1oo..',
      '...oo..oo...',
      '............',
    ],
    palette: { o: '#222633', '1': '#facc15', '2': '#1e293b', '3': '#ef4444', e: '#181425' },
  },
  beautifly: {
    grid: [
      '.ooo....ooo.',
      'o121o..o121o',
      'o231o11o132o',
      'o111oeeo111o',
      '.ooo1111ooo.',
      '.o13111131o.',
      '.o11o11o11o.',
      '..oo.oo.oo..',
      '............',
      '............',
      '............',
      '............',
    ],
    palette: { o: '#222633', '1': '#facc15', '2': '#ef4444', '3': '#38bdf8', e: '#181425' },
  },
  piplup: {
    grid: [
      '...oooooo...',
      '..o111111o..',
      '.o12211221o.',
      '.o12e33e21o.',
      '..o223322o..',
      '..o111111o..',
      '.o1o2222o1o.',
      '.oo.o22o.oo.',
      '....o3o3o...',
      '...oo..oo...',
      '............',
      '............',
    ],
    palette: { o: '#222633', '1': '#2563eb', '2': '#dbeafe', '3': '#facc15', e: '#181425' },
  },
  milotic: {
    grid: [
      '....oooo....',
      '..oo2222oo..',
      '.o211e1112o.',
      '..oo1111oo..',
      '....o11o....',
      '...o111o....',
      '..o3111o....',
      '..o3321o2o..',
      '...o32232o..',
      '....ooooo...',
      '............',
      '............',
    ],
    palette: { o: '#222633', '1': '#fef3c7', '2': '#f43f5e', '3': '#38bdf8', e: '#181425' },
  },
  magneton: {
    grid: [
      '...oo..oo...',
      '..o11oo11o..',
      '..o12e211o..',
      '.oo111111oo.',
      'o3o111111o4o',
      'o4o12e211o3o',
      '.oo111111oo.',
      'o3o11oo11o4o',
      'o4o1e2e11o3o',
      '.oo..oo..oo.',
      '............',
      '............',
    ],
    palette: { o: '#222633', '1': '#94a3b8', '2': '#ffffff', '3': '#ef4444', '4': '#3b82f6', e: '#181425' },
  },
  metang: {
    grid: [
      '..oo....oo..',
      '.o11o..o11o.',
      '..o11oo11o..',
      '..o112211o..',
      '.o11e22e11o.',
      '.o11122111o.',
      '..o111111o..',
      '.o11o11o11o.',
      '.ooo....ooo.',
      '............',
      '............',
      '............',
    ],
    palette: { o: '#222633', '1': '#3b82f6', '2': '#cbd5e1', e: '#ef4444' },
  },
  snorlax: {
    grid: [
      '..oo....oo..',
      '..o1oooo1o..',
      '.o11111111o.',
      '.o12222221o.',
      '.o12e22e21o.',
      '.o11222211o.',
      'o1122222211o',
      'o1122222211o',
      '.o11222211o.',
      '..o22oo22o..',
      '..ooo..ooo..',
      '............',
    ],
    palette: { o: '#222633', '1': '#1e4e68', '2': '#fef3c7', e: '#181425' },
  },
  magnemite: {
    grid: [
      '.....oo.....',
      '.oo..oo..oo.',
      'o3o.oooo.o4o',
      'o2oo1221oo2o',
      '.oo11ee11oo.',
      '...o1221o...',
      '.oo111111oo.',
      'o4o.oooo.o3o',
      '.oo......oo.',
      '............',
      '............',
      '............',
    ],
    palette: { o: '#222633', '1': '#94a3b8', '2': '#e2e8f0', '3': '#ef4444', '4': '#3b82f6', e: '#181425' },
  },
  rotom: {
    grid: [
      '.....oo.....',
      '...3o12o3...',
      '..3.o11o.3..',
      '.3.o1ee1o.3.',
      '...o1221o...',
      '..3o1111o3..',
      '..3.oooo.3..',
      '.....oo.....',
      '....3..3....',
      '............',
      '............',
      '............',
    ],
    palette: { o: '#222633', '1': '#f97316', '2': '#fef08a', '3': '#38bdf8', e: '#e0f2fe' },
  },
  porygon2: {
    grid: [
      '....oooo....',
      '...o1221o...',
      '..o1e11e1o..',
      '..o221122o..',
      '..oo1111oo..',
      '.o22111122o.',
      '.o22111122o.',
      '..oo1111oo..',
      '..o22oo22o..',
      '...oo..oo...',
      '............',
      '............',
    ],
    palette: { o: '#222633', '1': '#ef5b78', '2': '#38bdf8', e: '#181425' },
  },
  magnezone: {
    grid: [
      '....oooo....',
      '..oo2222oo..',
      '.o11e11e11o.',
      'oo111ee111oo',
      'o3o112211o4o',
      'oo11111111oo',
      '.oo11oo11oo.',
      '..o4o..o3o..',
      '...oo..oo...',
      '............',
      '............',
      '............',
    ],
    palette: { o: '#222633', '1': '#64748b', '2': '#cbd5e1', '3': '#ef4444', '4': '#3b82f6', e: '#dc2626' },
  },
  gible: {
    grid: [
      '....ooo.....',
      '...o111o....',
      '.o.o1111oo..',
      'o1oo1e1111o.',
      'o111112222o.',
      '.o1112222o..',
      '..o113331o..',
      '..o113331o..',
      '...o1oo1o...',
      '...oo..oo...',
      '............',
      '............',
    ],
    palette: { o: '#222633', '1': '#2563eb', '2': '#ef4444', '3': '#cbd5e1', e: '#facc15' },
  },
  charmeleon: {
    grid: [
      '....oooo....',
      '...o1211o...',
      '..o1111e1o..',
      '...oo1111o..',
      '...o1331o...',
      '..o113311o..',
      '4o.o1331o...',
      '24oo1111o...',
      '.ooo1oo1o...',
      '...oo..oo...',
      '............',
      '............',
    ],
    palette: { o: '#222633', '1': '#dc2626', '2': '#fde047', '3': '#fef3c7', '4': '#f97316', e: '#181425' },
  },
  espeon: {
    grid: [
      '.oo......oo.',
      '.o1o....o1o.',
      '..o11oo11o..',
      '..o112211o..',
      '..o1e11e1o..',
      '...oo11oo..o',
      '...o1111o.o1',
      '...o1111oo1o',
      '...o1oo1o1o.',
      '...oo..ooo..',
      '............',
      '............',
    ],
    palette: { o: '#222633', '1': '#d8b4fe', '2': '#dc2626', e: '#4c1d95' },
  },
  vaporeon: {
    grid: [
      '.oo..oo..oo.',
      'o21oo11oo12o',
      '.oo111111oo.',
      '..o1e11e1o..',
      '.o22222222o.',
      '..o111111o.o',
      '..o111111o2o',
      '...o1oo1oo2o',
      '...oo..oo.oo',
      '............',
      '............',
      '............',
    ],
    palette: { o: '#222633', '1': '#38bdf8', '2': '#fef9c3', e: '#0c4a6e' },
  },
  jolteon: {
    grid: [
      'o..oo..oo..o',
      'o1oo1oo1oo1o',
      '.o11111111o.',
      '..o1e11e1o..',
      'o2221111222o',
      '.oo221122oo.',
      '..o111111o..',
      '..o11oo11o..',
      '..oo....oo..',
      '............',
      '............',
      '............',
    ],
    palette: { o: '#222633', '1': '#facc15', '2': '#ffffff', e: '#181425' },
  },
  flareon: {
    grid: [
      '.oo......oo.',
      '.o1o.oo.o1o.',
      '..o1o22o1o..',
      '..o1e11e1o..',
      '.o22222222o.',
      '.o221111222o',
      '..o11111222o',
      '..o11oo11oo.',
      '..oo....oo..',
      '............',
      '............',
      '............',
    ],
    palette: { o: '#222633', '1': '#f97316', '2': '#fef08a', e: '#181425' },
  },
  omastar: {
    grid: [
      '.o..oooo..o.',
      'o2oo1111oo2o',
      '.o12112212o.',
      '.o11121111o.',
      '..oooooooo..',
      '.o3e3333e3o.',
      '.o333oo333o.',
      'o3o3o33o3o3o',
      'oo.oo..oo.oo',
      '............',
      '............',
      '............',
    ],
    palette: { o: '#222633', '1': '#e5cfa8', '2': '#ffffff', '3': '#38bdf8', e: '#facc15' },
  },
  kabutops: {
    grid: [
      '..oooooooo..',
      '.o11111111o.',
      '.o1e1111e1o.',
      '..oo1111oo..',
      'o2oo1221oo2o',
      'o2o.o11o.o2o',
      '.o..o11o..o.',
      '...o1111o...',
      '..o1o..o1o..',
      '..oo....oo..',
      '............',
      '............',
    ],
    palette: { o: '#222633', '1': '#9a5b25', '2': '#fef3c7', e: '#ef4444' },
  },
  raichu: {
    grid: [
      'oo........oo',
      'o2o......o2o',
      '.o1oo..oo1o.',
      '..o111111o..',
      '.o1e1111e1o.',
      '.o31333313o.',
      '..o133331o2o',
      '..o133331oo3',
      '..o2oo2oo...',
      '..oo..oo....',
      '............',
      '............',
    ],
    palette: { o: '#222633', '1': '#f97316', '2': '#5c3317', '3': '#fef08a', e: '#181425' },
  },
  togetic: {
    grid: [
      '..o..oo..o..',
      '.o1oo11oo1o.',
      '..o1e11e1o..',
      'oo.o1111o.oo',
      'o1oo1213oo1o',
      '.ooo1312ooo.',
      '...o1111o...',
      '...o1oo1o...',
      '...oo..oo...',
      '............',
      '............',
      '............',
    ],
    palette: { o: '#222633', '1': '#ffffff', '2': '#ef4444', '3': '#3b82f6', e: '#181425' },
  },
  dragonite: {
    grid: [
      '..o......o..',
      '...oo..oo...',
      '...o1111o...',
      'oo.o1e1e1.oo',
      'o3oo1111oo3o',
      'o33o1221o33o',
      '.ooo1221ooo.',
      '..o112211o..',
      '..o11oo11o..',
      '..oo....oo..',
      '............',
      '............',
    ],
    palette: { o: '#222633', '1': '#f59e0b', '2': '#fef3c7', '3': '#0d9488', e: '#181425' },
  },
  metagross: {
    grid: [
      '............',
      '...oooooo...',
      '..o112211o..',
      '.o12111121o.',
      'oo1e2112e1oo',
      'o1o112211o1o',
      'o1o121121o1o',
      'o2o111111o2o',
      'ooo.oooo.ooo',
      '...o2..2o...',
      '...oo..oo...',
      '............',
    ],
    palette: { o: '#222633', '1': '#3b82f6', '2': '#e2e8f0', e: '#ef4444' },
  },
};

function drawMiniGrid(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  grid: string[],
  palette: Record<string, string>,
  isShiny = false
) {
  ctx.clearRect(0, 0, w, h);
  ctx.imageSmoothingEnabled = false;
  const rows = grid.length;
  const cols = grid[0].length;
  const px = Math.max(2, Math.floor(Math.min(w, h) / Math.max(rows, cols)));
  const ox = Math.floor((w - cols * px) / 2);
  const oy = Math.floor((h - rows * px) / 2);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const ch = grid[r][c];
      if (ch === '.') continue;
      ctx.fillStyle = isShiny && ch === '1' ? '#facc15' : palette[ch] || '#38bdf8';
      ctx.fillRect(ox + c * px, oy + r * px, px, px);
    }
  }
}

function drawTypeSilhouette(ctx: CanvasRenderingContext2D, w: number, h: number, color: string) {
  const grid = [
    '....oooo....',
    '..oo1111oo..',
    '.o12111121o.',
    '.o11e11e11o.',
    '.o11111111o.',
    '..o133331o..',
    '..o111111o..',
    '...o1oo1o...',
    '...oo..oo...',
    '............',
  ];
  drawMiniGrid(ctx, w, h, grid, { o: '#222633', '1': color || '#38bdf8', '2': '#ffffff', '3': '#fef9c3', e: '#181425' });
}

/**
 * Draws a crisp Gen 4/5 pixel-art sprite for ANY Party / PC Box Pokémon onto a <canvas>.
 * Priority:
 *  1) Embedded crisp portrait from COMPANIONS_MAP (Charizard, Samurott, Latios, Mewtwo, etc.)
 *  2) PMD Walk-Anim.png frame 0 (Lucario, Pikachu, etc.)
 *  3) Bespoke 12x12 mini pixel sprite (Eevee, Omanyte, Kabuto, Aerodactyl, Porygon, Dratini, Riolu, Togepi, Pichu)
 *  4) Bespoke 24x24 Critterdex sprite via renderCritterOnCanvas
 *  5) Colored pixel monster silhouette fallback (never raw Unicode emojis!)
 */
export function hasPokemonMiniSprite(speciesId: string): boolean {
  const cleanSid = (speciesId || '')
    .toLowerCase()
    .replace(/^(swarm-|roaming-)/, '')
    .replace('-roaming', '');
  return Boolean(resolvePmdSpeciesId(cleanSid) || COMPANIONS_MAP[cleanSid]?.imageSrc || MINI_PIXEL_MAP[cleanSid]);
}

export function renderPokemonMiniSprite(
  canvas: HTMLCanvasElement,
  params: { speciesId: string; name?: string; type?: string; color?: string; isShiny?: boolean }
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, w, h);

  const sid = (params.speciesId || '').toLowerCase();
  const cleanSid = sid.replace(/^(swarm-|roaming-)/, '').replace('-roaming', '');

  // 1. Official PMD Idle-Anim front-facing frame with tight non-transparent crop + Shiny support
  const pmdKey = resolvePmdSpeciesId(cleanSid);
  if (pmdKey && drawPmdIdleSprite(canvas, pmdKey, Math.min(w, h), 0, { inBattle: false, shiny: params.isShiny })) {
    return;
  }

  // 2. Companion embedded PNG portrait fallback
  const comp = COMPANIONS_MAP[cleanSid];
  if (comp?.imageSrc) {
    loadCachedImg(comp.imageSrc, (img) => {
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, w, h);
      const scale = Math.min((w - 4) / img.naturalWidth, (h - 4) / img.naturalHeight);
      const dw = Math.round(img.naturalWidth * scale);
      const dh = Math.round(img.naturalHeight * scale);
      ctx.drawImage(img, Math.round((w - dw) / 2), Math.round((h - dh) / 2), dw, dh);
    });
    return;
  }

  // 3. Mini bespoke pixel sprites (Pikachu, Eevee, Fossils, Eggs, Game Corner)
  if (MINI_PIXEL_MAP[cleanSid]) {
    drawMiniGrid(ctx, w, h, MINI_PIXEL_MAP[cleanSid].grid, MINI_PIXEL_MAP[cleanSid].palette, params.isShiny);
    return;
  }

  // 4. Critterdex 24x24 pixel art
  const fakeCritter: Critter = {
    id: sid,
    name: params.name || sid,
    type: params.type || 'Normal',
    rarity: 'common',
    colors: [params.color || '#38bdf8', '#1e293b'],
    blurb: '',
  };
  try {
    renderCritterOnCanvas(canvas, fakeCritter, Math.min(w, h), 0, { shiny: params.isShiny });
  } catch {
    drawTypeSilhouette(ctx, w, h, params.color || '#38bdf8');
  }
}
