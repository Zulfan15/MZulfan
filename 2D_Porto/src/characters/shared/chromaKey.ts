import type { ChromaMode } from './types';

interface ChromaProfile {
  /** Pixels where green leads red AND blue by more than this are always background. */
  hardLead: number;
  /** Softer "greenish" test used to grow the background into shadows / fringes. */
  softLeadR: number;
  softLeadB: number;
  /** Only pixels darker than this (r+g+b) may be grown into (protects bright glow effects). */
  softMaxLuma: number;
}

const PROFILES: Record<'flat-green' | 'lossy-green', ChromaProfile> = {
  'flat-green': { hardLead: 28, softLeadR: 10, softLeadB: 8, softMaxLuma: 330 },
  'lossy-green': { hardLead: 34, softLeadR: 16, softLeadB: 16, softMaxLuma: 765 },
};

const ALPHA_MIN = 16;

function isHardKey(r: number, g: number, b: number, p: ChromaProfile): boolean {
  return g > r + p.hardLead && g > b + p.hardLead;
}

function isSoftKey(r: number, g: number, b: number, p: ChromaProfile): boolean {
  return g > r + p.softLeadR && g > b + p.softLeadB && r + g + b <= p.softMaxLuma;
}

function colorDist(
  r1: number,
  g1: number,
  b1: number,
  r2: number,
  g2: number,
  b2: number
): number {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

function seedAndFloodBorder(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  matches: (r: number, g: number, b: number, a: number) => boolean
): void {
  const total = width * height;
  const queue = new Int32Array(total);
  let tail = 0;

  const trySeed = (i: number) => {
    const o = i * 4;
    if (data[o + 3] === 0) return;
    if (data[o + 3] < ALPHA_MIN || matches(data[o], data[o + 1], data[o + 2], data[o + 3])) {
      data[o + 3] = 0;
      queue[tail++] = i;
    }
  };

  for (let x = 0; x < width; x++) {
    trySeed(x);
    if (height > 1) trySeed((height - 1) * width + x);
  }
  for (let y = 1; y < height - 1; y++) {
    trySeed(y * width);
    if (width > 1) trySeed(y * width + (width - 1));
  }

  let head = 0;
  while (head < tail) {
    const i = queue[head++];
    const x = i % width;
    const y = (i - x) / width;
    if (x > 0) trySeed(i - 1);
    if (x < width - 1) trySeed(i + 1);
    if (y > 0) trySeed(i - width);
    if (y < height - 1) trySeed(i + width);
  }
}

function despillEdges(data: Uint8ClampedArray, width: number, height: number, lead = 8): void {
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const o = i * 4;
      if (data[o + 3] === 0) continue;
      const touchesEmpty =
        (x > 0 && data[o - 4 + 3] === 0) ||
        (x < width - 1 && data[o + 4 + 3] === 0) ||
        (y > 0 && data[o - width * 4 + 3] === 0) ||
        (y < height - 1 && data[o + width * 4 + 3] === 0);
      if (!touchesEmpty) continue;
      const cap = Math.max(data[o], data[o + 2]) + lead;
      if (data[o + 1] > cap) data[o + 1] = cap;
    }
  }
}

function applyLossyTealKey(data: Uint8ClampedArray, width: number, height: number): void {
  const isTealBorder = (r: number, g: number, b: number) =>
    r <= 92 &&
    g >= 95 &&
    g <= 185 &&
    g >= r + 34 &&
    g >= b + 10 &&
    b >= 70 &&
    b <= 150;

  const isStrictTealPocket = (r: number, g: number, b: number) =>
    r <= 74 &&
    g >= 115 &&
    g <= 165 &&
    g >= r + 52 &&
    g >= b + 16 &&
    b >= 92 &&
    b <= 135;

  seedAndFloodBorder(data, width, height, (r, g, b) => isTealBorder(r, g, b));

  // Clear closed interior teal pockets (e.g. gaps between sword/cape/legs) without touching cyan gems
  const total = width * height;
  const queue = new Int32Array(total);
  for (let y = 2; y < height - 2; y += 2) {
    for (let x = 2; x < width - 2; x += 2) {
      const start = y * width + x;
      const so = start * 4;
      if (data[so + 3] < ALPHA_MIN) continue;
      if (!isStrictTealPocket(data[so], data[so + 1], data[so + 2])) continue;
      let head = 0;
      let tail = 0;
      queue[tail++] = start;
      data[so + 3] = 0;
      while (head < tail) {
        const i = queue[head++];
        const cx = i % width;
        const cy = (i - cx) / width;
        const visit = (n: number) => {
          const no = n * 4;
          if (data[no + 3] < ALPHA_MIN) return;
          if (isTealBorder(data[no], data[no + 1], data[no + 2])) {
            data[no + 3] = 0;
            queue[tail++] = n;
          }
        };
        if (cx > 0) visit(i - 1);
        if (cx < width - 1) visit(i + 1);
        if (cy > 0) visit(i - width);
        if (cy < height - 1) visit(i + width);
      }
    }
  }

  despillEdges(data, width, height, 6);
  zeroTransparentRgb(data);
}

function applyDsTealMintKey(data: Uint8ClampedArray, width: number, height: number): void {
  let outerR = 5;
  let outerG = 124;
  let outerB = 120;
  let mintR = 62;
  let mintG = 200;
  let mintB = 148;
  let foundOuter = false;
  const mintBuckets = new Map<string, { rSum: number; gSum: number; bSum: number; hits: number }>();
  const inset = Math.min(8, Math.floor(Math.min(width, height) / 4));
  const stepY = Math.max(1, Math.floor(height / 36));
  const stepX = Math.max(1, Math.floor(width / 36));
  for (let y = 0; y < height; y += stepY) {
    for (let x = 0; x < width; x += stepX) {
      const o = (y * width + x) * 4;
      const r = data[o];
      const g = data[o + 1];
      const b = data[o + 2];
      if (!foundOuter && r <= 30 && g >= 90 && g <= 160 && Math.abs(g - b) <= 28) {
        outerR = r;
        outerG = g;
        outerB = b;
        foundOuter = true;
      }
      if (
        x >= inset &&
        x < width - inset &&
        y >= inset &&
        y < height - inset &&
        g >= 165 &&
        r <= 85 &&
        g > r + 60 &&
        g > b + 14
      ) {
        const key = `${r >> 3},${g >> 3},${b >> 3}`;
        const prev = mintBuckets.get(key);
        if (prev) {
          prev.rSum += r;
          prev.gSum += g;
          prev.bSum += b;
          prev.hits++;
        } else {
          mintBuckets.set(key, { rSum: r, gSum: g, bSum: b, hits: 1 });
        }
      }
    }
  }
  let topMintHits = 0;
  for (const bucket of mintBuckets.values()) {
    if (bucket.hits > topMintHits) {
      topMintHits = bucket.hits;
      mintR = Math.round(bucket.rSum / bucket.hits);
      mintG = Math.round(bucket.gSum / bucket.hits);
      mintB = Math.round(bucket.bSum / bucket.hits);
    }
  }

  const maxBgB = Math.max(outerB, mintB) + 18;
  const isSeam = (r: number, g: number, b: number) =>
    r <= 84 && b <= maxBgB && g >= b - 4 && g >= r + 50 && g >= 100;
  const isOuter = (r: number, g: number, b: number, strict: boolean) =>
    colorDist(r, g, b, outerR, outerG, outerB) <= (strict ? 42 : 56) &&
    r <= (strict ? 42 : 54) &&
    Math.abs(g - b) <= (strict ? 30 : 36);
  const isMint = (r: number, g: number, b: number, strict: boolean) =>
    colorDist(r, g, b, mintR, mintG, mintB) <= (strict ? 48 : 64) &&
    g > r + (strict ? 65 : 48) &&
    g > b + (strict ? 16 : 12);

  seedAndFloodBorder(
    data,
    width,
    height,
    (r, g, b) => isSeam(r, g, b) || isOuter(r, g, b, false) || isMint(r, g, b, false)
  );

  const total = width * height;
  const queue = new Int32Array(total);
  for (let y = 2; y < height - 2; y += 2) {
    for (let x = 2; x < width - 2; x += 2) {
      const start = y * width + x;
      const so = start * 4;
      if (data[so + 3] < ALPHA_MIN) continue;
      if (!isOuter(data[so], data[so + 1], data[so + 2], true) && !isMint(data[so], data[so + 1], data[so + 2], true)) {
        continue;
      }
      let head = 0;
      let tail = 0;
      queue[tail++] = start;
      data[so + 3] = 0;
      while (head < tail) {
        const i = queue[head++];
        const cx = i % width;
        const cy = (i - cx) / width;
        const visit = (n: number) => {
          const no = n * 4;
          if (data[no + 3] < ALPHA_MIN) return;
          if (
            isSeam(data[no], data[no + 1], data[no + 2]) ||
            isOuter(data[no], data[no + 1], data[no + 2], false) ||
            isMint(data[no], data[no + 1], data[no + 2], false)
          ) {
            data[no + 3] = 0;
            queue[tail++] = n;
          }
        };
        if (cx > 0) visit(i - 1);
        if (cx < width - 1) visit(i + 1);
        if (cy > 0) visit(i - width);
        if (cy < height - 1) visit(i + width);
      }
    }
  }

  despillEdges(data, width, height, 6);
  zeroTransparentRgb(data);
}

function samplePerimeterGreen(
  data: Uint8ClampedArray,
  width: number,
  height: number
): { bgR: number; bgG: number; bgB: number } {
  const buckets = new Map<string, { rSum: number; gSum: number; bSum: number; hits: number }>();
  const record = (x: number, y: number) => {
    const o = (y * width + x) * 4;
    if (data[o + 3] < ALPHA_MIN) return;
    const r = data[o];
    const g = data[o + 1];
    const b = data[o + 2];
    if (g > r + 20 && g > b + 20) {
      const k = `${r >> 3},${g >> 3},${b >> 3}`;
      const prev = buckets.get(k);
      if (prev) {
        prev.rSum += r;
        prev.gSum += g;
        prev.bSum += b;
        prev.hits++;
      } else {
        buckets.set(k, { rSum: r, gSum: g, bSum: b, hits: 1 });
      }
    }
  };
  for (let x = 0; x < width; x++) {
    record(x, 0);
    if (height > 1) record(x, height - 1);
  }
  for (let y = 1; y < height - 1; y++) {
    record(0, y);
    if (width > 1) record(width - 1, y);
  }

  let bgR = data[0];
  let bgG = data[1];
  let bgB = data[2];
  let bestHits = 0;
  for (const b of buckets.values()) {
    if (b.hits > bestHits) {
      bestHits = b.hits;
      bgR = Math.round(b.rSum / b.hits);
      bgG = Math.round(b.gSum / b.hits);
      bgB = Math.round(b.bSum / b.hits);
    }
  }
  return { bgR, bgG, bgB };
}

interface EdgeFringeOptions {
  iterations: number;
  bgR: number;
  bgG: number;
  bgB: number;
  protectGreenBody: boolean;
  isBackdropColor: (r: number, g: number, b: number) => boolean;
}

function isDistinctGreenBody(
  r: number,
  g: number,
  b: number,
  isBackdropColor: (r: number, g: number, b: number) => boolean
): boolean {
  return (
    g > r + 15 &&
    g > b + 11 &&
    (g >= 42 || r + g + b >= 88) &&
    !isBackdropColor(r, g, b)
  );
}

/**
 * Removes enclosed interior chroma-green pockets while protecting green body accents
 * (gems, eyes, emerald armor, lime wings, ogre skin).
 *
 * For each candidate pocket, inspects the 2nd ring (the actual sprite wall 1px behind
 * the 1px anti-aliased fringe ring) so true background gaps framed by dark outlines,
 * gold halos, or metallic weapons are always cleared, while specular green highlights
 * surrounded by green body pixels stay intact.
 */
function floodSafeInteriorPockets(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  queue: Int32Array,
  bgR: number,
  bgG: number,
  bgB: number,
  isSeed: (r: number, g: number, b: number) => boolean,
  canGrow: (r: number, g: number, b: number) => boolean,
  isBackdropColor: (r: number, g: number, b: number) => boolean,
  guardGreenBodies: boolean
): void {
  const total = width * height;
  const visited = new Uint8Array(total);
  const compMark = new Int32Array(total);
  const ring1List = new Int32Array(total);
  const ring2Seen = new Int32Array(total);
  let epoch = 0;

  const isPureBackdrop = (r: number, g: number, b: number): boolean =>
    colorDist(r, g, b, bgR, bgG, bgB) <= 18 && g > r + 60 && g > b + 46;

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const start = y * width + x;
      const so = start * 4;
      if (visited[start] || data[so + 3] < ALPHA_MIN) continue;
      if (!isSeed(data[so], data[so + 1], data[so + 2])) continue;

      epoch++;
      let pHead = 0;
      let pTail = 0;
      visited[start] = 1;
      compMark[start] = epoch;
      queue[pTail++] = start;
      let pureCoreCount = 0;
      let r1Count = 0;

      while (pHead < pTail) {
        const i = queue[pHead++];
        const o = i * 4;
        if (isPureBackdrop(data[o], data[o + 1], data[o + 2])) pureCoreCount++;
        const cx = i % width;
        const cy = (i - cx) / width;

        const visit = (n: number) => {
          const no = n * 4;
          if (data[no + 3] < ALPHA_MIN || compMark[n] === epoch) return;
          if (!visited[n] && canGrow(data[no], data[no + 1], data[no + 2])) {
            visited[n] = 1;
            compMark[n] = epoch;
            queue[pTail++] = n;
          } else if (guardGreenBodies && ring2Seen[n] !== -epoch) {
            ring2Seen[n] = -epoch;
            ring1List[r1Count++] = n;
          }
        };
        if (cx > 0) visit(i - 1);
        if (cx < width - 1) visit(i + 1);
        if (cy > 0) visit(i - width);
        if (cy < height - 1) visit(i + width);
      }

      const compSize = pTail;
      if (!guardGreenBodies) {
        for (let k = 0; k < compSize; k++) {
          data[queue[k] * 4 + 3] = 0;
        }
        continue;
      }

      let wallTotal = 0;
      let wallGreenBody = 0;
      let ring1NonGreen = 0;
      for (let k = 0; k < r1Count; k++) {
        const r1i = ring1List[k];
        const r1o = r1i * 4;
        if (!isDistinctGreenBody(data[r1o], data[r1o + 1], data[r1o + 2], isBackdropColor)) {
          ring1NonGreen++;
        }
        const rx = r1i % width;
        const ry = (r1i - rx) / width;
        const inspectWall = (n: number) => {
          if (compMark[n] === epoch || ring2Seen[n] === -epoch || ring2Seen[n] === epoch) return;
          const no = n * 4;
          if (data[no + 3] < ALPHA_MIN) return;
          ring2Seen[n] = epoch;
          wallTotal++;
          if (isDistinctGreenBody(data[no], data[no + 1], data[no + 2], isBackdropColor)) {
            wallGreenBody++;
          }
        };
        if (rx > 0) inspectWall(r1i - 1);
        if (rx < width - 1) inspectWall(r1i + 1);
        if (ry > 0) inspectWall(r1i - width);
        if (ry < height - 1) inspectWall(r1i + width);
      }

      const pureRatio = pureCoreCount / Math.max(1, compSize);
      const wallGreenRatio = wallGreenBody / Math.max(1, wallTotal);
      const ring1GreenRatio = 1 - ring1NonGreen / Math.max(1, r1Count);

      const isGreenBodyHighlight =
        (wallGreenRatio >= 0.32 && (pureCoreCount < 14 || pureRatio < 0.45)) ||
        (wallGreenRatio >= 0.22 && ring1GreenRatio >= 0.55 && pureCoreCount < 8) ||
        (pureCoreCount === 0 && wallGreenRatio >= 0.16);

      if (!isGreenBodyHighlight) {
        for (let k = 0; k < compSize; k++) {
          data[queue[k] * 4 + 3] = 0;
        }
      }
    }
  }
}

function stripGreenEdgeFringe(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  opts: EdgeFringeOptions
): void {
  const { iterations, bgR, bgG, bgB, protectGreenBody, isBackdropColor } = opts;
  for (let iter = 0; iter < iterations; iter++) {
    const kill: number[] = [];
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = y * width + x;
        const o = i * 4;
        if (data[o + 3] === 0) continue;
        const touchesEmpty =
          (x > 0 && data[o - 4 + 3] === 0) ||
          (x < width - 1 && data[o + 4 + 3] === 0) ||
          (y > 0 && data[o - width * 4 + 3] === 0) ||
          (y < height - 1 && data[o + width * 4 + 3] === 0);
        if (!touchesEmpty) continue;
        const r = data[o];
        const g = data[o + 1];
        const b = data[o + 2];

        const isDarkBackdropBlend =
          g >= 34 &&
          g <= bgG + 40 &&
          g > r + 12 &&
          g > b + 10 &&
          r <= Math.max(85, bgR + 80) &&
          b <= Math.max(115, bgB + 55) &&
          r <= g * 0.65 &&
          b <= g * 0.78;

        const isLightBackdropBlend =
          g >= bgG - 40 &&
          g <= 232 &&
          g > r + 16 &&
          g > b + 14 &&
          r <= 165 &&
          b <= 165 &&
          r <= b + 28;

        const isDespillWarmFringe =
          !protectGreenBody &&
          g > r + 12 &&
          g > b + 10 &&
          g <= 220 &&
          ((r <= 135 && b <= 135) || (r <= 165 && b <= 165 && r <= b + 28));

        if (!isDarkBackdropBlend && !isLightBackdropBlend && !isDespillWarmFringe) continue;

        if (protectGreenBody) {
          let greenBodyNeighbors = 0;
          for (let dy = -1; dy <= 1; dy++) {
            const ny = y + dy;
            if (ny < 0 || ny >= height) continue;
            for (let dx = -1; dx <= 1; dx++) {
              if (dx === 0 && dy === 0) continue;
              const nx = x + dx;
              if (nx < 0 || nx >= width) continue;
              const no = (ny * width + nx) * 4;
              if (data[no + 3] === 0) continue;
              const nr = data[no];
              const ng = data[no + 1];
              const nb = data[no + 2];
              if (
                isDistinctGreenBody(nr, ng, nb, isBackdropColor) &&
                colorDist(nr, ng, nb, bgR, bgG, bgB) > 56
              ) {
                greenBodyNeighbors++;
              }
            }
          }
          if (greenBodyNeighbors >= 3) continue;
        }

        kill.push(i);
      }
    }
    if (kill.length === 0) break;
    for (let k = 0; k < kill.length; k++) {
      data[kill[k] * 4 + 3] = 0;
    }
  }
}

function despillOuterRings(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  rings = 3,
  protectGreenBodyEdges = false,
  bgR = 0,
  bgG = 177,
  bgB = 60
): void {
  const total = width * height;
  const ring = new Uint8Array(total);
  let frontier: number[] = [];

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const o = i * 4;
      if (data[o + 3] === 0) continue;
      const adj =
        (x > 0 && data[o - 4 + 3] === 0) ||
        (x < width - 1 && data[o + 4 + 3] === 0) ||
        (y > 0 && data[o - width * 4 + 3] === 0) ||
        (y < height - 1 && data[o + width * 4 + 3] === 0);
      if (adj) {
        ring[i] = 1;
        frontier.push(i);
      }
    }
  }

  for (let r = 2; r <= rings && frontier.length > 0; r++) {
    const next: number[] = [];
    for (let fi = 0; fi < frontier.length; fi++) {
      const i = frontier[fi];
      const cx = i % width;
      const cy = (i - cx) / width;
      const mark = (n: number) => {
        if (data[n * 4 + 3] === 0 || ring[n] !== 0) return;
        ring[n] = r;
        next.push(n);
      };
      if (cx > 0) mark(i - 1);
      if (cx < width - 1) mark(i + 1);
      if (cy > 0) mark(i - width);
      if (cy < height - 1) mark(i + width);
    }
    frontier = next;
  }

  const snap = protectGreenBodyEdges ? new Uint8ClampedArray(data) : data;
  for (let i = 0; i < total; i++) {
    if (ring[i] === 0) continue;
    const o = i * 4;
    const r = snap[o];
    const g = snap[o + 1];
    const b = snap[o + 2];
    const isBrightYellowVfx = r >= 175 && g >= 215 && r > b + 35;
    if (isBrightYellowVfx) continue;

    // Protect vivid green body pixels (green flames, lime wings, emerald armor) ONLY when backed
    // by deep interior (ring === 0) green body pixels — never fooled by 2-3px green-screen halos!
    if (
      protectGreenBodyEdges &&
      g > r + 14 &&
      g > b + 10 &&
      colorDist(r, g, b, bgR, bgG, bgB) > 58
    ) {
      const x = i % width;
      const y = (i - x) / width;
      const rad = ring[i] === 1 ? 2 : 1;
      let deepGreenBodyNeighbors = 0;
      for (let dy = -rad; dy <= rad; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= height) continue;
        for (let dx = -rad; dx <= rad; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = x + dx;
          if (nx < 0 || nx >= width) continue;
          const ni = ny * width + nx;
          if (ring[ni] !== 0 || snap[ni * 4 + 3] === 0) continue;
          const no = ni * 4;
          const nr = snap[no];
          const ng = snap[no + 1];
          const nb = snap[no + 2];
          if (ng > nr + 16 && ng > nb + 12 && colorDist(nr, ng, nb, bgR, bgG, bgB) > 54) {
            deepGreenBodyNeighbors++;
          }
        }
      }
      if (deepGreenBodyNeighbors >= 2) continue;
    }

    if (ring[i] === 1) {
      const cap = Math.max(r, b);
      if (g > cap) data[o + 1] = cap;
    } else if (r <= 165 && b <= 165) {
      const cap = r < 85 && b < 85 ? Math.max(r, b) : Math.max(r, b) + 4;
      if (g > cap) data[o + 1] = cap;
    }
  }
}

function zeroTransparentRgb(data: Uint8ClampedArray): void {
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) {
      data[i] = 0;
      data[i + 1] = 0;
      data[i + 2] = 0;
    }
  }
}

function applyBorderGreenCore(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  aggressiveDespill: boolean
): void {
  const { bgR, bgG, bgB } = samplePerimeterGreen(data, width, height);
  const queue = new Int32Array(width * height);

  const minBgG = Math.max(112, bgG - 52);
  const maxBgG = Math.min(255, bgG + 44);
  const maxBgR = Math.min(112, bgR + 44);
  const minBgB = Math.max(0, bgB - 36);
  const maxBgB = Math.min(142, bgB + 44);

  const isBackdropColor = (r: number, g: number, b: number): boolean =>
    g >= minBgG &&
    g <= maxBgG &&
    r <= maxBgR &&
    b >= minBgB &&
    b <= maxBgB &&
    g > r + 45 &&
    g > b + 34 &&
    colorDist(r, g, b, bgR, bgG, bgB) <= 52;

  const isDespillBackdropFlood = (r: number, g: number, b: number): boolean =>
    isBackdropColor(r, g, b) ||
    (g >= Math.max(108, bgG - 64) &&
      g > r + 20 &&
      g > b + 16 &&
      r <= Math.max(130, bgR + 120) &&
      b <= Math.max(130, bgB + 68));

  const floodTest = aggressiveDespill ? isDespillBackdropFlood : isBackdropColor;

  const isPocketSeed = (r: number, g: number, b: number): boolean =>
    colorDist(r, g, b, bgR, bgG, bgB) <= 26 &&
    r <= bgR + 24 &&
    Math.abs(g - bgG) <= 26 &&
    Math.abs(b - bgB) <= 24 &&
    g > r + 56 &&
    g > b + 42;

  seedAndFloodBorder(data, width, height, (r, g, b) => floodTest(r, g, b));

  floodSafeInteriorPockets(
    data,
    width,
    height,
    queue,
    bgR,
    bgG,
    bgB,
    isPocketSeed,
    floodTest,
    isBackdropColor,
    !aggressiveDespill
  );

  const fringeIters = height <= 180 ? 1 : height <= 320 ? 2 : 3;
  const despillRings = height <= 180 ? 2 : 3;
  stripGreenEdgeFringe(data, width, height, {
    iterations: fringeIters,
    bgR,
    bgG,
    bgB,
    protectGreenBody: !aggressiveDespill,
    isBackdropColor,
  });
  despillOuterRings(data, width, height, despillRings, !aggressiveDespill, bgR, bgG, bgB);
  zeroTransparentRgb(data);
}

/**
 * Keys green-screen backdrops strictly anchored to the sampled perimeter green so
 * green armor, emerald gems, lime wings, ogre skin, and green flames never become
 * transparent holes, while exterior edges and enclosed background gaps stay clean.
 */
function applyBorderGreenKey(data: Uint8ClampedArray, width: number, height: number): void {
  applyBorderGreenCore(data, width, height, false);
}

/**
 * Removes border-connected green halos around glowing non-green VFX plus enclosed green pockets
 * (anchored away from dark interior armor tones), followed by multi-ring edge despill.
 */
function applyBorderGreenDespillKey(data: Uint8ClampedArray, width: number, height: number): void {
  applyBorderGreenCore(data, width, height, true);
}

/**
 * Keys cool/neutral chroma-green backdrops and enclosed pockets without piercing dark
 * ribbon outlines or cool-lit silver/cream ribbons under white wings, then despills
 * edge outlines and green-bled ribbon interiors.
 */
function applyLossyGreenWarmKey(data: Uint8ClampedArray, width: number, height: number): void {
  const total = width * height;
  const queue = new Int32Array(total);
  let tail = 0;

  const isPureBackdrop = (r: number, g: number, b: number) =>
    g >= 165 && g > r + 90 && g > b + 80;
  const isHaloGrow = (r: number, g: number, b: number) =>
    r <= b + 4 && g >= 160 && g > r + 24 && g > b + 24;

  for (let i = 0; i < total; i++) {
    const o = i * 4;
    if (data[o + 3] < ALPHA_MIN || isPureBackdrop(data[o], data[o + 1], data[o + 2])) {
      data[o + 3] = 0;
      queue[tail++] = i;
    }
  }

  let head = 0;
  while (head < tail) {
    const i = queue[head++];
    const x = i % width;
    const y = (i - x) / width;
    const visit = (n: number) => {
      const o = n * 4;
      if (data[o + 3] === 0) return;
      if (isHaloGrow(data[o], data[o + 1], data[o + 2])) {
        data[o + 3] = 0;
        queue[tail++] = n;
      }
    };
    if (x > 0) visit(i - 1);
    if (x < width - 1) visit(i + 1);
    if (y > 0) visit(i - width);
    if (y < height - 1) visit(i + width);
  }

  const fringe: number[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const o = i * 4;
      if (data[o + 3] === 0) continue;
      const touchesTransparent =
        (x > 0 && data[o - 4 + 3] === 0) ||
        (x < width - 1 && data[o + 4 + 3] === 0) ||
        (y > 0 && data[o - width * 4 + 3] === 0) ||
        (y < height - 1 && data[o + width * 4 + 3] === 0);
      if (!touchesTransparent) continue;
      const r = data[o];
      const g = data[o + 1];
      const b = data[o + 2];
      if (r <= b + 4 && g >= 150 && g > r + 55 && g > b + 50) {
        fringe.push(i);
      }
    }
  }
  for (let i = 0; i < fringe.length; i++) {
    data[fringe[i] * 4 + 3] = 0;
  }

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const o = (y * width + x) * 4;
      if (data[o + 3] === 0) continue;
      const r = data[o];
      const g = data[o + 1];
      const b = data[o + 2];
      const touchesTransparent =
        (x > 0 && data[o - 4 + 3] === 0) ||
        (x < width - 1 && data[o + 4 + 3] === 0) ||
        (y > 0 && data[o - width * 4 + 3] === 0) ||
        (y < height - 1 && data[o + width * 4 + 3] === 0);
      const maxRB = Math.max(r, b);
      const cap = touchesTransparent ? maxRB : maxRB + 10;
      if (g > cap) data[o + 1] = cap;
    }
  }
  zeroTransparentRgb(data);
}

/**
 * Removes a green/teal backdrop in-place:
 * 1. hard key of clearly background pixels,
 * 2. grows the transparent area through matching edge pixels (shadows / fringes) —
 *    interior colours are protected by dark outlines,
 * 3. 1px despill on remaining edge pixels.
 */
export function applyChromaKey(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  mode: ChromaMode
): void {
  if (mode === 'none') {
    return;
  }
  if (mode === 'border-green') {
    applyBorderGreenKey(data, width, height);
    return;
  }
  if (mode === 'border-green-despill') {
    applyBorderGreenDespillKey(data, width, height);
    return;
  }
  if (mode === 'lossy-green-warm') {
    applyLossyGreenWarmKey(data, width, height);
    return;
  }
  if (mode === 'lossy-teal') {
    applyLossyTealKey(data, width, height);
    return;
  }
  if (mode === 'ds-teal-mint') {
    applyDsTealMintKey(data, width, height);
    return;
  }

  const p = PROFILES[mode];
  const total = width * height;
  const queue = new Int32Array(total);
  let tail = 0;

  for (let i = 0; i < total; i++) {
    const o = i * 4;
    if (data[o + 3] < ALPHA_MIN || isHardKey(data[o], data[o + 1], data[o + 2], p)) {
      data[o + 3] = 0;
      queue[tail++] = i;
    }
  }

  let head = 0;
  while (head < tail) {
    const i = queue[head++];
    const x = i % width;
    const y = (i - x) / width;
    const visit = (n: number) => {
      const o = n * 4;
      if (data[o + 3] === 0) return;
      if (isSoftKey(data[o], data[o + 1], data[o + 2], p)) {
        data[o + 3] = 0;
        queue[tail++] = n;
      }
    };
    if (x > 0) visit(i - 1);
    if (x < width - 1) visit(i + 1);
    if (y > 0) visit(i - width);
    if (y < height - 1) visit(i + width);
  }

  despillEdges(data, width, height, 8);
  zeroTransparentRgb(data);
}
