import { existsSync, readdirSync, renameSync, rmSync, statSync, unlinkSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import type { SheetCharacterSpec } from '../../src/characters/shared/sheetCharacterRuntime';
import { DIGIMON_CATALOG } from '../../src/engine/digimonCatalog';
import {
  classifyThreeSheets,
  encodeWebpUnderLimit,
  loadListNameMap,
  resolveFolderId,
  sha256File,
} from './sheetAnalyzer';
import { readFileSync } from 'node:fs';

const ROOT = resolve(import.meta.dirname, '../..');
const UPDATE_DIR = resolve(ROOT, 'raw_assets/Update');
const ROSTER_DIR = resolve(ROOT, 'src/characters/roster');
const PUBLIC_ROOT = resolve(ROOT, 'public');
const PUBLIC_ASSETS_DIR = resolve(PUBLIC_ROOT, 'assets');
const PUBLIC_CHARS_DIR = resolve(PUBLIC_ASSETS_DIR, 'characters');
const PUBLIC_HD_DIR = resolve(PUBLIC_ASSETS_DIR, 'Digimon_HD');
const MANIFEST_PATH = resolve(ROOT, 'src/characters/manifest/digimonManifest.json');
const LIST_NAME_MD = resolve(UPDATE_DIR, 'ListName.MD');

interface CleanOptions {
  clean: boolean;
  apply: boolean;
  recompress: boolean;
  normalizeRaw: boolean;
  pruneConvertedRaw: boolean;
  help: boolean;
}

function parseArgs(argv: string[]): CleanOptions {
  return {
    clean: argv.includes('--clean'),
    apply: argv.includes('--apply'),
    recompress: argv.includes('--recompress'),
    normalizeRaw: argv.includes('--normalize-raw'),
    pruneConvertedRaw: argv.includes('--prune-converted-raw'),
    help: argv.includes('--help') || argv.includes('-h'),
  };
}

function printHelp() {
  console.log(`
Zulfan Town — Asset Audit & Safe Cleanup CLI

Penggunaan:
  npm run assets:audit
  npm run assets:clean -- [--apply] [--recompress] [--normalize-raw] [--prune-converted-raw]

Opsi:
  --clean                Masuk mode pembersihan (default DRY-RUN — aman tanpa ubah file)
  --apply                Eksekusi pembersihan yang direncanakan secara nyata ke disk
  --recompress           Kompres ulang *.webp di public/assets/characters/ yang > 950 KB
  --normalize-raw        Rename Gemini_Generated_Image_* di Update/ (khusus 3-sheet) ke Idle/Walk-Cycle/Battle
  --prune-converted-raw  [OPT-IN] Hapus file mentah di Update/<Folder>/ bagi karakter yang ke-3 WebP-nya sudah lengkap
  --help, -h             Tampilkan bantuan ini
`);
}

function dirBytes(dir: string): number {
  if (!existsSync(dir)) return 0;
  let total = 0;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) total += dirBytes(p);
    else total += statSync(p).size;
  }
  return total;
}

function collectOversizedImages(dir: string, thresholdBytes = 1024 * 1024): Array<{ rel: string; kb: number }> {
  if (!existsSync(dir)) return [];
  const hits: Array<{ rel: string; kb: number }> = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) {
      hits.push(...collectOversizedImages(p, thresholdBytes));
    } else if (/\.(png|jpe?g|webp|gif|svg)$/i.test(e.name)) {
      const sz = statSync(p).size;
      if (sz > thresholdBytes) {
        hits.push({ rel: p.slice(PUBLIC_ROOT.length + 1).replace(/\\/g, '/'), kb: Math.round(sz / 1024) });
      }
    }
  }
  return hits;
}

function findDuplicateGroups(files: string[]): Array<{ hash: string; keep: string; remove: string[] }> {
  const byHash = new Map<string, string[]>();
  for (const f of files) {
    const h = sha256File(f);
    const list = byHash.get(h);
    if (list) list.push(f);
    else byHash.set(h, [f]);
  }
  const rankName = (p: string) => {
    const base = p.split(/[\\/]/).pop() ?? '';
    if (/^(idle|walk-cycle|flying-cycle|battle)\./i.test(base)) return 0;
    if (!/^Gemini_Generated_Image_/i.test(base)) return 1;
    return 2;
  };
  const dups: Array<{ hash: string; keep: string; remove: string[] }> = [];
  for (const [hash, group] of byHash.entries()) {
    if (group.length <= 1) continue;
    group.sort((a, b) => rankName(a) - rankName(b) || a.localeCompare(b));
    dups.push({ hash, keep: group[0], remove: group.slice(1) });
  }
  return dups;
}

function hasAllThreeWebps(id: string): boolean {
  const dir = join(PUBLIC_CHARS_DIR, id);
  if (!existsSync(dir)) return false;
  const hasIdle = existsSync(join(dir, 'idle.webp'));
  const hasWalk = existsSync(join(dir, 'walk-cycle.webp')) || existsSync(join(dir, 'flying-cycle.webp'));
  const hasBattle = existsSync(join(dir, 'battle.webp'));
  return hasIdle && hasWalk && hasBattle;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }

  const manualIds = new Set(
    existsSync(ROSTER_DIR)
      ? readdirSync(ROSTER_DIR, { withFileTypes: true })
          .filter((d) => d.isDirectory() && !d.name.startsWith('_'))
          .map((d) => d.name)
      : []
  );

  const manifestSpecs: SheetCharacterSpec[] = existsSync(MANIFEST_PATH)
    ? (JSON.parse(readFileSync(MANIFEST_PATH, 'utf8')) as SheetCharacterSpec[])
    : [];
  const manifestIds = new Set(manifestSpecs.map((s) => s.meta.id));
  const partialManifestEntries = manifestSpecs
    .filter((s) => s.files.idle === s.files.walk || s.files.battle === s.files.idle)
    .map((s) => ({
      id: s.meta.id,
      missing: s.files.idle === s.files.walk ? 'tanpa idle' : 'tanpa battle',
    }));
  const allConvertedIds = new Set([...manualIds, ...manifestIds]);

  const listMap = loadListNameMap(LIST_NAME_MD);
  const catalogIds = new Set(DIGIMON_CATALOG.map((d) => d.id));

  // 1. Audit Update/ folders
  const manualFolders: string[] = [];
  const manifestFolders: string[] = [];
  const readyFolders: string[] = [];
  const incompleteFolders: Array<{ folder: string; count: number; id: string }> = [];
  const extraFolders: Array<{ folder: string; count: number; id: string; dups: string[] }> = [];
  const emptyFolders: string[] = [];
  const rawDuplicates: Array<{ folder: string; keep: string; remove: string[] }> = [];
  const threeSheetUnnormalized: string[] = [];
  const prunableRawFolders: Array<{ folder: string; id: string; files: string[]; bytes: number }> = [];

  if (existsSync(UPDATE_DIR)) {
    const folders = readdirSync(UPDATE_DIR, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort((a, b) => a.localeCompare(b));

    for (const folder of folders) {
      const id = resolveFolderId(folder);
      const fullDir = join(UPDATE_DIR, folder);
      const imgs = readdirSync(fullDir)
        .filter((x) => /\.(jpe?g|png|webp)$/i.test(x))
        .map((x) => join(fullDir, x));

      const dupGroups = findDuplicateGroups(imgs);
      for (const dg of dupGroups) {
        rawDuplicates.push({ folder, keep: dg.keep, remove: dg.remove });
      }

      if (manualIds.has(id)) {
        manualFolders.push(folder);
        if (imgs.length > 0 && hasAllThreeWebps(id)) {
          const bytes = imgs.reduce((acc, f) => acc + statSync(f).size, 0);
          prunableRawFolders.push({ folder, id, files: imgs, bytes });
        }
        continue;
      }

      if (manifestIds.has(id)) {
        manifestFolders.push(folder);
        if (imgs.length > 0 && hasAllThreeWebps(id)) {
          const bytes = imgs.reduce((acc, f) => acc + statSync(f).size, 0);
          prunableRawFolders.push({ folder, id, files: imgs, bytes });
        }
        continue;
      }

      if (imgs.length === 0) {
        emptyFolders.push(folder);
      } else if (imgs.length === 3) {
        readyFolders.push(folder);
        const hasClean = imgs.some((p) => /^idle\./i.test(p.split(/[\\/]/).pop() ?? ''));
        if (!hasClean) threeSheetUnnormalized.push(folder);
      } else if (imgs.length < 3) {
        incompleteFolders.push({ folder, count: imgs.length, id });
      } else {
        const dupFiles = dupGroups.flatMap((d) => d.remove);
        extraFolders.push({ folder, count: imgs.length, id, dups: dupFiles });
      }
    }
  }

  // 2. Obsolete public/assets/Digimon_HD/*.png
  const obsoleteHdPngs: Array<{ file: string; full: string; bytes: number }> = [];
  const activeHdPngs: string[] = [];
  if (existsSync(PUBLIC_HD_DIR)) {
    for (const f of readdirSync(PUBLIC_HD_DIR)) {
      if (!/\.png$/i.test(f)) continue;
      const id = f.replace(/\.png$/i, '');
      const full = join(PUBLIC_HD_DIR, f);
      if (allConvertedIds.has(id) || !catalogIds.has(id)) {
        obsoleteHdPngs.push({ file: f, full, bytes: statSync(full).size });
      } else {
        activeHdPngs.push(f);
      }
    }
  }

  // 3. Orphan public/assets/characters/<id> folders
  const orphanPublicDirs: Array<{ id: string; full: string; bytes: number }> = [];
  if (existsSync(PUBLIC_CHARS_DIR)) {
    for (const d of readdirSync(PUBLIC_CHARS_DIR, { withFileTypes: true })) {
      if (!d.isDirectory()) continue;
      if (!allConvertedIds.has(d.name)) {
        const full = join(PUBLIC_CHARS_DIR, d.name);
        orphanPublicDirs.push({ id: d.name, full, bytes: dirBytes(full) });
      }
    }
  }

  // 4. Oversized images (>1 MB) & >950 KB character WebPs
  const oversizedPublic = collectOversizedImages(PUBLIC_ASSETS_DIR);
  const heavyCharWebps: Array<{ rel: string; full: string; kb: number }> = [];
  if (existsSync(PUBLIC_CHARS_DIR)) {
    for (const d of readdirSync(PUBLIC_CHARS_DIR, { withFileTypes: true })) {
      if (!d.isDirectory()) continue;
      const sub = join(PUBLIC_CHARS_DIR, d.name);
      for (const f of readdirSync(sub)) {
        if (!f.endsWith('.webp')) continue;
        const p = join(sub, f);
        const sz = statSync(p).size;
        if (sz > 950 * 1024) {
          heavyCharWebps.push({ rel: `${d.name}/${f}`, full: p, kb: Math.round(sz / 1024) });
        }
      }
    }
  }

  // ── Print Audit Summary ───────────────────────────────────────────────────
  const mb = (b: number) => `${(b / (1024 * 1024)).toFixed(1)} MB`;
  const kb = (b: number) => `${Math.round(b / 1024)} KB`;

  console.log('\n═══════════════════════════════════════════════════════════════');
  console.log('📊 Zulfan Town — Digimon Asset Audit');
  console.log('═══════════════════════════════════════════════════════════════');
  console.log(`• Modul manual (src/characters/roster/)   : ${manualIds.size}`);
  console.log(`• Manifest terkonversi (digimonManifest)   : ${manifestIds.size}`);
  console.log(`• Manifest parsial 2-sheet (siap upgrade)  : ${partialManifestEntries.length}`);
  for (const pm of partialManifestEntries) {
    console.log(`    - ${pm.id} (${pm.missing})`);
  }
  console.log(`• ListName.MD entri                        : ${listMap.size}`);
  console.log(`• Update/ folder siap konversi (3-sheet)   : ${readyFolders.length}`);
  console.log(`• Update/ folder belum lengkap (<3)        : ${incompleteFolders.length}`);
  for (const inc of incompleteFolders) {
    console.log(`    - ${inc.folder} (${inc.count} file, id=${inc.id})`);
  }
  console.log(`• Update/ folder berlebih (>3)             : ${extraFolders.length}`);
  for (const ex of extraFolders) {
    console.log(
      `    - ${ex.folder} (${ex.count} file, ${ex.dups.length} duplikat SHA-256, id=${ex.id})`
    );
  }
  console.log(`• Update/ folder kosong (placeholder)      : ${emptyFolders.length}`);
  console.log(`• Update/ duplikat SHA-256                 : ${rawDuplicates.length} grup`);
  for (const d of rawDuplicates) {
    console.log(
      `    - ${d.folder}: keep ${d.keep.split(/[\\/]/).pop()}, duplicate=${d.remove.map((r) => r.split(/[\\/]/).pop()).join(', ')}`
    );
  }
  console.log(
    `• public/assets/Digimon_HD/                : ${activeHdPngs.length} aktif, ${obsoleteHdPngs.length} usang (${kb(obsoleteHdPngs.reduce((s, x) => s + x.bytes, 0))})`
  );
  for (const o of obsoleteHdPngs) {
    console.log(`    - [OBSOLETE] ${o.file} (${kb(o.bytes)})`);
  }
  console.log(`• public/assets/characters/ yatim (orphan) : ${orphanPublicDirs.length}`);
  for (const orp of orphanPublicDirs) {
    console.log(`    - [ORPHAN] ${orp.id}/ (${kb(orp.bytes)})`);
  }
  console.log(`• Aset publik > 1 MB                       : ${oversizedPublic.length}`);
  for (const ov of oversizedPublic) {
    console.log(`    - [>1MB] ${ov.rel} (${ov.kb} KB)`);
  }
  console.log(`• Ukuran disk:`);
  console.log(`    - raw_assets/Update/ (raw)             : ${mb(dirBytes(UPDATE_DIR))}`);
  console.log(`    - public/assets/characters/ (WebP)     : ${mb(dirBytes(PUBLIC_CHARS_DIR))}`);
  console.log(`    - public/assets/Digimon_HD/ (PNG)      : ${mb(dirBytes(PUBLIC_HD_DIR))}`);

  if (!opts.clean) {
    console.log(
      '\n💡 Jalankan `npm run assets:convert -- --all` untuk mengonversi semua folder 3-sheet siap pakai,\n' +
        '   atau `npm run assets:clean -- --apply` untuk membersihkan aset usang/duplikat.\n'
    );
    return;
  }

  // ── Clean Mode (Dry-run unless --apply) ───────────────────────────────────
  const modeLabel = opts.apply ? 'APPLY' : 'DRY-RUN';
  console.log(`\n🧹 Mode Pembersihan [${modeLabel}]`);

  let freedBytes = 0;

  // Action 1: Delete obsolete Digimon_HD/*.png
  for (const o of obsoleteHdPngs) {
    console.log(`  ${opts.apply ? '🗑️  Hapus' : '[DRY] Hapus'} obsolete: public/assets/Digimon_HD/${o.file} (${kb(o.bytes)})`);
    if (opts.apply) unlinkSync(o.full);
    freedBytes += o.bytes;
  }

  // Action 2: Delete orphan public/assets/characters/<id>
  for (const orp of orphanPublicDirs) {
    console.log(`  ${opts.apply ? '🗑️  Hapus' : '[DRY] Hapus'} orphan dir: public/assets/characters/${orp.id}/ (${kb(orp.bytes)})`);
    if (opts.apply) rmSync(orp.full, { recursive: true, force: true });
    freedBytes += orp.bytes;
  }

  // Action 3: Delete exact SHA-256 duplicate files in Update/
  for (const d of rawDuplicates) {
    for (const rem of d.remove) {
      const sz = statSync(rem).size;
      console.log(`  ${opts.apply ? '🗑️  Hapus' : '[DRY] Hapus'} duplikat SHA-256 di ${d.folder}: ${rem.split(/[\\/]/).pop()} (${kb(sz)})`);
      if (opts.apply) unlinkSync(rem);
      freedBytes += sz;
    }
  }

  // Action 4 (--recompress): Shrink heavy WebPs (>950 KB)
  if (opts.recompress) {
    for (const hw of heavyCharWebps) {
      console.log(`  ${opts.apply ? '🗜️  Kompres' : '[DRY] Kompres'} WebP >950KB: ${hw.rel} (${hw.kb} KB)`);
      if (opts.apply) {
        const tmp = hw.full + '.recomp.webp';
        const res = await encodeWebpUnderLimit(hw.full, tmp, 950 * 1024);
        renameSync(tmp, hw.full);
        console.log(`      -> sekarang ${Math.round(res.bytes / 1024)} KB (q=${res.quality})`);
      }
    }
  }

  // Action 5 (--normalize-raw): Rename Gemini_Generated_Image_* in 3-sheet ready folders
  if (opts.normalizeRaw) {
    for (const folder of threeSheetUnnormalized) {
      const fullDir = join(UPDATE_DIR, folder);
      const imgs = readdirSync(fullDir)
        .filter((x) => /\.(jpe?g|png|webp)$/i.test(x))
        .map((x) => join(fullDir, x));
      if (imgs.length !== 3) continue;
      const cls = await classifyThreeSheets(imgs);
      console.log(
        `  ${opts.apply ? '🏷️  Rename' : '[DRY] Rename'} raw 3-sheet di ${folder} -> Idle / Walk-Cycle / Battle (conf=${cls.confidence})`
      );
      if (opts.apply) {
        const pairs: Array<[string, string]> = [
          [cls.idle, join(fullDir, `Idle${extname(cls.idle).toLowerCase()}`)],
          [cls.walk, join(fullDir, `Walk-Cycle${extname(cls.walk).toLowerCase()}`)],
          [cls.battle, join(fullDir, `Battle${extname(cls.battle).toLowerCase()}`)],
        ];
        for (const [s, dst] of pairs) {
          if (s !== dst && !existsSync(dst)) renameSync(s, dst);
        }
      }
    }
  }

  // Action 6 (--prune-converted-raw): Opt-in raw JPEG cleanup for verified 3-sheet conversions
  if (opts.pruneConvertedRaw) {
    for (const pr of prunableRawFolders) {
      console.log(
        `  ${opts.apply ? '🔥 Prune' : '[DRY] Prune'} raw mentah Update/${pr.folder}/ (${pr.files.length} file, ${mb(pr.bytes)}, WebP terverifikasi di ${pr.id}/)`
      );
      if (opts.apply) {
        for (const f of pr.files) unlinkSync(f);
      }
      freedBytes += pr.bytes;
    }
  }

  console.log(
    `\n✨ Selesai [${modeLabel}]. Estimasi ruang dihemat: ${freedBytes > 1024 * 1024 ? mb(freedBytes) : kb(freedBytes)}.` +
      (opts.apply ? '' : ' Tambahkan `--apply` untuk mengeksekusi perubahan ke disk.')
  );
}

main().catch((err) => {
  console.error('❌ Audit/Pembersihan gagal:', err);
  process.exit(1);
});
