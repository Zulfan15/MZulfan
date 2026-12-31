import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { applyChromaKey } from '../src/characters/shared/chromaKey';
import type { SheetCharacterSpec } from '../src/characters/shared/sheetCharacterRuntime';
import { GENERATED_DIGIMON_SPECS } from '../src/engine/generatedDigimonBridge';
import {
  classifyThreeSheets,
  classifyTwoSheets,
  detectBattleRects,
  detectIdleRectsAndIcon,
  detectOptimalChroma,
  detectWalkCells,
  parseListNameMd,
  resolveFolderId,
} from './assets/sheetAnalyzer';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

function fail(msg: string): never {
  console.error(`❌ Asset pipeline verification failed: ${msg}`);
  process.exit(1);
}

function assertRectInBounds(
  label: string,
  r: { x: number; y: number; w: number; h: number },
  bounds: { w: number; h: number }
) {
  if (
    r.x < 0 ||
    r.y < 0 ||
    r.w <= 0 ||
    r.h <= 0 ||
    r.x + r.w > bounds.w ||
    r.y + r.h > bounds.h
  ) {
    fail(`${label} out of ${bounds.w}x${bounds.h} bounds: ${JSON.stringify(r)}`);
  }
}

async function main() {
  // 1. Folder alias & ID resolution checks
  const aliasCases: Array<[string, string]> = [
    ['HeavyMetaldramon', 'heavymetaldramon'],
    ['Omnimon Zwart Defeat', 'omnimon_zwart_d'],
    ['Fenriloogamon Takemikazuchi', 'fenriloogamon_tm'],
    ['Titamon and SkullBaluchimon', 'titamon_skull'],
    ['Vortexdramon X Antibody', 'vortexdramon_x'],
    ['Aurelianmon', 'aurelianmon'],
  ];
  for (const [folder, expectedId] of aliasCases) {
    const actual = resolveFolderId(folder);
    if (actual !== expectedId) {
      fail(`resolveFolderId('${folder}') returned '${actual}', expected '${expectedId}'`);
    }
  }

  // 2. Inline ListName.MD parser test (covers all 4 categories, CI-safe without Update/ directory)
  const sampleMd = `
## Ksatria & Pejuang Legendaris
1. **Aurelianmon** – Ksatria berzirah emas matahari dengan perisai bundar bercahaya

## Mitologi & Dewa Kuno
48. **Poseidonmon** – Raja lautan berjanggut ombak dengan trisula petir biru

## Bayangan, Roh & Kegelapan
51. **Abyssmon** – Entitas jurang terdalam bertubuh kabut hitam pekat bermata merah

## Kosmik, Bintang & Dimensi
80. **Celestiamon** – Malaikat bintang berzirah perak dengan sayap konstelasi
`;
  const parsedSample = parseListNameMd(sampleMd);
  if (parsedSample.size !== 4) {
    fail(`Expected 4 entries from sample ListName.MD, got ${parsedSample.size}`);
  }
  if (parsedSample.get('poseidonmon')?.rideClass !== 'surf') {
    fail(`Expected Poseidonmon rideClass='surf', got '${parsedSample.get('poseidonmon')?.rideClass}'`);
  }
  if (parsedSample.get('celestiamon')?.rideClass !== 'sky') {
    fail(`Expected Celestiamon rideClass='sky', got '${parsedSample.get('celestiamon')?.rideClass}'`);
  }
  if (parsedSample.get('abyssmon')?.inferredMeta.attribute !== 'Virus') {
    fail(`Expected Abyssmon attribute='Virus', got '${parsedSample.get('abyssmon')?.inferredMeta.attribute}'`);
  }

  const realListMd = resolve(ROOT, 'raw_assets/Update/ListName.MD');
  if (existsSync(realListMd)) {
    const realParsed = parseListNameMd(readFileSync(realListMd, 'utf8'));
    if (realParsed.size < 100) {
      fail(`Expected 100 entries in local ListName.MD, parsed only ${realParsed.size}`);
    }
  }

  // 3. CV sheet classification & grid detector regression test on tracked Fenriloogamon: Takemikazuchi WebP set
  const fenriBase = resolve(ROOT, 'public/assets/characters/fenriloogamon_tm');
  const fenriIdle = resolve(fenriBase, 'idle.webp');
  const fenriWalk = resolve(fenriBase, 'walk-cycle.webp');
  const fenriBattle = resolve(fenriBase, 'battle.webp');

  const cls = await classifyThreeSheets([fenriBattle, fenriIdle, fenriWalk], {
    ignoreFilenames: true,
  });
  if (cls.idle !== fenriIdle || cls.walk !== fenriWalk || cls.battle !== fenriBattle) {
    fail(
      `CV classifier mismatch on fenriloogamon_tm: got idle=${cls.idle}, walk=${cls.walk}, battle=${cls.battle}`
    );
  }
  if (cls.idleOrder !== 'N-top-cw') {
    fail(`Expected fenriloogamon_tm idleOrder='N-top-cw', got '${cls.idleOrder}'`);
  }

  const idleDet = await detectIdleRectsAndIcon(fenriIdle, cls.idleOrder);
  const walkDet = await detectWalkCells(fenriWalk);
  const batDet = await detectBattleRects(fenriBattle);
  const batChroma = await detectOptimalChroma(fenriBattle);

  for (const [dir, rect] of Object.entries(idleDet.idleRects)) {
    assertRectInBounds(`fenriloogamon_tm.idle.${dir}`, rect, {
      w: idleDet.width,
      h: idleDet.height,
    });
  }
  assertRectInBounds('fenriloogamon_tm.icon', idleDet.iconRect, {
    w: idleDet.width,
    h: idleDet.height,
  });
  if (walkDet.walkCells.length !== 4 || walkDet.walkCells.some((r) => r.length !== 4)) {
    fail('walkCells must be a 4x4 matrix');
  }
  walkDet.walkCells.forEach((row, r) =>
    row.forEach((rect, c) =>
      assertRectInBounds(`fenriloogamon_tm.walk[${r},${c}]`, rect, {
        w: walkDet.width,
        h: walkDet.height,
      })
    )
  );
  if (batDet.battleRects.length !== 8) {
    fail(`Expected 8 battleRects, got ${batDet.battleRects.length}`);
  }
  batDet.battleRects.forEach((rect, idx) =>
    assertRectInBounds(`fenriloogamon_tm.battle[${idx}]`, rect, {
      w: batDet.width,
      h: batDet.height,
    })
  );
  if (batChroma !== 'border-green') {
    fail(`Expected fenriloogamon_tm battle chroma='border-green' (lightning aura protection), got '${batChroma}'`);
  }

  // 3b. CV 2-sheet classification regression test
  const cls2IdleWalk = await classifyTwoSheets([fenriIdle, fenriWalk], {
    ignoreFilenames: true,
  });
  if (
    cls2IdleWalk.mode !== 'idle-walk' ||
    cls2IdleWalk.idle !== fenriIdle ||
    cls2IdleWalk.walk !== fenriWalk ||
    cls2IdleWalk.idleOrder !== 'N-top-cw'
  ) {
    fail(`CV 2-sheet idle-walk mismatch on fenriloogamon_tm: ${JSON.stringify(cls2IdleWalk)}`);
  }
  const cls2WalkBat = await classifyTwoSheets([fenriBattle, fenriWalk], {
    ignoreFilenames: true,
  });
  if (
    cls2WalkBat.mode !== 'walk-battle' ||
    cls2WalkBat.walk !== fenriWalk ||
    cls2WalkBat.battle !== fenriBattle
  ) {
    fail(`CV 2-sheet walk-battle mismatch on fenriloogamon_tm: ${JSON.stringify(cls2WalkBat)}`);
  }

  // 4. Green-fringe & enclosed-slit regression check (Kentaurosmon X bowstring + Fenriloogamon yellow VFX protection)
  {
    const { data, info } = await sharp(
      resolve(ROOT, 'public/assets/characters/kentaurosmon_x/idle.webp')
    )
      .extract({ left: 0, top: 770, width: 680, height: 750 })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const keyed = new Uint8ClampedArray(data);
    applyChromaKey(keyed, info.width, info.height, 'border-green');
    let x0 = info.width;
    let x1 = 0;
    let y0 = info.height;
    let y1 = 0;
    for (let y = 0; y < info.height; y++) {
      for (let x = 0; x < info.width; x++) {
        if (keyed[(y * info.width + x) * 4 + 3] > 16) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    const tw = x1 - x0 + 1;
    const th = y1 - y0 + 1;
    const dw = Math.max(1, Math.round((tw * 96) / th));
    const ds = await sharp(Buffer.from(keyed), {
      raw: { width: info.width, height: info.height, channels: 4 },
    })
      .extract({ left: x0, top: y0, width: tw, height: th })
      .resize(dw, 96)
      .raw()
      .toBuffer();
    let greenOuter = 0;
    for (let y = 0; y < 96; y++) {
      for (let x = 0; x < dw; x++) {
        const o = (y * dw + x) * 4;
        const r = ds[o];
        const g = ds[o + 1];
        const b = ds[o + 2];
        const a = ds[o + 3];
        if (a < 20) continue;
        if (g > r + 14 && g > b + 12 && r <= 145 && b <= 145) {
          const adj =
            x === 0 ||
            ds[o - 4 + 3] < 160 ||
            x === dw - 1 ||
            ds[o + 4 + 3] < 160 ||
            y === 0 ||
            ds[o - dw * 4 + 3] < 160 ||
            y === 95 ||
            ds[o + dw * 4 + 3] < 160;
          if (adj) greenOuter++;
        }
      }
    }
    if (greenOuter >= 25) {
      fail(`Kentaurosmon X downscaled 96px still has ${greenOuter} green outer fringe pixels (expected < 25)`);
    }
  }
  {
    const { data, info } = await sharp(
      resolve(ROOT, 'public/assets/characters/fenriloogamon_tm/battle.webp')
    )
      .extract({ left: 0, top: 780, width: 665, height: 750 })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const keyed = new Uint8ClampedArray(data);
    applyChromaKey(keyed, info.width, info.height, 'border-green');
    const dw = Math.max(1, Math.round((info.width * 96) / info.height));
    const ds = await sharp(Buffer.from(keyed), {
      raw: { width: info.width, height: info.height, channels: 4 },
    })
      .resize(dw, 96)
      .raw()
      .toBuffer();
    let yellowVfx = 0;
    for (let i = 0; i < ds.length; i += 4) {
      if (ds[i + 3] > 20 && ds[i] > 145 && ds[i + 1] > 190 && ds[i + 1] > ds[i + 2] + 25) {
        yellowVfx++;
      }
    }
    if (yellowVfx <= 500) {
      fail(`Fenriloogamon battle[4] lost yellow-lime VFX aura (remaining=${yellowVfx}, expected > 500)`);
    }
  }

  // 4b. Green-body preservation regression check (Aphelionmon + other green-bodied Digimon must never get punched with transparent holes)
  {
    const greenBodyChecks: Array<{
      id: string;
      relFile: string;
      rect: { x: number; y: number; w: number; h: number };
      chroma: 'border-green';
      minSurvival: number;
    }> = [
      {
        id: 'aphelionmon',
        relFile: 'public/assets/characters/aphelionmon/idle.webp',
        rect: { x: 0, y: 778, w: 697, h: 752 },
        chroma: 'border-green',
        minSurvival: 0.98,
      },
      {
        id: 'titamon_skull',
        relFile: 'public/assets/characters/titamon_skull/idle.webp',
        rect: { x: 0, y: 772, w: 680, h: 752 },
        chroma: 'border-green',
        minSurvival: 0.98,
      },
      {
        id: 'equinoxmon',
        relFile: 'public/assets/characters/equinoxmon/idle.webp',
        rect: { x: 0, y: 778, w: 680, h: 752 },
        chroma: 'border-green',
        minSurvival: 0.98,
      },
      {
        id: 'examon_x',
        relFile: 'public/assets/characters/examon_x/idle.webp',
        rect: { x: 0, y: 772, w: 680, h: 752 },
        chroma: 'border-green',
        minSurvival: 0.98,
      },
      {
        id: 'fivedramon',
        relFile: 'public/assets/characters/fivedramon/idle.webp',
        rect: { x: 0, y: 772, w: 680, h: 752 },
        chroma: 'border-green',
        minSurvival: 0.98,
      },
      {
        id: 'karatiamon',
        relFile: 'public/assets/characters/karatiamon/idle.webp',
        rect: { x: 0, y: 772, w: 680, h: 752 },
        chroma: 'border-green',
        minSurvival: 0.98,
      },
    ];

    for (const check of greenBodyChecks) {
      const fullPath = resolve(ROOT, check.relFile);
      if (!existsSync(fullPath)) continue;
      const meta = await sharp(fullPath).metadata();
      const iw = meta.width ?? 1;
      const ih = meta.height ?? 1;
      const left = Math.max(0, Math.min(iw - 1, check.rect.x));
      const top = Math.max(0, Math.min(ih - 1, check.rect.y));
      const rw = Math.max(1, Math.min(iw - left, check.rect.w));
      const rh = Math.max(1, Math.min(ih - top, check.rect.h));
      const w = Math.max(1, Math.round((rw * 160) / rh));
      const h = 160;
      const rawBuf = await sharp(fullPath)
        .extract({ left, top, width: rw, height: rh })
        .ensureAlpha()
        .resize(w, h, { kernel: 'nearest' })
        .raw()
        .toBuffer();

      const before = new Uint8ClampedArray(rawBuf);
      const after = new Uint8ClampedArray(rawBuf);
      const bgR = before[0];
      const bgG = before[1];
      const bgB = before[2];
      applyChromaKey(after, w, h, check.chroma);

      // Mark pure backdrop dilated by 2px so only genuine interior green body pixels are measured
      const total = w * h;
      const pureBg = new Uint8Array(total);
      for (let i = 0; i < total; i++) {
        const o = i * 4;
        if (Math.hypot(before[o] - bgR, before[o + 1] - bgG, before[o + 2] - bgB) <= 24) {
          pureBg[i] = 1;
        }
      }
      let greenTotal = 0;
      let greenKept = 0;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          let nearBg = false;
          for (let dy = -2; dy <= 2 && !nearBg; dy++) {
            const ny = y + dy;
            if (ny < 0 || ny >= h) continue;
            for (let dx = -2; dx <= 2; dx++) {
              const nx = x + dx;
              if (nx < 0 || nx >= w) continue;
              if (pureBg[ny * w + nx]) {
                nearBg = true;
                break;
              }
            }
          }
          if (nearBg) continue;
          const o = (y * w + x) * 4;
          if (before[o + 1] > before[o] + 15 && before[o + 1] > before[o + 2] + 12) {
            greenTotal++;
            if (after[o + 3] > 16) greenKept++;
          }
        }
      }
      const survival = greenKept / Math.max(1, greenTotal);
      if (greenTotal >= 100 && survival < check.minSurvival) {
        fail(
          `${check.id} green body pixels punched out (${greenKept}/${greenTotal} = ${(survival * 100).toFixed(1)}%, expected >= ${(check.minSurvival * 100).toFixed(0)}%)`
        );
      }

      // Also assert Aphelionmon's true enclosed waist-arm background gap IS cleanly transparent
      if (check.id === 'aphelionmon') {
        const gapX = Math.round(w * 0.34);
        const gapY = Math.round(h * 0.54);
        if (after[(gapY * w + gapX) * 4 + 3] !== 0) {
          fail(`aphelionmon enclosed waist-arm background gap at (${gapX},${gapY}) was not keyed transparent`);
        }
      }
    }
  }

  // 5. Verify all manifest entries on disk (when populated)
  const manifestList: readonly SheetCharacterSpec[] = GENERATED_DIGIMON_SPECS;
  for (const spec of manifestList) {
    const rel = spec.assetBase.replace(/^\//, '');
    for (const [kind, file] of Object.entries(spec.files)) {
      const full = resolve(ROOT, 'public', rel, file);
      if (!existsSync(full)) {
        fail(`Manifest spec "${spec.meta.id}" missing ${kind} file: ${full}`);
      }
    }
  }

  console.log(
    `✅ Asset pipeline checks passed (aliases, ListName.MD parser, CV 3-sheet classifier & bounds on fenriloogamon_tm, ${manifestList.length} manifest specs)`
  );
}

main().catch((err) => {
  console.error('❌ Asset pipeline error:', err);
  process.exit(1);
});
