import type { Critter } from '../lib/schema';
import { PMD_POKEMON_CONFIGS } from '../engine/pokemonPMDAnimator';
import { CELEBI_IMAGE_SRC } from '../engine/celebiSprite';
import { drawHeroOverworld, ensureHeroSpriteLoaded } from '../engine/heroSprite';
import { drawNpcCharacterOverworld, ensureNpcCharacterLoaded } from '../engine/npcCharacterSprites';

const pmdImgCache = new Map<string, HTMLImageElement>();
const pmdRowCropCache = new Map<string, { x: number; y: number; w: number; h: number }>();

function getPmdRowCrop(
  img: HTMLImageElement,
  src: string,
  fw: number,
  fh: number,
  frameCount: number,
  row: number
): { x: number; y: number; w: number; h: number } {
  const key = `${src}:${row}`;
  const cached = pmdRowCropCache.get(key);
  if (cached) return cached;

  const fallback = { x: 0, y: 0, w: fw, h: fh };
  if (typeof document === 'undefined' || img.naturalWidth === 0) return fallback;

  try {
    const scan = document.createElement('canvas');
    scan.width = fw;
    scan.height = fh;
    const sctx = scan.getContext('2d');
    if (!sctx) return fallback;

    let minX = fw;
    let minY = fh;
    let maxX = -1;
    let maxY = -1;
    const sy = row * fh;
    for (let f = 0; f < frameCount; f++) {
      sctx.clearRect(0, 0, fw, fh);
      sctx.drawImage(img, f * fw, sy, fw, fh, 0, 0, fw, fh);
      const data = sctx.getImageData(0, 0, fw, fh).data;
      for (let py = 0; py < fh; py++) {
        for (let px = 0; px < fw; px++) {
          if (data[(py * fw + px) * 4 + 3] > 8) {
            if (px < minX) minX = px;
            if (px > maxX) maxX = px;
            if (py < minY) minY = py;
            if (py > maxY) maxY = py;
          }
        }
      }
    }
    if (maxX >= minX && maxY >= minY) {
      const crop = { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
      pmdRowCropCache.set(key, crop);
      return crop;
    }
  } catch {
    // ignore canvas security/context fallbacks
  }
  pmdRowCropCache.set(key, fallback);
  return fallback;
}

export function resolvePmdSpeciesId(rawId: string): string | null {
  const clean = (rawId || '')
    .toLowerCase()
    .trim()
    .replace(/^(swarm-|roaming-)/, '')
    .replace('-roaming', '');
  if (!clean) return null;
  if (PMD_POKEMON_CONFIGS[clean]?.idle) return clean;
  const parts = clean.split(/[-_\s]+/).filter(Boolean);
  for (const part of parts) {
    if (PMD_POKEMON_CONFIGS[part]?.idle) return part;
  }
  return null;
}

export function drawPmdIdleSprite(
  canvas: HTMLCanvasElement,
  speciesId: string,
  size: number,
  frame = 0,
  opts: RenderCritterOptions = {},
  onPendingFallback?: () => void
): boolean {
  const resolvedId = resolvePmdSpeciesId(speciesId);
  const cfg = resolvedId ? PMD_POKEMON_CONFIGS[resolvedId] : undefined;
  if (!cfg?.idle || typeof Image === 'undefined') return false;

  const spec = cfg.idle;
  // Row 3: North-East back-right diagonal facing foe; Row 7: South-West diagonal facing player; Row 0: Front
  const row = opts.inBattle ? (opts.facing === 'player' ? 3 : 7) : 0;

  const drawFallbackIfPending = () => {
    if (onPendingFallback) {
      onPendingFallback();
      return;
    }
    if (resolvedId !== 'celebi') return;
    let fb = pmdImgCache.get(CELEBI_IMAGE_SRC);
    if (!fb) {
      fb = new Image();
      fb.src = CELEBI_IMAGE_SRC;
      pmdImgCache.set(CELEBI_IMAGE_SRC, fb);
    }
    if (fb.complete && fb.naturalWidth > 0) {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.imageSmoothingEnabled = false;
      const scale = Math.max(1, (size * 0.85) / fb.naturalWidth);
      const dw = Math.round(fb.naturalWidth * scale);
      const dh = Math.round(fb.naturalHeight * scale);
      ctx.drawImage(
        fb,
        Math.floor((size - dw) / 2),
        opts.inBattle ? Math.floor(size - dh) : Math.floor((size - dh) / 2),
        dw,
        dh
      );
    }
  };

  let img = pmdImgCache.get(spec.src);
  if (!img) {
    img = new Image();
    img.src = spec.src;
    pmdImgCache.set(spec.src, img);
  }

  const paint = (loadedImg: HTMLImageElement) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const cw = canvas.width || size;
    const ch = canvas.height || size;
    const targetDim = Math.min(cw, ch);
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, cw, ch);

    if (!opts.inBattle && targetDim >= 52) {
      ctx.fillStyle = 'rgba(24, 20, 37, 0.24)';
      ctx.beginPath();
      ctx.ellipse(cw / 2, ch * 0.86, cw * 0.28, Math.max(2, ch * 0.06), 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const crop = getPmdRowCrop(
      loadedImg,
      spec.src,
      spec.frameWidth,
      spec.frameHeight,
      spec.frameCount,
      row
    );
    const fi = Math.abs(frame) % Math.max(1, spec.frameCount);
    const sx = fi * spec.frameWidth + crop.x;
    const sy = row * spec.frameHeight + crop.y;
    const maxDim = Math.max(crop.w, crop.h, 1);

    if (opts.inBattle) {
      // Render onto a crisp 1:1 native pixel stage (min 42px floor so small species stay
      // proportional while Legendaries fill ~94% of the CSS battle box with zero mixels or clipping)
      const box = Math.max(42, Math.ceil(maxDim * 1.06));
      if (canvas.width !== box || canvas.height !== box) {
        canvas.width = box;
        canvas.height = box;
      }
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, box, box);
      const dx = Math.floor((box - crop.w) / 2);
      const dy = Math.max(0, box - crop.h - 1);
      ctx.save();
      if (opts.shiny) {
        ctx.filter = 'hue-rotate(190deg) saturate(1.22)';
      }
      ctx.drawImage(loadedImg, sx, sy, crop.w, crop.h, dx, dy, crop.w, crop.h);
      ctx.restore();
      return;
    }

    const fitScale = (targetDim * (targetDim >= 64 ? 0.88 : 0.94)) / maxDim;
    const scale = fitScale >= 2 ? Math.floor(fitScale) : fitScale;
    const dw = Math.max(1, Math.round(crop.w * scale));
    const dh = Math.max(1, Math.round(crop.h * scale));
    const dx = Math.floor((cw - dw) / 2);
    const dy = Math.floor((ch - dh) / 2);

    ctx.save();
    if (opts.shiny) {
      ctx.filter = 'hue-rotate(190deg) saturate(1.22)';
    }
    ctx.drawImage(loadedImg, sx, sy, crop.w, crop.h, dx, dy, dw, dh);
    ctx.restore();
  };

  if (img.complete && img.naturalWidth > 0) {
    paint(img);
    return true;
  }

  drawFallbackIfPending();
  img.addEventListener('load', () => paint(img!), { once: true });
  return true;
}

export interface RenderCritterOptions {
  inBattle?: boolean;
  shiny?: boolean;
  facing?: 'foe' | 'player';
}

function shadeHex(hex: string, amount: number): string {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return hex;
  const r = Math.min(255, Math.max(0, ((num >> 16) & 0xff) + amount));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + amount));
  const b = Math.min(255, Math.max(0, (num & 0xff) + amount));
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

/**
 * 12 bespoke 24x24 pixel-art monster sprites in Pokémon Gen 4/5 (HGSS/BW) style.
 * Palette keys:
 *  . = transparent
 *  o = crisp dark ink outline (#181425)
 *  1 = primary body color
 *  h = primary highlight
 *  d = primary shadow
 *  2 = secondary accent / crest / markings
 *  l = light cream / belly highlight
 *  w = pure white specular / eye catchlight
 *  e = dark pupil (#181425)
 *  r = warm rosy cheek / flame core (#ff5d73)
 *  y = golden spark / crown / beak (#ffd23f)
 *  c = cyan tech / hydro glow (#4cc9f0)
 */
const CRITTER_SPRITES: Record<string, [string[], string[]]> = {
  // #01 Sparkbit — Electric Morse Cyber-Mouse (Pikachu/Dedenne inspired)
  sparkbit: [
    [
      '....oo............oo....',
      '...oeeo..........oeeo...',
      '...oe1ho........oh1eo...',
      '....o11ho......oh11o....',
      '.....o11hooooooh11o.....',
      '....o1hhhhhhhhhhhh1o....',
      '...o1h111111111111h1o..c',
      '...o111we111111we111o.cy',
      '..o1111ee11oo11ee1111oyo',
      '..o11r111111111111r11oo.',
      '..o1rr111llllll111rr1o2o',
      '...o1111llllllll1111oo2o',
      '....o11llllllllll11o.o2.',
      '...o1d1llllllllll1d1oo..',
      '...o1d111llllll111d1o...',
      '....o1ddd111111ddd1o....',
      '.....oo22oooooo22oo.....',
      '.....o222o....o222o.....',
      '.....oooo......oooo.....',
      '........................',
    ],
    [
      '.....oo..........oo.....',
      '....oeeo........oeeo....',
      '....oe1ho......oh1eo..cc',
      '....o11ho......oh11o..cy',
      '.....o11hooooooh11o..oyo',
      '....o1hhhhhhhhhhhh1o.o2.',
      '...o1h111111111111h1oo2o',
      '...o111we111111we111o2o.',
      '..o1111ee11oo11ee1111o..',
      '..o11r111111111111r11o..',
      '..o1rr111llllll111rr1o..',
      '...o1111llllllll1111o...',
      '....o11llllllllll11o....',
      '...o1d1llllllllll1d1o...',
      '...o1d111llllll111d1o...',
      '....o1ddd111111ddd1o....',
      '.....oo22oooooo22oo.....',
      '....o222o......o222o....',
      '....oooo........oooo....',
      '........................',
    ],
  ],

  // #02 Pythorn — Grass Indent Vine Serpent (Snivy/Serperior inspired)
  pythorn: [
    [
      '.........oooooo.........',
      '.......ooh1111hoo.......',
      '......oh11111111ho..oo..',
      '.....o1h11we11yy11oo2ho.',
      '....o11111ee11oe111o22o.',
      '....o11111111111111oo2o.',
      '.....oooolllllloooo.oo..',
      '.......oyyllllyyo.......',
      '......o211llll112o......',
      '.....o2111llll1112o.oo..',
      '....o11d11llll11d1o2h2o.',
      '...o11dd11llll11ddo222o.',
      '..o1h11d111ll11111o22o..',
      '..o11111d111111d11oo....',
      '..o1d1llll1111lll11o....',
      '...o1ddlllllllllld1o....',
      '....oo222dddddd222o.....',
      '......oooooooooooo......',
      '........................',
      '........................',
    ],
    [
      '.........oooooo.........',
      '.......ooh1111hoo...oo..',
      '......oh11111111ho.o2ho.',
      '.....o1h11we11yy11oo22o.',
      '....o11111ee11oe111oo2o.',
      '....o11111111111111o.oo.',
      '.....oooolllllloooo.....',
      '.......oyyllllyyo.......',
      '......o211llll112o..oo..',
      '.....o2111llll1112oo2ho.',
      '....o11d11llll11d1o222o.',
      '...o11dd11llll11ddo22o..',
      '..o1h11d111ll11111oo....',
      '..o11111d111111d11o.....',
      '..o1d1llll1111lll11o....',
      '...o1ddlllllllllld1o....',
      '....oo222dddddd222o.....',
      '......oooooooooooo......',
      '........................',
      '........................',
    ],
  ],

  // #03 Delphino — Water Delphi Sea-Dolphin (Finizen/Lapras cute style)
  delphino: [
    [
      '..........oooo..........',
      '.........o2cc2o.........',
      '........o2c11c2o........',
      '......ooh1h11h1hoo......',
      '.....oh1h11111111ho.....',
      '....o1h11we111we111o....',
      '...o11111ee111ee1112o...',
      '..o111r1111oo111r1122o..',
      '..o11111llllllll11112o..',
      '...oocwccllllllcwc11o...',
      '..o21ccwcllllllcc11d1o..',
      '.o2211llllllllllll1ddo..',
      '.oo211lllllllllll1dd1o..',
      '...oo1d1llllllll1dd1o...',
      '.....o1dd11ll11ddd1o.oo.',
      '......oo11dddd111oo.o2co',
      '........oooo1111oooo2c2o',
      '...........o221112222oo.',
      '..........o2c2ooooooo...',
      '..........oooo..........',
    ],
    [
      '..........oooo..........',
      '.........o2cc2o.........',
      '........o2c11c2o........',
      '......ooh1h11h1hoo......',
      '.....oh1h11111111ho.....',
      '....o1h11we111we111o....',
      '...o11111ee111ee1112o...',
      '..o111r1111oo111r1122o..',
      '..o11111llllllll11112o..',
      '...oocwccllllllcwc11o...',
      '.o221ccwcllllllcc11d1o..',
      '.o2111llllllllllll1ddo..',
      '..oo11lllllllllll1dd1o..',
      '...oo1d1llllllll1dd1o.oo',
      '.....o1dd11ll11ddd1o.o2c',
      '......oo11dddd111oooo2co',
      '........oooo111122222oo.',
      '...........o2c2oooooo...',
      '...........oooo.........',
      '........................',
    ],
  ],

  // #04 Leafleat — Grass Sprout Meadow Fox (Turtwig/Shaymin/Leafeon inspired!)
  leafleat: [
    [
      '....ooo....oo....ooo....',
      '...o2h2o..oyyo..o2h2o...',
      '..o2h122oooyyooo221h2o..',
      '..o21122oohhhhoo22112o..',
      '...oo22oh111111ho22oo...',
      '....oooh1h1111h1hooo....',
      '...oh1h1111111111h1ho...',
      '..o1h11we111111we11h1o..',
      '..o1111ee11oo11ee1111o..',
      '.o111rr1111111111rr111o.',
      '.o211rr11llllll11rr112o.',
      '..oo1112llllllll2111oo..',
      '....o122llllllll221o.oo.',
      '...o111llllllllll11oo2ho',
      '...o1d11llllllll11d12h2o',
      '...o1dd1111ll1111dd122o.',
      '....o222oo1dd1oo222ooo..',
      '....o222o.oooo..o222o...',
      '.....ooo.........ooo....',
      '........................',
    ],
    [
      '...ooo.....oo.....ooo...',
      '..o2h2o...oyyo...o2h2o..',
      '..o2h122oooyyooo221h2o..',
      '...o2122oohhhhoo2212o...',
      '....o22oh111111ho22o....',
      '....oooh1h1111h1hooo....',
      '...oh1h1111111111h1ho...',
      '..o1h11we111111we11h1o..',
      '..o1111ee11oo11ee1111o..',
      '.o111rr1111111111rr111o.',
      '.o211rr11llllll11rr112o.',
      '..oo1112llllllll2111oo..',
      '....o122llllllll221oooo.',
      '...o111llllllllll11o2h2o',
      '...o1d11llllllll11d1222o',
      '...o1dd1111ll1111dd12oo.',
      '....o222oo1dd1oo222oo...',
      '....o222o.oooo..o222o...',
      '.....ooo.........ooo....',
      '........................',
    ],
  ],

  // #05 Kafkoi — Water Partition Nishikigoi Spirit (Magikarp/Milotic inspired)
  kafkoi: [
    [
      '.........oo..oo.........',
      '........oyyooyyo........',
      '.......oyy1111yyo...ooo.',
      '.....ooh11llll11ho.olwlo',
      '....oh11ll1111ll1holwllo',
      '...o1h1we112211ll1ollllo',
      '..oy111ee122221lll1lllo.',
      '.oyy1r111112211lll11llo.',
      'oyoo111llll1111111d1lo..',
      'oo..o1llllll22111dd11lo.',
      '....o11llll22221ddd1lwlo',
      '.....oo11111221ddd1olwlo',
      '......oolll111dd1oo.ooo.',
      '.....olwlll111oo........',
      '.....olwlllooo..........',
      '......ooooo.............',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
    [
      '.........oo..oo.........',
      '........oyyooyyo....ooo.',
      '.......oyy1111yyo..olwlo',
      '.....ooh11llll11ho.olllo',
      '....oh11ll1111ll1hollllo',
      '...o1h1we112211ll1olllo.',
      '..oy111ee122221lll1llo..',
      '.oyy1r111112211lll11llo.',
      'oyoo111llll1111111d1lwlo',
      'oo..o1llllll22111dd1lwlo',
      '....o11llll22221ddd1ooo.',
      '.....oo11111221ddd1o....',
      '......oolll111dd1oo.....',
      '....olwllll111oo........',
      '....olwllllooo..........',
      '.....oooooo.............',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  ],

  // #06 Redisaur — Fire Ruby Crystal Dino (Charmander/Tyrunt inspired)
  redisaur: [
    [
      '......oo....oo..........',
      '.....oyyo..orwo.........',
      '....oh11hoorywo..oo.....',
      '...oh1h111oo22o.orwo....',
      '..o1h1we1111222orywo....',
      '..o111ee1111122oo22o.ry.',
      '.o11111111111111122oryyo',
      '.o1w1w111llll111111o1ryo',
      '..ooooo1llllll1111d11oo.',
      '.....o1llllllll11dd11o..',
      '....o11llllllll11ddd1o..',
      '....o1d1llllll111ddd1o..',
      '....o1dd11ll1111ddddo...',
      '.....o1dd1oo11ddddoo....',
      '....o2w22o..o2w222o.....',
      '....ooooo...oooooo......',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
    [
      '......oo....oo..........',
      '.....oyyo..owro.........',
      '....oh11hooyrwo..oo..yr.',
      '...oh1h111oo22o.owrooyyo',
      '..o1h1we1111222oyrwoyro.',
      '..o111ee1111122oo22ooo..',
      '.o111111111111111221o...',
      '.o1w1w111llll11111111o..',
      '..ooooo1llllll1111d11o..',
      '.....o1llllllll11dd11o..',
      '....o11llllllll11ddd1o..',
      '....o1d1llllll111ddd1o..',
      '....o1dd11ll1111ddddo...',
      '.....o1dd1oo11ddddoo....',
      '....o2w22o..o2w222o.....',
      '....ooooo...oooooo......',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  ],

  // #07 Torchling — Fire Backprop Flame Chick (Torchic/Fennekin inspired)
  torchling: [
    [
      '..........oo............',
      '.........oryo...........',
      '.......ooryyyoo.........',
      '......oryywwyyro........',
      '......oryyyyyyro........',
      '.......ooh11hoo.........',
      '.....ooh1h11h1hoo.......',
      '....oh1h11111111ho......',
      '...o1h1we1111we111o.....',
      '...o111ee1yy1ee111o.....',
      '...o11r11yyyy11r11o.....',
      '....oo2y22oo22y2oo......',
      '...o2y2y22yy22y2y2o.....',
      '..o1h1222yyyy2221h1o....',
      '..o11d1111111111d11o....',
      '...oo1dd111111dd1oo.....',
      '.....oo1dddddd1oo.......',
      '......oyyo..oyyo........',
      '.....oyyyo..oyyyo.......',
      '.....oooo....oooo.......',
    ],
    [
      '...........oo...........',
      '..........oyro..........',
      '........ooyyyroo........',
      '.......orywwyyyro.......',
      '......oryyyyyyro........',
      '.......ooh11hoo.........',
      '.....ooh1h11h1hoo.......',
      '....oh1h11111111ho......',
      '...o1h1we1111we111o.....',
      '...o111ee1yy1ee111o.....',
      '...o11r11yyyy11r11o.....',
      '....oo2y22oo22y2oo......',
      '..o12y2y22yy22y2y21o....',
      '..o1h1222yyyy2221h1o....',
      '...o1d1111111111d1o.....',
      '....o1dd111111dd1o......',
      '.....oo1dddddd1oo.......',
      '......oyyo..oyyo........',
      '.....oyyyo..oyyyo.......',
      '.....oooo....oooo.......',
    ],
  ],

  // #08 Postgrub — Bug Row-Lock Scarab Beetle (Heracross/Charjabug cute style)
  postgrub: [
    [
      '........oo....oo........',
      '.......oyyo..oyyo.......',
      '.......oyyoooo2yo.......',
      '........ooyyyyo.........',
      '......ooh111111hoo......',
      '....ooh1h11oo11h1hoo....',
      '...oh1h1111oo1111h1ho...',
      '..o1h11cw11oo11wc11h1o..',
      '..o1111cc11oo11cc1111o..',
      '.o21111111oooo11111112o.',
      '.o2211h111o22o111h1122o.',
      '.o22d11111o22o11111d22o.',
      '..o2dd1111o22o1111dd2o..',
      '..oo2ddd11oooo11ddd2oo..',
      '.o22oo22dddddddd22oo22o.',
      '.ooo..oo22oooo22oo..ooo.',
      '......o22o....o22o......',
      '......ooo......ooo......',
      '........................',
      '........................',
    ],
    [
      '.......oo......oo.......',
      '......oyyo....oyyo......',
      '.......oyyoooo2yo.......',
      '........ooyyyyo.........',
      '......ooh111111hoo......',
      '....ooh1h11oo11h1hoo....',
      '...oh1h1111oo1111h1ho...',
      '..o1h11wc11oo11cw11h1o..',
      '..o1111cc11oo11cc1111o..',
      '.o21111111oooo11111112o.',
      '.o2211h111o22o111h1122o.',
      '.o22d11111o22o11111d22o.',
      '..o2dd1111o22o1111dd2o..',
      '..oo2ddd11oooo11ddd2oo..',
      '..o22o22dddddddd22o22o..',
      '..ooo.oo22oooo22oo.ooo..',
      '.....o22o......o22o.....',
      '.....ooo........ooo.....',
      '........................',
      '........................',
    ],
  ],

  // #09 Yolowl — Psychic 500-FPS Tactical Owl (Noctowl/Decidueye inspired)
  yolowl: [
    [
      '...oo..............oo...',
      '...oyyo..........oyyo...',
      '....oyyoo..oo..ooyyo....',
      '.....o2yyooccooyy2o.....',
      '.....oh11yyccyy11ho.....',
      '....o1h1wc1yy1cw1h1o....',
      '....o111ee1yy1ee111o....',
      '..ooo11111yyyy11111ooo..',
      '.o2h1o211llllll112o1h2o.',
      'o2h11o22lllyylll22o11h2o',
      'o211do2llllllllll2od112o',
      'o21ddo1lll2ll2lll1odd12o',
      '.o2doo11llllllll11ood2o.',
      '..oo..o1d1llll1d1o..oo..',
      '.......o1dd11dd1o.......',
      '.......oo22oo22oo.......',
      '.......oyyo..oyyo.......',
      '......oyyyo..oyyyo......',
      '......oooo....oooo......',
      '........................',
    ],
    [
      '..oo................oo..',
      '..oyyo............oyyo..',
      '...oyyoo...oo...ooyyo...',
      '....o2yyyooccooyyy2o....',
      '.....oh11yyccyy11ho.....',
      '....o1h1wc1yy1cw1h1o....',
      '....o111ee1yy1ee111o....',
      '.oooo11111yyyy11111oooo.',
      'o2h11o211llllll112o11h2o',
      'o211do22lllyylll22od112o',
      '.o2ddo2llllllllll2odd2o.',
      '..ooo.o1ll2ll2ll1o.ooo..',
      '......o11llllll11o......',
      '.......o1d1ll1d1o.......',
      '.......o1dd11dd1o.......',
      '.......oo22oo22oo.......',
      '.......oyyo..oyyo.......',
      '......oyyyo..oyyyo......',
      '......oooo....oooo......',
      '........................',
    ],
  ],

  // #10 Firewyrm — Steel Edge-Firewall Cyber Drake (Skarmory/Duraludon inspired)
  firewyrm: [
    [
      '.........oo..oo.........',
      '........ow1oo1wo........',
      '.......o1h1111h1o.......',
      '..ooo..o11ry1yr11o..ooo.',
      '.o2h1oo111rr1rr111oo1h2o',
      'o2h112o11111w11111o211h2',
      'o2r122oo2211111122oo221r',
      'o2rr2o..o21ryyr12o..o2rr',
      '.oooo..o111ryyr111o..ooo',
      '.......o1h1ryyr1h1o.....',
      '.......o11d1yy1d11o..oo.',
      '.......o1dd1111dd1o.o2ro',
      '........o2d1111d2ooo21o.',
      '.......o11oo11oo11221o..',
      '......o1wo..oo..o1woo...',
      '......ooo.......ooo.....',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
    [
      '.........oo..oo.........',
      '........ow1oo1wo........',
      '..ooo..o1h1111h1o..ooo..',
      '.o2h1ooo11ry1yr11oo1h2o.',
      'o2h112o111rr1rr111o21h2o',
      'o2r122o11111w11111o221ro',
      '.o2rr2oo2211111122o2rr2o',
      '..oooo..o21ryyr12o.oooo.',
      '.......o111ryyr111o.....',
      '.......o1h1ryyr1h1o..oo.',
      '.......o11d1yy1d11o.or2o',
      '.......o1dd1111dd1oo21o.',
      '........o2d1111d2221oo..',
      '.......o11oo11oo11oo....',
      '......o1wo......o1wo....',
      '......ooo.......ooo.....',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  ],

  // #11 Angklung — Normal West-Java Bamboo Resonance Spirit
  angklung: [
    [
      '....oo....ooo...........',
      '...ocho..oh1ho..oo......',
      '....ocooo1h11hoo1ho.....',
      '.....ooh1h111h1h11o..c..',
      '....o1h1111oo11111o.cco.',
      '...o2rrrryrrrrryrr2o.c..',
      '...oo1h1111111111h1oo...',
      '....o1h1we1111we111o....',
      '....o111ee1rr1ee111o....',
      '....o11r11111111r11o....',
      '...o2rrrryrrrrryrrr2o...',
      '...oo1h1o1h11h1o1d1oo...',
      '....o111o111111o1ddo....',
      '....o1d1o1d11d1oooo.....',
      '....oooo.o1dd1o.........',
      '...o2222222yy2222222o...',
      '...o2dddddddddddddd2o...',
      '....oo22oo....oo22oo....',
      '.....oooo......oooo.....',
      '........................',
    ],
    [
      '..........ooo.....c.....',
      '....oo...oh1ho...cco....',
      '...ochooo1h11hoo..c.....',
      '....ocoh1h111h1h1oo.....',
      '....o1h1111oo111h11o....',
      '...o2rrrryrrrrryrr2o....',
      '...oo1h1111111111h1oo...',
      '....o1h1we1111we111o....',
      '....o111ee1rr1ee111o....',
      '....o11r11111111r11o....',
      '...o2rrrryrrrrryrrr2o...',
      '...oo1h1o1h11h1o1d1oo...',
      '....o111o111111o1ddo....',
      '....o1d1o1d11d1oooo.....',
      '....oooo.o1dd1o.........',
      '...o2222222yy2222222o...',
      '...o2dddddddddddddd2o...',
      '....oo22oo....oo22oo....',
      '.....oooo......oooo.....',
      '........................',
    ],
  ],

  // #12 Garudrake — Dragon Bandung Volcano Crown Legendary (Ho-Oh/Rayquaza tier!)
  garudrake: [
    [
      '.........oo..oo.........',
      '........oyyooyyo........',
      '..ooo..oy1hw1wh1yo..ooo.',
      '.o2r2o..o11yyyy11o..o2r2',
      'o2rr12oooh1weew1hoo21rr2',
      'o2r1y122o111yy111o221y1r',
      'o221yy122oo2rr2oo221yy12',
      'o2r21yy12o12rw21o21yy12r',
      '.o22o1122o112211o2211o22',
      '..oo.oo2o1h1ll1h1o2oo.oo',
      '........o11llll11o......',
      '........o1d1ll1d1o..oo..',
      '........oo1dddd1oo.o2yo.',
      '.......oy1oo11oo1yo2y1o.',
      '......oywo..o212222yoo..',
      '......ooo....oooooo.....',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
    [
      '..ooo....oo..oo....ooo..',
      '.o2r2o..oyyooyyo..o2r2o.',
      'o2rr12ooy1hw1wh1yo21rr2o',
      'o2r1y122o11yyyy11o21y1ro',
      'o221yy12oh1weew1ho1yy12o',
      '.o2r1yy1o111yy111o1yy1ro',
      '..o221122oo2rr2oo22112o.',
      '...oooo22o12rw21o22ooo..',
      '........o11122111o......',
      '........o1h1ll1h1o..oo..',
      '........o11llll11o.oy2o.',
      '........o1d1ll1d1oo2y1o.',
      '........oo1dddd1222yoo..',
      '.......oy1oo11oo1yoo....',
      '......oywo......oywo....',
      '......ooo.......ooo.....',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  ],

  // #13 Roaming Mythical Celebi — Time-Travel Shrine Guardian
  celebi: [
    [
      '.............oo.........',
      '...........oo11o........',
      '.........oo1hh11o.......',
      '....oo..o11hhhh11o......',
      '....o1o.o111111111o..oo.',
      '.....ooo11cc111cc11oo1o.',
      '....o1111cwec1cwec111o..',
      '....o1111ceec1ceec111o..',
      '..oow111111111111111oo..',
      '.owwwloo12111111121o.ooo',
      '.owwl1o.o1hl111lh1o.owwo',
      '..ooo...o11lllll11oowwlo',
      '.......oo111lll111o.ooo.',
      '......o1h111111111o.....',
      '......oo.o11ddd11o1o....',
      '.........o11ddd11o.o....',
      '.........o11o.o11o......',
      '.........ooo...ooo......',
      '........................',
      '........................',
    ],
    [
      '.y.........oo11o......y.',
      '.........oo1hh11o.......',
      '....oo..o11hhhh11o......',
      '....o1o.o111111111o..oo.',
      '.....ooo11cc111cc11oo1o.',
      '....o1111cwec1cwec111o..',
      '..oow1111ceec1ceec111o..',
      '.owwwl11111111111111oo..',
      '.owwl1oo12111111121o.ooo',
      '..ooo..o1hl111lh1o..owwo',
      '.......o11lllll11o.owwlo',
      '......o1h11lll111o..ooo.',
      '......oo.o1111111o1o....',
      '.........o11ddd11o.o....',
      '.........o11ddd11o......',
      '..........oo1o1oo.......',
      '..........oo...oo.......',
      '....y.................y.',
      '........................',
      '........................',
    ],
  ],

  // Swarm Pokémon Sprites (Silph Radio Tower Mass Outbreaks)
  pikachu: [
    [
      '..oo............oo......',
      '.oeeo..........oeeo.....',
      '.oe1ho........oh1eo.....',
      '..o11ho......oh11o......',
      '...o11hooooooh11o.......',
      '...o1hhhhhhhhhh1o....ooo',
      '..o1h1we1111we1h1o..oyyo',
      '..o111ee1oo1ee111o.o11o.',
      '..o1rr11111111rr1o.o2o..',
      '..o11111111111111oo2o...',
      '...o1111llll11111o2o....',
      '...o1d11llll111d1oo.....',
      '...o1d11llll111d1o......',
      '....o1ddd1111ddd1o......',
      '....o11dddddddd11o......',
      '.....o11oo11oo11o.......',
      '.....o22o....o22o.......',
      '.....ooo......ooo.......',
      '........................',
      '........................',
    ],
    [
      '...oo..........oo.......',
      '..oeeo........oeeo......',
      '..oe1ho......oh1eo..ooo.',
      '...o11ho....oh11o..oyyyo',
      '...o11hooooooh11o..o11o.',
      '..o1hhhhhhhhhhhh1o.o2o..',
      '..o1h1we1111we1h1oo2o...',
      '..o111ee1oo1ee111oo2o...',
      '..o1rr11111111rr1o......',
      '...o1111llll11111o......',
      '...o1d11llll111d1o......',
      '...o1d11llll111d1o......',
      '....o1ddd1111ddd1o......',
      '....oo11dddddd11oo......',
      '.....o11oo..oo11o.......',
      '....o22o......o22o......',
      '....ooo........ooo......',
      '........................',
      '........................',
      '........................',
    ],
  ],

  dratini: [
    [
      '.......oooooo...........',
      '.....oohhhhhhoo.........',
      '....o22h1111h22o........',
      '...o2l2o1we1o2l2o.......',
      '...o22oo1ee1oo22o.......',
      '....oo.o1111o.oo........',
      '.......o1ll1o...........',
      '......o11ll11o..........',
      '.....o111ll111o.........',
      '....o1h11ll11d1o........',
      '....o1111ll11d1o........',
      '....o1d11ll11d1o..ooo...',
      '.....o1ddll1dd1o.oh11o..',
      '......oo1111dd1ooh11oo..',
      '........ooo1111111oo....',
      '..........o1dddddd1o....',
      '...........oooooooo.....',
      '........................',
      '........................',
      '........................',
    ],
    [
      '......oooooo............',
      '....oohhhhhhoo..........',
      '...o22h1111h22o.........',
      '..o2l2o1we1o2l2o........',
      '..o22oo1ee1oo22o........',
      '...oo.o1111o.oo...ooo...',
      '......o1ll1o.....oh11o..',
      '.....o11ll11o....o11oo..',
      '....o111ll111o..o11o....',
      '....o1h1ll11d1oo1ho.....',
      '....o111ll11d1111o......',
      '.....o1dll1dd11oo.......',
      '......oo1111dddo........',
      '........ooo1dd1o........',
      '...........oooo.........',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  ],

  omanyte: [
    [
      '.......oooooooo.........',
      '.....oohhhhhhhhoo.......',
      '....ohhh111111ddho......',
      '...ohh11oo11oo11ddo.....',
      '...oh11o11oo11o11do.....',
      '..oh11o1h1111d1o11do....',
      '..oh11o111oo11do11do....',
      '..oo111oo1dd1oo111oo....',
      '...ooodd111111ddooo.....',
      '...o22oooodddoooo22o....',
      '..o2ll2owwwoowwwo2ll2o..',
      '..o2222oweeooweoo2222o..',
      '...oooo2222222222oooo...',
      '....o2h2o222222o2d2o....',
      '...o2h2o.o2dd2o.o2d2o...',
      '...ooo...o2oo2o...ooo...',
      '.........o2o.o2o........',
      '.........oo...oo........',
      '........................',
      '........................',
    ],
    [
      '.......oooooooo.........',
      '.....oohhhhhhhhoo.......',
      '....ohhh111111ddho......',
      '...ohh11oo11oo11ddo.....',
      '...oh11o11oo11o11do.....',
      '..oh11o1h1111d1o11do....',
      '..oh11o111oo11do11do....',
      '..oo111oo1dd1oo111oo....',
      '...ooodd111111ddooo.....',
      '..o22ooooodddoooo22o....',
      '.o2ll2oowwwoowwwoo2ll2o.',
      '..oooo2oweeooweoo2oooo..',
      '....ooo2222222222ooo....',
      '...o2h2o222dd222o2d2o...',
      '...o22o..o2oo2o..o22o...',
      '...oo....oo..oo....oo...',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  ],

  kabuto: [
    [
      '........................',
      '........oooooooo........',
      '.....ooohhhhhhhhooo.....',
      '....ohhh11111111ddho....',
      '...ohh111h1111d111ddo...',
      '..oh111o11111111o111do..',
      '..oh11o2o111111o2o11do..',
      '.oh111111111111111111do.',
      '.oh111dddddddddddd111do.',
      '.oh1doooooooooooooood1o.',
      '.ooooorrrooooooorrroooo.',
      '..o2oorrroddddoorrroo2o.',
      '..o22oooooooooooooo22o..',
      '.o2do..oddddddddo..od2o.',
      '.oo....o2do..od2o....oo.',
      '.......o2o....o2o.......',
      '.......oo......oo.......',
      '........................',
      '........................',
      '........................',
    ],
    [
      '........................',
      '........oooooooo........',
      '.....ooohhhhhhhhooo.....',
      '....ohhh11111111ddho....',
      '...ohh111h1111d111ddo...',
      '..oh111o11111111o111do..',
      '..oh11o2o111111o2o11do..',
      '.oh111111111111111111do.',
      '.oh111dddddddddddd111do.',
      '.oh1doooooooooooooood1o.',
      '.ooooorrrooooooorrroooo.',
      '..oooorrroddddoorrroooo.',
      '...o2oooooooooooooo2o...',
      '..o2do.oddddddddo.od2o..',
      '..oo...o2do..od2o...oo..',
      '.......oo......oo.......',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  ],

  gible: [
    [
      '.........ooo............',
      '........o1h1o...........',
      '.......o1h111o..........',
      '....oooo111111oooo......',
      '..ooh111111111111hoo....',
      '.o1h11we111111we111h1o..',
      '.o1111ee111111ee11111o..',
      '.o1111111111111111111o..',
      '.o22211w11w11w11w1122o..',
      '.o2rrr222222222222rr2o..',
      '..o2rrrrr2c22c2rrrr2o...',
      '...oo2rrrrrrrrrrr2oo....',
      '....o11rrrrrrrr11o......',
      '...o1h1o2rrrr2o1d1o.....',
      '...ooo.o1dddd1o.ooo.....',
      '.......o1do.od1o........',
      '......o22o...o22o.......',
      '......ooo.....ooo.......',
      '........................',
      '........................',
    ],
    [
      '........ooo.............',
      '.......o1h1o............',
      '......o1h111o...........',
      '...oooo111111oooo.......',
      '.ooh111111111111hoo.....',
      'o1h11we111111we111h1o...',
      'o1111ee111111ee11111o...',
      'o1111111111111111111o...',
      'o22211w11w11w11w1122o...',
      'o2rrr222222222222rr2o...',
      '.o2rrrrr2c22c2rrrr2o....',
      '..oo2rrrrrrrrrrr2oo.....',
      '...o1h1rrrrrrrr1d1o.....',
      '...ooo.o2dddd2o.ooo.....',
      '.......o1do.od1o........',
      '......o22o...o22o.......',
      '......ooo.....ooo.......',
      '........................',
      '........................',
      '........................',
    ],
  ],

  charmeleon: [
    [
      '.......oooo.............',
      '......ooh1ho............',
      '.....o1hh111o...........',
      '....o1hh1we11oo.........',
      '....o1111ee1111o........',
      '.....oo11111111o........',
      '......o1111oooo.....oo..',
      '.....o1hllll1o.....o2yo.',
      '....o11hllll11o...oywyo.',
      '...ow1o1llll1ow1o.o22ro.',
      '...ooo.o1ll1o.ooo..o1o..',
      '.......o11111o....o1ho..',
      '......o1d11111oo.o11o...',
      '......o1d1111111111o....',
      '.......o1dd1o11ddoo.....',
      '.......o1ddo.o1ddo......',
      '......o11o...o11o.......',
      '.....owwwo..owwwo.......',
      '.....oooo...oooo........',
      '........................',
    ],
    [
      '........oooo............',
      '.......ooh1ho...........',
      '......o1hh111o..........',
      '.....o1hh1we11oo........',
      '.....o1111ee1111o...oo..',
      '......oo11111111o..oyyo.',
      '.......o1111oooo...o2wro',
      '......o1hllll1o....o22o.',
      '....ow1o1llll1o1wo..o1o.',
      '....ooo.o1ll1o.ooo.o1ho.',
      '........o11111o...o11o..',
      '.......o1d11111ooo11o...',
      '.......o1d11111111oo....',
      '........o1dd1o1ddo......',
      '........o11o..o11o......',
      '.......owwwo.owwwo......',
      '.......oooo..oooo.......',
      '........................',
      '........................',
      '........................',
    ],
  ],

  magnemite: [
    [
      '........................',
      '..........oooo..........',
      '.........ohhhho.........',
      '..........oooo..........',
      '..........o11o..........',
      '........oooooooo........',
      '.orrro.ohhh1111ho.orrro.',
      'orrr11oo1owwwwo1oo11rrro',
      '...oo1111oweewo1111oo...',
      '...oo1111oweewo1111oo...',
      'occc11oo1owwwwo1oo11ccco',
      '.occco.o11dddd11o.occco.',
      '.......od11oo11do.......',
      '........oooooooo........',
      '........o1o..o1o........',
      '.......ohho..ohho.......',
      '........ooo..ooo........',
      '........................',
      '........................',
      '........................',
    ],
    [
      '..........oooo..........',
      '.........ohhhho.........',
      '..........oooo..........',
      '..........o11o..........',
      '........oooooooo........',
      'yorrro.ohhh1111ho.orrroy',
      'orrr11oo1owwwwo1oo11rrro',
      'y..oo1111oweewo1111oo..y',
      '...oo1111oweewo1111oo...',
      'yccc11oo1owwwwo1oo11cccy',
      '.occco.o11dddd11o.occco.',
      '.......od11oo11do.......',
      '........oooooooo........',
      '........o1o..o1o........',
      '.......ohho..ohho.......',
      '........ooo..ooo........',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  ],

  rotom: [
    [
      '...........oo...........',
      '..........oy1o..........',
      '.........oc111o.........',
      '..oo....ohhh11ho....oo..',
      '.ocyo..o11hhhh11o..oyco.',
      'ocyo..o1cww11wwc1o..oyco',
      'oyco..o1cwe11ewc1o..ocyo',
      '.ocyo.o1cww11wwc1o.oyco.',
      '..o1coo1111111111ooc1o..',
      '...oooo11d1111d11oooo...',
      '......o11dddddd11o......',
      '.......o1dddddd1o.......',
      '........oh1111ho........',
      '........occcccco........',
      '.........occ1co.........',
      '..........o1ho..........',
      '..........o1o...........',
      '...........o............',
      '........................',
      '........................',
    ],
    [
      '...........oo...........',
      '..y.......oc1o.......y..',
      '.ocy.....oh111o.....yco.',
      'ocyo...oohhh11hoo...oyco',
      'oyco..o11hhhhhh11o..ocyo',
      '.ocyo.o1cww11wwc1o.oyco.',
      '..oy1oo1cwe11ewc1oo1yo..',
      '...oooo1cww11wwc1oooo...',
      '......o1111111111o......',
      '......o11d1111d11o......',
      '.......o1dddddd1o.......',
      '........oh1111ho........',
      '........occcccco........',
      '.........occ1co.........',
      '..........o1ho..........',
      '..........o1o...........',
      '...........o............',
      '........................',
      '........................',
      '........................',
    ],
  ],

  porygon2: [
    [
      '........................',
      '........................',
      '........oooooo..........',
      '......oohhhhhhoo........',
      '.....ohhh11111hho.......',
      '....o1111wwe11111o......',
      '.ooooh111wew11111o...oo.',
      'occcco11111111111o..occo',
      '.ooo111111111111o.occco.',
      '.....o111ccc1111oo111o..',
      '....o111cccc11111111o...',
      '....o111cccc1111111oo...',
      '....o1111cc1111111o.....',
      '.....o111111111ddo......',
      '......oo1dddd11oo.......',
      '.....occco..occco.......',
      '.....occco..occco.......',
      '......ooo....ooo........',
      '........................',
      '........................',
    ],
    [
      '........................',
      '........oooooo..........',
      '......oohhhhhhoo........',
      '.....ohhh11111hho.......',
      '....o1111wwe11111o......',
      '.ooooh111wew11111o..ooo.',
      'occcco11111111111o.occco',
      '.ooo111111111111o.occ1o.',
      '.....o111ccc1111oo111o..',
      '....o111cccc11111111o...',
      '....o111cccc1111111oo...',
      '....o1111cc1111111o.....',
      '.....o111111111ddo......',
      '......oo1dddd11oo.......',
      '.....occco..occco.......',
      '.....occco..occco.......',
      '......ooo....ooo........',
      '........................',
      '........................',
      '........................',
    ],
  ],

  magnezone: [
    [
      '........................',
      '..........oyyo..........',
      '..........o11o..........',
      '........oooooooo........',
      '.....ooohhh11hhhooo.....',
      '....ohhh1orrrro1hhho....',
      '..ooh1111orwwro1111hoo..',
      '.oh11d111orwwro111d11ho.',
      'o111ddd11orrrro11ddd111o',
      'orrr11dddddddddddd11rrro',
      '..o11111dddddddd11111o..',
      'occc1o11d1orrro1d11o1cco',
      '.ooo..o11ddddddd11o..ooo',
      '......oo11ddddd11oo.....',
      '........oyyo.oyyo.......',
      '.........oo...oo........',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
    [
      '..........oyyo..........',
      '..........o11o..........',
      '........oooooooo........',
      '.....ooohhh11hhhooo.....',
      '....ohhh1orrrro1hhho....',
      '..ooh1111owrrwo1111hoo..',
      '.oh11d111owrrwo111d11ho.',
      'o111ddd11orrrro11ddd111o',
      'yorr11dddddddddddd11rroy',
      '..o11111dddddddd11111o..',
      'yccc1o11d1orwro1d11o1ccy',
      '.ooo..o11ddddddd11o..ooo',
      '......oo11ddddd11oo.....',
      '.......oyyyo.oyyyo......',
      '........ooo...ooo.......',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  ],

  chimecho: [
    [
      '........................',
      '.........oyyyo..........',
      '........oy111yo.........',
      '.........ooroo..........',
      '........orrrrrro........',
      '........o111111o........',
      '.......oh111111ho.......',
      '.......o1e1111e1o.......',
      '.......o111rr111o.......',
      '.......oh111111ho.......',
      '........o11dd11o........',
      '........o111111o........',
      '.........o1cc1o.........',
      '.........oc11co.........',
      '..........o11o..........',
      '.........o11co..........',
      '........o11cco..........',
      '........oc11o...........',
      '.........oo1o...........',
      '..........oo............',
    ],
    [
      '.........oyyyo..........',
      '........oy111yo.........',
      '.........ooroo..........',
      '........orrrrrro........',
      '........o111111o........',
      '.......oh111111ho.......',
      '.......o1e1111e1o.......',
      '.......o111rr111o.......',
      '.......oh111111ho.......',
      '........o11dd11o........',
      '........o111111o........',
      '.........o1cc1o.........',
      '.........oc11co.........',
      '..........o11o..........',
      '.........o11co..........',
      '..........o11cco........',
      '...........oc11o........',
      '...........oo1o.........',
      '............oo..........',
      '........................',
    ],
  ],

  tentacool: [
    [
      '........................',
      '........oooooooo........',
      '......ooh111111hoo......',
      '.....o11rr1111rr11o.....',
      '....o11rrr1111rrr11o....',
      '....o11rr11r11rr111o....',
      '....o11111rrr1111d1o....',
      '.....o11e11111e1ddo.....',
      '......oodd1111ddoo......',
      '.......oooooooooo.......',
      '......o1co2112oc1o......',
      '......o1o.o22o.o1o......',
      '.....o1o..o11o..o1o.....',
      '.....oco..o11o..oco.....',
      '....o1o...o22o...o1o....',
      '....oo....o11o....oo....',
      '...........oo...........',
      '........................',
      '........................',
      '........................',
    ],
    [
      '........oooooooo........',
      '......ooh111111hoo......',
      '.....o11rr1111rr11o.....',
      '....o11rrr1111rrr11o....',
      '....o11rr11r11rr111o....',
      '....o11111rrr1111d1o....',
      '.....o11e11111e1ddo.....',
      '......oodd1111ddoo......',
      '.......oooooooooo.......',
      '.......o1co22oc1o.......',
      '......o1o.o11o.o1o......',
      '.....oco..o22o..oco.....',
      '.....o1o..o11o..o1o.....',
      '....o2o...o11o...o2o....',
      '....oo.....oo.....oo....',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  ],

  wingull: [
    [
      '........................',
      '........................',
      '..oooo............oooo..',
      '.oh11coo........ooc11ho.',
      'o111111co......oc111111o',
      '.oowww111oo..oo111wwwoo.',
      '...oooww111oo111wwwooo..',
      '.....ooww1wwww1wwoo.....',
      '......owwwweew1wwo......',
      '......owwwyyyyyywo......',
      '.......owwyyyyywo.......',
      '.......oowwwwwwwo.......',
      '........o11dd11o........',
      '.........oooooo.........',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
    [
      '........................',
      '........................',
      '........oo....oo........',
      '......oh1coooc1ho.......',
      '.....o1111wwww111o......',
      '....oc1wwweeewww1co.....',
      '...o11wwwwyyyyyyw11o....',
      '..o111wwwwyyyyywww11o...',
      '.ooo..owwwwwwwwwwo.ooo..',
      '......ooww1dd1wwoo......',
      '.......ooc1111coo.......',
      '........oooooooo........',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  ],

  mantine: [
    [
      '........................',
      '........................',
      '....oooo........oooo....',
      '..ooh111oo....oo111hoo..',
      '.o11111111oooo11111111o.',
      'o1111dd1111111111dd1111o',
      'o11lldd111e11e111ddll11o',
      '.oo1lllll111111lllll1oo.',
      '...oolllll1111llllloo...',
      '.....ooo11111111ooo.....',
      '........o11dd11o........',
      '.........oo11oo.........',
      '..........o11o..........',
      '...........o1o..........',
      '............o1o.........',
      '.............oo.........',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
    [
      '........................',
      '...ooo............ooo...',
      '..oh11oo........oo11ho..',
      '.o111111oo....oo111111o.',
      'o111dd1111oooo1111dd111o',
      '.o11lldd11e11e11ddll11o.',
      '..oo1lllll1111lllll1oo..',
      '....oolll111111llloo....',
      '......oo11111111oo......',
      '........o11dd11o........',
      '.........oo11oo.........',
      '..........o11o..........',
      '.........o1o............',
      '........oo..............',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  ],

  chinchou: [
    [
      '........................',
      '....ooo..........ooo....',
      '...oyyyo........oyyyo...',
      '...oywyo........oywyo...',
      '....ooo..........ooo....',
      '.....o1o........o1o.....',
      '......o1oo....oo1o......',
      '......oooooooooooo......',
      '.....ooh11111111hoo.....',
      '....o11y11111111y11o....',
      '....o1eye111111eye1o....',
      '....o11y111ll111y11o....',
      '...o111111llll111111o...',
      '...oo11dd111111dd11oo...',
      '.....oooddddddddooo.....',
      '......o22o....o22o......',
      '.......oo......oo.......',
      '........................',
      '........................',
      '........................',
    ],
    [
      '....ooo..........ooo....',
      '...oywyo........oywyo...',
      '...oyyyo........oyyyo...',
      '....ooo..........ooo....',
      '.....o1o........o1o.....',
      '......o1oo....oo1o......',
      '......oooooooooooo......',
      '.....ooh11111111hoo.....',
      '....o11y11111111y11o....',
      '....o1eye111111eye1o....',
      '....o11y111ll111y11o....',
      '...o111111llll111111o...',
      '...oo11dd111111dd11oo...',
      '.....oooddddddddooo.....',
      '.......o22o..o22o.......',
      '........oo....oo........',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  ],

  staryu: [
    [
      '........................',
      '...........oo...........',
      '..........o1ho..........',
      '.........oh111o.........',
      '.........o1111o.........',
      '..ooooooo11yy11ooooooo..',
      '.o1111111yyrryy1111111o.',
      '..oo1111yyrwwryy1111oo..',
      '....oo11yrrrrrry11oo....',
      '.....o111yyyyyy111o.....',
      '.....o1111dddd1111o.....',
      '....o111dooooo11111o....',
      '...o111oo.....oo1111o...',
      '..o11oo.........oo111o..',
      '..ooo.............oooo..',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
    [
      '...........oo...........',
      '..........o1ho..........',
      '.........oh111o.........',
      '.........o1111o.........',
      '..ooooooo11yy11ooooooo..',
      '.oh111111yywryy111111ho.',
      '..oo1111yrrrrrry1111oo..',
      '....oo11yrrrrrry11oo....',
      '.....o111yyyyyy111o.....',
      '.....o1111dddd1111o.....',
      '....o111dooooo11111o....',
      '...o111oo.....oo1111o...',
      '..o11oo.........oo111o..',
      '..ooo.............oooo..',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  ],

  lapras: [
    [
      '........................',
      '......oo................',
      '.....o1ho...............',
      '.....o111oo.............',
      '....o11e11o.............',
      '....o11111o...ooooo.....',
      '....o11ll1o..oodddoo....',
      '.....o1ll1o.oohddddho...',
      '.....o1ll1ooohdd22ddho..',
      '.....o1ll111oddd22dddo..',
      '....o11lll111ooddddddo..',
      '....o11lll11111dddddo...',
      '...oh111llll1111111oo...',
      '..o1111o11111111111o....',
      '..ooooo.oo11oooo11o.....',
      '..........oo....oo......',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
    [
      '......oo................',
      '.....o1ho...............',
      '.....o111oo.............',
      '....o11e11o.............',
      '....o11111o...ooooo.....',
      '....o11ll1o..oodddoo....',
      '.....o1ll1o.oohddddho...',
      '.....o1ll1ooohdd22ddho..',
      '.....o1ll111oddd22dddo..',
      '....o11lll111ooddddddo..',
      '....o11lll11111dddddo...',
      '...oh111llll1111111oo...',
      '..o1111o11111111111o....',
      '...oooo..o11ooo11oo.....',
      '..........oo...oo.......',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  ],

  corsola: [
    [
      '........................',
      '.......oo.....oo........',
      '......o1ho...oh1o.......',
      '....ooo11o...o11ooo.....',
      '...o1h111o.o.o111h1o....',
      '...oo1111oo1oo1111oo....',
      '....oo11111111111oo.....',
      '.....o1h1111111h1o......',
      '.....o11e11111e11o......',
      '.....o1111r1r1111o......',
      '.....o11lllllll11o......',
      '......olllllllllo.......',
      '......olllllllllo.......',
      '.......oooolloooo.......',
      '........olooooolo.......',
      '........oo....oo........',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
    [
      '.......oo.....oo........',
      '......o1ho...oh1o.......',
      '....ooo11o...o11ooo.....',
      '...o1h111o.o.o111h1o....',
      '...oo1111oo1oo1111oo....',
      '....oo11111111111oo.....',
      '.....o1h1111111h1o......',
      '.....o11e11111e11o......',
      '.....o1111r1r1111o......',
      '.....o11lllllll11o......',
      '......olllllllllo.......',
      '......olllllllllo.......',
      '.......oooolloooo.......',
      '.......oloooooolo.......',
      '.......oo......oo.......',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  ],

  shellder: [
    [
      '........................',
      '.........oo..oo.........',
      '........oddoooddo.......',
      '.......o11111111do......',
      '......oh111111111do.....',
      '.....oh11111111111do....',
      '....ooh11ooolooo11ddo...',
      '....o11ooellelloo11do...',
      '....o11owweowweoo11do...',
      '....o1doooooooooood1o...',
      '.....oodd11rrr11ddoo....',
      '......oo111rrr111oo.....',
      '.......od111r111do......',
      '.......oddoooooddo......',
      '........oo....oo........',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
    [
      '.........oo..oo.........',
      '........oddoooddo.......',
      '.......o11111111do......',
      '......oh111111111do.....',
      '.....oh11111111111do....',
      '....ooh11ooolooo11ddo...',
      '....o11ooellelloo11do...',
      '....o11owweowweoo11do...',
      '....o1doooooooooood1o...',
      '.....oodd111rrrddoo.....',
      '......oo111rrrr11oo.....',
      '.......od111rr11do......',
      '.......oddoooooddo......',
      '........oo....oo........',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  ],

  krabby: [
    [
      '........................',
      '...ooo............ooo...',
      '..o111oo........oo111o..',
      '..o1h11o..oooo..o11h1o..',
      '...oo11o.ol11lo.o11oo...',
      '....oo1oo1e11e1oo1oo....',
      '.....o111111111111o.....',
      '....oo1111dddd1111oo....',
      '...o1o1llllllllll1o1o...',
      '..o1o.ollllllllllo.o1o..',
      '..oo..ooollllllooo..oo..',
      '......o1o.oooo.o1o......',
      '.....o1o........o1o.....',
      '....ooo..........ooo....',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
    [
      '..ooo..............ooo..',
      '.o111oo..........oo111o.',
      '.o1h11o...oooo...o11h1o.',
      '..oo11o..ol11lo..o11oo..',
      '...oo1oo1e11e1oo1oo.....',
      '....o111111111111o......',
      '...oo1111dddd1111oo.....',
      '..o1o1llllllllll1o1o....',
      '.o1o.ollllllllllo.o1o...',
      '.oo..ooollllllooo..oo...',
      '.....o1o.oooo.o1o.......',
      '....o1o........o1o......',
      '...ooo..........ooo.....',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  ],

  wailmer: [
    [
      '........................',
      '..........c..c..........',
      '.........cc..cc.........',
      '.......oooooooooo.......',
      '.....oohhhhhhhhhhoo.....',
      '....oh111111111111ho....',
      '...o1111111111111111o...',
      '..oo11e1111111111e11oo..',
      '.o11111111111111111111o.',
      '.o1dd11ollllllllo11dd1o.',
      '..oooollllollllollloooo.',
      '....olllllollllollllo...',
      '....olllllollllollllo...',
      '.....olllllllolllllo....',
      '......oollllllllloo.....',
      '........ooooooooo.......',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
    [
      '.........c....c.........',
      '........cc....cc........',
      '.......oooooooooo.......',
      '.....oohhhhhhhhhhoo.....',
      '....oh111111111111ho....',
      '...o1111111111111111o...',
      '..oo11e1111111111e11oo..',
      '.o11111111111111111111o.',
      '.o1dd11ollllllllo11dd1o.',
      '..oooollllollllollloooo.',
      '....olllllollllollllo...',
      '....olllllollllollllo...',
      '.....olllllllolllllo....',
      '......oollllllllloo.....',
      '........ooooooooo.......',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  ],
};

/** Returns true if the given speciesId renders a bespoke or PMD animated sprite in Battle Mode. */
export function hasCritterBattleSprite(speciesId: string): boolean {
  const clean = (speciesId || '')
    .toLowerCase()
    .trim()
    .replace(/^(swarm-|roaming-)/, '')
    .replace('-roaming', '');
  if (!clean) return false;
  return Boolean(resolvePmdSpeciesId(clean) || CRITTER_SPRITES[clean]);
}

export function renderCritterOnCanvas(
  canvas: HTMLCanvasElement,
  critter: Critter,
  size = 64,
  frame = 0,
  opts: RenderCritterOptions = {}
) {
  const spriteId =
    critter.id === 'celebi-roaming' || critter.id === 'roaming-celebi'
      ? 'celebi'
      : critter.id.replace(/^swarm-/, '');
  if (opts.inBattle && drawPmdIdleSprite(canvas, spriteId, size, frame, opts)) {
    return;
  }

  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, size, size);

  const base1 = opts.shiny ? '#ffd166' : critter.colors[0];
  const base2 = opts.shiny ? '#ef476f' : critter.colors[1];

  const palette: Record<string, string> = {
    o: '#181425',
    '1': base1,
    h: shadeHex(base1, 42),
    d: shadeHex(base1, -38),
    '2': base2,
    l: '#fff7df',
    w: '#ffffff',
    e: '#181425',
    r: '#ff5d73',
    y: '#ffd23f',
    c: '#4cc9f0',
  };

  if (!opts.inBattle) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 3, size / 2, size / 2, size * 0.48);
    grad.addColorStop(0, `${base1}45`);
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = 'rgba(24, 20, 37, 0.24)';
    ctx.beginPath();
    ctx.ellipse(size / 2, size * 0.86, size * 0.28, Math.max(2, size * 0.06), 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (!opts.inBattle && drawPmdIdleSprite(canvas, spriteId, size, frame, opts)) {
    return;
  }
  const frames = CRITTER_SPRITES[spriteId] || CRITTER_SPRITES.leafleat;
  const grid = frames[Math.abs(frame) % frames.length];
  const rows = grid.length;
  const cols = grid[0].length;

  const pxSize = Math.max(1, Math.floor((size * 0.9) / Math.max(rows, cols)));
  const totalW = cols * pxSize;
  const totalH = rows * pxSize;
  const offsetX = Math.floor((size - totalW) / 2);
  const offsetY = opts.inBattle
    ? Math.floor(size - totalH - pxSize * 0.5)
    : Math.floor((size - totalH) / 2);

  ctx.save();
  if (opts.facing === 'player') {
    ctx.translate(size, 0);
    ctx.scale(-1, 1);
  }
  for (let y = 0; y < rows; y++) {
    const row = grid[y];
    for (let x = 0; x < cols; x++) {
      const ch = row[x];
      if (ch === '.') continue;
      const col = palette[ch];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(offsetX + x * pxSize, offsetY + y * pxSize, pxSize, pxSize);
    }
  }
  ctx.restore();
}

/**
 * Pokémon HGSS/BW 3/4 Back-View Battle Trainer Sprite (modeled on Hero Male:
 * spiky fiery-orange hair, royal-blue vest with white crest, red sleeves, Poké Ball in hand).
 */
const TRAINER_BACK_IDLE = [
  '........oo....oo........',
  '......oohhoooohhoo......',
  '....oohHhhHhhHhhHhoo....',
  '...ooHHhhhhhhhhhhHHoo...',
  '..oohHhhhhhhhhhhhhHhoo..',
  '..ooohhhhhhhhhhhhhhooo..',
  '...ohhhddhhhhhhddhhho...',
  '....oohddddddddddhhoo...',
  '.....ooossssssssooo.....',
  '......oowwwwwwwwoo......',
  '....oobbbwwwwwwbbboo....',
  '...obbBbbbbbbbbbbBbbo...',
  '..obBbbbbwwbbwwbbbbBbo..',
  '..orrrbbbwwwwwwbbbrrro..',
  '.orRrrbbbbwwwwbbbbRrrro.',
  '.orrrbbbbbbbbbbbbbbssro.',
  '.ossrbbbbbbbbbbbbbbopwo.',
  '.ossrBBBBbbbbbbBBBBoooo.',
  '..ooobBBBBbbbbBBBBboo...',
  '....ooTTTTTTTTTTTToo....',
  '....oppppppppppppppo....',
  '....oppppddooppppddo....',
  '....opppddo..opppddo....',
  '....oBBwwo....oBBwwo....',
  '....ooooo......ooooo....',
];

const TRAINER_BACK_THROW = [
  '.......oo....oo.........',
  '.....oohhoooohhoo.......',
  '...oohHhhHhhHhhHhoo.....',
  '..ooHHhhhhhhhhhhHHoo....',
  '.oohHhhhhhhhhhhhhHhoo...',
  '.ooohhhhhhhhhhhhhhooo...',
  '..ohhhddhhhhhhddhhho....',
  '...oohddddddddddhhoo....',
  '....ooossssssssooo..ooo.',
  '.....oowwwwwwwwoo..orRro',
  '...oobbbwwwwwwbbboorssso',
  '..obbBbbbbbbbbbbBbrrsoo.',
  '.obBbbbbwwbbwwbbbbBbo...',
  '.orrrbbbwwwwwwbbbbbo....',
  'orRrrbbbbwwwwbbbbbbbo...',
  'ossrbbbbbbbbbbbbbbbbo...',
  'ossrBBBBbbbbbbBBBBbo....',
  '.ooobBBBBbbbbBBBBboo....',
  '...ooTTTTTTTTTTTToo.....',
  '...oppppppppppppppo.....',
  '...oppppddooppppddo.....',
  '...opppddo..opppddo.....',
  '...oBBwwo....oBBwwo.....',
  '...ooooo......ooooo.....',
  '........................',
];

const TRAINER_PALETTE: Record<string, string> = {
  o: '#181425',
  h: '#f97316',
  H: '#fdba74',
  d: '#c2410c',
  s: '#f6c9a3',
  w: '#f8fafc',
  b: '#2563eb',
  B: '#1d4ed8',
  r: '#ef4444',
  R: '#fca5a5',
  T: '#334155',
  p: '#1e3a8a',
};

export function renderTrainerBackSprite(
  canvas: HTMLCanvasElement,
  pose: 'idle' | 'throw' = 'idle',
  onReady?: () => void
) {
  const size = 96;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, size, size);

  // Prefer the player's authentic Digimon World DS Hero Male back-facing sprite (3x crisp integer scale)
  const heroX = pose === 'throw' ? 27 : 24;
  const heroY = pose === 'throw' ? 42 : 44;
  const stepFrame = pose === 'throw' ? 1 : 0;
  if (drawHeroOverworld(ctx, 'up', stepFrame, heroX, heroY, 3)) {
    return;
  }

  // Trigger async load so the authentic Hero Male sprite repaints cleanly once ready
  ensureHeroSpriteLoaded(() => {
    if (onReady) onReady();
    else renderTrainerBackSprite(canvas, pose);
  });

  // Instant pre-load pixel-art fallback centered on the 96x96 battle canvas
  const grid = pose === 'throw' ? TRAINER_BACK_THROW : TRAINER_BACK_IDLE;
  const cols = grid[0].length;
  const rows = grid.length;
  const px = 3;
  const ox = Math.floor((size - cols * px) / 2);
  const oy = Math.floor(size - rows * px - 3);

  for (let y = 0; y < rows; y++) {
    const row = grid[y];
    for (let x = 0; x < cols; x++) {
      const ch = row[x];
      if (ch === '.') continue;
      ctx.fillStyle = TRAINER_PALETTE[ch] || '#181425';
      ctx.fillRect(ox + x * px, oy + y * px, px, px);
    }
  }
}

/**
 * Renders an enemy Route Trainer's authentic Digimon World DS pixel-art character sprite
 * onto the upper-right enemy battle canvas (scale 3x, SW facing directly toward the player).
 */
export function renderEnemyTrainerBattleSprite(
  canvas: HTMLCanvasElement,
  npcSpriteId: string | undefined,
  frame = 0,
  fallback?: { shirtColor: string; hairColor: string; capColor: string },
  onReady?: () => void
) {
  const size = 96;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, size, size);

  const spriteKey = npcSpriteId || 'npc_char_1';
  const pmdTrainerId = resolvePmdSpeciesId(spriteKey);
  if (pmdTrainerId && drawPmdIdleSprite(canvas, pmdTrainerId, size, frame, { inBattle: true, facing: 'foe' })) {
    return;
  }
  // Draw without onReady first: ensureNpcCharacterLoaded invokes onReady synchronously when already
  // cached, which would cause infinite recursion if passed directly!
  const drawn = drawNpcCharacterOverworld(
    ctx,
    spriteKey,
    'down',
    frame % 2 === 0 ? 0 : 0, // calm battle-ready stance (CSS handles smooth breathing bob)
    24,
    45.5,
    3,
    true
  );
  if (drawn) return;

  // Sheet is not yet cached: trigger async load and repaint once ready (never synchronous recursion)
  let fired = false;
  ensureNpcCharacterLoaded(spriteKey, () => {
    if (fired) return;
    fired = true;
    if (onReady) onReady();
    else renderEnemyTrainerBattleSprite(canvas, npcSpriteId, frame, fallback);
  });

  // Clean stylized fallback trainer silhouette while sheet loads
  const cap = fallback?.capColor || '#6d28d9';
  const shirt = fallback?.shirtColor || '#4c1d95';
  const hair = fallback?.hairColor || '#1e1b4b';
  ctx.fillStyle = '#181425';
  ctx.fillRect(34, 24, 28, 66);
  ctx.fillStyle = cap;
  ctx.fillRect(36, 26, 24, 10);
  ctx.fillStyle = hair;
  ctx.fillRect(36, 36, 24, 8);
  ctx.fillStyle = '#f8d2b4';
  ctx.fillRect(38, 40, 20, 14);
  ctx.fillStyle = '#181425';
  ctx.fillRect(42, 46, 3, 4);
  ctx.fillRect(51, 46, 3, 4);
  ctx.fillStyle = shirt;
  ctx.fillRect(36, 54, 24, 22);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(38, 76, 8, 12);
  ctx.fillRect(50, 76, 8, 12);
}

const LEAD_TYPE_COLORS: Record<string, [string, string]> = {
  Fire: ['#ef5236', '#facc15'],
  Water: ['#3b82f6', '#38bdf8'],
  Grass: ['#22c55e', '#86efac'],
  Electric: ['#eab308', '#fef08a'],
  Psychic: ['#9333ea', '#e879f9'],
  Fighting: ['#2563eb', '#facc15'],
  Ghost: ['#6d28d9', '#c084fc'],
  Dragon: ['#6366f1', '#38bdf8'],
  Steel: ['#64748b', '#cbd5e1'],
  Dark: ['#334155', '#ef4444'],
  Fairy: ['#ec4899', '#fbcfe8'],
  Normal: ['#a8a29e', '#fef3c7'],
};

/**
 * Renders the player's active Lead Pokémon on the bottom-left battle pad facing North-East toward the foe!
 */
export function renderPlayerLeadBattleSprite(
  canvas: HTMLCanvasElement,
  lead: { speciesId: string; name: string; type: string; isShiny?: boolean },
  frame = 0
) {
  const colors = LEAD_TYPE_COLORS[lead.type] || ['#3b82f6', '#1e293b'];
  const synthCritter: Critter = {
    id: (lead.speciesId || lead.name || 'lucario').toLowerCase(),
    name: lead.name,
    type: lead.type,
    rarity: 'rare',
    colors,
    blurb: '',
  };
  renderCritterOnCanvas(canvas, synthCritter, 96, frame, {
    inBattle: true,
    facing: 'player',
    shiny: Boolean(lead.isShiny),
  });
}

const POKEBALL_CLOSED = [
  '.....oooooo.....',
  '...oorrrrrroo...',
  '..orhhrrrrrrro..',
  '.orhwrrrrrrrrro.',
  '.orhrrrrrrrrddo.',
  'orrrrrroooorrddo',
  'ooooooowwwwooooo',
  'owwwwwowwwowssso',
  'owwwwwwoooowssso',
  '.owwwwwwwwwssso.',
  '.owwwwwwwwsssso.',
  '..oowwwwwsssoo..',
  '...oowwssssoo...',
  '.....oooooo.....',
];

const POKEBALL_CAUGHT = [
  '.....oooooo.....',
  '...oodddddd0o...',
  '..odrddddddddd..',
  '.odrwddddddddd0.',
  '.oddddddddddd00.',
  'oddddddoooood00o',
  'oooooooyyyyooooo',
  'osssssoyyyyossso',
  'ossssssoooosssso',
  '.osssssssssssso.',
  '.osssssssssssso.',
  '..oossssssssoo..',
  '...oossssssoo...',
  '.....oooooo.....',
];

const POKEBALL_PALETTE: Record<string, string> = {
  o: '#181425',
  r: '#ef233c',
  h: '#ff8fa3',
  d: '#a4133c',
  '0': '#640d14',
  w: '#ffffff',
  s: '#cbd5e1',
  y: '#fde047',
};

export function renderBattlePokeball(
  canvas: HTMLCanvasElement,
  state: 'closed' | 'caught' = 'closed'
) {
  const grid = state === 'caught' ? POKEBALL_CAUGHT : POKEBALL_CLOSED;
  canvas.width = grid[0].length * 2;
  canvas.height = grid.length * 2;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < grid.length; y++) {
    const row = grid[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.') continue;
      ctx.fillStyle = POKEBALL_PALETTE[ch] || '#181425';
      ctx.fillRect(x * 2, y * 2, 2, 2);
    }
  }
}

const CHARIZARD_FRAMES: [string[], string[]] = [
  [
    '...........kkk...kkk...........',
    '.........kkhhk...khhkkk........',
    '.......kkhoook.....kooohkk.....',
    '......khooook......kokkkohk....',
    '.....khoooook......kokttkkok...',
    '...kkkhkwoook.....kokttttkok...',
    '..khoookwooook....koktttttkok..',
    '..kokhoooooook....koktttttkok..',
    '...kkkkkookoook..kookttttttkok.',
    '.r....kookkoook..koktttttttkok.',
    '.rr.rkook..koookkookttttttttkok',
    'rryr..kk...koookookttttkkkttkok',
    '.ryy.......koooookktttk...ktkok',
    '..r....kkkkoooooooktkk...k.kkok',
    '......kookkooookoook....krk.kok',
    '......kkokccokkookok....krrk.k.',
    '.......kkkcckooookook...kryrk..',
    '.........kcckwookoook....kyrk..',
    '........koccckkkoooook...ckok..',
    '........koccccckoooookkkkkook..',
    '........kokccckooooookoooook...',
    '.........kokcckooooookoooook...',
    '.........kookkckooookooookk....',
    '........kwoookkkkoookkkkk......',
    '........kkkkk..kwokwk..........',
    '................kkkkk..........',
  ],
  [
    '...........kkk...kkk...........',
    '.........kkhhk...khhkkk........',
    '.......kkhoook.....kooohkk.....',
    '......khooook......kokkkohk....',
    '.....khoooook.....kkokttkkok...',
    '...kkkhkwoook....kookttttkok...',
    '..khoookwooook...kokttttttkok..',
    '..kokhoooooook...kokttttttkok..',
    '...kkkkkookoook..koktttttttkok.',
    '..r...kookkoook..koktttttttkok.',
    '.ryr.kook..koookkookttttttttkok',
    'rywr..kk...koookookttttkkkttkok',
    '.rry.......koooookktttk...ktkok',
    '.......kkkkoooooooktkk..krk.kok',
    '......kookkooookoook...krryk.k.',
    '......kkokccokkookok...kryrk...',
    '.......kkkcckooookook...kyrk...',
    '.........kcckwookoook...ckok...',
    '........koccckkkoooook..kook...',
    '........koccccckoooookkkkkook..',
    '........kokccckooooookoooook...',
    '.........kokcckooooookoooook...',
    '.........kookkckooookooookk....',
    '........kwoookkkkoookkkkk......',
    '........kkkkk..kwokwk..........',
    '................kkkkk..........',
  ],
];

const CHARIZARD_PALETTE: Record<string, string> = {
  k: '#181425',
  o: '#f97316',
  h: '#fdba74',
  t: '#0d9488',
  c: '#fef3c7',
  r: '#ef4444',
  y: '#fde047',
  w: '#ffffff',
};

function drawCharizardFallback(canvas: HTMLCanvasElement, frame = 0) {
  const sprite = CHARIZARD_FRAMES[Math.abs(frame) % CHARIZARD_FRAMES.length];
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const ox = Math.floor((canvas.width - sprite[0].length * 3) / 2);
  const oy = Math.floor((canvas.height - sprite.length * 3) / 2);

  for (let y = 0; y < sprite.length; y++) {
    const row = sprite[y];
    for (let x = 0; x < row.length; x++) {
      const col = CHARIZARD_PALETTE[row[x]];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(ox + x * 3, oy + y * 3, 3, 3);
    }
  }
}

export function renderCharizardBattleSprite(canvas: HTMLCanvasElement, frame = 0) {
  canvas.width = 96;
  canvas.height = 96;
  if (
    drawPmdIdleSprite(canvas, 'charizard', 96, frame, { inBattle: true }, () =>
      drawCharizardFallback(canvas, frame)
    )
  ) {
    return;
  }
  drawCharizardFallback(canvas, frame);
}
