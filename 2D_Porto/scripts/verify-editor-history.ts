/**
 * Automated Verification Suite for Town Editor History 2.0 (`scripts/verify-editor-history.ts`).
 * Tests HistoryManager mechanics (labels, coalescing, per-world isolation, multi-step jumps)
 * and TownConfigManager transactional mutations (spawn, move, tiles, clearAll, reset, cancel).
 */
import assert from 'node:assert/strict';
import { HistoryManager } from '../src/engine/editor/historyManager';
import {
  EDITOR_CLIPBOARD_KIND,
  parseEditorClipboard,
  serializeEditorClipboard,
} from '../src/engine/editor/clipboardCodec';
import {
  EDITOR_SHORTCUT_GROUPS,
  EDITOR_SHORTCUTS,
} from '../src/engine/editor/shortcutRegistry';
import { SPAWNABLE_TEMPLATES, townConfig } from '../src/engine/townConfig';

function runHistoryManagerUnitTests() {
  const hm = new HistoryManager<{ x: number; y: number }>({
    maxEntries: 5,
    areEqual: (a, b) => a.x === b.x && a.y === b.y,
    cloneSnapshot: (s) => ({ ...s }),
  });

  hm.setActiveWorld('worldA');
  assert.equal(hm.canUndo(), false);
  assert.equal(hm.canRedo(), false);

  // 1. No-op should not record
  const noop = hm.record({ x: 1, y: 1 }, { x: 1, y: 1 }, { label: 'No-op' });
  assert.equal(noop, null);
  assert.equal(hm.canUndo(), false);

  // 2. Coalesced nudges within coalesce window become 1 Undo entry
  hm.record(
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { label: 'Geser Kanan', coalesceKey: 'nudge:1', selectionBefore: ['a'], selectionAfter: ['a'] }
  );
  hm.record(
    { x: 1, y: 0 },
    { x: 2, y: 0 },
    { label: 'Geser Kanan', coalesceKey: 'nudge:1', selectionBefore: ['a'], selectionAfter: ['a'] }
  );
  assert.equal(hm.getTimeline().undoCount, 1);
  assert.deepEqual(hm.peekUndo()?.before, { x: 0, y: 0 });
  assert.deepEqual(hm.peekUndo()?.after, { x: 2, y: 0 });

  // 3. Distinct action appends new entry
  hm.record({ x: 2, y: 0 }, { x: 2, y: 5 }, { label: 'Pindah Jauh', icon: '🖐️' });
  hm.record({ x: 2, y: 5 }, { x: 4, y: 5 }, { label: 'Pindah Lagi', icon: '🖐️' });
  assert.equal(hm.getTimeline().undoCount, 3);

  // 4. Jump back to entry #0 (right after Geser Kanan) -> pops 2 steps cleanly
  const backJump = hm.jumpToPastIndex(0);
  assert.ok(backJump);
  assert.equal(backJump.stepsMoved, 2);
  assert.deepEqual(backJump.snapshot, { x: 2, y: 0 });
  assert.equal(hm.getTimeline().undoCount, 1);
  assert.equal(hm.getTimeline().redoCount, 2);

  // 5. Jump forward to furthest future step (redoEntries[0])
  const fwdJump = hm.jumpToFutureIndex(0);
  assert.ok(fwdJump);
  assert.equal(fwdJump.stepsMoved, 2);
  assert.deepEqual(fwdJump.snapshot, { x: 4, y: 5 });
  assert.equal(hm.getTimeline().undoCount, 3);
  assert.equal(hm.getTimeline().redoCount, 0);

  // 6. Jump all the way back to initial session (-1)
  const resetOrigin = hm.jumpToPastIndex(-1);
  assert.ok(resetOrigin);
  assert.equal(resetOrigin.stepsMoved, 3);
  assert.deepEqual(resetOrigin.snapshot, { x: 0, y: 0 });
  assert.equal(hm.canUndo(), false);
  assert.equal(hm.getTimeline().redoCount, 3);

  // 7. World isolation preserves worldA when switching to worldB and back
  hm.setActiveWorld('worldB');
  assert.equal(hm.canUndo(), false);
  assert.equal(hm.canRedo(), false);
  hm.record({ x: 10, y: 10 }, { x: 11, y: 11 }, { label: 'World B Edit' });
  assert.equal(hm.canUndo(), true);

  hm.setActiveWorld('worldA');
  assert.equal(hm.getTimeline().redoCount, 3);
  assert.equal(hm.canRedo(), true);

  // 8. Max entry cap enforcement
  hm.clearWorld('capTest');
  hm.setActiveWorld('capTest');
  for (let i = 0; i < 8; i++) {
    hm.record({ x: i, y: 0 }, { x: i + 1, y: 0 }, { label: `Step ${i}` });
  }
  assert.equal(hm.getTimeline().undoCount, 5);
  assert.equal(hm.getTimeline().undoEntries[0].label, 'Step 3');

  console.log('✅ HistoryManager unit tests passed (coalescing, jumps, cap, world isolation)');
}

function runTownConfigTransactionTests() {
  townConfig.setActiveWorld('town');
  let selectedIds: string[] = [];
  let notifyCount = 0;
  const unsubBridge = townConfig.registerSelectionBridge({
    get: () => selectedIds,
    set: (ids) => {
      selectedIds = [...ids];
    },
  });
  const unsubNotify = townConfig.subscribe(() => {
    notifyCount++;
  });

  // 1. Spawn object & move it -> verify notifications & Undo/Redo selection restoration
  const notifyBefore = notifyCount;
  const sampleTpl = SPAWNABLE_TEMPLATES[0];
  assert.ok(sampleTpl, 'SPAWNABLE_TEMPLATES should not be empty');
  const spawned = townConfig.spawnObject(sampleTpl.id, 20, 20);
  assert.ok(spawned, `spawnObject should create ${sampleTpl.id}`);
  assert.ok(notifyCount > notifyBefore, 'mutator must notify UI subscribers');
  assert.equal(townConfig.canUndo(), true);
  assert.match(townConfig.peekUndoEntry()?.label || '', /Add/);

  selectedIds = [spawned.id];
  townConfig.setBuildingPos(spawned.id, 25, 25);
  assert.equal(townConfig.getBuilding(spawned.id)?.x, 25);

  const undoMove = townConfig.undoStep();
  assert.ok(undoMove);
  assert.equal(townConfig.getBuilding(spawned.id)?.x, 20);
  assert.deepEqual(selectedIds, [spawned.id]);

  const undoSpawn = townConfig.undoStep();
  assert.ok(undoSpawn);
  assert.equal(townConfig.getBuilding(spawned.id), undefined);
  assert.equal(selectedIds.length, 0);

  // Redo both
  assert.ok(townConfig.redoStep());
  assert.equal(townConfig.getBuilding(spawned.id)?.x, 20);
  assert.ok(townConfig.redoStep());
  assert.equal(townConfig.getBuilding(spawned.id)?.x, 25);

  // 2. Nested transaction bundles multiple calls into exactly ONE Undo entry
  const countBeforeNested = townConfig.getHistoryTimeline().undoCount;
  townConfig.runTransaction({ label: 'Aksi Gabungan Uji', icon: '🧪' }, () => {
    townConfig.setBuildingPos(spawned.id, 26, 26);
    townConfig.setBuildingDialogue(spawned.id, 'Halo Uji');
    townConfig.setTileOverride(26, 28, 'cobble');
  });
  assert.equal(townConfig.getHistoryTimeline().undoCount, countBeforeNested + 1);
  assert.equal(townConfig.peekUndoEntry()?.label, 'Aksi Gabungan Uji');

  // 3. Batch drag transaction: commit when unchanged = no-op, cancel restores cleanly
  const countBeforeNoopDrag = townConfig.getHistoryTimeline().undoCount;
  townConfig.beginTransaction({ label: 'Drag Tanpa Pindah', icon: '🖐️' });
  const didCommitNoop = townConfig.commitTransaction();
  assert.equal(didCommitNoop, false);
  assert.equal(townConfig.getHistoryTimeline().undoCount, countBeforeNoopDrag);

  townConfig.beginTransaction({ label: 'Drag Batal', icon: '🖐️' });
  townConfig.setBuildingPos(spawned.id, 30, 30, false);
  assert.equal(townConfig.getBuilding(spawned.id)?.x, 30);
  assert.equal(townConfig.cancelTransaction(), true);
  assert.equal(townConfig.getBuilding(spawned.id)?.x, 26);
  assert.equal(townConfig.getHistoryTimeline().undoCount, countBeforeNoopDrag);

  // 4. clearAllTileOverrides is undoable
  townConfig.setTileOverride(27, 28, 'sand');
  assert.ok(townConfig.getAllTileOverrides().size >= 2);
  const tilesBeforeClear = townConfig.getAllTileOverrides().size;
  townConfig.clearAllTileOverrides();
  assert.equal(townConfig.getAllTileOverrides().size, 0);
  assert.match(townConfig.peekUndoEntry()?.label || '', /Clear All Tiles/);
  assert.ok(townConfig.undoStep());
  assert.equal(townConfig.getAllTileOverrides().size, tilesBeforeClear);

  // 5. resetToDefaults is undoable
  townConfig.resetToDefaults();
  assert.equal(townConfig.getBuilding(spawned.id), undefined);
  assert.equal(townConfig.peekUndoEntry()?.label, 'Reset Default Layout');
  assert.ok(townConfig.undoStep());
  assert.ok(townConfig.getBuilding(spawned.id), 'Undo after Reset must restore spawned object');

  // 6. Per-world history survives world switch
  const townUndoCount = townConfig.getHistoryTimeline().undoCount;
  townConfig.setActiveWorld('digimon');
  assert.equal(townConfig.getHistoryTimeline().undoCount, 0);
  const digiTpl =
    SPAWNABLE_TEMPLATES.find((t) => t.category === 'Digimon World') || SPAWNABLE_TEMPLATES[0];
  const digiObj = townConfig.spawnObject(digiTpl.id, 10, 10);
  assert.ok(digiObj);
  assert.equal(townConfig.getHistoryTimeline().undoCount, 1);

  townConfig.setActiveWorld('town');
  assert.equal(townConfig.getHistoryTimeline().undoCount, townUndoCount);
  assert.ok(townConfig.getBuilding(spawned.id));

  unsubNotify();
  unsubBridge();
  console.log('✅ TownConfig History 2.0 integration tests passed');
}

function runDataSafetyTests() {
  townConfig.setActiveWorld('dark-castle');
  assert.equal(townConfig.getSaveStatus().state, 'synced_file');
  assert.equal(townConfig.getSaveStatus().warnBeforeUnload, false);

  // 1. Editing marks unsaved & triggers beforeunload warning; Undo clears it cleanly
  const sampleTpl = SPAWNABLE_TEMPLATES[0];
  const added = townConfig.spawnObject(sampleTpl.id, 12, 14);
  assert.ok(added);
  const movedTarget = townConfig.getBuildings().find((b) => b.id !== added.id);
  assert.ok(movedTarget);
  const origX = movedTarget.x;
  const origY = movedTarget.y;
  townConfig.setBuildingPos(movedTarget.id, origX + 2, origY + 1);
  townConfig.setTileOverride(15, 16, 'royal_carpet');

  const dirtyStatus = townConfig.getSaveStatus();
  assert.equal(dirtyStatus.state, 'unsaved');
  assert.equal(dirtyStatus.warnBeforeUnload, true);
  assert.equal(dirtyStatus.needsDiskCommit, true);

  // 2. Visual Diff Details reports added/modified buildings & changed tiles
  const visualDiff = townConfig.getVisualDiffDetails();
  assert.ok(visualDiff.addedBuildings.some((b) => b.id === added.id));
  const modEntry = visualDiff.modifiedBuildings.find((m) => m.current.id === movedTarget.id);
  assert.ok(modEntry);
  assert.equal(modEntry.origX, origX);
  assert.equal(modEntry.origY, origY);
  assert.ok(visualDiff.changedTiles.some((t) => t.x === 15 && t.y === 16));

  // 3. Soft delete moves existing object into Trash Bin & restoreBuilding brings it back
  townConfig.deleteBuilding(movedTarget.id);
  assert.ok(townConfig.getTrashedBuildings().some((b) => b.id === movedTarget.id));
  assert.ok(townConfig.getVisualDiffDetails().removedBuildings.some((b) => b.id === movedTarget.id));
  assert.equal(townConfig.restoreBuilding(movedTarget.id), true);
  assert.equal(townConfig.getTrashedBuildings().some((b) => b.id === movedTarget.id), false);

  // 4. exportLayoutJson & markExportedJson produce pure schema-v2 JSON & silence unload warning
  const jsonParsed = JSON.parse(townConfig.exportLayoutJson()) as {
    version: number;
    buildings: unknown[];
    tiles: unknown[];
  };
  assert.equal(jsonParsed.version, 2);
  assert.ok(Array.isArray(jsonParsed.buildings) && jsonParsed.buildings.length > 0);
  assert.ok(Array.isArray(jsonParsed.tiles));
  townConfig.markExportedJson();
  assert.equal(townConfig.getSaveStatus().state, 'browser_only');
  assert.equal(townConfig.getSaveStatus().warnBeforeUnload, false);

  // 5. resetToDefaults creates automatic 'Auto' backup snapshot & can be restored or undone
  townConfig.resetToDefaults();
  const autoSnap = townConfig.getNamedSnapshots().find((s) => s.slot === 'Auto');
  assert.ok(autoSnap, 'Reset must create automatic backup in Slot Auto');
  assert.equal(townConfig.getSaveStatus().state, 'synced_file');

  assert.equal(townConfig.loadNamedSnapshot('Auto'), true);
  assert.ok(townConfig.getBuilding(added.id), 'Loading Slot Auto must restore pre-reset edits');

  console.log('✅ TownConfig Data Safety (Fase 3) tests passed');
}

function runFase4UxAndClipboardTests() {
  // 1. Centralized Shortcut Registry completeness & integrity
  assert.ok(EDITOR_SHORTCUT_GROUPS.length === 3);
  assert.ok(EDITOR_SHORTCUTS.length >= 20);
  const groupIds = new Set(EDITOR_SHORTCUT_GROUPS.map((g) => g.id));
  const shortcutIds = new Set<string>();
  for (const s of EDITOR_SHORTCUTS) {
    assert.ok(groupIds.has(s.group), `Invalid group ${s.group}`);
    assert.ok(!shortcutIds.has(s.id), `Duplicate shortcut id ${s.id}`);
    shortcutIds.add(s.id);
    assert.ok(s.label.length > 0 && s.keys.length > 0);
  }
  for (const requiredId of ['undo', 'redo', 'copy', 'paste', 'shortcuts_help', 'context_menu', 'zen']) {
    assert.ok(shortcutIds.has(requiredId), `Missing required shortcut ${requiredId}`);
  }

  // 2. Cross-world JSON clipboard codec roundtrip & validation
  townConfig.setActiveWorld('town');
  const tpl = SPAWNABLE_TEMPLATES[0];
  assert.ok(tpl);
  const srcObj = townConfig.spawnObject(tpl.id, 10, 12);
  assert.ok(srcObj);
  srcObj.locked = true;

  const payload = serializeEditorClipboard(
    [{ item: srcObj, relX: 0, relY: 0 }],
    'town',
    1700000000000
  );
  assert.equal(payload.kind, EDITOR_CLIPBOARD_KIND);
  const rawJson = JSON.stringify(payload);
  const parsed = parseEditorClipboard(rawJson);
  assert.ok(parsed);
  assert.equal(parsed.sourceWorld, 'town');
  assert.equal(parsed.copiedAt, 1700000000000);
  assert.equal(parsed.items.length, 1);
  assert.equal(parsed.items[0].item.locked, false, 'Clipboard decode resets locked flag');

  assert.equal(parseEditorClipboard('not json'), null);
  assert.equal(parseEditorClipboard('{"kind":"wrong","items":[]}'), null);
  assert.equal(parseEditorClipboard(JSON.stringify({ kind: EDITOR_CLIPBOARD_KIND, items: [] })), null);

  // 3. Cross-world paste (town -> digimon) clamps to 100x100 bounds, mints fresh ID & is undoable
  townConfig.setActiveWorld('digimon');
  const digiUndoBefore = townConfig.getHistoryTimeline().undoCount;
  const pasted = townConfig.insertExternalBuildingsBatch(
    parsed.items.map((clip) => ({
      item: clip.item,
      x: 99 + clip.relX,
      y: 99 + clip.relY,
    }))
  );
  assert.equal(pasted.length, 1);
  assert.notEqual(pasted[0].id, srcObj.id, 'Cross-world paste must allocate fresh destination ID');
  assert.ok(pasted[0].x + pasted[0].w <= 100, 'Cross-world paste must clamp X to digimon bounds');
  assert.ok(pasted[0].y + pasted[0].h <= 100, 'Cross-world paste must clamp Y to digimon bounds');
  assert.equal(townConfig.getHistoryTimeline().undoCount, digiUndoBefore + 1);
  assert.ok(townConfig.undoStep());
  assert.equal(townConfig.getBuilding(pasted[0].id), undefined, 'Undo in target world removes pasted object');

  console.log('✅ Fase 4 UX, Shortcut Registry & Cross-World Clipboard tests passed');
}

runHistoryManagerUnitTests();
runTownConfigTransactionTests();
runDataSafetyTests();
runFase4UxAndClipboardTests();
