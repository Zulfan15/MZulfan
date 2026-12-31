/**
 * Automated Digimon Overworld Scale & Consistency Audit (`npm run verify`)
 * Checks:
 *  1. Every catalog Digimon is registered in `DIGIMON_BODY_SCALE_MAP` within its tier bounds.
 *  2. Zero classic DS Digimon sprites suffer fractional upscaling (`scale > 1.0`) or overflow tier caps.
 *  3. Every placed Digimon in `src/data/digimonLayout.json` has a valid readable frame within `maxRenderW × maxRenderH`.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import manifest from '../src/characters/manifest/digimonManifest.json';
import live3dManifest from '../src/characters/manifest/live3dDigimonManifest.json';
import {
  computeDigimonDrawMetrics,
  DIGIMON_BODY_SCALE_MAP,
  DIGIMON_CUSTOM_HEIGHT_MAX,
  DIGIMON_CUSTOM_HEIGHT_MIN,
  DIGIMON_TIER_LIMITS,
  getAllCustomDigimonScaleOverrides,
  hasCustomDigimonScaleOverride,
} from '../src/engine/digimonBodyScale';
import { DIGIMON_CATALOG, type DigimonCatalogEntry } from '../src/engine/digimonCatalog';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const publicDir = resolve(root, 'public');

interface MeasuredFrame {
  w: number;
  h: number;
  coreHRatio: number;
  coreWRatio: number;
  coreTopRatio: number;
  sourceKind: 'ds' | 'hd';
}

function fail(msg: string): never {
  console.error(`❌ Digimon scale audit failed: ${msg}`);
  process.exit(1);
}

function measureRectInBuffer(
  data: Buffer,
  imgW: number,
  imgH: number,
  rx: number,
  ry: number,
  rw: number,
  rh: number
): { w: number; h: number; coreHRatio: number; coreWRatio: number; coreTopRatio: number } {
  const safeRx = Math.max(0, Math.min(imgW - 1, rx));
  const safeRy = Math.max(0, Math.min(imgH - 1, ry));
  const safeRw = Math.max(1, Math.min(imgW - safeRx, rw));
  const safeRh = Math.max(1, Math.min(imgH - safeRy, rh));

  const c0Idx = (safeRy * imgW + safeRx) * 4;
  const c0 = [data[c0Idx], data[c0Idx + 1], data[c0Idx + 2], data[c0Idx + 3]];
  const transparentBg = c0[3] < 32;

  const isBg = (x: number, y: number): boolean => {
    const i = (y * imgW + x) * 4;
    if (data[i + 3] < 32) return true;
    if (transparentBg) return false;
    return (
      Math.abs(data[i] - c0[0]) <= 14 &&
      Math.abs(data[i + 1] - c0[1]) <= 14 &&
      Math.abs(data[i + 2] - c0[2]) <= 14
    );
  };

  let x0 = safeRx + safeRw;
  let x1 = safeRx - 1;
  let y0 = safeRy + safeRh;
  let y1 = safeRy - 1;
  const rowCounts = new Int32Array(safeRh);
  const colCounts = new Int32Array(safeRw);

  for (let y = safeRy; y < safeRy + safeRh; y++) {
    for (let x = safeRx; x < safeRx + safeRw; x++) {
      if (isBg(x, y)) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      rowCounts[y - safeRy]++;
      colCounts[x - safeRx]++;
    }
  }

  if (x1 < x0 || y1 < y0) {
    return { w: 0, h: 0, coreHRatio: 1, coreWRatio: 1, coreTopRatio: 0 };
  }

  const fw = x1 - x0 + 1;
  const fh = y1 - y0 + 1;
  const maxRow = Math.max(1, ...rowCounts);
  const maxCol = Math.max(1, ...colCounts);
  const rowThresh = Math.max(2, Math.floor(maxRow * 0.14));
  const colThresh = Math.max(2, Math.floor(maxCol * 0.14));

  let cy0 = y0;
  while (cy0 < y1 && rowCounts[cy0 - safeRy] < rowThresh) cy0++;
  let cy1 = y1;
  while (cy1 > cy0 && rowCounts[cy1 - safeRy] < rowThresh) cy1--;
  let cx0 = x0;
  while (cx0 < x1 && colCounts[cx0 - safeRx] < colThresh) cx0++;
  let cx1 = x1;
  while (cx1 > cx0 && colCounts[cx1 - safeRx] < colThresh) cx1--;

  const ch = cy1 - cy0 + 1;
  const cw = cx1 - cx0 + 1;
  return {
    w: fw,
    h: fh,
    coreHRatio: Math.max(0.6, Math.min(1.0, ch / fh)),
    coreWRatio: Math.max(0.45, Math.min(1.0, cw / fw)),
    coreTopRatio: Math.max(0, Math.min(0.45, (cy0 - y0) / fh)),
  };
}

function findAutoDsOverworldBox(
  data: Buffer,
  w: number,
  h: number
): { x: number; y: number; w: number; h: number } | null {
  const c0 = [data[0], data[1], data[2], data[3]];
  const transparentSheet = c0[3] < 32;
  const isOuter = (x: number, y: number): boolean => {
    const i = (y * w + x) * 4;
    if (data[i + 3] < 32) return true;
    if (transparentSheet) return false;
    return (
      Math.abs(data[i] - c0[0]) <= 8 &&
      Math.abs(data[i + 1] - c0[1]) <= 8 &&
      Math.abs(data[i + 2] - c0[2]) <= 8
    );
  };

  const vis = new Uint8Array(w * h);
  const qx = new Int16Array(w * h);
  const qy = new Int16Array(w * h);
  const owBoxes: Array<{ x: number; y: number; w: number; h: number }> = [];

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (vis[y * w + x] || isOuter(x, y)) continue;
      let head = 0;
      let tail = 0;
      vis[y * w + x] = 1;
      qx[tail] = x;
      qy[tail] = y;
      tail++;
      let minX = x;
      let maxX = x;
      let minY = y;
      let maxY = y;
      while (head < tail) {
        const cx = qx[head];
        const cy = qy[head];
        head++;
        if (cx < minX) minX = cx;
        if (cx > maxX) maxX = cx;
        if (cy < minY) minY = cy;
        if (cy > maxY) maxY = cy;
        if (cx > 0 && !vis[cy * w + cx - 1] && !isOuter(cx - 1, cy)) {
          vis[cy * w + cx - 1] = 1;
          qx[tail] = cx - 1;
          qy[tail] = cy;
          tail++;
        }
        if (cx < w - 1 && !vis[cy * w + cx + 1] && !isOuter(cx + 1, cy)) {
          vis[cy * w + cx + 1] = 1;
          qx[tail] = cx + 1;
          qy[tail] = cy;
          tail++;
        }
        if (cy > 0 && !vis[(cy - 1) * w + cx] && !isOuter(cx, cy - 1)) {
          vis[(cy - 1) * w + cx] = 1;
          qx[tail] = cx;
          qy[tail] = cy - 1;
          tail++;
        }
        if (cy < h - 1 && !vis[(cy + 1) * w + cx] && !isOuter(cx, cy + 1)) {
          vis[(cy + 1) * w + cx] = 1;
          qx[tail] = cx;
          qy[tail] = cy + 1;
          tail++;
        }
      }
      const bw = maxX - minX + 1;
      const bh = maxY - minY + 1;
      if (bw >= 20 && bw <= 68 && bh >= 32 && bh <= 80 && tail >= 80) {
        owBoxes.push({ x: minX, y: minY, w: bw, h: bh });
      }
    }
  }

  if (owBoxes.length === 0) return null;
  owBoxes.sort((a, b) => (Math.abs(a.y - b.y) > 12 ? a.y - b.y : a.x - b.x));
  return owBoxes[Math.min(3, owBoxes.length - 1)] ?? owBoxes[0];
}

const manifestMap = new Map((manifest as Array<any>).map((m) => [m.meta.id as string, m]));
const live3dMap = new Map((live3dManifest as Array<any>).map((m) => [m.meta.id as string, m]));

async function measureEntryFrame(entry: DigimonCatalogEntry): Promise<MeasuredFrame> {
  const rel = decodeURIComponent(entry.spriteSheetUrl).replace(/^\//, '');
  const fullPath = join(publicDir, rel);
  if (!existsSync(fullPath)) {
    fail(`Missing sprite sheet for "${entry.id}" at ${fullPath}`);
  }

  const lSpec = live3dMap.get(entry.id);
  if (lSpec) {
    const { data, info } = await sharp(fullPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const m = measureRectInBuffer(data, info.width, info.height, 0, 0, lSpec.cellW, lSpec.cellH);
    return { ...m, sourceKind: 'hd' };
  }

  const mSpec = manifestMap.get(entry.id);
  const { data, info } = await sharp(fullPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

  if (mSpec?.idleRects?.S) {
    const r = mSpec.idleRects.S;
    const m = measureRectInBuffer(data, info.width, info.height, r.x, r.y, r.w, r.h);
    return { ...m, sourceKind: 'hd' };
  }

  if (rel.startsWith('assets/characters/')) {
    // Modular 3-sheet roster characters store 4x2 grid in idle.webp or single walk-cycle strip
    const fileToMeasure = existsSync(join(dirname(fullPath), 'idle.webp'))
      ? join(dirname(fullPath), 'idle.webp')
      : fullPath;
    const { data: d2, info: i2 } = await sharp(fileToMeasure)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    // Assume standard 4-col x 2-row idle sheet when >= 1800px wide, else single frame
    const cw = i2.width >= 1800 ? Math.floor(i2.width / 4) : i2.width;
    const ch = i2.width >= 1800 ? Math.floor(i2.height / 2) : i2.height;
    const m = measureRectInBuffer(d2, i2.width, i2.height, 0, 0, cw, ch);
    return { ...m, sourceKind: 'hd' };
  }

  const isHd8Dir = entry.sheetFormat === 'hd_8dir';
  if (entry.overworldBoxes?.length) {
    const box = entry.overworldBoxes[Math.min(isHd8Dir ? 4 : 3, entry.overworldBoxes.length - 1)];
    const m = measureRectInBuffer(data, info.width, info.height, box.x, box.y, box.w, box.h);
    return { ...m, sourceKind: isHd8Dir ? 'hd' : 'ds' };
  }

  const detected = findAutoDsOverworldBox(data, info.width, info.height);
  if (!detected) {
    fail(`Could not auto-detect overworld frame for DS Digimon "${entry.id}"`);
  }
  const m = measureRectInBuffer(data, info.width, info.height, detected.x, detected.y, detected.w, detected.h);
  return { ...m, sourceKind: isHd8Dir ? 'hd' : 'ds' };
}

async function main() {
  // 1. Validate complete 138-entry scale table coverage & tier height bounds
  const catalogIds = new Set(DIGIMON_CATALOG.map((d) => d.id));
  for (const d of DIGIMON_CATALOG) {
    const spec = DIGIMON_BODY_SCALE_MAP[d.id];
    if (!spec) {
      fail(`Catalog Digimon "${d.id}" missing from DIGIMON_BODY_SCALE_MAP`);
    }
    const limits = DIGIMON_TIER_LIMITS[spec.sizeClass];
    if (spec.targetHeight < limits.minH || spec.targetHeight > limits.maxH) {
      fail(
        `Digimon "${d.id}" targetHeight=${spec.targetHeight} outside ${spec.sizeClass} [${limits.minH}..${limits.maxH}]`
      );
    }
  }
  for (const mapId of Object.keys(DIGIMON_BODY_SCALE_MAP)) {
    if (!catalogIds.has(mapId)) {
      fail(`DIGIMON_BODY_SCALE_MAP contains unknown ID "${mapId}" not in DIGIMON_CATALOG`);
    }
  }
  for (const [ovrId, spec] of Object.entries(getAllCustomDigimonScaleOverrides())) {
    if (!catalogIds.has(ovrId)) {
      fail(`Custom scale override references unknown Digimon ID "${ovrId}"`);
    }
    if (spec.targetHeight < DIGIMON_CUSTOM_HEIGHT_MIN || spec.targetHeight > DIGIMON_CUSTOM_HEIGHT_MAX) {
      fail(
        `Custom scale override for "${ovrId}" targetHeight=${spec.targetHeight} outside [${DIGIMON_CUSTOM_HEIGHT_MIN}..${DIGIMON_CUSTOM_HEIGHT_MAX}]`
      );
    }
  }

  // 2. Audit all 40 classic DS Digimon for 0 fractional upscaling (> 1.0x) and tier cap compliance
  const dsEntries = DIGIMON_CATALOG.filter((d) => d.spriteSheetUrl.includes('/assets/Digimon/DS'));
  let dsFracUpscales = 0;
  let widthHeightOverflows = 0;

  for (const entry of dsEntries) {
    if (hasCustomDigimonScaleOverride(entry.id)) continue;
    const frame = await measureEntryFrame(entry);
    if (frame.w < 14 || frame.h < 16) {
      fail(`Classic DS Digimon "${entry.id}" trimmed overworld frame too small (${frame.w}x${frame.h})`);
    }
    const metrics = computeDigimonDrawMetrics({
      id: entry.id,
      frameW: frame.w,
      frameH: frame.h,
      coreHRatio: frame.coreHRatio,
      coreWRatio: frame.coreWRatio,
      coreTopRatio: frame.coreTopRatio,
      sourceKind: 'ds',
    });
    const limits = DIGIMON_TIER_LIMITS[metrics.sizeClass];
    if (metrics.scale > 1.0001) {
      dsFracUpscales++;
      console.error(`DS fractional upscale: ${entry.id} x${metrics.scale.toFixed(2)}`);
    }
    if (metrics.drawW > limits.maxRenderW || metrics.drawH > limits.maxRenderH) {
      widthHeightOverflows++;
      console.error(
        `DS tier overflow: ${entry.id} ${metrics.drawW}x${metrics.drawH} > ${limits.maxRenderW}x${limits.maxRenderH}`
      );
    }
  }

  // 3. Audit all placed Digimon in digimonLayout.json (and any hd_8dir catalog entries)
  const layout = JSON.parse(readFileSync(resolve(root, 'src/data/digimonLayout.json'), 'utf8'));
  const placedBuildings = Array.isArray(layout.buildings)
    ? layout.buildings.filter((b: any) => !b.hidden && b.kind === 'digimon')
    : [];

  const auditedIds = new Set<string>(placedBuildings.map((b: any) => String(b.subType || b.id)));
  for (const d of DIGIMON_CATALOG) {
    if (d.sheetFormat === 'hd_8dir') auditedIds.add(d.id);
  }

  for (const id of auditedIds) {
    const entry = DIGIMON_CATALOG.find((d) => d.id === id);
    if (!entry) fail(`Placed Digimon "${id}" missing from DIGIMON_CATALOG`);
    const frame = await measureEntryFrame(entry);
    if (frame.w < 16 || frame.h < 16) {
      fail(`Audited Digimon "${id}" frame empty/unreadable (${frame.w}x${frame.h})`);
    }
    const aspect = frame.w / frame.h;
    if (aspect < 0.25 || aspect > 3.5) {
      fail(`Audited Digimon "${id}" abnormal aspect ratio ${aspect.toFixed(2)} (${frame.w}x${frame.h})`);
    }
    if (hasCustomDigimonScaleOverride(entry.id)) continue;
    const metrics = computeDigimonDrawMetrics({
      id: entry.id,
      frameW: frame.w,
      frameH: frame.h,
      coreHRatio: frame.coreHRatio,
      coreWRatio: frame.coreWRatio,
      coreTopRatio: frame.coreTopRatio,
      sourceKind: frame.sourceKind,
    });
    const limits = DIGIMON_TIER_LIMITS[metrics.sizeClass];
    if (metrics.drawW > limits.maxRenderW || metrics.drawH > limits.maxRenderH) {
      widthHeightOverflows++;
      console.error(
        `Tier cap overflow: ${entry.id} (${metrics.sizeClass}) rendered ${metrics.drawW}x${metrics.drawH} > ${limits.maxRenderW}x${limits.maxRenderH}`
      );
    }
  }

  if (dsFracUpscales > 0 || widthHeightOverflows > 0) {
    fail(
      `Found ${dsFracUpscales} DS fractional upscales and ${widthHeightOverflows} tier width/height overflows`
    );
  }

  console.log(
    `✅ Digimon scale audit passed (${DIGIMON_CATALOG.length} catalog entries, ${placedBuildings.length} placed Digimon, ${dsEntries.length} DS sheets checked, 0 DS fractional upscales, 0 tier width/height overflows)`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
