import { getDigimonById } from '../../engine/digimonCatalog';
import {
  DIGIMON_HERO_REF_HEIGHT,
  getAllCustomDigimonScaleOverrides,
  inferSizeClassForHeight,
  markCustomDigimonScalesSaved,
  resetCustomDigimonScale,
  resolveDigimonOverworldHeight,
  setCustomDigimonScale,
  type DigimonBodySizeClass,
} from '../../engine/digimonBodyScale';
import { getDigimonSpritesSync } from '../../engine/digiSpriteLoader';
import { getDigimonMountScale, resolveMountRig, type MountPosture } from '../../engine/mountRigConfig';
import {
  MOUNT_SCALE_DEFAULT,
  MOUNT_SCALE_MAX,
  MOUNT_SCALE_MIN,
  PLAYER_SCALE_MAX,
  PLAYER_SCALE_MIN,
  PLAYER_SCALE_STEP,
  applySavedMountPresetTo,
  exportMountPresetsPayload,
  getEffectiveRidePosition,
  getEffectiveRiderScale,
  getPlayerScale,
  getResolvedDirAdjustment,
  getSavedMountPresetEntries,
  importMountPresetsPayload,
  markMountPresetsSaved,
  nudgeRideDirPosition,
  resetMountRiderScale,
  resetPlayerScale,
  resetRideDirPosition,
  restoreMountPresetSnapshot,
  saveMountPresetSnapshot,
  setMountRiderScale,
  setPlayerScale,
  updateRideDirAdjustment,
  updateRidePosition,
  type RideDirKey,
  type RideLayerMode,
  type RideSeatPreset,
} from '../../engine/playerAppearanceConfig';
import { sfx } from '../../game/sfx';
import { computeAutoBobWalkKeys, computeAutoFitConfig } from './autoFit';
import type { OverlaysController } from './overlays';
import { STEP_OPTIONS, formatDirBadge, type RideStudioStore } from './state';
import {
  applyTemplateToMountConfig,
  createTemplateFromMount,
  deleteRideTemplate,
  loadRideTemplates,
  persistTemplatesToProject,
  saveRideTemplate,
} from './templates';
import type { InspectorSectionId } from './types';

export interface InspectorController {
  sync(): void;
  saveAllToProject(): Promise<void>;
  runAutoFit(): void;
  cyclePosture(): void;
  toggleVerified(): void;
}

export function mountInspector(
  dialog: HTMLDialogElement,
  store: RideStudioStore,
  overlays: OverlaysController
): InspectorController {
  const accordionBtns = dialog.querySelectorAll<HTMLButtonElement>('[data-rs-acc-toggle]');

  const syncAccordionState = () => {
    dialog.querySelectorAll<HTMLElement>('[data-rs-acc-item]').forEach((item) => {
      const id = item.getAttribute('data-rs-acc-item') as InspectorSectionId | null;
      const isOpen = id === store.openSection;
      item.classList.toggle('is-open', isOpen);
      const body = item.querySelector<HTMLElement>('.rterm-acc-body');
      body?.classList.toggle('hidden', !isOpen);
    });
  };

  accordionBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-rs-acc-toggle') as InspectorSectionId | null;
      if (!id) return;
      sfx.select();
      store.openSection = store.openSection === id ? store.openSection : id;
      syncAccordionState();
    });
  });

  const refreshTemplateSelect = () => {
    const sel = dialog.querySelector<HTMLSelectElement>('#rs-template-select');
    if (!sel) return;
    const templates = loadRideTemplates();
    const prevVal = sel.value;
    sel.innerHTML = '';
    for (const tpl of templates) {
      const opt = document.createElement('option');
      opt.value = tpl.id;
      opt.textContent = `${tpl.name} (${tpl.posture.toUpperCase()})${tpl.builtin ? ' [Built-in]' : ''}`;
      sel.appendChild(opt);
    }
    if (prevVal && templates.some((t) => t.id === prevVal)) {
      sel.value = prevVal;
    }
    const curTpl = templates.find((t) => t.id === sel.value) ?? templates[0];
    const descEl = dialog.querySelector<HTMLElement>('#rs-template-desc');
    if (descEl) descEl.textContent = curTpl?.description || 'Scale-adaptive mount template';
    const delBtn = dialog.querySelector<HTMLButtonElement>('#rs-template-del-btn');
    if (delBtn) delBtn.disabled = !curTpl || Boolean(curTpl.builtin);
  };

  const sync = () => {
    syncAccordionState();
    const mountId = store.selectedMountId;
    const mountName = store.getMountDisplayName(mountId);
    const digiEntry = getDigimonById(mountId);
    const rigSpec = resolveMountRig(mountId, digiEntry);
    const ridePos = getEffectiveRidePosition(mountId);
    const effPosture = store.getEffectivePosture(mountId, ridePos);
    const adj = getResolvedDirAdjustment(ridePos, store.activeDir);
    const savedEntries = getSavedMountPresetEntries();
    const savedMap = new Map(savedEntries.map((e) => [e.mountId, e.config]));
    const isSaved = savedMap.has(mountId);

    // 1. SEAT summary & controls
    const stepIdx = STEP_OPTIONS[store.stepIdx];
    const stepBtn = dialog.querySelector<HTMLButtonElement>('#rs-step-btn');
    if (stepBtn) stepBtn.textContent = `${stepIdx}PX`;

    const dirBadge = formatDirBadge(store.activeDir);
    const fx = adj.offsetX > 0 ? `+${adj.offsetX}` : String(adj.offsetX);
    const fy = adj.offsetY > 0 ? `+${adj.offsetY}` : String(adj.offsetY);
    const xyEl = dialog.querySelector<HTMLElement>('#rs-xy-val');
    if (xyEl) xyEl.textContent = `${dirBadge} ${fx},${fy}`;

    const seatSummary = dialog.querySelector<HTMLElement>('#rs-acc-sum-seat');
    if (seatSummary) seatSummary.textContent = `${dirBadge} ${fx},${fy}`;

    dialog.querySelectorAll<HTMLButtonElement>('[data-rs-preset]').forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-rs-preset') === ridePos.preset);
    });

    const layerBtn = dialog.querySelector<HTMLButtonElement>('#rs-layer-btn');
    if (layerBtn) {
      layerBtn.textContent = `LAYER: ${adj.layer.toUpperCase()}`;
      layerBtn.classList.toggle('is-active', adj.layer !== 'auto');
    }

    const flipBtn = dialog.querySelector<HTMLButtonElement>('#rs-flip-btn');
    if (flipBtn) {
      flipBtn.textContent = adj.flipRider ? 'FLIP: ON' : 'FLIP: OFF';
      flipBtn.classList.toggle('is-active', adj.flipRider);
    }

    // 2. RIDER SCALE (Mount default vs This direction only)
    dialog.querySelectorAll<HTMLButtonElement>('[data-rs-scale-scope]').forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-rs-scale-scope') === store.scaleScope);
    });
    const activeScale =
      store.editMode === 'hero'
        ? getPlayerScale()
        : store.scaleScope === 'dir'
          ? adj.riderScale ?? getEffectiveRiderScale(mountId)
          : getEffectiveRiderScale(mountId);
    const pct = Math.round(activeScale * 100);
    const slider = dialog.querySelector<HTMLInputElement>('#rs-scale-slider');
    if (slider) slider.value = String(pct);
    const scaleVal = dialog.querySelector<HTMLElement>('#rs-scale-val');
    if (scaleVal) scaleVal.textContent = `${pct}%`;
    const scaleSum = dialog.querySelector<HTMLElement>('#rs-acc-sum-scale');
    if (scaleSum) {
      scaleSum.textContent =
        store.editMode === 'hero'
          ? `HERO ${pct}%`
          : store.scaleScope === 'dir'
            ? `${dirBadge}:${pct}%`
            : `${pct}%`;
    }
    const scaleCap = dialog.querySelector<HTMLElement>('#rs-scale-cap');
    if (scaleCap) {
      scaleCap.textContent =
        store.editMode === 'hero'
          ? 'HERO WALKING SIZE'
          : store.scaleScope === 'dir'
            ? `RIDER ON ${mountName.toUpperCase()} (${dirBadge} ONLY)`
            : `HERO★ RIDER ON ${mountName.toUpperCase()}`;
    }
    dialog.querySelectorAll<HTMLButtonElement>('[data-rs-scale-preset]').forEach((b) => {
      const pv = Number(b.getAttribute('data-rs-scale-preset'));
      b.classList.toggle('is-active', Math.abs(pv - activeScale) < 0.02);
    });

    // 3. POSTURE
    const postureSum = dialog.querySelector<HTMLElement>('#rs-acc-sum-posture');
    if (postureSum) {
      postureSum.textContent = `${effPosture.toUpperCase()}${ridePos.postureOverride ? '*' : ''}`;
    }
    dialog.querySelectorAll<HTMLButtonElement>('[data-rs-posture]').forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-rs-posture') === effPosture);
    });

    // 4. MOUNT & SHADOW
    const effMountScale =
      ridePos.mountScale ??
      (digiEntry ? Math.round(getDigimonMountScale(digiEntry) * 100) / 100 : 1.18);
    const msSlider = dialog.querySelector<HTMLInputElement>('#rs-mount-scale-slider');
    if (msSlider) {
      msSlider.value = String(Math.round(effMountScale * 100));
      msSlider.disabled = !digiEntry;
    }
    const msVal = dialog.querySelector<HTMLElement>('#rs-mount-scale-val');
    if (msVal) msVal.textContent = digiEntry ? `${effMountScale.toFixed(2)}×` : 'PMD 1.18×';

    const digiSlider = dialog.querySelector<HTMLInputElement>('#rs-digi-slider');
    const digiReadout = dialog.querySelector<HTMLElement>('#rs-digi-size-readout');
    const digiSizeBox = dialog.querySelector<HTMLElement>('#rs-digi-size-box');
    if (digiEntry) {
      digiSizeBox?.classList.remove('opacity-50', 'pointer-events-none');
      const h = resolveDigimonOverworldHeight(digiEntry.id, digiEntry.overworldTargetHeight || 32);
      if (digiSlider) digiSlider.value = String(h);
      if (digiReadout) {
        digiReadout.textContent = `${h} px · ${(h / DIGIMON_HERO_REF_HEIGHT).toFixed(2)}× Hero`;
      }
      const cls = inferSizeClassForHeight(h);
      dialog.querySelectorAll<HTMLButtonElement>('[data-rs-digi-preset]').forEach((b) => {
        b.classList.toggle('is-active', b.getAttribute('data-rs-digi-preset') === cls);
      });
    } else {
      digiSizeBox?.classList.add('opacity-50', 'pointer-events-none');
      if (digiReadout) digiReadout.textContent = 'DIGIMON ONLY';
    }

    const sh = ridePos.seatShadow ?? {
      rx: rigSpec.seatShadowRx ?? 5,
      ry: rigSpec.seatShadowRy ?? 2.1,
      visible: true,
    };
    const shVisBtn = dialog.querySelector<HTMLButtonElement>('#rs-shadow-vis-btn');
    if (shVisBtn) {
      shVisBtn.textContent = sh.visible ? 'SHADOW: ON' : 'SHADOW: OFF';
      shVisBtn.classList.toggle('is-active', sh.visible);
    }
    const shRxSlider = dialog.querySelector<HTMLInputElement>('#rs-shadow-rx');
    if (shRxSlider) shRxSlider.value = String(sh.rx);
    const shRxVal = dialog.querySelector<HTMLElement>('#rs-shadow-rx-val');
    if (shRxVal) shRxVal.textContent = `${sh.rx}px`;

    const shRySlider = dialog.querySelector<HTMLInputElement>('#rs-shadow-ry');
    if (shRySlider) shRySlider.value = String(sh.ry);
    const shRyVal = dialog.querySelector<HTMLElement>('#rs-shadow-ry-val');
    if (shRyVal) shRyVal.textContent = `${sh.ry}px`;

    const mountSum = dialog.querySelector<HTMLElement>('#rs-acc-sum-mount');
    if (mountSum) mountSum.textContent = digiEntry ? `${effMountScale.toFixed(2)}×` : 'PMD';

    // 5. WALK KEYS (F1..F4)
    const walkKeys = adj.walkKeys ?? [
      { dx: 0, dy: 0 },
      { dx: 0, dy: 0 },
      { dx: 0, dy: 0 },
      { dx: 0, dy: 0 },
    ];
    dialog.querySelectorAll<HTMLButtonElement>('[data-rs-walk-frame]').forEach((b) => {
      const idx = Number(b.getAttribute('data-rs-walk-frame'));
      b.classList.toggle('is-active', store.fixedWalkFrame === idx);
      const wk = walkKeys[idx] ?? { dx: 0, dy: 0 };
      const hasVal = wk.dx !== 0 || wk.dy !== 0;
      b.classList.toggle('has-key', hasVal);
      b.title = `Lock Frame ${idx + 1} (${wk.dx},${wk.dy})`;
    });
    const wkReadout = dialog.querySelector<HTMLElement>('#rs-walk-key-readout');
    if (wkReadout) {
      if (store.fixedWalkFrame !== null) {
        const curK = walkKeys[store.fixedWalkFrame] ?? { dx: 0, dy: 0 };
        wkReadout.textContent = `LOCKED F${store.fixedWalkFrame + 1}: dx=${curK.dx}, dy=${curK.dy}`;
      } else {
        wkReadout.textContent = walkKeys.map((k, i) => `F${i + 1}:${k.dx},${k.dy}`).join(' · ');
      }
    }
    const wkSum = dialog.querySelector<HTMLElement>('#rs-acc-sum-walk');
    if (wkSum) {
      const activeCount = walkKeys.filter((k) => k.dx !== 0 || k.dy !== 0).length;
      wkSum.textContent = store.fixedWalkFrame !== null ? `F${store.fixedWalkFrame + 1}` : `${activeCount}/4`;
    }
    const autoBobBtn = dialog.querySelector<HTMLButtonElement>('#rs-auto-bob-btn');
    if (autoBobBtn) autoBobBtn.disabled = !digiEntry;

    // 6. VALIDATION CHECK
    const issues = store.getIssuesForMount(mountId, ridePos, isSaved);
    const errWarnCount = issues.filter((i) => i.severity !== 'info').length;
    const checkSum = dialog.querySelector<HTMLElement>('#rs-acc-sum-check');
    if (checkSum) {
      checkSum.textContent = errWarnCount > 0 ? `⚠ ${errWarnCount}` : 'OK ✓';
      checkSum.classList.toggle('text-[#dc2626]', errWarnCount > 0);
    }
    const checkBadgeBtn = dialog.querySelector<HTMLButtonElement>('#rs-stage-warn-btn');
    if (checkBadgeBtn) {
      checkBadgeBtn.classList.toggle('hidden', errWarnCount === 0);
      if (errWarnCount > 0) checkBadgeBtn.textContent = `⚠ ${errWarnCount}`;
    }
    const checkList = dialog.querySelector<HTMLElement>('#rs-check-list');
    if (checkList) {
      if (issues.length === 0) {
        checkList.innerHTML = `<div class="p-2 rounded bg-[#dcfce7] border border-[#16a34a] font-mono text-[9.5px] font-bold text-[#14532d]">All active directions passed geometry checks!</div>`;
      } else {
        checkList.innerHTML = issues
          .map((iss) => {
            const badge = iss.severity === 'error' ? '🔴' : iss.severity === 'warn' ? '🟠' : '🟡';
            return `<button type="button" data-check-dir="${iss.dir}" class="w-full text-left flex items-center gap-1.5 p-1.5 rounded border border-[#cbd5e1] bg-white hover:bg-[#fef9c3] font-mono text-[9.5px] font-bold text-[#1e293b] cursor-pointer"><span>${badge}</span><span class="truncate">${iss.message}</span></button>`;
          })
          .join('');
        checkList.querySelectorAll<HTMLButtonElement>('[data-check-dir]').forEach((b) => {
          b.addEventListener('click', () => {
            const d = b.getAttribute('data-check-dir') as RideDirKey | null;
            if (!d) return;
            sfx.select();
            store.activeDir = d;
            store.emit({});
          });
        });
      }
    }

    // 7. TEMPLATES
    refreshTemplateSelect();
    const filteredIds = store.getFilteredMountIdsForBulk(savedMap);
    const bulkBtn = dialog.querySelector<HTMLButtonElement>('#rs-template-bulk-btn');
    if (bulkBtn) bulkBtn.textContent = `BULK APPLY (${filteredIds.length})`;

    // 8. VERIFIED footer button
    const verifyBtn = dialog.querySelector<HTMLButtonElement>('#rs-verify-btn');
    if (verifyBtn) {
      const verified = isSaved && ridePos.status === 'verified';
      verifyBtn.textContent = verified ? 'VERIFIED ✓ (V)' : '✓ MARK VERIFIED (V)';
      verifyBtn.classList.toggle('is-verified', verified);
    }
  };

  // --- Shared Mutators with 50-step Undo/Redo Recording ---
  const mutateMount = (
    label: string,
    fn: () => void,
    rebuildRoster = false,
    dir?: RideDirKey
  ) => {
    const pre = store.capturePreSnapshot(store.selectedMountId);
    fn();
    const post = store.capturePreSnapshot(store.selectedMountId);
    store.recordHistory(label, store.selectedMountId, pre, post, dir);
    store.emit({ rebuildRoster });
  };

  const runAutoFit = () => {
    const id = store.selectedMountId;
    const item = store.getItem(id);
    const cur = getEffectiveRidePosition(id);
    const posture = store.getEffectivePosture(id, cur);
    const fitted = computeAutoFitConfig(
      id,
      posture,
      cur,
      item.entry,
      item.entry ? getDigimonSpritesSync(item.entry.id) : null,
      store.dirMode === '8d'
    );
    mutateMount(
      `${item.name} · Auto-Fit (${posture.toUpperCase()})`,
      () => {
        restoreMountPresetSnapshot(id, fitted);
        store.setStatus(`Auto-fitted ${item.name} seat using ${posture.toUpperCase()} silhouette.`, 'ok');
      },
      true
    );
    sfx.confirm();
  };

  const cyclePosture = () => {
    const order: MountPosture[] = ['saddle', 'shoulder', 'pillion', 'aura-platform'];
    const cur = store.getEffectivePosture(store.selectedMountId);
    const next = order[(order.indexOf(cur) + 1) % order.length];
    mutateMount(`${store.getMountDisplayName(store.selectedMountId)} · Posture ${next}`, () => {
      updateRidePosition({ postureOverride: next }, store.selectedMountId);
      store.setStatus(`Posture set to ${next.toUpperCase()}.`);
    });
    sfx.select();
  };

  const toggleVerified = () => {
    const cur = getEffectiveRidePosition(store.selectedMountId);
    const nextStatus = cur.status === 'verified' ? 'draft' : 'verified';
    mutateMount(
      `${store.getMountDisplayName(store.selectedMountId)} · ${nextStatus.toUpperCase()}`,
      () => {
        saveMountPresetSnapshot(store.selectedMountId);
        updateRidePosition({ status: nextStatus }, store.selectedMountId);
        store.setStatus(
          nextStatus === 'verified'
            ? `${store.getMountDisplayName(store.selectedMountId)} marked VERIFIED!`
            : `${store.getMountDisplayName(store.selectedMountId)} marked DRAFT.`,
          nextStatus === 'verified' ? 'ok' : 'info'
        );
      },
      true
    );
    if (nextStatus === 'verified') sfx.catchSuccess();
    else sfx.select();
  };

  const saveAllToProject = async () => {
    saveMountPresetSnapshot(store.selectedMountId);
    const ridePayload = exportMountPresetsPayload();
    const scaleOverrides = getAllCustomDigimonScaleOverrides();
    let savedRideOk = false;
    let mountCount = Object.keys(ridePayload.mounts).length;

    try {
      const res = await fetch('/api/dev/save-mount-presets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ridePayload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) throw new Error('Dev API unavailable');
      mountCount = data.count ?? mountCount;
      markMountPresetsSaved();
      savedRideOk = true;

      if (store.digiScaleDirty) {
        const sRes = await fetch('/api/dev/save-digimon-scales', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ overrides: scaleOverrides }),
        });
        if (sRes.ok) {
          markCustomDigimonScalesSaved();
          store.digiScaleDirty = false;
        }
      }

      await persistTemplatesToProject();
    } catch {
      savedRideOk = false;
    }

    if (savedRideOk) {
      sfx.catchSuccess();
      const syncLed = dialog.querySelector<HTMLElement>('.rterm-led--sync');
      syncLed?.classList.add('is-flashing');
      window.setTimeout(() => syncLed?.classList.remove('is-flashing'), 900);
      store.setStatus(`Saved ${mountCount} preset(s) to src/data/mountRidePresets.json!`, 'ok');
    } else {
      sfx.select();
      store.setStatus('Pinned locally in browser (use COPY JSON on static builds).', 'warn');
    }
    store.emit({ rebuildRoster: true });
  };

  // --- Bind SEAT Controls ---
  dialog.querySelectorAll<HTMLButtonElement>('[data-rs-preset]').forEach((b) => {
    b.addEventListener('click', () => {
      const preset = b.getAttribute('data-rs-preset') as RideSeatPreset | null;
      if (!preset) return;
      sfx.select();
      store.editMode = 'mount';
      mutateMount(`${store.getMountDisplayName(store.selectedMountId)} · Preset ${preset}`, () => {
        updateRidePosition({ preset }, store.selectedMountId);
        store.statusMessage = null;
      });
    });
  });

  dialog.querySelector('#rs-step-btn')?.addEventListener('click', () => {
    sfx.select();
    store.stepIdx = (store.stepIdx + 1) % STEP_OPTIONS.length;
    store.emit({});
  });

  dialog.querySelectorAll<HTMLButtonElement>('[data-rs-nudge]').forEach((b) => {
    b.addEventListener('click', (e) => {
      const raw = b.getAttribute('data-rs-nudge') || '0,0';
      const [rx, ry] = raw.split(',').map(Number);
      const step = (e as MouseEvent).altKey ? 1 : STEP_OPTIONS[store.stepIdx];
      sfx.select();
      store.editMode = 'mount';
      if (store.fixedWalkFrame !== null) {
        const cur = getResolvedDirAdjustment(
          getEffectiveRidePosition(store.selectedMountId),
          store.activeDir
        );
        const wks = cur.walkKeys
          ? cur.walkKeys.map((k) => ({ ...k }))
          : [{ dx: 0, dy: 0 }, { dx: 0, dy: 0 }, { dx: 0, dy: 0 }, { dx: 0, dy: 0 }];
        const f = store.fixedWalkFrame;
        wks[f] = {
          dx: wks[f].dx + Math.sign(rx || 0) * step,
          dy: wks[f].dy + Math.sign(ry || 0) * step,
        };
        mutateMount(
          `${store.getMountDisplayName(store.selectedMountId)} · F${f + 1} nudge`,
          () => updateRideDirAdjustment(store.activeDir, { walkKeys: wks }, store.selectedMountId),
          false,
          store.activeDir
        );
      } else {
        mutateMount(
          `${store.getMountDisplayName(store.selectedMountId)} · ${formatDirBadge(store.activeDir)} nudge`,
          () =>
            nudgeRideDirPosition(
              store.activeDir,
              Math.sign(rx || 0) * step,
              Math.sign(ry || 0) * step,
              store.selectedMountId
            ),
          false,
          store.activeDir
        );
      }
    });
  });

  dialog.querySelector('#rs-layer-btn')?.addEventListener('click', () => {
    sfx.select();
    store.editMode = 'mount';
    const cur = getResolvedDirAdjustment(getEffectiveRidePosition(store.selectedMountId), store.activeDir);
    const order: RideLayerMode[] = ['auto', 'front', 'back'];
    const nextLayer = order[(order.indexOf(cur.layer) + 1) % order.length];
    mutateMount(
      `${store.getMountDisplayName(store.selectedMountId)} · ${formatDirBadge(store.activeDir)} layer ${nextLayer}`,
      () => updateRideDirAdjustment(store.activeDir, { layer: nextLayer }, store.selectedMountId),
      false,
      store.activeDir
    );
  });

  dialog.querySelector('#rs-flip-btn')?.addEventListener('click', () => {
    sfx.select();
    store.editMode = 'mount';
    const cur = getResolvedDirAdjustment(getEffectiveRidePosition(store.selectedMountId), store.activeDir);
    mutateMount(
      `${store.getMountDisplayName(store.selectedMountId)} · ${formatDirBadge(store.activeDir)} flip`,
      () => updateRideDirAdjustment(store.activeDir, { flipRider: !cur.flipRider }, store.selectedMountId),
      false,
      store.activeDir
    );
  });

  dialog.querySelector('#rs-ride-rst')?.addEventListener('click', () => {
    sfx.select();
    mutateMount(
      `${store.getMountDisplayName(store.selectedMountId)} · Reset seat`,
      () => {
        const res = resetRideDirPosition(store.activeDir, store.selectedMountId);
        store.setStatus(
          res.resetScope === 'dir'
            ? `Cleared ${formatDirBadge(store.activeDir)} custom shift.`
            : `Reset ${store.getMountDisplayName(store.selectedMountId)} seat to AUTO.`
        );
      },
      true,
      store.activeDir
    );
  });

  dialog.querySelector('#rs-mirror-ns-btn')?.addEventListener('click', () => {
    sfx.select();
    const targetDir: RideDirKey = store.activeDir === 'up' ? 'down' : 'up';
    const sourceDir: RideDirKey = store.activeDir === 'up' ? 'up' : 'down';
    const cur = getResolvedDirAdjustment(getEffectiveRidePosition(store.selectedMountId), sourceDir);
    mutateMount(
      `${store.getMountDisplayName(store.selectedMountId)} · Mirror N↔S`,
      () => {
        updateRideDirAdjustment(
          targetDir,
          { offsetX: cur.offsetX, offsetY: cur.offsetY, layer: cur.layer },
          store.selectedMountId
        );
        store.setStatus(`Mirrored ${sourceDir === 'up' ? 'N' : 'S'} to ${targetDir === 'up' ? 'N' : 'S'}.`, 'ok');
      },
      false,
      targetDir
    );
  });

  dialog.querySelector('#rs-copy-all-dirs-btn')?.addEventListener('click', () => {
    sfx.select();
    const cur = getResolvedDirAdjustment(getEffectiveRidePosition(store.selectedMountId), store.activeDir);
    mutateMount(
      `${store.getMountDisplayName(store.selectedMountId)} · Sync Y/Layer all dirs`,
      () => {
        const dirs: RideDirKey[] =
          store.dirMode === '8d'
            ? ['up', 'ne', 'right', 'se', 'down', 'sw', 'left', 'nw']
            : ['up', 'down', 'left', 'right'];
        for (const d of dirs) {
          updateRideDirAdjustment(d, { offsetY: cur.offsetY, layer: cur.layer }, store.selectedMountId);
        }
        store.setStatus(`Applied Y=${cur.offsetY} & LAYER=${cur.layer.toUpperCase()} across all dirs.`, 'ok');
      }
    );
  });

  // --- Bind RIDER SCALE Controls ---
  dialog.querySelectorAll<HTMLButtonElement>('[data-rs-scale-scope]').forEach((b) => {
    b.addEventListener('click', () => {
      const s = b.getAttribute('data-rs-scale-scope') as 'mount' | 'dir' | null;
      if (!s) return;
      sfx.select();
      store.scaleScope = s;
      store.emit({});
    });
  });

  const applyScale = (nextScale: number) => {
    const clamped = Math.max(PLAYER_SCALE_MIN, Math.min(PLAYER_SCALE_MAX, Math.round(nextScale * 100) / 100));
    if (store.editMode === 'hero') {
      setPlayerScale(clamped);
      store.emit({});
      return;
    }
    if (store.scaleScope === 'dir') {
      mutateMount(
        `${store.getMountDisplayName(store.selectedMountId)} · ${formatDirBadge(store.activeDir)} scale ${Math.round(clamped * 100)}%`,
        () => updateRideDirAdjustment(store.activeDir, { riderScale: clamped }, store.selectedMountId),
        false,
        store.activeDir
      );
    } else {
      mutateMount(
        `${store.getMountDisplayName(store.selectedMountId)} · Rider scale ${Math.round(clamped * 100)}%`,
        () => setMountRiderScale(clamped, store.selectedMountId)
      );
    }
  };

  const scaleSlider = dialog.querySelector<HTMLInputElement>('#rs-scale-slider');
  scaleSlider?.addEventListener('input', () => applyScale(Number(scaleSlider.value) / 100));
  dialog.querySelector('#rs-scale-dec')?.addEventListener('click', () => {
    sfx.select();
    const cur =
      store.editMode === 'hero'
        ? getPlayerScale()
        : store.scaleScope === 'dir'
          ? getResolvedDirAdjustment(getEffectiveRidePosition(store.selectedMountId), store.activeDir).riderScale ??
            getEffectiveRiderScale(store.selectedMountId)
          : getEffectiveRiderScale(store.selectedMountId);
    applyScale(cur - PLAYER_SCALE_STEP);
  });
  dialog.querySelector('#rs-scale-inc')?.addEventListener('click', () => {
    sfx.select();
    const cur =
      store.editMode === 'hero'
        ? getPlayerScale()
        : store.scaleScope === 'dir'
          ? getResolvedDirAdjustment(getEffectiveRidePosition(store.selectedMountId), store.activeDir).riderScale ??
            getEffectiveRiderScale(store.selectedMountId)
          : getEffectiveRiderScale(store.selectedMountId);
    applyScale(cur + PLAYER_SCALE_STEP);
  });
  dialog.querySelector('#rs-scale-rst')?.addEventListener('click', () => {
    sfx.select();
    if (store.editMode === 'hero') {
      resetPlayerScale();
      store.setStatus('Hero walking scale reset to 100%.');
      store.emit({});
    } else if (store.scaleScope === 'dir') {
      mutateMount(
        `${store.getMountDisplayName(store.selectedMountId)} · Clear dir scale`,
        () => updateRideDirAdjustment(store.activeDir, { riderScale: undefined }, store.selectedMountId)
      );
    } else {
      mutateMount(`${store.getMountDisplayName(store.selectedMountId)} · Reset rider scale`, () =>
        resetMountRiderScale(store.selectedMountId)
      );
    }
  });
  dialog.querySelectorAll<HTMLButtonElement>('[data-rs-scale-preset]').forEach((b) => {
    b.addEventListener('click', () => {
      const pv = Number(b.getAttribute('data-rs-scale-preset'));
      if (Number.isFinite(pv)) {
        sfx.select();
        applyScale(pv);
      }
    });
  });

  // --- Bind POSTURE Controls ---
  dialog.querySelectorAll<HTMLButtonElement>('[data-rs-posture]').forEach((b) => {
    b.addEventListener('click', () => {
      const p = b.getAttribute('data-rs-posture') as MountPosture | null;
      if (!p) return;
      sfx.select();
      mutateMount(`${store.getMountDisplayName(store.selectedMountId)} · Posture ${p}`, () => {
        updateRidePosition({ postureOverride: p }, store.selectedMountId);
        store.setStatus(`Posture set to ${p.toUpperCase()}.`);
      }, true);
    });
  });

  dialog.querySelector('#rs-posture-rst')?.addEventListener('click', () => {
    sfx.select();
    mutateMount(
      `${store.getMountDisplayName(store.selectedMountId)} · Reset posture`,
      () => {
        updateRidePosition({ postureOverride: undefined }, store.selectedMountId);
        store.setStatus('Restored auto-detected mount posture.');
      },
      true
    );
  });

  // --- Bind MOUNT & SHADOW Controls ---
  const msSlider = dialog.querySelector<HTMLInputElement>('#rs-mount-scale-slider');
  msSlider?.addEventListener('input', () => {
    const val = Math.max(MOUNT_SCALE_MIN, Math.min(MOUNT_SCALE_MAX, Number(msSlider.value) / 100));
    updateRidePosition({ mountScale: val }, store.selectedMountId);
    store.emit({});
  });
  msSlider?.addEventListener('change', () => {
    const val = Math.max(MOUNT_SCALE_MIN, Math.min(MOUNT_SCALE_MAX, Number(msSlider.value) / 100));
    store.markRecent(store.selectedMountId);
    store.setStatus(`Mount ridden scale set to ${val.toFixed(2)}×.`);
  });
  dialog.querySelector('#rs-mount-scale-rst')?.addEventListener('click', () => {
    sfx.select();
    mutateMount(`${store.getMountDisplayName(store.selectedMountId)} · Reset mount scale`, () => {
      updateRidePosition({ mountScale: undefined }, store.selectedMountId);
      store.setStatus(`Reset mount ridden scale (${MOUNT_SCALE_DEFAULT}× default curve).`);
    });
  });

  const applyDigiHeight = (nextH: number, explicitClass?: DigimonBodySizeClass) => {
    const entry = getDigimonById(store.selectedMountId);
    if (!entry) return;
    const updated = setCustomDigimonScale(entry.id, nextH, explicitClass ?? inferSizeClassForHeight(nextH));
    entry.overworldTargetHeight = updated.targetHeight;
    store.digiScaleDirty = true;
    store.emit({});
  };
  const digiSlider = dialog.querySelector<HTMLInputElement>('#rs-digi-slider');
  digiSlider?.addEventListener('input', () => applyDigiHeight(Number(digiSlider.value)));
  dialog.querySelector('#rs-digi-dec')?.addEventListener('click', () => {
    sfx.select();
    applyDigiHeight(resolveDigimonOverworldHeight(store.selectedMountId, 32) - 1);
  });
  dialog.querySelector('#rs-digi-inc')?.addEventListener('click', () => {
    sfx.select();
    applyDigiHeight(resolveDigimonOverworldHeight(store.selectedMountId, 32) + 1);
  });
  dialog.querySelector('#rs-digi-rst')?.addEventListener('click', () => {
    const entry = getDigimonById(store.selectedMountId);
    if (!entry) return;
    const restored = resetCustomDigimonScale(entry.id);
    entry.overworldTargetHeight = restored.targetHeight;
    store.digiScaleDirty = true;
    sfx.select();
    store.setStatus(`Restored ${entry.name} overworld height to ${restored.targetHeight} px.`);
  });
  dialog.querySelectorAll<HTMLButtonElement>('[data-rs-digi-preset]').forEach((b) => {
    b.addEventListener('click', () => {
      const cls = b.getAttribute('data-rs-digi-preset') as DigimonBodySizeClass | null;
      const h = Number(b.getAttribute('data-rs-digi-h') || 32);
      if (cls) {
        sfx.select();
        applyDigiHeight(h, cls);
      }
    });
  });

  const updateShadow = (patch: Partial<{ rx: number; ry: number; visible: boolean }>) => {
    const rigSpec = resolveMountRig(store.selectedMountId, getDigimonById(store.selectedMountId));
    const cur = getEffectiveRidePosition(store.selectedMountId).seatShadow ?? {
      rx: rigSpec.seatShadowRx ?? 5,
      ry: rigSpec.seatShadowRy ?? 2.1,
      visible: true,
    };
    updateRidePosition({ seatShadow: { ...cur, ...patch } }, store.selectedMountId);
    store.emit({});
  };
  dialog.querySelector('#rs-shadow-vis-btn')?.addEventListener('click', () => {
    sfx.select();
    const cur = getEffectiveRidePosition(store.selectedMountId).seatShadow;
    updateShadow({ visible: cur ? !cur.visible : false });
  });
  const shRxSlider = dialog.querySelector<HTMLInputElement>('#rs-shadow-rx');
  shRxSlider?.addEventListener('input', () => updateShadow({ rx: Number(shRxSlider.value) }));
  const shRySlider = dialog.querySelector<HTMLInputElement>('#rs-shadow-ry');
  shRySlider?.addEventListener('input', () => updateShadow({ ry: Number(shRySlider.value) }));

  // --- Bind WALK KEYS Controls ---
  dialog.querySelectorAll<HTMLButtonElement>('[data-rs-walk-frame]').forEach((b) => {
    b.addEventListener('click', () => {
      const idx = Number(b.getAttribute('data-rs-walk-frame'));
      if (!Number.isFinite(idx)) return;
      sfx.select();
      store.fixedWalkFrame = store.fixedWalkFrame === idx ? null : idx;
      if (store.fixedWalkFrame !== null) store.animMode = 'walk';
      store.emit({});
    });
  });

  dialog.querySelector('#rs-copy-f1-btn')?.addEventListener('click', () => {
    sfx.select();
    const adj = getResolvedDirAdjustment(getEffectiveRidePosition(store.selectedMountId), store.activeDir);
    const f1 = adj.walkKeys?.[0] ?? { dx: 0, dy: 0 };
    mutateMount(
      `${store.getMountDisplayName(store.selectedMountId)} · Copy F1 to F1..F4`,
      () => {
        updateRideDirAdjustment(
          store.activeDir,
          { walkKeys: [f1, { ...f1 }, { ...f1 }, { ...f1 }] },
          store.selectedMountId
        );
        store.setStatus(`Copied F1 (${f1.dx},${f1.dy}) across F1..F4.`, 'ok');
      },
      false,
      store.activeDir
    );
  });

  dialog.querySelector('#rs-auto-bob-btn')?.addEventListener('click', () => {
    const digi = getDigimonById(store.selectedMountId);
    const sprites = digi ? getDigimonSpritesSync(digi.id) : null;
    if (!digi || !sprites) {
      sfx.bump();
      store.setStatus('Wait for Digimon sprites to load before Auto-Bob.', 'warn');
      return;
    }
    const ridePos = getEffectiveRidePosition(digi.id);
    const keys = computeAutoBobWalkKeys(digi, sprites, store.activeDir, ridePos.mountScale);
    sfx.confirm();
    mutateMount(
      `${digi.name} · Auto-Bob (${formatDirBadge(store.activeDir)})`,
      () => {
        updateRideDirAdjustment(store.activeDir, { walkKeys: keys }, digi.id);
        store.setStatus(
          `Auto-Bob calibrated for ${formatDirBadge(store.activeDir)}: ${keys.map((k, i) => `F${i + 1}:${k.dy}`).join(' ')}`,
          'ok'
        );
      },
      false,
      store.activeDir
    );
  });

  dialog.querySelector('#rs-walk-clear-btn')?.addEventListener('click', () => {
    sfx.select();
    store.fixedWalkFrame = null;
    mutateMount(
      `${store.getMountDisplayName(store.selectedMountId)} · Clear walk keys`,
      () => updateRideDirAdjustment(store.activeDir, { walkKeys: [] }, store.selectedMountId),
      false,
      store.activeDir
    );
  });

  // --- Bind TEMPLATES Controls ---
  const tplSel = dialog.querySelector<HTMLSelectElement>('#rs-template-select');
  tplSel?.addEventListener('change', refreshTemplateSelect);

  dialog.querySelector('#rs-template-apply-btn')?.addEventListener('click', () => {
    const tpl = loadRideTemplates().find((t) => t.id === tplSel?.value);
    if (!tpl) return;
    sfx.confirm();
    const id = store.selectedMountId;
    const item = store.getItem(id);
    const applied = applyTemplateToMountConfig(tpl, id, item.entry);
    mutateMount(
      `${item.name} · Apply "${tpl.name}"`,
      () => {
        restoreMountPresetSnapshot(id, applied);
        store.setStatus(`Applied template "${tpl.name}" onto ${item.name}.`, 'ok');
      },
      true
    );
  });

  dialog.querySelector('#rs-template-save-btn')?.addEventListener('click', () => {
    const input = dialog.querySelector<HTMLInputElement>('#rs-template-name-input');
    const rawName = input?.value.trim() || `${store.getMountDisplayName(store.selectedMountId)} Seat`;
    const cfg = getEffectiveRidePosition(store.selectedMountId);
    const effPosture = store.getEffectivePosture(store.selectedMountId, cfg);
    const tpl = createTemplateFromMount(
      rawName,
      `Calibrated from ${store.getMountDisplayName(store.selectedMountId)}`,
      store.selectedMountId,
      cfg,
      effPosture,
      getDigimonById(store.selectedMountId)
    );
    saveRideTemplate(tpl);
    if (input) input.value = '';
    refreshTemplateSelect();
    if (tplSel) tplSel.value = tpl.id;
    refreshTemplateSelect();
    void persistTemplatesToProject();
    sfx.catchSuccess();
    store.setStatus(`Saved reusable template "${tpl.name}"!`, 'ok');
  });

  dialog.querySelector('#rs-template-del-btn')?.addEventListener('click', () => {
    const id = tplSel?.value;
    if (!id) return;
    sfx.select();
    deleteRideTemplate(id);
    refreshTemplateSelect();
    void persistTemplatesToProject();
    store.setStatus('Deleted custom template.');
  });

  dialog.querySelector('#rs-template-bulk-btn')?.addEventListener('click', () => {
    const tpl = loadRideTemplates().find((t) => t.id === tplSel?.value);
    if (!tpl) return;
    const savedMap = new Map(getSavedMountPresetEntries().map((e) => [e.mountId, e.config]));
    const targetIds = store.getFilteredMountIdsForBulk(savedMap);
    if (targetIds.length === 0) {
      sfx.bump();
      store.setStatus('No mounts matched current roster filter for Bulk Apply.', 'warn');
      return;
    }
    sfx.select();
    overlays.openBulkConfirm(tpl, targetIds, () => {
      for (const id of targetIds) {
        const item = store.getItem(id);
        const applied = applyTemplateToMountConfig(tpl, id, item.entry);
        restoreMountPresetSnapshot(id, applied);
      }
      sfx.catchSuccess();
      store.setStatus(`Bulk-applied "${tpl.name}" to ${targetIds.length} mount(s)!`, 'ok');
      store.emit({ rebuildRoster: true });
    });
  });

  // --- Bind IO Controls ---
  const copyJson = async () => {
    const jsonText = JSON.stringify(exportMountPresetsPayload(), null, 2);
    try {
      await navigator.clipboard.writeText(jsonText);
      sfx.catchSuccess();
      store.setStatus('Copied v2 ride presets JSON to clipboard!', 'ok');
    } catch {
      sfx.select();
      store.setStatus('Clipboard access denied by browser.', 'warn');
    }
  };
  dialog.querySelector('#rs-copy-io-btn')?.addEventListener('click', copyJson);
  dialog.querySelector('#rs-export-btn')?.addEventListener('click', copyJson);

  dialog.querySelector('#rs-import-toggle-btn')?.addEventListener('click', () => {
    sfx.select();
    dialog.querySelector('#rs-import-box')?.classList.toggle('hidden');
  });

  dialog.querySelector('#rs-import-apply-btn')?.addEventListener('click', () => {
    const ta = dialog.querySelector<HTMLTextAreaElement>('#rs-import-textarea');
    if (!ta?.value.trim()) return;
    const res = importMountPresetsPayload(ta.value);
    if (!res.ok) {
      sfx.bump();
      store.setStatus(`Import failed: ${res.error}`, 'warn');
      return;
    }
    sfx.catchSuccess();
    dialog.querySelector('#rs-import-box')?.classList.add('hidden');
    store.setStatus(`Imported ${res.count} mount preset(s)! Review Diff & SAVE ALL.`, 'ok');
    store.emit({ rebuildRoster: true });
  });

  // Card USE copy event from Roster
  dialog.addEventListener('rs:copy-preset-from', ((e: CustomEvent<{ sourceMountId: string }>) => {
    const src = e.detail?.sourceMountId;
    if (!src) return;
    sfx.select();
    mutateMount(
      `${store.getMountDisplayName(store.selectedMountId)} · Copy from ${store.getMountDisplayName(src)}`,
      () => {
        applySavedMountPresetTo(src, store.selectedMountId);
        store.setStatus(
          `Copied ${store.getMountDisplayName(src)} preset onto ${store.getMountDisplayName(store.selectedMountId)}.`,
          'ok'
        );
      },
      true
    );
  }) as EventListener);

  dialog.querySelector('#rs-verify-btn')?.addEventListener('click', toggleVerified);

  return {
    sync,
    saveAllToProject,
    runAutoFit,
    cyclePosture,
    toggleVerified,
  };
}
