import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname } from 'node:path';
import sharp, { type OverlayOptions } from 'sharp';
import { applyChromaKey } from '../../src/characters/shared/chromaKey';
import type { SheetCharacterMeta, SheetCharacterSpec } from '../../src/characters/shared/sheetCharacterRuntime';
import type { ChromaMode, Direction8, FrameRect } from '../../src/characters/shared/types';

export type IdleTurnaroundOrder = 'N-top-cw' | 'S-top-cw' | 'N-top-ccw' | 'S-top-ccw';

export interface ClassificationResult {
  idle: string;
  walk: string;
  battle: string;
  idleOrder: IdleTurnaroundOrder;
  confidence: number;
  lowConfidence: boolean;
  method: 'filename' | 'cv';
}

export interface TwoSheetClassificationResult {
  mode: 'idle-walk' | 'walk-battle';
  idle: string | null;
  walk: string;
  battle: string | null;
  idleOrder: IdleTurnaroundOrder | null;
  confidence: number;
  method: 'filename' | 'cv';
}

export interface ListNameEntry {
  name: string;
  normalizedKey: string;
  category: string;
  description: string;
  inferredMeta: Omit<SheetCharacterMeta, 'credit'>;
  mountPosture: 'saddle' | 'shoulder' | 'pillion';
  rideClass: 'sky' | 'surf' | 'charge';
}

export const FOLDER_ID_ALIASES: Record<string, string> = {
  heavymetaldramon: 'heavymetaldramon',
  omnimonzwartdefeat: 'omnimon_zwart_d',
  titamonberserker: 'titamon_berserker',
  craniamonandenbarrmon: 'craniamon_enbarrmon',
  hazardgrowlmon: 'hazardgrowlmon',
  kazuchimon: 'kazuchimon',
  neotitamon: 'neotitamon',
  regulusmon: 'regulusmon',
  fenriloogamontakemikazuchi: 'fenriloogamon_tm',
  titamonandskullbaluchimon: 'titamon_skull',
  fanglongmonruinmode: 'fanglongmon_rm',
  jupitermonwrathmode: 'jupitermon_wm',
  belphemonxantibody: 'belphemon_x',
  craniamonxantibody: 'craniamon_x',
  examonxantibody: 'examon_x',
  jesmonxantibody: 'jesmon_x',
  kentaurosmonxantibody: 'kentaurosmon_x',
  megidramonxantibody: 'megidramon_x',
  sakuyamonxantibody: 'sakuyamon_x',
  vortexdramonxantibody: 'vortexdramon_x',
  shogunalphamon: 'shogun_alphamon',
  vexatiamonberserker: 'vexatiamon_berserker',
  fierybikerwarrior: 'fiery_biker_warrior',
  omnimonalterb: 'omnimon_alter_b',
  shoutmonex6: 'shoutmon_ex6',
  gaiomonitto: 'gaiomon_itto',
  ignisdramon: 'ignisdramon',
};

export function normalizeNameKey(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '');
}

/**
 * Resolves any folder name in `raw_assets/Update/` into its canonical snake_case Digimon ID.
 */
export function resolveFolderId(folderName: string): string {
  const key = normalizeNameKey(folderName);
  if (FOLDER_ID_ALIASES[key]) return FOLDER_ID_ALIASES[key];
  return folderName
    .trim()
    .replace(/\(\s*X[-\s]?Antibody\s*\)/gi, ' X')
    .replace(/\bX[-\s]?Antibody\b/gi, 'X')
    .replace(/\bRuin\s+Mode\b/gi, 'RM')
    .replace(/\bWrath\s+Mode\b/gi, 'WM')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toLowerCase();
}

export function sha256File(filePath: string): string {
  return createHash('sha256').update(readFileSync(filePath)).digest('hex');
}

/**
 * Parses `ListName.MD` (`## Category` + `N. **Name** – Description`) and derives rich metadata + mount defaults.
 */
export function parseListNameMd(mdContent: string): Map<string, ListNameEntry> {
  const out = new Map<string, ListNameEntry>();
  let category = 'Ksatria & Pejuang Legendaris';

  for (const rawLine of mdContent.split(/\r?\n/)) {
    const line = rawLine.trim();
    const catMatch = line.match(/^##\s+(.+)$/);
    if (catMatch) {
      category = catMatch[1].trim();
      continue;
    }
    const itemMatch = line.match(/^\d+\.\s+\*\*([^*]+)\*\*\s+[–-]\s+(.+)$/);
    if (!itemMatch) continue;

    const name = itemMatch[1].trim();
    const description = itemMatch[2].trim();
    const id = resolveFolderId(name);
    const normalizedKey = normalizeNameKey(name);
    const lowerCat = category.toLowerCase();

    let elementZone: SheetCharacterMeta['elementZone'] = 'holy';
    let attribute: SheetCharacterMeta['attribute'] = 'Vaccine';
    let stage: SheetCharacterMeta['stage'] = 'Mega';
    let tier: 1 | 2 | 3 | 4 = 3;
    let iconEmoji = '⚔️';
    let mountPosture: 'saddle' | 'shoulder' | 'pillion' = 'shoulder';
    let rideClass: 'sky' | 'surf' | 'charge' = 'charge';
    let overworldTargetHeight = 32;

    if (lowerCat.includes('mitologi') || lowerCat.includes('dewa')) {
      elementZone = 'holy';
      attribute = 'Vaccine';
      stage = 'Ultra';
      tier = 4;
      iconEmoji = '⚡';
      overworldTargetHeight = 37;
    } else if (lowerCat.includes('bayangan') || lowerCat.includes('kegelapan')) {
      elementZone = 'cyber';
      attribute = 'Virus';
      stage = 'Mega';
      tier = 3;
      iconEmoji = '🌑';
    } else if (lowerCat.includes('kosmik') || lowerCat.includes('bintang')) {
      elementZone = 'cyber';
      attribute = 'Data';
      stage = 'Ultra';
      tier = 4;
      iconEmoji = '🌌';
    } else {
      elementZone = 'holy';
      attribute = 'Vaccine';
      stage = 'Mega';
      tier = 3;
      iconEmoji = '🛡️';
    }

    if (overworldTargetHeight < 37 && /ksatria|paladin|panglima|raja|malaikat/i.test(description)) {
      overworldTargetHeight = 37;
    }

    // Refine elementZone / emoji / ride class from description keywords
    if (/samudra|lautan|ombak|sungai|varuna|poseidon|styx/i.test(name + ' ' + description)) {
      elementZone = 'aqua';
      rideClass = 'surf';
      iconEmoji = '🔱';
    } else if (/api|bara|magma|matahari|surya|helios|solaris|ignis|promethe/i.test(name + ' ' + description)) {
      elementZone = 'flame';
      iconEmoji = '🔥';
    }

    if (/bersayap|sayap|naga|kuda|serigala|elang|kereta|singa|manticore|golem|gajah/i.test(description)) {
      if (/bersayap|sayap/i.test(description)) {
        rideClass = 'sky';
      } else if (/naga|elang|kereta|kosmik|bintang|galaksi|angin|badai/i.test(description)) {
        rideClass = rideClass === 'surf' ? 'surf' : 'sky';
      }
      if (/kuda|naga|serigala|singa|manticore|kereta|golem|gajah/i.test(description)) {
        mountPosture = 'saddle';
        overworldTargetHeight = Math.max(overworldTargetHeight, 45);
      }
    }

    if (/benteng|behemoth|raksasa|titan|colossus|alam semesta/i.test(description)) {
      overworldTargetHeight = /titan.*raksasa|colossus|alam semesta|ledakan bintang raksasa/i.test(description)
        ? 58
        : 52;
    }

    const baseName = name.replace(/mon$/i, '');
    const signatureMove =
      elementZone === 'flame'
        ? `${baseName} Solar Burst`
        : elementZone === 'aqua'
          ? `${baseName} Tidal Tempest`
          : attribute === 'Virus'
            ? `${baseName} Abyssal Edge`
            : lowerCat.includes('kosmik')
              ? `${baseName} Starlight Nova`
              : `${baseName} Sovereign Strike`;

    const shortClause = description.replace(/\.$/, '');
    const lore = `${name} (${category}) — ${shortClause}.`;

    out.set(normalizedKey, {
      name,
      normalizedKey,
      category,
      description,
      mountPosture,
      rideClass,
      inferredMeta: {
        id,
        name,
        title: `${name}, ${shortClause.split(/\s+/).slice(0, 5).join(' ')}`,
        tier,
        iconEmoji,
        stage,
        attribute,
        elementZone,
        signatureMove,
        lore,
        overworldTargetHeight,
      },
    });
  }

  return out;
}

export function loadListNameMap(mdPath: string): Map<string, ListNameEntry> {
  if (!existsSync(mdPath)) return new Map();
  return parseListNameMd(readFileSync(mdPath, 'utf8'));
}

interface RawImage {
  data: Buffer;
  w: number;
  h: number;
  br: number;
  bg: number;
  bb: number;
}

function isBgSample(
  data: Buffer,
  idx: number,
  br: number,
  bg: number,
  bb: number
): boolean {
  const r = data[idx];
  const g = data[idx + 1];
  const b = data[idx + 2];
  const a = data[idx + 3];
  if (a < 20) return true;
  const dist = Math.abs(r - br) + Math.abs(g - bg) + Math.abs(b - bb);
  if (dist < 72) return true;
  if (g > 125 && g - r > 50 && g - b > 40) return true;
  const isTealBackdrop = Math.abs(bg - bb) < 35 && bg > br + 35;
  if (isTealBackdrop && dist < 88 && g > r + 25) return true;
  return false;
}

async function loadRawImage(filePath: string): Promise<RawImage> {
  const { data, info } = await sharp(filePath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return {
    data,
    w: info.width,
    h: info.height,
    br: data[0],
    bg: data[1],
    bb: data[2],
  };
}

interface PatchSignature {
  rgb: Float32Array;
}

async function analyzeForClassification(filePath: string) {
  const meta = await sharp(filePath).metadata();
  const srcW = meta.width ?? 2720;
  const srcH = meta.height ?? 1530;
  const W = 256;
  const H = Math.max(64, Math.round((256 * srcH) / srcW));
  const { data } = await sharp(filePath)
    .resize(W, H, { fit: 'fill' })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const br = data[0];
  const bg = data[1];
  const bb = data[2];

  const isBg = (x: number, y: number) =>
    isBgSample(data, (y * W + x) * 4, br, bg, bb);

  const bandDensity = (frac: number) => {
    const yc = Math.round(H * frac);
    let minD = 1;
    for (let y = Math.max(0, yc - 5); y <= Math.min(H - 1, yc + 5); y++) {
      let fg = 0;
      for (let x = 0; x < W; x++) if (!isBg(x, y)) fg++;
      minD = Math.min(minD, fg / W);
    }
    return minD;
  };

  const d25 = bandDensity(0.25);
  const d50 = bandDensity(0.5);
  const d75 = bandDensity(0.75);
  const walkScore = (1 - d25) + (1 - d75) + (1 - d50) * 0.5;

  const extractPatch = (x0: number, y0: number, x1: number, y1: number): PatchSignature => {
    let minX = x1;
    let maxX = x0;
    let minY = y1;
    let maxY = y0;
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        if (!isBg(x, y)) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX < minX || maxY < minY) {
      return { rgb: new Float32Array(20 * 20 * 4) };
    }
    const bw = Math.max(1, maxX - minX + 1);
    const bh = Math.max(1, maxY - minY + 1);
    const sz = 20;
    const rgb = new Float32Array(sz * sz * 4);
    for (let my = 0; my < sz; my++) {
      for (let mx = 0; mx < sz; mx++) {
        const sx = Math.min(maxX, minX + Math.floor((mx * bw) / sz));
        const sy = Math.min(maxY, minY + Math.floor((my * bh) / sz));
        const oi = (my * sz + mx) * 4;
        if (isBg(sx, sy)) {
          rgb[oi + 3] = 0;
        } else {
          const si = (sy * W + sx) * 4;
          rgb[oi] = data[si] / 255;
          rgb[oi + 1] = data[si + 1] / 255;
          rgb[oi + 2] = data[si + 2] / 255;
          rgb[oi + 3] = 1;
        }
      }
    }
    return { rgb };
  };

  return { W, H, walkScore, extractPatch };
}

function patchSimilarity(a: PatchSignature, b: PatchSignature): number {
  let inter = 0;
  let uni = 0;
  let colSim = 0;
  for (let i = 0; i < a.rgb.length; i += 4) {
    const va = a.rgb[i + 3] > 0.5;
    const vb = b.rgb[i + 3] > 0.5;
    if (va && vb) {
      inter++;
      const d =
        Math.abs(a.rgb[i] - b.rgb[i]) +
        Math.abs(a.rgb[i + 1] - b.rgb[i + 1]) +
        Math.abs(a.rgb[i + 2] - b.rgb[i + 2]);
      colSim += Math.max(0, 1 - d / 1.5);
    }
    if (va || vb) uni++;
  }
  return uni > 0 ? 0.45 * (inter / uni) + 0.55 * (colSim / uni) : 0;
}

/**
 * Classifies 3 raw spritesheets into `{ idle, walk, battle }` + turnaround orientation order.
 * Uses clean semantic filenames (`Idle.*`, `Walk-Cycle.*`, `Battle.*`) when present unless
 * `options.ignoreFilenames` is set, otherwise cross-matches 4-row walk cardinal views against
 * both 4x2 sheets (100% validated on existing 27 character sets).
 */
export async function classifyThreeSheets(
  filePaths: string[],
  options?: { ignoreFilenames?: boolean }
): Promise<ClassificationResult> {
  if (filePaths.length !== 3) {
    throw new Error(`Expected exactly 3 image files, received ${filePaths.length}`);
  }

  if (!options?.ignoreFilenames) {
    const byName = (re: RegExp) =>
      filePaths.find((p) => re.test(p.split(/[\\/]/).pop() ?? ''));
    const idleHit = byName(/^idle\.(jpe?g|png|webp)$/i);
    const walkHit = byName(/^(walk|flying)-cycle\.(jpe?g|png|webp)$/i);
    const battleHit = byName(/^battle\.(jpe?g|png|webp)$/i);
    if (idleHit && walkHit && battleHit) {
      const order = await detectIdleTurnaroundOrder(idleHit, walkHit);
      return {
        idle: idleHit,
        walk: walkHit,
        battle: battleHit,
        idleOrder: order,
        confidence: 1,
        lowConfidence: false,
        method: 'filename',
      };
    }
  }

  const analyzed = await Promise.all(
    filePaths.map(async (filePath) => ({
      filePath,
      feat: await analyzeForClassification(filePath),
    }))
  );

  analyzed.sort((a, b) => b.feat.walkScore - a.feat.walkScore);
  const walkItem = analyzed[0];
  const ws = walkItem.feat;
  const wRef = [0, 1, 2, 3].map((r) =>
    ws.extractPatch(
      0,
      Math.floor((r * ws.H) / 4),
      Math.floor(ws.W / 4),
      Math.floor(((r + 1) * ws.H) / 4)
    )
  );

  const candidates = analyzed.slice(1).map((item) => {
    const s = item.feat;
    const g = (r: number, c: number) =>
      s.extractPatch(
        Math.floor((c * s.W) / 4),
        Math.floor((r * s.H) / 2),
        Math.floor(((c + 1) * s.W) / 4),
        Math.floor(((r + 1) * s.H) / 2)
      );
    const r0c0 = g(0, 0);
    const r0c2 = g(0, 2);
    const r1c0 = g(1, 0);
    const r1c2 = g(1, 2);

    const scores: Array<{ order: IdleTurnaroundOrder; val: number }> = [
      {
        order: 'N-top-cw',
        val:
          patchSimilarity(r0c0, wRef[2]) +
          patchSimilarity(r1c0, wRef[0]) +
          patchSimilarity(r0c2, wRef[3]) +
          patchSimilarity(r1c2, wRef[1]),
      },
      {
        order: 'S-top-cw',
        val:
          patchSimilarity(r0c0, wRef[0]) +
          patchSimilarity(r1c0, wRef[2]) +
          patchSimilarity(r0c2, wRef[1]) +
          patchSimilarity(r1c2, wRef[3]),
      },
      {
        order: 'N-top-ccw',
        val:
          patchSimilarity(r0c0, wRef[2]) +
          patchSimilarity(r1c0, wRef[0]) +
          patchSimilarity(r0c2, wRef[1]) +
          patchSimilarity(r1c2, wRef[3]),
      },
      {
        order: 'S-top-ccw',
        val:
          patchSimilarity(r0c0, wRef[0]) +
          patchSimilarity(r1c0, wRef[2]) +
          patchSimilarity(r0c2, wRef[3]) +
          patchSimilarity(r1c2, wRef[1]),
      },
    ];
    scores.sort((a, b) => b.val - a.val);
    return { filePath: item.filePath, best: scores[0] };
  });

  candidates.sort((a, b) => b.best.val - a.best.val);
  const idleItem = candidates[0];
  const battleItem = candidates[1];
  const confidence = Number((idleItem.best.val - battleItem.best.val).toFixed(3));

  return {
    idle: idleItem.filePath,
    walk: walkItem.filePath,
    battle: battleItem.filePath,
    idleOrder: idleItem.best.order,
    confidence,
    lowConfidence: confidence < 0.15,
    method: 'cv',
  };
}

/**
 * Classifies a partial 2-sheet folder into either `idle-walk` or `walk-battle`.
 * Uses semantic filenames when present unless `options.ignoreFilenames` is set,
 * otherwise picks the 4x4 walk sheet by `walkScore` and checks directional turnaround
 * consistency spread + margin on the remaining 4x2 sheet.
 */
export async function classifyTwoSheets(
  filePaths: string[],
  options?: { ignoreFilenames?: boolean }
): Promise<TwoSheetClassificationResult> {
  if (filePaths.length !== 2) {
    throw new Error(`Expected exactly 2 image files, received ${filePaths.length}`);
  }

  if (!options?.ignoreFilenames) {
    const byName = (re: RegExp) =>
      filePaths.find((p) => re.test(p.split(/[\\/]/).pop() ?? ''));
    const idleHit = byName(/^idle\.(jpe?g|png|webp)$/i);
    const walkHit = byName(/^(walk|flying)-cycle\.(jpe?g|png|webp)$/i);
    const battleHit = byName(/^battle\.(jpe?g|png|webp)$/i);
    if (walkHit && idleHit) {
      const order = await detectIdleTurnaroundOrder(idleHit, walkHit);
      return {
        mode: 'idle-walk',
        idle: idleHit,
        walk: walkHit,
        battle: null,
        idleOrder: order,
        confidence: 1,
        method: 'filename',
      };
    }
    if (walkHit && battleHit) {
      return {
        mode: 'walk-battle',
        idle: null,
        walk: walkHit,
        battle: battleHit,
        idleOrder: null,
        confidence: 1,
        method: 'filename',
      };
    }
  }

  const analyzed = await Promise.all(
    filePaths.map(async (filePath) => ({
      filePath,
      feat: await analyzeForClassification(filePath),
    }))
  );

  analyzed.sort((a, b) => b.feat.walkScore - a.feat.walkScore);
  const walkItem = analyzed[0];
  const otherItem = analyzed[1];
  const ws = walkItem.feat;
  const wRef = [0, 1, 2, 3].map((r) =>
    ws.extractPatch(
      0,
      Math.floor((r * ws.H) / 4),
      Math.floor(ws.W / 4),
      Math.floor(((r + 1) * ws.H) / 4)
    )
  );

  const s = otherItem.feat;
  const g = (r: number, c: number) =>
    s.extractPatch(
      Math.floor((c * s.W) / 4),
      Math.floor((r * s.H) / 2),
      Math.floor(((c + 1) * s.W) / 4),
      Math.floor(((r + 1) * s.H) / 2)
    );
  const r0c0 = g(0, 0);
  const r0c2 = g(0, 2);
  const r1c0 = g(1, 0);
  const r1c2 = g(1, 2);

  const scores: Array<{ order: IdleTurnaroundOrder; val: number }> = [
    {
      order: 'N-top-cw',
      val:
        patchSimilarity(r0c0, wRef[2]) +
        patchSimilarity(r1c0, wRef[0]) +
        patchSimilarity(r0c2, wRef[3]) +
        patchSimilarity(r1c2, wRef[1]),
    },
    {
      order: 'S-top-cw',
      val:
        patchSimilarity(r0c0, wRef[0]) +
        patchSimilarity(r1c0, wRef[2]) +
        patchSimilarity(r0c2, wRef[1]) +
        patchSimilarity(r1c2, wRef[3]),
    },
    {
      order: 'N-top-ccw',
      val:
        patchSimilarity(r0c0, wRef[2]) +
        patchSimilarity(r1c0, wRef[0]) +
        patchSimilarity(r0c2, wRef[1]) +
        patchSimilarity(r1c2, wRef[3]),
    },
    {
      order: 'S-top-ccw',
      val:
        patchSimilarity(r0c0, wRef[0]) +
        patchSimilarity(r1c0, wRef[2]) +
        patchSimilarity(r0c2, wRef[3]) +
        patchSimilarity(r1c2, wRef[1]),
    },
  ];
  scores.sort((a, b) => b.val - a.val);

  const spread = scores[0].val - scores[3].val;
  const margin = scores[0].val - scores[1].val;
  const isIdle = spread >= 0.075 && margin >= 0.025;

  if (isIdle) {
    return {
      mode: 'idle-walk',
      idle: otherItem.filePath,
      walk: walkItem.filePath,
      battle: null,
      idleOrder: scores[0].order,
      confidence: Number(spread.toFixed(3)),
      method: 'cv',
    };
  }

  return {
    mode: 'walk-battle',
    idle: null,
    walk: walkItem.filePath,
    battle: otherItem.filePath,
    idleOrder: null,
    confidence: Number((0.075 - spread).toFixed(3)),
    method: 'cv',
  };
}

async function detectIdleTurnaroundOrder(
  idlePath: string,
  walkPath: string
): Promise<IdleTurnaroundOrder> {
  const [idleF, ws] = await Promise.all([
    analyzeForClassification(idlePath),
    analyzeForClassification(walkPath),
  ]);
  const wRef = [0, 1, 2, 3].map((r) =>
    ws.extractPatch(
      0,
      Math.floor((r * ws.H) / 4),
      Math.floor(ws.W / 4),
      Math.floor(((r + 1) * ws.H) / 4)
    )
  );
  const g = (r: number, c: number) =>
    idleF.extractPatch(
      Math.floor((c * idleF.W) / 4),
      Math.floor((r * idleF.H) / 2),
      Math.floor(((c + 1) * idleF.W) / 4),
      Math.floor(((r + 1) * idleF.H) / 2)
    );
  const r0c0 = g(0, 0);
  const r0c2 = g(0, 2);
  const r1c0 = g(1, 0);
  const r1c2 = g(1, 2);

  const scores: Array<{ order: IdleTurnaroundOrder; val: number }> = [
    {
      order: 'N-top-cw',
      val:
        patchSimilarity(r0c0, wRef[2]) +
        patchSimilarity(r1c0, wRef[0]) +
        patchSimilarity(r0c2, wRef[3]) +
        patchSimilarity(r1c2, wRef[1]),
    },
    {
      order: 'S-top-cw',
      val:
        patchSimilarity(r0c0, wRef[0]) +
        patchSimilarity(r1c0, wRef[2]) +
        patchSimilarity(r0c2, wRef[1]) +
        patchSimilarity(r1c2, wRef[3]),
    },
    {
      order: 'N-top-ccw',
      val:
        patchSimilarity(r0c0, wRef[2]) +
        patchSimilarity(r1c0, wRef[0]) +
        patchSimilarity(r0c2, wRef[1]) +
        patchSimilarity(r1c2, wRef[3]),
    },
    {
      order: 'S-top-ccw',
      val:
        patchSimilarity(r0c0, wRef[0]) +
        patchSimilarity(r1c0, wRef[2]) +
        patchSimilarity(r0c2, wRef[3]) +
        patchSimilarity(r1c2, wRef[1]),
    },
  ];
  scores.sort((a, b) => b.val - a.val);
  return scores[0].order;
}

function findBestHorizontalSplit(img: RawImage, yMin: number, yMax: number): number {
  let zeroStart = -1;
  let bestZeroSpan: [number, number] | null = null;
  let minFg = Infinity;
  let minY = Math.floor((yMin + yMax) / 2);

  for (let y = yMin; y <= yMax; y++) {
    let fg = 0;
    for (let x = 0; x < img.w; x += 2) {
      if (!isBgSample(img.data, (y * img.w + x) * 4, img.br, img.bg, img.bb)) fg++;
    }
    if (fg < minFg) {
      minFg = fg;
      minY = y;
    }
    if (fg === 0) {
      if (zeroStart < 0) zeroStart = y;
    } else if (zeroStart >= 0) {
      const span: [number, number] = [zeroStart, y - 1];
      if (!bestZeroSpan || span[1] - span[0] > bestZeroSpan[1] - bestZeroSpan[0]) {
        bestZeroSpan = span;
      }
      zeroStart = -1;
    }
  }
  if (zeroStart >= 0) {
    const span: [number, number] = [zeroStart, yMax];
    if (!bestZeroSpan || span[1] - span[0] > bestZeroSpan[1] - bestZeroSpan[0]) {
      bestZeroSpan = span;
    }
  }

  return bestZeroSpan ? Math.floor((bestZeroSpan[0] + bestZeroSpan[1]) / 2) : minY;
}

function findBestVerticalSplit(
  img: RawImage,
  y0: number,
  y1: number,
  xMin: number,
  xMax: number
): { cutX: number; hasCleanGap: boolean } {
  let zeroStart = -1;
  let bestZeroSpan: [number, number] | null = null;
  let minFg = Infinity;
  let minX = Math.floor((xMin + xMax) / 2);

  for (let x = xMin; x <= xMax; x++) {
    let fg = 0;
    for (let y = y0; y <= y1; y += 2) {
      if (!isBgSample(img.data, (y * img.w + x) * 4, img.br, img.bg, img.bb)) fg++;
    }
    if (fg < minFg) {
      minFg = fg;
      minX = x;
    }
    if (fg === 0) {
      if (zeroStart < 0) zeroStart = x;
    } else if (zeroStart >= 0) {
      const span: [number, number] = [zeroStart, x - 1];
      if (!bestZeroSpan || span[1] - span[0] > bestZeroSpan[1] - bestZeroSpan[0]) {
        bestZeroSpan = span;
      }
      zeroStart = -1;
    }
  }
  if (zeroStart >= 0) {
    const span: [number, number] = [zeroStart, xMax];
    if (!bestZeroSpan || span[1] - span[0] > bestZeroSpan[1] - bestZeroSpan[0]) {
      bestZeroSpan = span;
    }
  }

  if (bestZeroSpan) {
    return {
      cutX: Math.floor((bestZeroSpan[0] + bestZeroSpan[1]) / 2),
      hasCleanGap: true,
    };
  }
  return { cutX: minX, hasCleanGap: minFg === 0 };
}

function measureForegroundBounds(
  img: RawImage,
  rx0: number,
  ry0: number,
  rx1: number,
  ry1: number
): { minX: number; maxX: number; minY: number; maxY: number } | null {
  let minX = rx1;
  let maxX = rx0 - 1;
  let minY = ry1;
  let maxY = ry0 - 1;
  for (let y = ry0; y < ry1; y++) {
    for (let x = rx0; x < rx1; x++) {
      if (!isBgSample(img.data, (y * img.w + x) * 4, img.br, img.bg, img.bb)) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  return maxX < minX || maxY < minY ? null : { minX, maxX, minY, maxY };
}

const IDLE_LAYOUT_MAP: Record<IdleTurnaroundOrder, readonly Direction8[][]> = {
  'N-top-cw': [
    ['N', 'NE', 'E', 'SE'],
    ['S', 'SW', 'W', 'NW'],
  ],
  'S-top-cw': [
    ['S', 'SW', 'W', 'NW'],
    ['N', 'NE', 'E', 'SE'],
  ],
  'N-top-ccw': [
    ['N', 'NW', 'W', 'SW'],
    ['S', 'SE', 'E', 'NE'],
  ],
  'S-top-ccw': [
    ['S', 'SE', 'E', 'NE'],
    ['N', 'NW', 'W', 'SW'],
  ],
};

/**
 * Computes a centered upper-torso South bust `iconRect` strictly clamped inside `sRect`.
 */
export function computeSouthIconRect(img: RawImage, sRect: FrameRect): FrameRect {
  const { w: W } = img;
  const sb = measureForegroundBounds(
    img,
    sRect.x,
    sRect.y,
    sRect.x + sRect.w,
    sRect.y + sRect.h
  );
  const maxBox = Math.min(360, sRect.w, sRect.h);
  if (sb) {
    const sw = sb.maxX - sb.minX + 1;
    const sh = sb.maxY - sb.minY + 1;
    const headTop = sb.minY + Math.round(sh * 0.08);
    const headBot = sb.minY + Math.round(sh * 0.54);
    let sumX = 0;
    let cnt = 0;
    for (let y = headTop; y <= headBot; y += 2) {
      for (let x = sb.minX; x <= sb.maxX; x += 2) {
        if (!isBgSample(img.data, (y * W + x) * 4, img.br, img.bg, img.bb)) {
          sumX += x;
          cnt++;
        }
      }
    }
    const cx = cnt > 0 ? Math.round(sumX / cnt) : Math.round((sb.minX + sb.maxX) / 2);
    const cy = sb.minY + Math.round(sh * 0.34);
    const boxSize = Math.min(
      maxBox,
      Math.max(Math.min(180, maxBox), Math.round(Math.max(sw, sh) * 0.56))
    );
    const ix = Math.max(sRect.x, Math.min(sRect.x + sRect.w - boxSize, Math.round(cx - boxSize / 2)));
    const iy = Math.max(sRect.y, Math.min(sRect.y + sRect.h - boxSize, Math.round(cy - boxSize / 2)));
    return { x: ix, y: iy, w: boxSize, h: boxSize };
  }
  return {
    x: sRect.x + Math.floor((sRect.w - maxBox) / 2),
    y: sRect.y + Math.min(sRect.h - maxBox, Math.floor(sRect.h * 0.12)),
    w: maxBox,
    h: maxBox,
  };
}

/**
 * Detects a centered South bust `iconRect` inside a given cell frame of `filePath`.
 */
export async function detectIconRectFromFrame(
  filePath: string,
  sRect: FrameRect
): Promise<FrameRect> {
  const img = await loadRawImage(filePath);
  return computeSouthIconRect(img, sRect);
}

/**
 * Detects non-overlapping 4x2 directional rects on `idle.webp` and computes a centered South bust `iconRect`.
 */
export async function detectIdleRectsAndIcon(
  filePath: string,
  idleOrder: IdleTurnaroundOrder
): Promise<{
  width: number;
  height: number;
  idleRects: Record<Direction8, FrameRect>;
  iconRect: FrameRect;
}> {
  const img = await loadRawImage(filePath);
  const { w: W, h: H } = img;

  const midY = findBestHorizontalSplit(img, Math.round(H * 0.4), Math.round(H * 0.6));
  const rowBounds: Array<[number, number]> = [
    [0, midY],
    [midY, H],
  ];

  const idleRects = {} as Record<Direction8, FrameRect>;
  const layout = IDLE_LAYOUT_MAP[idleOrder];

  for (let r = 0; r < 2; r++) {
    const [ry0, ry1] = rowBounds[r];
    const xCuts = [0];
    for (let c = 1; c <= 3; c++) {
      const approxX = Math.round((c * W) / 4);
      const { cutX } = findBestVerticalSplit(
        img,
        ry0,
        ry1 - 1,
        Math.max(0, approxX - Math.round(W * 0.08)),
        Math.min(W - 1, approxX + Math.round(W * 0.08))
      );
      xCuts.push(cutX);
    }
    xCuts.push(W);

    for (let c = 0; c < 4; c++) {
      const dir = layout[r][c];
      idleRects[dir] = {
        x: xCuts[c],
        y: ry0,
        w: Math.max(1, xCuts[c + 1] - xCuts[c]),
        h: Math.max(1, ry1 - ry0),
      };
    }
  }

  const iconRect = computeSouthIconRect(img, idleRects.S);

  return { width: W, height: H, idleRects, iconRect };
}

/**
 * Detects 4x4 walk cycle cells with uniform (w, h) pitch alignment per directional row
 * so `trim: 'uniform'` keeps stride feet locked with zero wobble.
 */
export async function detectWalkCells(filePath: string): Promise<{
  width: number;
  height: number;
  walkCells: FrameRect[][];
}> {
  const img = await loadRawImage(filePath);
  const { w: W, h: H } = img;

  const yCuts = [0];
  for (let r = 1; r <= 3; r++) {
    const approxY = Math.round((r * H) / 4);
    const cutY = findBestHorizontalSplit(
      img,
      Math.max(0, approxY - Math.round(H * 0.08)),
      Math.min(H - 1, approxY + Math.round(H * 0.08))
    );
    yCuts.push(cutY);
  }
  yCuts.push(H);

  const colPitch = Math.floor(W / 4);
  const walkCells: FrameRect[][] = [];

  for (let r = 0; r < 4; r++) {
    const ry0 = yCuts[r];
    const ry1 = yCuts[r + 1];

    // Find per-column separator boundaries inside this row so wide sprites (e.g. horizontal swords/tails) are measured accurately
    const xSeps = [0];
    for (let c = 1; c <= 3; c++) {
      const approxX = Math.round((c * W) / 4);
      const { cutX } = findBestVerticalSplit(
        img,
        ry0,
        ry1 - 1,
        Math.max(0, approxX - Math.round(W * 0.09)),
        Math.min(W - 1, approxX + Math.round(W * 0.09))
      );
      xSeps.push(cutX);
    }
    xSeps.push(W);

    let minRelX = Infinity;
    let maxRelX = -Infinity;
    for (let c = 0; c < 4; c++) {
      const b = measureForegroundBounds(img, xSeps[c], ry0, xSeps[c + 1], ry1);
      if (!b) continue;
      minRelX = Math.min(minRelX, b.minX - c * colPitch);
      maxRelX = Math.max(maxRelX, b.maxX - c * colPitch);
    }

    const padX = 12;
    const relStart = Number.isFinite(minRelX) ? Math.max(0, minRelX - padX) : 40;
    const rawW = Number.isFinite(maxRelX)
      ? Math.min(colPitch, Math.ceil(maxRelX - relStart + padX + 1))
      : colPitch - 40;
    const cellW = Math.max(64, Math.min(colPitch, rawW));
    const cellH = Math.max(64, ry1 - ry0);

    const rowRects: FrameRect[] = [];
    for (let c = 0; c < 4; c++) {
      const x = Math.max(0, Math.min(W - cellW, c * colPitch + relStart));
      rowRects.push({ x, y: ry0, w: cellW, h: cellH });
    }
    walkCells.push(rowRects);
  }

  return { width: W, height: H, walkCells };
}

/**
 * Detects 4x2 battle rects and flags any frame touching an interior neighbor split (`isolateBattleFrames`).
 */
export async function detectBattleRects(filePath: string): Promise<{
  width: number;
  height: number;
  battleRects: FrameRect[];
  isolateBattleFrames: number[];
}> {
  const img = await loadRawImage(filePath);
  const { w: W, h: H } = img;

  const midY = findBestHorizontalSplit(img, Math.round(H * 0.4), Math.round(H * 0.6));
  const rowBounds: Array<[number, number]> = [
    [0, midY],
    [midY, H],
  ];

  const battleRects: FrameRect[] = [];
  const isolateSet = new Set<number>();

  for (let r = 0; r < 2; r++) {
    const [ry0, ry1] = rowBounds[r];
    const xCuts = [0];
    const cutIsClean = [true];
    for (let c = 1; c <= 3; c++) {
      const approxX = Math.round((c * W) / 4);
      const { cutX, hasCleanGap } = findBestVerticalSplit(
        img,
        ry0,
        ry1 - 1,
        Math.max(0, approxX - Math.round(W * 0.08)),
        Math.min(W - 1, approxX + Math.round(W * 0.08))
      );
      xCuts.push(cutX);
      cutIsClean.push(hasCleanGap);
    }
    xCuts.push(W);
    cutIsClean.push(true);

    for (let c = 0; c < 4; c++) {
      const idx = r * 4 + c;
      battleRects.push({
        x: xCuts[c],
        y: ry0,
        w: Math.max(1, xCuts[c + 1] - xCuts[c]),
        h: Math.max(1, ry1 - ry0),
      });
      if (!cutIsClean[c] || !cutIsClean[c + 1]) {
        isolateSet.add(idx);
      }
    }
  }

  return {
    width: W,
    height: H,
    battleRects,
    isolateBattleFrames: [...isolateSet].sort((a, b) => a - b),
  };
}

/**
 * Inspects a spritesheet's backdrop & bright green/lime accents to pick the safest ChromaMode:
 * - Teal backdrop -> `'lossy-teal'`
 * - Yellow-lime VFX aura / emerald interior armor (>0.25% of foreground) -> `'border-green'`
 * - Pure non-green foreground -> `'border-green-despill'`
 */
export async function detectOptimalChroma(filePath: string): Promise<ChromaMode> {
  const { data, info } = await sharp(filePath)
    .resize(680, 382, { fit: 'inside' })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const W = info.width;
  const H = info.height;
  const br = data[0];
  const bg = data[1];
  const bb = data[2];

  if (Math.abs(bg - bb) < 35 && bg > br + 35 && bb > br + 25) {
    return 'lossy-teal';
  }

  // Key out the green screen first so exterior JPEG green halo pixels are never mistaken for emerald armor
  const keyed = new Uint8ClampedArray(data);
  applyChromaKey(keyed, W, H, 'border-green');

  let fgCount = 0;
  let protectedGreenVfxCount = 0;

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      const r = keyed[i];
      const g = keyed[i + 1];
      const b = keyed[i + 2];
      const a = keyed[i + 3];
      if (a < 20) continue;

      fgCount++;
      // Bright yellow-lime lightning/plasma VFX or emerald/lime/olive green interior armor, wings & skin
      const isYellowLimeVfx = r > 140 && g > 190 && g > b + 28 && g > r + 16;
      const isGreenBodyAccent = g > r + 18 && g > b + 14 && (g >= 42 || r + g + b >= 88);
      if (isYellowLimeVfx || isGreenBodyAccent) {
        protectedGreenVfxCount++;
      }
    }
  }

  const ratio = fgCount > 0 ? protectedGreenVfxCount / fgCount : 0;
  return ratio > 0.0025 ? 'border-green' : 'border-green-despill';
}

/**
 * Encodes an image to WebP at original pixel resolution while enforcing `size <= maxBytes`.
 */
export async function encodeWebpUnderLimit(
  srcPath: string,
  dstPath: string,
  maxBytes = 950 * 1024
): Promise<{ width: number; height: number; bytes: number; quality: number }> {
  mkdirSync(dirname(dstPath), { recursive: true });
  const qualities = [88, 84, 80, 75, 68];

  for (const quality of qualities) {
    await sharp(srcPath).webp({ quality, effort: 5 }).toFile(dstPath);
    const bytes = statSync(dstPath).size;
    if (bytes <= maxBytes || quality === qualities[qualities.length - 1]) {
      const meta = await sharp(dstPath).metadata();
      return {
        width: meta.width ?? 0,
        height: meta.height ?? 0,
        bytes,
        quality,
      };
    }
  }

  throw new Error(`Failed to encode WebP for ${srcPath}`);
}

/**
 * Renders a visual checkerboard QA contact sheet showing Icon + Idle(S/W/N/E) + Walk(0) + Battle(0/4/5)
 * so the user can visually verify slicing bounds without launching a browser.
 */
export async function renderPreviewStrip(
  spec: SheetCharacterSpec,
  publicRoot: string,
  outPngPath: string
): Promise<void> {
  mkdirSync(dirname(outPngPath), { recursive: true });
  const relBase = spec.assetBase.replace(/^\//, '');
  const idlePath = `${publicRoot}/${relBase}/${spec.files.idle}`;
  const walkPath = `${publicRoot}/${relBase}/${spec.files.walk}`;
  const battlePath = `${publicRoot}/${relBase}/${spec.files.battle}`;

  const tileSize = 112;
  const cols = 6;
  const rows = 2;
  const canvasW = cols * tileSize;
  const canvasH = rows * tileSize;

  // Dark purple backdrop mirroring Dark Castle courtyard so any green halo shows immediately
  const bgSvg = `<svg width="${canvasW}" height="${canvasH}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${canvasW}" height="${canvasH}" fill="#1e1b4b"/>
    <g stroke="#312e81" stroke-width="1" fill="none">
      ${Array.from({ length: cols * rows }, (_, i) => {
        const cx = (i % cols) * tileSize;
        const cy = Math.floor(i / cols) * tileSize;
        return `<rect x="${cx + 1}" y="${cy + 1}" width="${tileSize - 2}" height="${tileSize - 2}" rx="6"/>`;
      }).join('')}
    </g>
  </svg>`;

  const sampleList: Array<{ file: string; rect: FrameRect; chroma: ChromaMode }> = [
    { file: idlePath, rect: spec.iconRect, chroma: spec.chroma.icon },
    { file: idlePath, rect: spec.idleRects.S, chroma: spec.chroma.idle },
    { file: idlePath, rect: spec.idleRects.W, chroma: spec.chroma.idle },
    { file: idlePath, rect: spec.idleRects.N, chroma: spec.chroma.idle },
    { file: idlePath, rect: spec.idleRects.E, chroma: spec.chroma.idle },
    { file: walkPath, rect: spec.walkCells[0][1] ?? spec.walkCells[0][0], chroma: spec.chroma.walk },
    { file: walkPath, rect: spec.walkCells[1][1] ?? spec.walkCells[1][0], chroma: spec.chroma.walk },
    { file: walkPath, rect: spec.walkCells[3][1] ?? spec.walkCells[3][0], chroma: spec.chroma.walk },
    { file: battlePath, rect: spec.battleRects[0], chroma: spec.chroma.battle },
    { file: battlePath, rect: spec.battleRects[3], chroma: spec.chroma.battle },
    { file: battlePath, rect: spec.battleRects[4], chroma: spec.chroma.battle },
    { file: battlePath, rect: spec.battleRects[5], chroma: spec.chroma.battle },
  ];

  const composites: OverlayOptions[] = [];
  for (let i = 0; i < sampleList.length; i++) {
    const { file, rect, chroma } = sampleList[i];
    const { data: cellData, info } = await sharp(file)
      .extract({ left: rect.x, top: rect.y, width: rect.w, height: rect.h })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const keyed = new Uint8ClampedArray(cellData);
    applyChromaKey(keyed, info.width, info.height, chroma);
    const thumb = await sharp(Buffer.from(keyed), {
      raw: { width: info.width, height: info.height, channels: 4 },
    })
      .resize(tileSize - 12, tileSize - 12, {
        fit: 'contain',
        background: { r: 30, g: 27, b: 75, alpha: 0 },
      })
      .png()
      .toBuffer();
    composites.push({
      input: thumb,
      left: (i % cols) * tileSize + 6,
      top: Math.floor(i / cols) * tileSize + 6,
    });
  }

  await sharp(Buffer.from(bgSvg)).composite(composites).png().toFile(outPngPath);
}
