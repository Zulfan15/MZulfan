/**
 * Automated Verification for Ride Calibrator v2 Data Model, 8-Way Rigging,
 * Validation Rules, Scale-Adaptive Templates, and Auto-Fit Heuristics (`npm run verify`).
 */
import assert from 'node:assert/strict';
import rawPresets from '../src/data/mountRidePresets.json';
import { getDigimonById, DIGIMON_CATALOG } from '../src/engine/digimonCatalog';
import { isDigiMajorStructureTile, resolveRideClass } from '../src/engine/rideClassRegistry';
import { applyRidePositionOverride, resolveMountRig } from '../src/engine/mountRigConfig';
import {
  ALL_RIDE_DIRS,
  MOUNT_SCALE_MAX,
  MOUNT_SCALE_MIN,
  WALK_KEY_MAX,
  WALK_KEY_MIN,
  exportMountPresetsPayload,
  getEffectiveRidePosition,
  getMirroredRideDir,
  getResolvedDirAdjustment,
  importMountPresetsPayload,
  updateRideDirAdjustment,
  updateRidePosition,
  type RidePositionConfig,
} from '../src/engine/playerAppearanceConfig';
import { computeAutoFitConfig } from '../src/components/ride-studio/autoFit';
import {
  applyTemplateToMountConfig,
  loadRideTemplates,
} from '../src/components/ride-studio/templates';
import {
  countBlockingIssues,
  validateMountConfig,
} from '../src/components/ride-studio/validation';

// 1. Canonical v1 / v2 backwards compatibility check
assert.ok(rawPresets && typeof rawPresets === 'object', 'mountRidePresets.json must parse');
const aresCfg = getEffectiveRidePosition('aresmon');
assert.equal(aresCfg.preset, 'back', 'Existing canonical preset for aresmon preserved');

const v1ImportRes = importMountPresetsPayload(
  JSON.stringify({
    version: 1,
    playerScale: 0.75,
    mounts: {
      __test_v1_mount: {
        preset: 'back',
        offsetX: 2,
        offsetY: -4,
        layer: 'auto',
        mirrorSides: true,
        dirOverrides: {
          down: { offsetX: 0, offsetY: -6 },
          left: { offsetX: -5, offsetY: -2, layer: 'front' },
        },
      },
    },
  })
);
assert.equal(v1ImportRes.ok, true, 'v1 JSON payload imports cleanly');
const testV1 = getEffectiveRidePosition('__test_v1_mount');
assert.equal(testV1.version, 2, 'Imported v1 preset migrates to version 2');
assert.equal(testV1.dirOverrides?.down?.offsetY, -6);

// 2. 8-way mirroring (left<->right, nw<->ne, sw<->se) & v2 bounds clamping
assert.equal(getMirroredRideDir('left'), 'right');
assert.equal(getMirroredRideDir('nw'), 'ne');
assert.equal(getMirroredRideDir('se'), 'sw');
assert.equal(getMirroredRideDir('up'), null);

updateRideDirAdjustment(
  'nw',
  {
    offsetX: -8,
    offsetY: -4,
    flipRider: true,
    walkKeys: [
      { dx: 2, dy: 40 },
      { dx: -30, dy: -2 },
      { dx: 0, dy: 1 },
      { dx: 1, dy: -1 },
    ],
  },
  '__test_v1_mount'
);
const mirroredAfter = getEffectiveRidePosition('__test_v1_mount');
const nwAdj = getResolvedDirAdjustment(mirroredAfter, 'nw');
const neAdj = getResolvedDirAdjustment(mirroredAfter, 'ne');
assert.equal(nwAdj.offsetX, -8);
assert.equal(neAdj.offsetX, 8, 'nw offsetX mirrors onto ne');
assert.equal(neAdj.offsetY, -4, 'nw offsetY copies onto ne');
assert.equal(neAdj.walkKeys?.[0]?.dy, WALK_KEY_MAX, 'walkKey positive delta clamped cleanly');
assert.equal(nwAdj.walkKeys?.[1]?.dx, WALK_KEY_MIN, 'walkKey negative delta clamped cleanly');
assert.equal(neAdj.walkKeys?.[1]?.dx, -WALK_KEY_MIN, 'walkKey negative dx mirrored cleanly');
assert.equal(neAdj.walkKeys?.[0]?.dx, -2, 'walkKey dx inverted on horizontal mirror');

// Mount scale & posture override
updateRidePosition(
  {
    postureOverride: 'saddle',
    mountScale: 2.5,
    seatShadow: { rx: 9, ry: 3, visible: true },
    status: 'verified',
  },
  '__test_v1_mount'
);
const v2Updated = getEffectiveRidePosition('__test_v1_mount');
assert.equal(v2Updated.postureOverride, 'saddle');
assert.equal(v2Updated.mountScale, MOUNT_SCALE_MAX, 'mountScale clamped to MOUNT_SCALE_MAX');
assert.ok((v2Updated.mountScale ?? 0) >= MOUNT_SCALE_MIN);
assert.equal(v2Updated.status, 'verified');

const rigSample = resolveMountRig('lancelomon', getDigimonById('lancelomon'));
const placementSample = applyRidePositionOverride(
  rigSample,
  'nw',
  v2Updated,
  getDigimonById('lancelomon'),
  undefined,
  1
);
assert.equal(placementSample.posture, 'saddle', 'postureOverride overrides default shoulder posture');
assert.equal(placementSample.flipRider, true);

const exported = exportMountPresetsPayload();
assert.equal(exported.version, 2, 'exportMountPresetsPayload emits version 2');
assert.equal(ALL_RIDE_DIRS.length, 8, 'All 8 compass directions registered');

// 3. Scale-adaptive templates across Digimon & Pokemon sizes
const templates = loadRideTemplates();
assert.ok(templates.length >= 4, 'Starter templates loaded from src/data/rideTemplates.json');
const dragonTpl = templates.find((t) => t.id === 'dragon-saddle') ?? templates[0];
const smallCfg = applyTemplateToMountConfig(dragonTpl, 'gammamon', getDigimonById('gammamon'));
const tallCfg = applyTemplateToMountConfig(dragonTpl, 'amaterasumon', getDigimonById('amaterasumon'));
const pkmCfg = applyTemplateToMountConfig(dragonTpl, 'charizard');
assert.ok(smallCfg.dirOverrides?.down && tallCfg.dirOverrides?.down && pkmCfg.dirOverrides?.down);
assert.ok(
  Math.abs(tallCfg.dirOverrides!.down!.offsetY) >= Math.abs(smallCfg.dirOverrides!.down!.offsetY),
  'Template offsets scale proportionally with mount sprite height'
);

// 4. Validation rules check
const badConfig: RidePositionConfig = {
  version: 2,
  preset: 'back',
  offsetX: 0,
  offsetY: 0,
  layer: 'front',
  dirOverrides: {
    down: { offsetX: 0, offsetY: -6, layer: 'front' }, // sits over mount face/head zone
    up: { offsetX: 46, offsetY: -46, layer: 'front' }, // out of bounds + floating
  },
};
const issues = validateMountConfig(
  'gammamon',
  badConfig,
  getDigimonById('gammamon'),
  {
    down: { coreTopOffset: 34, coreDrawW: 28, coreDrawH: 34 },
    up: { coreTopOffset: 34, coreDrawW: 28, coreDrawH: 34 },
    left: { coreTopOffset: 34, coreDrawW: 28, coreDrawH: 34 },
    right: { coreTopOffset: 34, coreDrawW: 28, coreDrawH: 34 },
  }
);
assert.ok(issues.some((i) => i.code === 'head-overlap'), 'Head overlap detector triggers');
assert.ok(issues.some((i) => i.code === 'floating'), 'Floating seat detector triggers');
assert.ok(issues.some((i) => i.code === 'out-of-bounds'), 'Out-of-bounds offset detector triggers');
assert.ok(issues.some((i) => i.code === 'unset-direction'), 'Unset cardinal direction hint triggers');
assert.ok(countBlockingIssues(issues) >= 3);

// 5. Auto-fit heuristics across 5 representative mounts (4 Digimon + 1 Pokemon)
for (const sampleId of ['aresmon', 'hypernovamon', 'gammamon', 'amaterasumon', 'charizard']) {
  const digi = getDigimonById(sampleId);
  const rig = resolveMountRig(sampleId, digi);
  const base = getEffectiveRidePosition(sampleId);
  const fitted = computeAutoFitConfig(sampleId, rig.posture, base, digi, null, true);
  for (const d of ALL_RIDE_DIRS) {
    const ov = fitted.dirOverrides?.[d];
    assert.ok(ov, `computeAutoFitConfig populates ${d} for ${sampleId}`);
    assert.ok(ov.offsetX >= -48 && ov.offsetX <= 48);
    assert.ok(ov.offsetY >= -48 && ov.offsetY <= 48);
  }
}

// 6. Sky Soar Winged Digimon Parity with Latios
assert.equal(resolveRideClass('latios'), 'sky', 'Latios resolves to sky rideClass');
const verifiedWingedDigimonIds = [
  // Classic DS & Digimon_HD
  'imp_fighter', 'imp_dragon', 'imp_paladin', 'black_imp', 'gallantmon_cm',
  'seraphimon', 'phoenixmon', 'herculeskabuterimon', 'malomyotismon', 'venommyotismon',
  'zhuqiaomon', 'belphemon', 'guardiangemon', 'valkyrimon', 'varodurumon',
  'crossmon', 'chronomon_dm', 'darkdramon', 'dorugoramon', 'rizegreymon',
  'shoutmon_ex6', 'ignisdramon',
  // Manual Roster
  'vortexdramon', 'vortexdramon_x', 'fivedramon', 'plusiamon', 'holloknightmon',
  'mastenamon', 'jupitermon_wm', 'bryweludramon', 'gracenovamon', 'examon_x',
  'amaterasumon', 'titamon_skull', 'titamon_skull_3d', 'jesmon_x', 'jesmon_x_3d', 'mazagamon', 'vamdramon',
  'megidramon_x', 'karatiamon', 'vexatiamon_berserker',
  // Live 3D Manifest (Winged / Soaring)
  'gracenovamon_3d', 'jupitermon_wm_3d', 'omnimon_alter_b_3d', 'omnimon_alter_s_3d', 'shinegreymon_3d',
  // Generated Manifest
  'regulusmon', 'heavymetaldramon', 'hazardgrowlmon', 'abyssmon', 'aegismon',
  'andromedamon', 'aphelionmon', 'asmodeusmon', 'asteroidmon', 'astrolabemon',
  'athenamon', 'atlasmon', 'auroramon', 'baldurmon', 'baphometmon', 'bastionmon',
  'belphemon_x', 'cabalmon', 'cavaliermon', 'celestiamon', 'claymoremon', 'cometmon',
  'conquistamon', 'dragoonmon', 'equinoxmon', 'frejamon', 'grimoiremon', 'hecatemon',
  'hoplitemon', 'hyperionmon', 'incubusmon', 'janusmon', 'javelinmon', 'kairosmon',
  'kenseimon', 'keplermon', 'khonsumon', 'kratosmon', 'lancelomon', 'legionmon', 'lichmon',
];
for (const id of verifiedWingedDigimonIds) {
  assert.ok(getDigimonById(id), `Winged Digimon id "${id}" must exist in DIGIMON_CATALOG`);
  assert.equal(resolveRideClass(id), 'sky', `Winged Digimon "${id}" must have sky rideClass (same as Latios)`);
}
for (const nonWingedId of [
  'craniamon_x', 'fenriloogamon_tm', 'neotitamon', 'gammamon', 'machinedramon', 'baihumon',
  'sleipmon_3d', 'titamon_twin_blade_3d',
]) {
  assert.equal(resolveRideClass(nonWingedId), 'charge', `Non-winged Digimon "${nonWingedId}" stays charge`);
}
for (const surfId of ['neptunemon', 'vikemon', 'kyogre']) {
  assert.equal(resolveRideClass(surfId), 'surf', `Aquatic mount "${surfId}" stays surf`);
}
const totalSkyDigimon = DIGIMON_CATALOG.filter((d) => resolveRideClass(d.id) === 'sky').length;
assert.ok(totalSkyDigimon >= verifiedWingedDigimonIds.length, `Expected >= ${verifiedWingedDigimonIds.length} sky Digimon, got ${totalSkyDigimon}`);
// File Island Sky Soar structure guards: Citadels & Yggdrasil stay solid; trees, ocean, lava, and scenic props remain soarable
assert.equal(isDigiMajorStructureTile(50, 48), true, 'Yggdrasil trunk stays solid during Sky Soar');
assert.equal(isDigiMajorStructureTile(76, 76), true, 'Celestia Citadel stays solid during Sky Soar');
assert.equal(isDigiMajorStructureTile(12, 13), false, 'File Island trees (flame_tree_1) are soarable during Sky Soar');
assert.equal(isDigiMajorStructureTile(8, 26), false, 'File Island volcanic lava is soarable during Sky Soar');
assert.equal(isDigiMajorStructureTile(4, 4), false, 'File Island open ocean is soarable during Sky Soar');

console.log(`✅ Ride Calibrator v2 checks passed (v1->v2 migration, 8-dir mirror, templates, validation, auto-fit, ${totalSkyDigimon}/${DIGIMON_CATALOG.length} Sky Soar Digimon parity with Latios)`);
