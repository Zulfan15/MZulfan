import { strict as assert } from 'node:assert';
import digimonLayout from '../src/data/digimonLayout.json';
import { DIGIMON_CATALOG, type DigimonCatalogEntry } from '../src/engine/digimonCatalog';
import {
  FILE_ISLAND_BIOMES,
  FILE_ISLAND_PORTALS,
  YGGDRASIL_HUB_WAYPOINTS,
  countPlacedDigimonByBiome,
} from '../src/engine/digi/fileIslandHubData';
import { YGGDRASIL_CITADEL_LINKS } from '../src/engine/digi/yggdrasilState';
import {
  STORAGE_KEYS,
  getStoredActiveFollower,
  setStoredActiveFollower,
} from '../src/game/storage';
import {
  buildThreeSheetBattleShowcase,
  resolveAttackPlaybackSpec,
} from '../src/characters/shared/portfolioBattleFrames';
import type { CharacterFrame } from '../src/characters/shared/types';
import {
  HANDBOOK_CONTROL_GROUPS,
  HANDBOOK_ESSENTIALS,
  HANDBOOK_REALMS,
  computeHandbookProgress,
} from '../src/lib/welcomeHandbookData';
import {
  boostDigiScanPercent,
  computeDigiMatchup,
  evaluateDigiSquadSynergy,
  getDigimonDexProfile,
  getDigiScanPercent,
  getDigiScanSummary,
  getDigiSquad,
  getRelatedDigimon,
  pickCounterRival,
  setDigiSquadSlot,
  toggleDigiInSquad,
} from '../src/engine/digimonDexData';

function installMemoryStorageShim(): void {
  if (typeof (globalThis as { window?: unknown }).window !== 'undefined') return;
  const store = new Map<string, string>();
  const localStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
    get length() {
      return store.size;
    },
    key: (index: number) => Array.from(store.keys())[index] ?? null,
  };
  (globalThis as { window?: unknown; localStorage?: unknown }).window = { localStorage };
  (globalThis as { localStorage?: unknown }).localStorage = localStorage;
}

function findByAttr(attr: DigimonCatalogEntry['attribute']): { entry: DigimonCatalogEntry; idx: number } {
  const idx = DIGIMON_CATALOG.findIndex((entry) => entry.attribute === attr);
  assert.ok(idx >= 0, `Expected at least one ${attr} Digimon in DIGIMON_CATALOG`);
  return { entry: DIGIMON_CATALOG[idx], idx };
}

function main(): void {
  installMemoryStorageShim();

  // 1. Catalog coverage & deterministic dex profiles (#001..#147)
  assert.equal(DIGIMON_CATALOG.length, 147, 'Expected 147 Digimon entries in DIGIMON_CATALOG');
  DIGIMON_CATALOG.forEach((entry, index) => {
    const profile = getDigimonDexProfile(entry, index);
    assert.equal(profile.dexNo, `#${String(index + 1).padStart(3, '0')}`, `Unexpected dexNo for ${entry.id}`);
    assert.ok(profile.familyCode.length >= 2, `Missing familyCode for ${entry.id}`);
    assert.ok(profile.movePower > 0, `Invalid movePower for ${entry.id}`);
    assert.ok(profile.moveMp >= 0, `Invalid moveMp for ${entry.id}`);
    for (const [statKey, val] of Object.entries(profile.stats)) {
      assert.ok(Number.isFinite(val) && val > 0, `Invalid stat ${statKey} for ${entry.id}: ${val}`);
    }
  });

  // 2. Monotonic Digi-Scan progression (0 -> 100 -> 150 -> 200, never downgrades)
  const scanTarget = DIGIMON_CATALOG[0];
  assert.equal(getDigiScanPercent(scanTarget.id), 0, 'Initial scan must be 0%');
  assert.equal(boostDigiScanPercent(scanTarget.id, 100), 100, 'Boost to 100%');
  assert.equal(boostDigiScanPercent(scanTarget.id, 150), 150, 'Boost to 150%');
  assert.equal(boostDigiScanPercent(scanTarget.id, 200), 200, 'Boost to 200%');
  assert.equal(boostDigiScanPercent(scanTarget.id, 100), 200, 'Scan must remain monotonic at 200%');

  const summary = getDigiScanSummary(DIGIMON_CATALOG.length);
  assert.equal(summary.total, 147);
  assert.equal(summary.scannedCount, 1);
  assert.equal(summary.masteredCount, 1);

  // 3. 3-slot D-Terminal Squad + deduplication + Synergy evaluation
  const emptySynergy = evaluateDigiSquadSynergy([], DIGIMON_CATALOG);
  assert.equal(emptySynergy.rank, '—', 'Empty squad must display neutral em-dash rank');
  assert.equal(emptySynergy.totalPwr, 0, 'Empty squad totalPwr must be 0');

  const vaccine = findByAttr('Vaccine');
  const virus = findByAttr('Virus');
  const data = findByAttr('Data');
  const extra = DIGIMON_CATALOG.find(
    (e) => e.id !== vaccine.entry.id && e.id !== virus.entry.id && e.id !== data.entry.id
  );
  assert.ok(extra, 'Expected a 4th distinct Digimon');

  setDigiSquadSlot(0, vaccine.entry.id);
  setDigiSquadSlot(1, virus.entry.id);
  setDigiSquadSlot(2, data.entry.id);
  assert.deepEqual(getDigiSquad(), [vaccine.entry.id, virus.entry.id, data.entry.id]);

  // Assigning vaccine to slot 1 must deduplicate slot 0 instead of duplicating
  const deduped = setDigiSquadSlot(1, vaccine.entry.id);
  assert.equal(deduped.filter((id) => id === vaccine.entry.id).length, 1, 'Squad must deduplicate slots');

  // Restore full Vaccine + Virus + Data triangle
  setDigiSquadSlot(0, vaccine.entry.id);
  setDigiSquadSlot(1, virus.entry.id);
  setDigiSquadSlot(2, data.entry.id);
  const fullSynergy = evaluateDigiSquadSynergy(getDigiSquad(), DIGIMON_CATALOG);
  assert.equal(fullSynergy.hasFullTriangle, true, 'Vaccine+Virus+Data squad must activate Full Triangle');
  assert.ok(fullSynergy.totalPwr > 0, 'Squad totalPwr must be positive');
  assert.ok(['S', 'A', 'B', 'C', 'D'].includes(fullSynergy.rank), `Unexpected rank ${fullSynergy.rank}`);

  // Toggling a 4th Digimon shifts or replaces cleanly within max-3 bounds
  const toggledAdd = toggleDigiInSquad(extra.id);
  assert.equal(toggledAdd.inSquad, true);
  assert.ok(toggledAdd.squad.length <= 3, 'Squad cannot exceed 3 slots');
  const toggledRemove = toggleDigiInSquad(extra.id);
  assert.equal(toggledRemove.inSquad, false);

  // 4. Attribute Triangle Matchup & Clash multipliers
  const vacVsVir = computeDigiMatchup(vaccine.entry, vaccine.idx, virus.entry, virus.idx);
  assert.equal(vacVsVir.attackerMult, 1.5, 'Vaccine must have 1.5x vs Virus');
  assert.equal(vacVsVir.defenderMult, 0.75, 'Virus must have 0.75x vs Vaccine');

  const virVsDat = computeDigiMatchup(virus.entry, virus.idx, data.entry, data.idx);
  assert.equal(virVsDat.attackerMult, 1.5, 'Virus must have 1.5x vs Data');
  assert.equal(virVsDat.defenderMult, 0.75, 'Data must have 0.75x vs Virus');

  const datVsVac = computeDigiMatchup(data.entry, data.idx, vaccine.entry, vaccine.idx);
  assert.equal(datVsVac.attackerMult, 1.5, 'Data must have 1.5x vs Vaccine');
  assert.equal(datVsVac.defenderMult, 0.75, 'Vaccine must have 0.75x vs Data');

  const freeOpt = DIGIMON_CATALOG.findIndex((e) => e.attribute === 'Free');
  if (freeOpt >= 0) {
    const freeMatch = computeDigiMatchup(DIGIMON_CATALOG[freeOpt], freeOpt, virus.entry, virus.idx);
    assert.equal(freeMatch.attackerMult, 1.0, 'Free must deal 1.0x');
    assert.equal(freeMatch.defenderMult, 1.0, 'Virus vs Free must deal 1.0x');
  }

  // 5. Related peers & Counter-Rival never return self
  const related = getRelatedDigimon(vaccine.entry, DIGIMON_CATALOG, 6);
  assert.ok(related.length > 0 && related.length <= 6, 'Expected 1..6 related Digimon');
  assert.ok(related.every((r) => r.id !== vaccine.entry.id), 'getRelatedDigimon must never return self');

  for (const sample of [vaccine.entry, virus.entry, data.entry]) {
    const rival = pickCounterRival(sample, DIGIMON_CATALOG);
    assert.notEqual(rival.id, sample.id, `pickCounterRival returned self for ${sample.id}`);
  }

  // 6. File Island D-Terminal Hub biomes, portals, waypoints & layout counts
  assert.equal(FILE_ISLAND_BIOMES.length, 6, 'Expected 6 File Island biome specs');
  assert.equal(FILE_ISLAND_PORTALS.length, 4, 'Expected 4 File Island portals');
  assert.equal(YGGDRASIL_HUB_WAYPOINTS.length, 3, 'Expected 3 Yggdrasil hub waypoints');

  for (const biome of FILE_ISLAND_BIOMES) {
    assert.ok(biome.warpX >= 0 && biome.warpX <= 100, `Invalid warpX on ${biome.id}`);
    assert.ok(biome.warpY >= 0 && biome.warpY <= 100, `Invalid warpY on ${biome.id}`);
  }
  const citadelRoutesInBiomes = new Set(
    FILE_ISLAND_BIOMES.map((b) => b.citadelRoute).filter((r): r is string => Boolean(r))
  );
  for (const cit of YGGDRASIL_CITADEL_LINKS) {
    assert.ok(citadelRoutesInBiomes.has(cit.route), `Missing citadel route ${cit.route} in FILE_ISLAND_BIOMES`);
  }

  const placedBuildings = digimonLayout.buildings.filter((b) => b.kind === 'digimon' && !(b as { hidden?: boolean }).hidden);
  const biomeCounts = countPlacedDigimonByBiome(digimonLayout.buildings);
  const summedBiomeCount = Object.values(biomeCounts).reduce((acc, n) => acc + n, 0);
  assert.equal(
    summedBiomeCount,
    placedBuildings.length,
    `Biome classifier count (${summedBiomeCount}) must match digimonLayout placed Digimon count (${placedBuildings.length})`
  );

  // 7. Welcome Field Handbook specs & completion calculator
  assert.equal(HANDBOOK_REALMS.length, 6, 'Expected 6 realms in HANDBOOK_REALMS');
  for (const realm of HANDBOOK_REALMS) {
    assert.ok(realm.route.startsWith('/'), `Invalid realm route on ${realm.id}: ${realm.route}`);
  }
  assert.equal(HANDBOOK_CONTROL_GROUPS.length, 3, 'Expected 3 control groups');
  for (const grp of HANDBOOK_CONTROL_GROUPS) {
    assert.ok(grp.items.length >= 4, `Control group ${grp.id} unexpectedly small`);
  }
  assert.equal(HANDBOOK_ESSENTIALS.length, 5, 'Expected 5 essentials in HANDBOOK_ESSENTIALS');

  const emptyProgress = computeHandbookProgress({
    stampsCount: 0,
    badgesCount: 0,
    dexCaught: 0,
    digiScanned: 0,
    citadelSeals: 0,
  });
  assert.equal(emptyProgress.stampsPct, 0);
  assert.equal(emptyProgress.overallPct, 0);
  assert.equal(emptyProgress.vipUnlocked, false);

  const fullProgress = computeHandbookProgress({
    stampsCount: 99,
    badgesCount: 99,
    dexCaught: 99,
    digiScanned: 999,
    citadelSeals: 99,
  });
  assert.equal(fullProgress.stampsPct, 100);
  assert.equal(fullProgress.overallPct, 100);
  assert.equal(fullProgress.vipUnlocked, true);

  // 8. Unified partner/companion persistence across maps
  setStoredActiveFollower('omnimon');
  assert.equal(getStoredActiveFollower(), 'omnimon');
  assert.equal(localStorage.getItem(STORAGE_KEYS.ACTIVE_FOLLOWER), 'omnimon');
  assert.equal(localStorage.getItem(STORAGE_KEYS.DIGI_COMPANION), 'omnimon');

  setStoredActiveFollower('charizard');
  assert.equal(getStoredActiveFollower(), 'charizard');
  assert.equal(localStorage.getItem(STORAGE_KEYS.ACTIVE_FOLLOWER), 'charizard');
  assert.equal(localStorage.getItem(STORAGE_KEYS.DIGI_COMPANION), 'charizard');

  setStoredActiveFollower(null);
  assert.equal(getStoredActiveFollower(), null);
  assert.equal(localStorage.getItem(STORAGE_KEYS.ACTIVE_FOLLOWER), null);
  assert.equal(localStorage.getItem(STORAGE_KEYS.DIGI_COMPANION), null);

  // Legacy migration: if only digimon:active_companion exists, migrate into town:active_follower
  localStorage.setItem(STORAGE_KEYS.DIGI_COMPANION, 'wargreymon');
  assert.equal(getStoredActiveFollower(), 'wargreymon');
  assert.equal(localStorage.getItem(STORAGE_KEYS.ACTIVE_FOLLOWER), 'wargreymon');
  setStoredActiveFollower('dismiss');
  assert.equal(getStoredActiveFollower(), null);

  // 9. Multi-frame BATTLE showcase builder & playback timing for 3-sheet + hd_8dir Digimon
  const fakeFrame = (tag: number): CharacterFrame => ({
    canvas: { width: 96, height: 96, dataset: { tag: String(tag) } } as unknown as HTMLCanvasElement,
    width: 96,
    height: 96,
  });
  const showcase = buildThreeSheetBattleShowcase({
    idleLarge: Array.from({ length: 8 }, (_, i) => fakeFrame(i)),
    walk: Array.from({ length: 32 }, (_, i) => fakeFrame(100 + i)),
    battle: Array.from({ length: 8 }, (_, i) => fakeFrame(200 + i)),
    battleLarge: Array.from({ length: 8 }, (_, i) => fakeFrame(300 + i)),
    hd: [fakeFrame(400)],
    overworld: [fakeFrame(500)],
  });
  assert.equal(showcase.largeIdle.length, 4, '3-sheet largeIdle must animate all 4 South cycle frames');
  assert.equal(showcase.largeAttack.length, 8, '3-sheet largeAttack must preserve all 8 battle frames');

  const spec2 = resolveAttackPlaybackSpec(2);
  assert.equal(spec2.durationMs, 1400);
  assert.equal(spec2.frameIndexAt(0), 0);
  assert.equal(spec2.frameIndexAt(400), 1);

  const spec4 = resolveAttackPlaybackSpec(4);
  assert.deepEqual(
    [0, 360, 720, 1080].map((t) => spec4.frameIndexAt(t)),
    [0, 1, 2, 3],
    '4-frame attack must visit every index 0..3'
  );

  const spec8 = resolveAttackPlaybackSpec(8);
  assert.equal(spec8.durationMs, 1680);
  const visited8 = new Set<number>();
  for (let ms = 0; ms < spec8.durationMs; ms += 70) {
    visited8.add(spec8.frameIndexAt(ms));
  }
  assert.equal(visited8.size, 8, '8-frame attack must visit all 8 combat frames');

  const hd8Entries = DIGIMON_CATALOG.filter((e) => e.sheetFormat === 'hd_8dir');
  assert.equal(hd8Entries.length, 5, 'Expected 5 hd_8dir entries in DIGIMON_CATALOG');
  for (const hd of hd8Entries) {
    assert.equal(hd.largeIdleBoxes?.length, 2, `${hd.id} must have 2 largeIdleBoxes poses`);
    assert.ok((hd.largeAttackBoxes?.length ?? 0) >= 2, `${hd.id} must have >= 2 largeAttackBoxes`);
  }

  console.log(`verify-digidex PASS: ${DIGIMON_CATALOG.length} profiles, monotonic scan, 3-slot squad synergy, matchup triangle, peers, counter-rival, hub biomes, handbook, partner sync & 3-sheet battle playback verified.`);
}

main();
