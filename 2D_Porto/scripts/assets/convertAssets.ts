import {
  existsSync,
  readdirSync,
  readFileSync,
  renameSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { extname, join, resolve } from 'node:path';
import type { SheetCharacterMeta, SheetCharacterSpec } from '../../src/characters/shared/sheetCharacterRuntime';
import type { ChromaMode, Direction8, FrameRect } from '../../src/characters/shared/types';
import { DIGIMON_CATALOG } from '../../src/engine/digimonCatalog';
import {
  classifyThreeSheets,
  classifyTwoSheets,
  detectBattleRects,
  detectIconRectFromFrame,
  detectIdleRectsAndIcon,
  detectOptimalChroma,
  detectWalkCells,
  encodeWebpUnderLimit,
  loadListNameMap,
  normalizeNameKey,
  renderPreviewStrip,
  resolveFolderId,
  type ListNameEntry,
} from './sheetAnalyzer';

const ROOT = resolve(import.meta.dirname, '../..');
const UPDATE_DIR = resolve(ROOT, 'raw_assets/Update');
const ROSTER_DIR = resolve(ROOT, 'src/characters/roster');
const PUBLIC_ROOT = resolve(ROOT, 'public');
const PUBLIC_CHARS_DIR = resolve(PUBLIC_ROOT, 'assets/characters');
const PUBLIC_HD_DIR = resolve(PUBLIC_ROOT, 'assets/Digimon_HD');
const MANIFEST_PATH = resolve(ROOT, 'src/characters/manifest/digimonManifest.json');
const LIST_NAME_MD = resolve(UPDATE_DIR, 'ListName.MD');
const PREVIEW_DIR = resolve(ROOT, 'scratch/asset-previews');

interface CliOptions {
  targets: string[];
  all: boolean;
  limit: number | null;
  dryRun: boolean;
  force: boolean;
  overrideManual: boolean;
  allowPartial: boolean;
  normalizeNames: boolean;
  preview: boolean;
  chromaOverride: ChromaMode | null;
  idleOrderOverride: 'N-top-cw' | 'S-top-cw' | 'N-top-ccw' | 'S-top-ccw' | null;
  swapId: string | null;
  help: boolean;
}

const VALID_CHROMA_MODES: ReadonlySet<string> = new Set([
  'flat-green',
  'border-green',
  'border-green-despill',
  'lossy-green',
  'lossy-green-warm',
  'lossy-teal',
  'ds-teal-mint',
]);

function parseArgs(argv: string[]): CliOptions {
  const opts: CliOptions = {
    targets: [],
    all: false,
    limit: null,
    dryRun: false,
    force: false,
    overrideManual: false,
    allowPartial: false,
    normalizeNames: false,
    preview: false,
    chromaOverride: null,
    idleOrderOverride: null,
    swapId: null,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--all') opts.all = true;
    else if (arg === '--dry-run') opts.dryRun = true;
    else if (arg === '--force') opts.force = true;
    else if (arg === '--override-manual') opts.overrideManual = true;
    else if (arg === '--allow-partial') opts.allowPartial = true;
    else if (arg === '--normalize-names') opts.normalizeNames = true;
    else if (arg === '--preview') opts.preview = true;
    else if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--limit' && argv[i + 1]) {
      const n = Number(argv[++i]);
      if (Number.isFinite(n) && n > 0) opts.limit = Math.floor(n);
    } else if (arg === '--chroma' && argv[i + 1]) {
      const mode = argv[++i];
      if (!VALID_CHROMA_MODES.has(mode)) {
        throw new Error(`Invalid --chroma mode "${mode}".`);
      }
      opts.chromaOverride = mode as ChromaMode;
    } else if (arg === '--idle-order' && argv[i + 1]) {
      const order = argv[++i];
      if (order !== 'N-top-cw' && order !== 'S-top-cw' && order !== 'N-top-ccw' && order !== 'S-top-ccw') {
        throw new Error(`Invalid --idle-order "${order}".`);
      }
      opts.idleOrderOverride = order;
    } else if (arg === '--swap-idle-battle' && argv[i + 1]) {
      opts.swapId = argv[++i];
    } else if (!arg.startsWith('-')) {
      opts.targets.push(arg);
    }
  }

  return opts;
}

function printHelp() {
  console.log(`
Zulfan Town — Digimon 3-Sheet Asset Converter

Penggunaan:
  npm run assets:convert -- <NamaFolder...> [opsi]
  npm run assets:convert -- --all [--limit 10] [--preview] [--normalize-names]

Opsi:
  --all                    Konversi semua folder 3-gambar di Update/ yang belum terkonversi
  --limit <N>              Batasi maksimal N karakter per eksekusi
  --dry-run                Simulasi & audit tanpa menulis WebP, menghapus PNG, atau ubah manifest
  --force                  Konversi ulang karakter yang sudah ada di digimonManifest.json
  --override-manual        Izinkan konversi target yang sudah punya modul manual di src/characters/roster/
  --allow-partial          Izinkan --all mengikutsertakan folder 2-sheet (idle+walk / walk+battle)
  --normalize-names        Rename file sumber di Update/<Folder>/ menjadi Idle.*, Walk-Cycle.*, Battle.*
  --preview                Simpan PNG pratinjau hasil deteksi ke scratch/asset-previews/<id>.png
  --chroma <mode>          Paksa ChromaMode (border-green, border-green-despill, lossy-green-warm, dll.)
  --swap-idle-battle <id>  Tukar idle.webp <-> battle.webp untuk entri manifest & deteksi ulang rect
  --help, -h               Tampilkan bantuan ini
`);
}

function getManualModuleIds(): Set<string> {
  const ids = new Set<string>();
  if (!existsSync(ROSTER_DIR)) return ids;
  for (const d of readdirSync(ROSTER_DIR, { withFileTypes: true })) {
    if (!d.isDirectory() || d.name.startsWith('_')) continue;
    ids.add(d.name);
  }
  return ids;
}

function loadManifest(): SheetCharacterSpec[] {
  if (!existsSync(MANIFEST_PATH)) return [];
  return JSON.parse(readFileSync(MANIFEST_PATH, 'utf8')) as SheetCharacterSpec[];
}

function saveManifest(specs: SheetCharacterSpec[]) {
  const sorted = [...specs].sort((a, b) => a.meta.id.localeCompare(b.meta.id));
  writeFileSync(MANIFEST_PATH, JSON.stringify(sorted, null, 2) + '\n', 'utf8');
}

function resolveMetadata(
  folderName: string,
  id: string,
  listMap: Map<string, ListNameEntry>
): {
  meta: SheetCharacterMeta;
  mountPosture: 'saddle' | 'shoulder' | 'pillion';
  rideClass: 'sky' | 'surf' | 'charge';
} {
  // 1. Existing DIGIMON_CATALOG entry (e.g. legacy HD Digimon being upgraded)
  const existing = DIGIMON_CATALOG.find((d) => d.id === id);
  if (existing) {
    const lowerText = `${existing.name} ${existing.title} ${existing.lore}`.toLowerCase();
    const isPillion =
      id === 'craniamon_enbarrmon' || /mounted atop|cavalry|pillion/i.test(lowerText);
    const isSaddle = /dragon|wyrm|dramon|beast|wolf|hound|steed|horse|dino|locomon/i.test(lowerText);
    const isWinged = /wing|fly|sky|aerial|soar|jet/i.test(lowerText);
    return {
      meta: {
        id: existing.id,
        name: existing.name,
        title: existing.title,
        tier: existing.tier,
        iconEmoji: existing.iconEmoji,
        stage: existing.stage,
        attribute: existing.attribute,
        elementZone: existing.elementZone,
        signatureMove: existing.signatureMove,
        lore: existing.lore,
        credit: `${existing.name} 3-Sheet 8-Directional Character Set`,
        overworldTargetHeight: existing.overworldTargetHeight ?? 36,
      },
      mountPosture: isPillion ? 'pillion' : isSaddle ? 'saddle' : 'shoulder',
      rideClass: isWinged ? 'sky' : 'charge',
    };
  }

  // 2. ListName.MD metadata lookup
  const listEntry = listMap.get(normalizeNameKey(folderName)) ?? listMap.get(normalizeNameKey(id));
  if (listEntry) {
    return {
      meta: {
        ...listEntry.inferredMeta,
        id,
        credit: `${listEntry.name} 3-Sheet 8-Directional Character Set`,
      },
      mountPosture: listEntry.mountPosture,
      rideClass: listEntry.rideClass,
    };
  }

  // 3. Fallback metadata for unlisted custom folders
  const displayName = folderName.trim();
  return {
    meta: {
      id,
      name: displayName,
      title: `${displayName}, Digital Vanguard`,
      tier: 3,
      iconEmoji: '⚡',
      stage: 'Mega',
      attribute: 'Data',
      elementZone: 'plaza',
      signatureMove: `${displayName} Overdrive`,
      lore: `An 8-directional warrior Digimon integrated cleanly into the Zulfan Town digital plaza.`,
      credit: `${displayName} 3-Sheet 8-Directional Character Set`,
      overworldTargetHeight: 36,
    },
    mountPosture: 'shoulder',
    rideClass: 'charge',
  };
}

async function handleSwapIdleBattle(id: string, opts: CliOptions) {
  const manifest = loadManifest();
  const idx = manifest.findIndex((s) => s.meta.id === id);
  if (idx < 0) {
    throw new Error(`Character "${id}" not found in digimonManifest.json.`);
  }
  const spec = manifest[idx];
  const relDir = spec.assetBase.replace(/^\//, '');
  const idlePath = join(PUBLIC_ROOT, relDir, spec.files.idle);
  const battlePath = join(PUBLIC_ROOT, relDir, spec.files.battle);
  const walkPath = join(PUBLIC_ROOT, relDir, spec.files.walk);
  if (!existsSync(idlePath) || !existsSync(battlePath)) {
    throw new Error(`Missing idle/battle WebP sheets under ${relDir}`);
  }

  console.log(`Swapping idle <-> battle for ${id} (dryRun=${opts.dryRun})...`);
  if (!opts.dryRun) {
    const tmpPath = join(PUBLIC_ROOT, relDir, '__swap_tmp.webp');
    renameSync(idlePath, tmpPath);
    renameSync(battlePath, idlePath);
    renameSync(tmpPath, battlePath);

    const idleDet = await detectIdleRectsAndIcon(idlePath, 'N-top-cw');
    const batDet = await detectBattleRects(battlePath);
    const [idleChroma, walkChroma, battleChroma] = await Promise.all([
      detectOptimalChroma(idlePath),
      detectOptimalChroma(walkPath),
      detectOptimalChroma(battlePath),
    ]);

    manifest[idx] = {
      ...spec,
      dimensions: {
        idle: { w: idleDet.width, h: idleDet.height },
        walk: spec.dimensions.walk,
        battle: { w: batDet.width, h: batDet.height },
      },
      chroma: {
        idle: opts.chromaOverride ?? idleChroma,
        walk: opts.chromaOverride ?? walkChroma,
        battle: opts.chromaOverride ?? battleChroma,
        icon: opts.chromaOverride ?? idleChroma,
      },
      idleRects: idleDet.idleRects,
      iconRect: idleDet.iconRect,
      battleRects: batDet.battleRects,
      isolateBattleFrames: batDet.isolateBattleFrames.length > 0 ? batDet.isolateBattleFrames : undefined,
    };
    saveManifest(manifest);

    if (opts.preview) {
      const previewFile = join(PREVIEW_DIR, `${id}.png`);
      await renderPreviewStrip(manifest[idx], PUBLIC_ROOT, previewFile);
      console.log(`  Preview saved: scratch/asset-previews/${id}.png`);
    }
  }
  console.log(`✅ Swapped idle <-> battle for "${id}".`);
}

function normalizeRawSourceNames(
  folderDir: string,
  cls: { idle?: string | null; walk?: string | null; battle?: string | null }
) {
  const renames: Array<[string, string]> = [];
  if (cls.idle) renames.push([cls.idle, `Idle${extname(cls.idle).toLowerCase()}`]);
  if (cls.walk) renames.push([cls.walk, `Walk-Cycle${extname(cls.walk).toLowerCase()}`]);
  if (cls.battle) renames.push([cls.battle, `Battle${extname(cls.battle).toLowerCase()}`]);
  for (const [src, dstName] of renames) {
    const dst = join(folderDir, dstName);
    if (src === dst) continue;
    if (existsSync(dst)) continue;
    renameSync(src, dst);
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }

  if (opts.swapId) {
    await handleSwapIdleBattle(opts.swapId, opts);
    return;
  }

  if (!existsSync(UPDATE_DIR)) {
    console.error(`Update directory not found: ${UPDATE_DIR}`);
    process.exit(1);
  }

  const manualIds = getManualModuleIds();
  const manifest = loadManifest();
  const manifestMap = new Map(manifest.map((s) => [s.meta.id, s]));
  const listMap = loadListNameMap(LIST_NAME_MD);

  const allFolders = readdirSync(UPDATE_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort((a, b) => a.localeCompare(b));

  let selectedFolders: string[] = [];

  if (opts.targets.length > 0) {
    for (const target of opts.targets) {
      const targetNorm = normalizeNameKey(target);
      const hit = allFolders.find(
        (f) => f.toLowerCase() === target.toLowerCase() || resolveFolderId(f) === target.toLowerCase() || normalizeNameKey(f) === targetNorm
      );
      if (!hit) {
        console.error(`❌ Folder "${target}" not found inside raw_assets/Update/`);
        process.exit(1);
      }
      selectedFolders.push(hit);
    }
  } else if (opts.all) {
    selectedFolders = allFolders.filter((f) => {
      const id = resolveFolderId(f);
      if (manualIds.has(id) && !opts.overrideManual) return false;
      if (!opts.force && manifestMap.has(id)) return false;
      const imgs = readdirSync(join(UPDATE_DIR, f)).filter((x) => /\.(jpe?g|png|webp)$/i.test(x));
      return imgs.length === 3 || (opts.allowPartial && imgs.length === 2);
    });
  } else {
    printHelp();
    return;
  }

  if (opts.limit !== null) {
    selectedFolders = selectedFolders.slice(0, opts.limit);
  }

  if (selectedFolders.length === 0) {
    console.log('ℹ️  Tidak ada folder siap konversi yang cocok dengan kriteria.');
    return;
  }

  console.log(
    `\n🚀 Memproses ${selectedFolders.length} karakter${opts.dryRun ? ' [DRY-RUN]' : ''}...\n`
  );

  let convertedCount = 0;
  let warningCount = 0;
  let removedHdCount = 0;

  for (const folderName of selectedFolders) {
    const id = resolveFolderId(folderName);
    if (manualIds.has(id) && !opts.overrideManual) {
      console.log(`⏭️  ${folderName} (${id}): sudah memiliki modul manual src/characters/roster/${id}/ — dilewati.`);
      continue;
    }

    const folderDir = join(UPDATE_DIR, folderName);
    const imgFiles = readdirSync(folderDir)
      .filter((x) => /\.(jpe?g|png|webp)$/i.test(x))
      .map((x) => join(folderDir, x));

    const acceptTwo = imgFiles.length === 2 && (opts.targets.length > 0 || opts.allowPartial);
    if (imgFiles.length !== 3 && !acceptTwo) {
      console.log(
        `⚠️  ${folderName} (${id}): ditemukan ${imgFiles.length} gambar (butuh tepat 3 sheet, atau 2 sheet eksplisit) — dilewati.`
      );
      warningCount++;
      continue;
    }

    if (imgFiles.length === 2) {
      const cls2 = await classifyTwoSheets(imgFiles);
      const metaInfo = resolveMetadata(folderName, id, listMap);
      const assetBase = `/assets/characters/${id}`;

      let spec: SheetCharacterSpec;
      let labelMode = '';
      let rawRenameSpec: { idle?: string | null; walk?: string | null; battle?: string | null };
      let encodePairs: Array<{ src: string; dst: string }> = [];

      if (cls2.mode === 'walk-battle') {
        const [walkDet, batDet, walkChroma, battleChroma] = await Promise.all([
          detectWalkCells(cls2.walk),
          detectBattleRects(cls2.battle!),
          detectOptimalChroma(cls2.walk),
          detectOptimalChroma(cls2.battle!),
        ]);
        const iconRect = await detectIconRectFromFrame(cls2.walk, walkDet.walkCells[0][0]);
        const idleRects: Record<Direction8, FrameRect> = {
          S: walkDet.walkCells[0][0],
          SW: walkDet.walkCells[1][0],
          W: walkDet.walkCells[1][0],
          NW: walkDet.walkCells[1][0],
          N: walkDet.walkCells[2][0],
          NE: walkDet.walkCells[3][0],
          E: walkDet.walkCells[3][0],
          SE: walkDet.walkCells[3][0],
        };
        const effWalkChroma = opts.chromaOverride ?? walkChroma;
        const effBatChroma = opts.chromaOverride ?? battleChroma;

        spec = {
          meta: {
            ...metaInfo.meta,
            credit: `${metaInfo.meta.name} 2-Sheet (Walk + Battle) Character Set`,
          },
          assetBase,
          files: {
            idle: 'walk-cycle.webp',
            walk: 'walk-cycle.webp',
            battle: 'battle.webp',
          },
          dimensions: {
            idle: { w: walkDet.width, h: walkDet.height },
            walk: { w: walkDet.width, h: walkDet.height },
            battle: { w: batDet.width, h: batDet.height },
          },
          chroma: {
            idle: effWalkChroma,
            walk: effWalkChroma,
            battle: effBatChroma,
            icon: effWalkChroma,
          },
          idleRects,
          iconRect,
          walkCells: walkDet.walkCells,
          battleRects: batDet.battleRects,
          ...(batDet.isolateBattleFrames.length > 0
            ? { isolateBattleFrames: batDet.isolateBattleFrames }
            : {}),
          mountPosture: metaInfo.mountPosture,
          rideClass: metaInfo.rideClass,
        };
        labelMode = `2s:walk-battle (conf=${cls2.confidence})`;
        rawRenameSpec = { walk: cls2.walk, battle: cls2.battle };
        const outDir = join(PUBLIC_CHARS_DIR, id);
        encodePairs = [
          { src: cls2.walk, dst: join(outDir, 'walk-cycle.webp') },
          { src: cls2.battle!, dst: join(outDir, 'battle.webp') },
        ];
      } else {
        const effectiveIdleOrder = opts.idleOrderOverride ?? cls2.idleOrder ?? 'N-top-cw';
        const [idleDet, walkDet, idleChroma, walkChroma] = await Promise.all([
          detectIdleRectsAndIcon(cls2.idle!, effectiveIdleOrder),
          detectWalkCells(cls2.walk),
          detectOptimalChroma(cls2.idle!),
          detectOptimalChroma(cls2.walk),
        ]);
        const r = idleDet.idleRects;
        const battleRects: FrameRect[] = [r.SE, r.E, r.NE, r.E, r.SE, r.E, r.S, r.SW];
        const effIdleChroma = opts.chromaOverride ?? idleChroma;
        const effWalkChroma = opts.chromaOverride ?? walkChroma;

        spec = {
          meta: {
            ...metaInfo.meta,
            credit: `${metaInfo.meta.name} 2-Sheet (Idle + Walk) Character Set`,
          },
          assetBase,
          files: {
            idle: 'idle.webp',
            walk: 'walk-cycle.webp',
            battle: 'idle.webp',
          },
          dimensions: {
            idle: { w: idleDet.width, h: idleDet.height },
            walk: { w: walkDet.width, h: walkDet.height },
            battle: { w: idleDet.width, h: idleDet.height },
          },
          chroma: {
            idle: effIdleChroma,
            walk: effWalkChroma,
            battle: effIdleChroma,
            icon: effIdleChroma,
          },
          idleRects: idleDet.idleRects,
          iconRect: idleDet.iconRect,
          walkCells: walkDet.walkCells,
          battleRects,
          mountPosture: metaInfo.mountPosture,
          rideClass: metaInfo.rideClass,
        };
        labelMode = `2s:idle-walk ${effectiveIdleOrder} (conf=${cls2.confidence})`;
        rawRenameSpec = { idle: cls2.idle, walk: cls2.walk };
        const outDir = join(PUBLIC_CHARS_DIR, id);
        encodePairs = [
          { src: cls2.idle!, dst: join(outDir, 'idle.webp') },
          { src: cls2.walk, dst: join(outDir, 'walk-cycle.webp') },
        ];
      }

      const isoTag =
        spec.isolateBattleFrames && spec.isolateBattleFrames.length > 0
          ? ` | iso=[${spec.isolateBattleFrames.join(',')}]`
          : '';

      if (opts.dryRun) {
        console.log(
          `[DRY] ${folderName.padEnd(26)} -> ${id.padEnd(20)} | ${labelMode} | chroma=${spec.chroma.battle}${isoTag}`
        );
        convertedCount++;
        continue;
      }

      const encoded = await Promise.all(
        encodePairs.map((pair) => encodeWebpUnderLimit(pair.src, pair.dst))
      );

      if (opts.normalizeNames) {
        normalizeRawSourceNames(folderDir, rawRenameSpec);
      }

      const legacyPng = join(PUBLIC_HD_DIR, `${id}.png`);
      let removedNote = '';
      if (existsSync(legacyPng)) {
        unlinkSync(legacyPng);
        removedHdCount++;
        removedNote = ' | -Digimon_HD.png';
      }

      manifestMap.set(id, spec);

      if (opts.preview) {
        await renderPreviewStrip(spec, PUBLIC_ROOT, join(PREVIEW_DIR, `${id}.png`));
      }

      const sizeSummary = encoded.map((e) => `${Math.round(e.bytes / 1024)}`).join('/') + ' KB';
      console.log(
        `✅ ${folderName.padEnd(24)} -> ${id.padEnd(18)} | ${labelMode} (${sizeSummary}) | ${spec.chroma.battle}${isoTag}${removedNote}`
      );
      convertedCount++;
      continue;
    }

    const cls = await classifyThreeSheets(imgFiles);
    const effectiveIdleOrder = opts.idleOrderOverride ?? cls.idleOrder;
    const [idleDet, walkDet, batDet, idleChroma, walkChroma, battleChroma] = await Promise.all([
      detectIdleRectsAndIcon(cls.idle, effectiveIdleOrder),
      detectWalkCells(cls.walk),
      detectBattleRects(cls.battle),
      detectOptimalChroma(cls.idle),
      detectOptimalChroma(cls.walk),
      detectOptimalChroma(cls.battle),
    ]);

    const metaInfo = resolveMetadata(folderName, id, listMap);
    const assetBase = `/assets/characters/${id}`;

    const spec: SheetCharacterSpec = {
      meta: metaInfo.meta,
      assetBase,
      files: {
        idle: 'idle.webp',
        walk: 'walk-cycle.webp',
        battle: 'battle.webp',
      },
      dimensions: {
        idle: { w: idleDet.width, h: idleDet.height },
        walk: { w: walkDet.width, h: walkDet.height },
        battle: { w: batDet.width, h: batDet.height },
      },
      chroma: {
        idle: opts.chromaOverride ?? idleChroma,
        walk: opts.chromaOverride ?? walkChroma,
        battle: opts.chromaOverride ?? battleChroma,
        icon: opts.chromaOverride ?? idleChroma,
      },
      idleRects: idleDet.idleRects,
      iconRect: idleDet.iconRect,
      walkCells: walkDet.walkCells,
      battleRects: batDet.battleRects,
      ...(batDet.isolateBattleFrames.length > 0
        ? { isolateBattleFrames: batDet.isolateBattleFrames }
        : {}),
      mountPosture: metaInfo.mountPosture,
      rideClass: metaInfo.rideClass,
    };

    const flagTag = cls.lowConfidence ? ' ⚠️ LOW-CONF' : '';
    const isoTag =
      batDet.isolateBattleFrames.length > 0
        ? ` | iso=[${batDet.isolateBattleFrames.join(',')}]`
        : '';

    if (opts.dryRun) {
      console.log(
        `[DRY] ${folderName.padEnd(26)} -> ${id.padEnd(20)} | ${cls.method}:${cls.idleOrder} (conf=${cls.confidence})${flagTag} | chroma=${spec.chroma.battle} | walk=${walkDet.width}x${walkDet.height}${isoTag}`
      );
      if (cls.lowConfidence) warningCount++;
      convertedCount++;
      continue;
    }

    const outDir = join(PUBLIC_CHARS_DIR, id);
    const [rIdle, rWalk, rBat] = await Promise.all([
      encodeWebpUnderLimit(cls.idle, join(outDir, 'idle.webp')),
      encodeWebpUnderLimit(cls.walk, join(outDir, 'walk-cycle.webp')),
      encodeWebpUnderLimit(cls.battle, join(outDir, 'battle.webp')),
    ]);

    if (opts.normalizeNames) {
      normalizeRawSourceNames(folderDir, cls);
    }

    // Remove superseded legacy Digimon_HD PNG if present
    const legacyPng = join(PUBLIC_HD_DIR, `${id}.png`);
    let removedNote = '';
    if (existsSync(legacyPng)) {
      unlinkSync(legacyPng);
      removedHdCount++;
      removedNote = ' | -Digimon_HD.png';
    }

    manifestMap.set(id, spec);

    if (opts.preview) {
      await renderPreviewStrip(spec, PUBLIC_ROOT, join(PREVIEW_DIR, `${id}.png`));
    }

    const sizeSummary = `${Math.round(rIdle.bytes / 1024)}/${Math.round(rWalk.bytes / 1024)}/${Math.round(rBat.bytes / 1024)} KB`;
    console.log(
      `✅ ${folderName.padEnd(24)} -> ${id.padEnd(18)} | ${effectiveIdleOrder.padEnd(9)} (${sizeSummary}) | ${spec.chroma.battle}${isoTag}${removedNote}${flagTag}`
    );
    if (cls.lowConfidence) warningCount++;
    convertedCount++;
  }

  if (!opts.dryRun && convertedCount > 0) {
    saveManifest([...manifestMap.values()]);
    console.log(`\n📦 Manifest tersimpan (${manifestMap.size} total entri di digimonManifest.json).`);
  }

  console.log(
    `\nRingkasan: ${convertedCount} diproses${opts.dryRun ? ' (dry-run)' : ''}, ${warningCount} peringatan, ${removedHdCount} PNG Digimon_HD lama dibersihkan.`
  );
}

main().catch((err) => {
  console.error('❌ Konversi gagal:', err);
  process.exit(1);
});
