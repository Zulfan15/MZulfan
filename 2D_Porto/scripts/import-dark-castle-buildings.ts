/**
 * Auto-importer for bespoke 3/4 top-down Dark Castle building PNG sprites.
 *
 * Usage:
 *   1. Drop images into 2D_Porto/raw_assets/Dark Castle/:
 *        shadow-cathedral.{png,webp,jpg}
 *        crimson-forge.{png,webp,jpg}
 *        blood-manor.{png,webp,jpg}
 *        chrono-vault.{png,webp,jpg}
 *      (underscore names like shadow_cathedral.png are also accepted)
 *   2. Run from 2D_Porto:
 *        npx tsx scripts/import-dark-castle-buildings.ts
 *   3. Outputs crisp transparent PNGs with 1px #08040f pixel outline into
 *      public/assets/Dark Castle/buildings/ and updates
 *      src/data/darkCastleBuildingSpritesManifest.json.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import {
  DARK_CASTLE_BUILDING_SPRITE_SPECS,
  type DarkCastleBuildingManifestEntry,
  type DarkCastleMonumentId,
} from '../src/engine/darkCastle/darkCastleBuildingSprites';

const ROOT = path.resolve(import.meta.dirname, '..');
const RAW_DIR = path.join(ROOT, 'raw_assets', 'Dark Castle');
const OUT_DIR = path.join(ROOT, 'public', 'assets', 'Dark Castle', 'buildings');
const MANIFEST_PATH = path.join(ROOT, 'src', 'data', 'darkCastleBuildingSpritesManifest.json');

const req = createRequire(path.join(ROOT, 'package.json'));
const sharp = req('sharp');

const TARGETS: ReadonlyArray<{ id: DarkCastleMonumentId; slug: string; alt: string }> = [
  { id: 'cathedral', slug: 'shadow-cathedral', alt: 'shadow_cathedral' },
  { id: 'forge', slug: 'crimson-forge', alt: 'crimson_forge' },
  { id: 'manor', slug: 'blood-manor', alt: 'blood_manor' },
  { id: 'vault', slug: 'chrono-vault', alt: 'chrono_vault' },
];
const EXTS = ['.png', '.webp', '.jpg', '.jpeg'];

function findRawFile(slug: string, alt: string): string | null {
  for (const base of [slug, alt]) {
    for (const ext of EXTS) {
      const candidate = path.join(RAW_DIR, base + ext);
      if (existsSync(candidate)) return candidate;
    }
  }
  return null;
}

function isChromaGreen(r: number, g: number, b: number): boolean {
  return g > 90 && g > r + 24 && g > b + 24;
}

function colorDist(r: number, g: number, b: number, cr: number, cg: number, cb: number): number {
  return Math.abs(r - cr) + Math.abs(g - cg) + Math.abs(b - cb);
}

/** Border-only BFS flood fill removes solid outer matte without touching interior pixels. */
function removeOuterMatte(data: Buffer, w: number, h: number): void {
  const samplePx = (x: number, y: number): [number, number, number] => {
    const i = (y * w + x) * 4;
    return [data[i], data[i + 1], data[i + 2]];
  };
  const corners = [samplePx(0, 0), samplePx(w - 1, 0), samplePx(0, h - 1), samplePx(w - 1, h - 1)];
  const greenMode = corners.filter(([r, g, b]) => isChromaGreen(r, g, b)).length >= 2;
  const matteR = Math.round(corners.reduce((s, c) => s + c[0], 0) / 4);
  const matteG = Math.round(corners.reduce((s, c) => s + c[1], 0) / 4);
  const matteB = Math.round(corners.reduce((s, c) => s + c[2], 0) / 4);

  const matchesBg = (i: number): boolean => {
    const a = data[i + 3];
    if (a < 16) return true;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    if (greenMode) return isChromaGreen(r, g, b) || colorDist(r, g, b, matteR, matteG, matteB) < 64;
    return colorDist(r, g, b, matteR, matteG, matteB) < 44;
  };

  const visited = new Uint8Array(w * h);
  const queue: number[] = [];
  const push = (x: number, y: number) => {
    const idx = y * w + x;
    if (visited[idx]) return;
    if (!matchesBg(idx * 4)) return;
    visited[idx] = 1;
    queue.push(idx);
  };

  for (let x = 0; x < w; x++) {
    push(x, 0);
    push(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    push(0, y);
    push(w - 1, y);
  }

  let head = 0;
  while (head < queue.length) {
    const cur = queue[head++];
    data[cur * 4 + 3] = 0;
    const cx = cur % w;
    const cy = Math.floor(cur / w);
    if (cx > 0) push(cx - 1, cy);
    if (cx + 1 < w) push(cx + 1, cy);
    if (cy > 0) push(cx, cy - 1);
    if (cy + 1 < h) push(cx, cy + 1);
  }

  // 1-ring fringe cleanup & green despill against opaque pixels adjacent to transparency
  if (greenMode) {
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = (y * w + x) * 4;
        if (data[i + 3] === 0) continue;
        const touchesAlpha =
          data[(i - 4) + 3] === 0 ||
          data[(i + 4) + 3] === 0 ||
          data[(i - w * 4) + 3] === 0 ||
          data[(i + w * 4) + 3] === 0;
        if (!touchesAlpha) continue;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        if (g > r + 28 && g > b + 28) {
          data[i + 3] = 0;
        } else if (g > r + 10 && g > b + 10) {
          data[i + 1] = Math.round((r + b) / 2);
        }
      }
    }
  }
}

/** Alpha hardening + crisp 1px dark obsidian (#08040f) exterior silhouette outline. */
function hardenAndOutline(data: Buffer, w: number, h: number): Buffer {
  const out = Buffer.from(data);
  for (let i = 0; i < data.length; i += 4) {
    out[i + 3] = data[i + 3] >= 120 ? 255 : 0;
  }
  const orig = Buffer.from(out);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (orig[i + 3] !== 0) continue;
      const nearOpaque =
        (x > 0 && orig[i - 4 + 3] === 255) ||
        (x + 1 < w && orig[i + 4 + 3] === 255) ||
        (y > 0 && orig[i - w * 4 + 3] === 255) ||
        (y + 1 < h && orig[i + w * 4 + 3] === 255);
      if (nearOpaque) {
        out[i] = 8;
        out[i + 1] = 4;
        out[i + 2] = 15;
        out[i + 3] = 255;
      }
    }
  }
  return out;
}

function getOpaqueBounds(data: Buffer, w: number, h: number) {
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 0) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  return maxX >= minX ? { minX, minY, maxX, maxY } : null;
}

async function processSprite(
  id: DarkCastleMonumentId,
  slug: string,
  inputPath: string
): Promise<DarkCastleBuildingManifestEntry> {
  const spec = DARK_CASTLE_BUILDING_SPRITE_SPECS[id];
  const { data: rawData, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const buf = Buffer.from(rawData);

  const hasCornerAlpha =
    buf[3] < 16 &&
    buf[(info.width - 1) * 4 + 3] < 16 &&
    buf[((info.height - 1) * info.width) * 4 + 3] < 16;
  if (!hasCornerAlpha) {
    removeOuterMatte(buf, info.width, info.height);
  }

  const bounds = getOpaqueBounds(buf, info.width, info.height);
  if (!bounds) {
    throw new Error(`No opaque foreground pixels found in ${inputPath}`);
  }

  const pad = 2;
  const cx = Math.max(0, bounds.minX - pad);
  const cy = Math.max(0, bounds.minY - pad);
  const cw = Math.min(info.width - cx, bounds.maxX - bounds.minX + 1 + pad * 2);
  const ch = Math.min(info.height - cy, bounds.maxY - bounds.minY + 1 + pad * 2);

  const cropped = await sharp(buf, { raw: { width: info.width, height: info.height, channels: 4 } })
    .extract({ left: cx, top: cy, width: cw, height: ch })
    .resize(spec.maxW - 2, spec.maxH - 2, { fit: 'inside', kernel: 'lanczos3' })
    .extend({ top: 1, bottom: 1, left: 1, right: 1, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .raw()
    .toBuffer({ resolveWithObject: true });

  const finalBuf = hardenAndOutline(Buffer.from(cropped.data), cropped.info.width, cropped.info.height);
  mkdirSync(OUT_DIR, { recursive: true });
  const outPath = path.join(OUT_DIR, `${slug}.png`);
  await sharp(finalBuf, {
    raw: { width: cropped.info.width, height: cropped.info.height, channels: 4 },
  })
    .png({ compressionLevel: 9 })
    .toFile(outPath);

  return {
    src: `/assets/Dark Castle/buildings/${slug}.png`,
    width: cropped.info.width,
    height: cropped.info.height,
  };
}

async function main() {
  if (!existsSync(RAW_DIR)) {
    console.log(`ℹ️  No raw folder yet: ${RAW_DIR}`);
    console.log('   Drop shadow-cathedral.png, crimson-forge.png, blood-manor.png, chrono-vault.png there and re-run.');
    return;
  }

  const current: Record<DarkCastleMonumentId, DarkCastleBuildingManifestEntry | null> = JSON.parse(
    readFileSync(MANIFEST_PATH, 'utf8')
  );
  let imported = 0;

  for (const t of TARGETS) {
    const rawPath = findRawFile(t.slug, t.alt);
    if (!rawPath) {
      console.log(`⏭️  ${t.id}: skipped (no ${t.slug}.png/webp/jpg found)`);
      continue;
    }
    const entry = await processSprite(t.id, t.slug, rawPath);
    current[t.id] = entry;
    imported++;
    console.log(`✅ ${t.id}: ${entry.width}×${entry.height} -> ${entry.src}`);
  }

  if (imported === 0) {
    console.log('ℹ️  No matching building images found in raw_assets/Dark Castle/. Manifest unchanged.');
    return;
  }

  writeFileSync(MANIFEST_PATH, JSON.stringify(current, null, 2) + '\n', 'utf8');
  console.log(`✅ Updated ${MANIFEST_PATH} (${imported} sprite(s) imported).`);
}

main().catch((err) => {
  console.error('❌ import-dark-castle-buildings failed:', err);
  process.exit(1);
});
