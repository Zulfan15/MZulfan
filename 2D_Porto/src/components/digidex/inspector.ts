import { DIGIMON_CATALOG } from '../../engine/digimonCatalog';
import {
  DIGIMON_HERO_REF_HEIGHT,
  getAllCustomDigimonScaleOverrides,
  hasCustomDigimonScaleOverride,
  inferSizeClassForHeight,
  markCustomDigimonScalesSaved,
  resetCustomDigimonScale,
  resolveDigimonOverworldHeight,
  setCustomDigimonScale,
  type DigimonBodySizeClass,
} from '../../engine/digimonBodyScale';
import {
  computeDigiMatchup,
  evaluateDigiSquadSynergy,
  getDigiScanPercent,
  getDigiSquad,
  getRelatedDigimon,
  pickCounterRival,
  setDigiSquadSlot,
  toggleDigiInSquad,
} from '../../engine/digimonDexData';
import { getDigimonIconSync, requestDigimonIcon } from '../../engine/digiSpriteLoader';
import {
  getEffectiveRidePosition,
  hasCustomRidePosition,
} from '../../engine/playerAppearanceConfig';
import { sfx } from '../../game/sfx';
import type { DexStageController } from './stageCanvas';
import type { DigiDexStore } from './state';
import type { DexTab } from './types';

function buildStatsRadarSvg(stats: {
  hp: number;
  mp: number;
  atk: number;
  def: number;
  spd: number;
  int: number;
}): string {
  const cx = 64;
  const cy = 58;
  const r = 42;
  const vals: Array<[string, number, number]> = [
    ['HP', stats.hp, 999],
    ['ATK', stats.atk, 680],
    ['DEF', stats.def, 640],
    ['SPD', stats.spd, 650],
    ['INT', stats.int, 660],
    ['MP', stats.mp, 880],
  ];

  const pt = (idx: number, ratio: number): [number, number] => {
    const ang = -Math.PI / 2 + (idx * Math.PI * 2) / 6;
    return [cx + Math.cos(ang) * r * ratio, cy + Math.sin(ang) * r * ratio];
  };

  const ring = (ratio: number) =>
    vals.map((_, i) => pt(i, ratio).map((v) => v.toFixed(1)).join(',')).join(' ');

  const polyPts = vals
    .map(([, val, max], i) => {
      const ratio = Math.max(0.18, Math.min(1, val / max));
      return pt(i, ratio).map((v) => v.toFixed(1)).join(',');
    })
    .join(' ');

  const labels = vals
    .map(([lbl], i) => {
      const [lx, ly] = pt(i, 1.24);
      return `<text x="${lx.toFixed(1)}" y="${(ly + 3).toFixed(1)}" text-anchor="middle" font-family="monospace" font-size="7.5" font-weight="900" fill="#1b3664">${lbl}</text>`;
    })
    .join('');

  const spokes = vals
    .map((_, i) => {
      const [px, py] = pt(i, 1);
      return `<line x1="${cx}" y1="${cy}" x2="${px.toFixed(1)}" y2="${py.toFixed(1)}" stroke="#cbd5e1" stroke-width="1"/>`;
    })
    .join('');

  return `
    <svg viewBox="0 0 128 116" class="w-full max-w-[128px] h-auto block mx-auto" aria-label="6-axis stats radar chart">
      <polygon points="${ring(1)}" fill="#e2e8f0" stroke="#64748b" stroke-width="1.2"/>
      <polygon points="${ring(0.66)}" fill="none" stroke="#94a3b8" stroke-width="0.9"/>
      <polygon points="${ring(0.33)}" fill="none" stroke="#94a3b8" stroke-width="0.9"/>
      ${spokes}
      <polygon points="${polyPts}" fill="rgba(255, 106, 0, 0.36)" stroke="#ff6a00" stroke-width="1.8"/>
      ${labels}
    </svg>
  `;
}

export interface DexInspectorController {
  sync(): void;
  openRideStudio(): void;
  warpToMap(): void;
}

export function mountDexInspector(
  dialog: HTMLDialogElement,
  store: DigiDexStore,
  stage: DexStageController,
  onCloseModal: () => void
): DexInspectorController {
  const rivalSelect = dialog.querySelector<HTMLSelectElement>('#digidex-rival-select');
  const clashReadout = dialog.querySelector<HTMLElement>('#digidex-clash-readout');
  const sizeSlider = dialog.querySelector<HTMLInputElement>('#digidex-size-slider');
  const sizeSaveStatus = dialog.querySelector<HTMLElement>('#digidex-size-save-status');

  // Populate rival dropdown once
  if (rivalSelect && rivalSelect.options.length === 0) {
    for (const item of store.allItems) {
      const opt = document.createElement('option');
      opt.value = item.entry.id;
      opt.textContent = `${item.dexNo} ${item.entry.name} (${item.entry.attribute})`;
      rivalSelect.appendChild(opt);
    }
  }

  const sync = () => {
    const item = store.getActiveItem();
    const entry = item.entry;
    const profile = item.profile;
    const placedMap = store.getPlacedMap();
    const placedCoords = store.explicitCoords ?? placedMap.get(entry.id) ?? null;

    // Folder Tabs
    dialog.querySelectorAll<HTMLButtonElement>('[data-dex-tab]').forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-dex-tab') === store.rightTab);
    });
    const tabList: DexTab[] = ['data', 'stats', 'compare', 'tune'];
    for (const t of tabList) {
      dialog.querySelector(`#dterm-pane-${t}`)?.classList.toggle('hidden', store.rightTab !== t);
    }

    // --- TAB 1: DATA ---
    const moveName = dialog.querySelector<HTMLElement>('#digidex-move-name');
    if (moveName) moveName.textContent = entry.signatureMove;
    const moveCost = dialog.querySelector<HTMLElement>('#digidex-move-cost');
    if (moveCost) moveCost.textContent = `PWR ${profile.movePower} · MP ${profile.moveMp}`;
    const matchup = dialog.querySelector<HTMLElement>('#digidex-matchup-strip');
    if (matchup) {
      matchup.textContent = `STRONG VS ${profile.strongAgainst.toUpperCase()} · WEAK VS ${profile.weakAgainst.toUpperCase()}`;
    }
    const famFull = dialog.querySelector<HTMLElement>('#digidex-family-full');
    if (famFull) famFull.textContent = `${profile.familyName} [${profile.familyCode}]`;
    const loreEl = dialog.querySelector<HTMLElement>('#digidex-lore');
    if (loreEl) loreEl.textContent = entry.lore;

    const noteEl = dialog.querySelector<HTMLElement>('#digidex-custom-note');
    if (noteEl) {
      if (store.customDialogue && store.customDialogue !== entry.lore) {
        noteEl.textContent = `"${store.customDialogue}"`;
        noteEl.classList.remove('hidden');
      } else {
        noteEl.classList.add('hidden');
      }
    }

    const relatedBox = dialog.querySelector<HTMLElement>('#digidex-related-list');
    if (relatedBox) {
      const related = getRelatedDigimon(entry, DIGIMON_CATALOG, 4);
      relatedBox.innerHTML = related
        .map(
          (r) =>
            `<button type="button" data-related-id="${r.id}" class="dterm-mini-btn truncate" title="Inspect ${r.name}">${r.name}</button>`
        )
        .join('');
      relatedBox.querySelectorAll<HTMLButtonElement>('[data-related-id]').forEach((b) => {
        b.addEventListener('click', () => {
          const id = b.getAttribute('data-related-id');
          const next = id ? store.itemById.get(id)?.entry : undefined;
          if (next) {
            sfx.select();
            store.setActiveEntry(next);
          }
        });
      });
    }

    const coordsEl = dialog.querySelector<HTMLElement>('#digidex-coords-text');
    if (coordsEl) {
      coordsEl.textContent = placedCoords
        ? `COORDS (${placedCoords.x}, ${placedCoords.y}) · ON MAP`
        : 'CATALOG READY · NOT PLACED';
    }
    const creditEl = dialog.querySelector<HTMLElement>('#digidex-credit');
    if (creditEl) creditEl.textContent = entry.credit;
    const warpBtn = dialog.querySelector<HTMLButtonElement>('#btn-digidex-warp');
    if (warpBtn) warpBtn.disabled = !placedCoords;

    // --- TAB 2: STATS + RADAR + SQUAD ---
    const pwrBadge = dialog.querySelector<HTMLElement>('#dterm-pwr-badge');
    if (pwrBadge) pwrBadge.textContent = `PWR ${profile.stats.pwr} · APT ${profile.stats.apt}`;

    const radarBox = dialog.querySelector<HTMLElement>('#dterm-radar-wrap');
    if (radarBox) {
      radarBox.innerHTML = buildStatsRadarSvg(profile.stats);
    }

    const barsEl = dialog.querySelector<HTMLElement>('#dterm-stat-bars');
    if (barsEl) {
      const rows: Array<[string, number, number, string]> = [
        ['HP', profile.stats.hp, 999, '#22c55e'],
        ['MP', profile.stats.mp, 880, '#0ea5e9'],
        ['ATK', profile.stats.atk, 680, '#f97316'],
        ['DEF', profile.stats.def, 640, '#6366f1'],
        ['SPD', profile.stats.spd, 650, '#eab308'],
        ['INT', profile.stats.int, 660, '#ec4899'],
      ];
      barsEl.innerHTML = rows
        .map(([lbl, v, max, color]) => {
          const pct = Math.min(100, Math.round((v / max) * 100));
          return `<div class="dterm-stat-row"><span>${lbl}</span><div class="dterm-stat-track"><div class="dterm-stat-fill" style="width:${pct}%;background:${color};"></div></div><span style="text-align:right;">${v}</span></div>`;
        })
        .join('');
    }

    const attrSum = dialog.querySelector<HTMLElement>('#dterm-attr-summary');
    if (attrSum) attrSum.textContent = entry.attribute.toUpperCase();
    dialog.querySelectorAll<HTMLElement>('[data-tri]').forEach((node) => {
      node.classList.toggle('is-active', node.getAttribute('data-tri') === entry.attribute);
    });

    const scanPct = getDigiScanPercent(entry.id);
    const scanPctEl = dialog.querySelector<HTMLElement>('#dterm-scan-pct');
    if (scanPctEl) scanPctEl.textContent = `${scanPct}% / 200%`;
    const scanFill = dialog.querySelector<HTMLElement>('#dterm-scan-fill');
    if (scanFill) scanFill.style.width = `${Math.round((scanPct / 200) * 100)}%`;

    // 3-Slot Party Squad Dock
    const squadIds = getDigiSquad();
    const synergy = evaluateDigiSquadSynergy(squadIds, DIGIMON_CATALOG);
    const squadMeta = dialog.querySelector<HTMLElement>('#dterm-squad-meta');
    if (squadMeta) {
      squadMeta.textContent = `RANK ${synergy.rank} · PWR ${synergy.totalPwr}`;
    }
    const squadNote = dialog.querySelector<HTMLElement>('#dterm-squad-note');
    if (squadNote) squadNote.textContent = synergy.summary;

    const squadToggleBtn = dialog.querySelector<HTMLButtonElement>('#btn-digidex-squad-toggle');
    if (squadToggleBtn) {
      const inSquad = squadIds.includes(entry.id);
      squadToggleBtn.textContent = inSquad ? 'REMOVE FROM SQUAD' : '+ ADD TO SQUAD';
      squadToggleBtn.classList.toggle('is-active', inSquad);
    }

    const squadSlotsEl = dialog.querySelector<HTMLElement>('#dterm-squad-slots');
    if (squadSlotsEl) {
      squadSlotsEl.innerHTML = [0, 1, 2]
        .map((slotIdx) => {
          const sid = squadIds[slotIdx];
          const sItem = sid ? store.itemById.get(sid) : null;
          if (!sItem) {
            return `
              <div class="dterm-squad-slot is-empty" data-squad-assign="${slotIdx}" title="Click to assign ${entry.name} to Slot ${slotIdx + 1}">
                <span class="font-mono text-[8.5px] font-bold text-[#64748b]">SLOT ${slotIdx + 1} · + ASSIGN</span>
              </div>`;
          }
          const iconUrl = getDigimonIconSync(sItem.entry.id);
          if (!iconUrl) {
            requestDigimonIcon(sItem.entry.id, () => {
              if (dialog.open) sync();
            });
          }
          return `
            <div class="dterm-squad-slot">
              <div class="w-6 h-6 rounded bg-[#0b1929] border border-[#0a1220] flex items-center justify-center overflow-hidden shrink-0">
                ${iconUrl ? `<img src="${iconUrl}" alt="" class="w-5 h-5 object-contain" style="image-rendering:pixelated;" />` : `<span class="text-[8px] font-mono text-[#7dd3fc]">${sItem.entry.id.slice(0, 2).toUpperCase()}</span>`}
              </div>
              <button type="button" data-squad-inspect="${sItem.entry.id}" class="flex-1 text-left min-w-0 font-mono text-[9.5px] font-black text-[#142033] truncate cursor-pointer bg-transparent border-0 p-0">
                ${slotIdx === 0 ? '★ ' : ''}${sItem.entry.name}
              </button>
              <button type="button" data-squad-clear="${slotIdx}" class="text-[9px] font-mono font-black text-[#dc2626] px-1 cursor-pointer bg-transparent border-0" title="Remove">×</button>
            </div>`;
        })
        .join('');

      squadSlotsEl.querySelectorAll<HTMLElement>('[data-squad-assign]').forEach((el) => {
        el.addEventListener('click', () => {
          const slot = Number(el.getAttribute('data-squad-assign')) as 0 | 1 | 2;
          sfx.confirm();
          setDigiSquadSlot(slot, entry.id);
          store.emit({ rebuildRoster: false });
        });
      });
      squadSlotsEl.querySelectorAll<HTMLButtonElement>('[data-squad-inspect]').forEach((b) => {
        b.addEventListener('click', () => {
          const sid = b.getAttribute('data-squad-inspect');
          const found = sid ? store.itemById.get(sid)?.entry : undefined;
          if (found) {
            sfx.select();
            store.setActiveEntry(found);
          }
        });
      });
      squadSlotsEl.querySelectorAll<HTMLButtonElement>('[data-squad-clear]').forEach((b) => {
        b.addEventListener('click', () => {
          const slot = Number(b.getAttribute('data-squad-clear')) as 0 | 1 | 2;
          sfx.select();
          setDigiSquadSlot(slot, null);
          store.emit({ rebuildRoster: store.filterSpecial === 'squad' });
        });
      });
    }

    // --- TAB 3: COMPARE ---
    const rivalItem = store.getCompareItem();
    if (rivalSelect && rivalSelect.value !== rivalItem.entry.id) {
      rivalSelect.value = rivalItem.entry.id;
    }
    const matchupRes = computeDigiMatchup(entry, item.index, rivalItem.entry, rivalItem.index);

    const vsVerdictEl = dialog.querySelector<HTMLElement>('#digidex-vs-verdict');
    if (vsVerdictEl) {
      vsVerdictEl.textContent = `${entry.attribute.toUpperCase()} vs ${rivalItem.entry.attribute.toUpperCase()} · ${matchupRes.attackerMult}× ${matchupRes.verdict}`;
      vsVerdictEl.className = `dterm-vs-banner ${
        matchupRes.verdict === 'ADVANTAGE'
          ? 'is-adv'
          : matchupRes.verdict === 'DISADVANTAGE'
            ? 'is-dis'
            : 'is-even'
      }`;
    }

    const deltaGrid = dialog.querySelector<HTMLElement>('#digidex-compare-grid');
    if (deltaGrid) {
      const pairs: Array<[string, number, number, number]> = [
        ['PWR', profile.stats.pwr, rivalItem.profile.stats.pwr, matchupRes.statDeltas.pwr],
        ['HP', profile.stats.hp, rivalItem.profile.stats.hp, matchupRes.statDeltas.hp],
        ['MP', profile.stats.mp, rivalItem.profile.stats.mp, matchupRes.statDeltas.mp],
        ['ATK', profile.stats.atk, rivalItem.profile.stats.atk, matchupRes.statDeltas.atk],
        ['DEF', profile.stats.def, rivalItem.profile.stats.def, matchupRes.statDeltas.def],
        ['SPD', profile.stats.spd, rivalItem.profile.stats.spd, matchupRes.statDeltas.spd],
        ['INT', profile.stats.int, rivalItem.profile.stats.int, matchupRes.statDeltas.int],
      ];
      deltaGrid.innerHTML = pairs
        .map(([lbl, lVal, rVal, d]) => {
          const dText = d > 0 ? `+${d}` : String(d);
          const dClass = d > 0 ? 'text-[#15803d]' : d < 0 ? 'text-[#dc2626]' : 'text-[#475569]';
          return `
            <div class="dterm-delta-row">
              <span class="font-bold text-[#1b3664]">${lbl}</span>
              <span>${lVal}</span>
              <span class="font-black ${dClass}">${dText}</span>
              <span>${rVal}</span>
            </div>`;
        })
        .join('');
    }

    if (clashReadout) {
      const favLabel =
        matchupRes.favored === 'left'
          ? `${entry.name} FAVORED`
          : matchupRes.favored === 'right'
            ? `${rivalItem.entry.name} FAVORED`
            : 'DEAD HEAT';
      clashReadout.textContent = `${entry.name}: ~${matchupRes.attackerDamage} dmg vs ${rivalItem.entry.name}: ~${matchupRes.defenderDamage} dmg · ${favLabel}`;
    }

    // --- TAB 4: TUNE & RIDE STUDIO BRIDGE ---
    const scaleSpec = {
      sizeClass: inferSizeClassForHeight(resolveDigimonOverworldHeight(entry.id, item.defaultHeight)),
      targetHeight: resolveDigimonOverworldHeight(entry.id, item.defaultHeight),
    };
    const isCustomSize = hasCustomDigimonScaleOverride(entry.id);
    const heroRatio = (scaleSpec.targetHeight / DIGIMON_HERO_REF_HEIGHT).toFixed(2);
    const customCount = Object.keys(getAllCustomDigimonScaleOverrides()).length;

    const sizeReadout = dialog.querySelector<HTMLElement>('#digidex-size-readout');
    if (sizeReadout) sizeReadout.textContent = `${scaleSpec.targetHeight} px · ${heroRatio}× Hero`;
    const sizePx = dialog.querySelector<HTMLElement>('#digidex-size-px');
    if (sizePx) sizePx.textContent = `${scaleSpec.targetHeight} px`;
    if (sizeSlider) sizeSlider.value = String(scaleSpec.targetHeight);
    dialog.querySelector<HTMLElement>('#digidex-custom-tag')?.classList.toggle('hidden', !isCustomSize);

    const saveBtn = dialog.querySelector<HTMLButtonElement>('#btn-digidex-size-save');
    if (saveBtn) {
      saveBtn.textContent = customCount > 0 ? `SAVE TO PROJECT (${customCount})` : 'SAVE TO PROJECT';
    }
    dialog.querySelectorAll<HTMLButtonElement>('[data-size-preset]').forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-size-preset') === scaleSpec.sizeClass);
    });

    const rideStatusBadge = dialog.querySelector<HTMLElement>('#digidex-ride-seat-badge');
    if (rideStatusBadge) {
      const hasSeat = hasCustomRidePosition(entry.id);
      if (!hasSeat) {
        rideStatusBadge.textContent = 'AUTO RIG';
        rideStatusBadge.className = 'dterm-panel-meta text-[#475569]';
      } else {
        const seatCfg = getEffectiveRidePosition(entry.id);
        rideStatusBadge.textContent = seatCfg.status === 'verified' ? 'VERIFIED ✓' : 'CUSTOM DRAFT';
        rideStatusBadge.className =
          seatCfg.status === 'verified' ? 'dterm-panel-meta text-[#15803d]' : 'dterm-panel-meta text-[#d97706]';
      }
    }
  };

  // Actions
  const openRideStudio = () => {
    const id = store.activeId;
    onCloseModal();
    window.dispatchEvent(
      new CustomEvent('ride-studio:open', { detail: { mountId: id, tab: 'all' } })
    );
  };

  const warpToMap = () => {
    const placed = store.explicitCoords ?? store.getPlacedMap().get(store.activeId) ?? null;
    if (!placed) return;
    const name = store.getActiveItem().entry.name;
    onCloseModal();
    window.dispatchEvent(
      new CustomEvent('digimon:hub-warp', {
        detail: { x: placed.x, y: placed.y, label: name, pulse: true, safeNearest: true },
      })
    );
  };

  // Bind Folder Tabs
  dialog.querySelectorAll<HTMLButtonElement>('[data-dex-tab]').forEach((b) => {
    b.addEventListener('click', () => {
      const tab = b.getAttribute('data-dex-tab') as DexTab | null;
      if (!tab) return;
      sfx.select();
      store.rightTab = tab;
      if (tab === 'compare') store.stageMode = 'compare';
      else if (store.stageMode === 'compare') store.stageMode = 'battle';
      if (tab === 'tune' && !store.showHeroCompare) store.showHeroCompare = true;
      store.emit({});
    });
  });

  // Attribute Triangle click filter
  dialog.querySelectorAll<HTMLElement>('[data-tri]').forEach((node) => {
    node.addEventListener('click', () => {
      const triAttr = node.getAttribute('data-tri') || '';
      if (!triAttr) return;
      sfx.select();
      store.filterAttr = store.filterAttr === triAttr ? 'all' : triAttr;
      store.emit({ rebuildRoster: true });
    });
  });

  // Squad controls
  dialog.querySelector('#btn-digidex-squad-toggle')?.addEventListener('click', () => {
    sfx.confirm();
    toggleDigiInSquad(store.activeId);
    store.emit({ rebuildRoster: store.filterSpecial === 'squad' });
  });

  dialog.querySelector('#btn-digidex-summon-leader')?.addEventListener('click', () => {
    const leaderId = getDigiSquad()[0] || store.activeId;
    sfx.confirm();
    window.dispatchEvent(
      new CustomEvent('digimon:set-companion', { detail: { companionId: leaderId } })
    );
    store.emit({ rebuildRoster: false });
  });

  // Compare controls
  rivalSelect?.addEventListener('change', () => {
    if (!rivalSelect.value) return;
    sfx.select();
    store.compareId = rivalSelect.value;
    store.stageMode = 'compare';
    store.emit({});
  });

  dialog.querySelector('#btn-digidex-auto-rival')?.addEventListener('click', () => {
    sfx.select();
    store.compareId = pickCounterRival(store.getActiveItem().entry, DIGIMON_CATALOG).id;
    store.stageMode = 'compare';
    store.emit({});
  });

  dialog.querySelector('#btn-digidex-swap-rival')?.addEventListener('click', () => {
    const curLeft = store.activeId;
    const nextLeft = store.getCompareItem().entry;
    sfx.select();
    store.compareId = curLeft;
    store.setActiveEntry(nextLeft, undefined, false);
    store.stageMode = 'compare';
    store.rightTab = 'compare';
    store.emit({});
  });

  dialog.querySelector('#btn-digidex-clash')?.addEventListener('click', () => {
    stage.triggerClash();
  });

  // Tune controls
  const applyHeight = (nextH: number, explicitClass?: DigimonBodySizeClass) => {
    const entry = store.getActiveItem().entry;
    const updated = setCustomDigimonScale(entry.id, nextH, explicitClass ?? inferSizeClassForHeight(nextH));
    entry.overworldTargetHeight = updated.targetHeight;
    if (sizeSaveStatus) sizeSaveStatus.classList.add('hidden');
    store.emit({ rebuildRoster: store.sortBy === 'size' });
  };

  dialog.querySelectorAll<HTMLButtonElement>('[data-size-preset]').forEach((b) => {
    b.addEventListener('click', () => {
      const k = b.getAttribute('data-size-preset') as DigimonBodySizeClass | null;
      const h = Number(b.getAttribute('data-preset-height') || 32);
      if (k) {
        sfx.select();
        applyHeight(h, k);
      }
    });
  });

  sizeSlider?.addEventListener('input', () => applyHeight(Number(sizeSlider.value)));
  dialog.querySelector('#btn-digidex-size-dec')?.addEventListener('click', () => {
    sfx.select();
    applyHeight(resolveDigimonOverworldHeight(store.activeId, 32) - 1);
  });
  dialog.querySelector('#btn-digidex-size-inc')?.addEventListener('click', () => {
    sfx.select();
    applyHeight(resolveDigimonOverworldHeight(store.activeId, 32) + 1);
  });
  dialog.querySelector('#btn-digidex-size-reset')?.addEventListener('click', () => {
    const entry = store.getActiveItem().entry;
    const restored = resetCustomDigimonScale(entry.id);
    entry.overworldTargetHeight = restored.targetHeight;
    sfx.select();
    if (sizeSaveStatus) {
      sizeSaveStatus.textContent = `Restored ${entry.name} to default (${restored.targetHeight} px).`;
      sizeSaveStatus.className = 'font-mono text-[10px] font-bold text-[#334155]';
    }
    store.emit({ rebuildRoster: store.filterSpecial === 'custom' });
  });

  dialog.querySelector('#btn-digidex-size-save')?.addEventListener('click', async () => {
    const overrides = getAllCustomDigimonScaleOverrides();
    const count = Object.keys(overrides).length;
    if (sizeSaveStatus) {
      sizeSaveStatus.textContent = 'Saving custom Digimon sizes...';
      sizeSaveStatus.className = 'font-mono text-[10px] font-bold text-[#0369a1]';
    }
    try {
      const res = await fetch('/api/dev/save-digimon-scales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ overrides }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) throw new Error(data?.error || 'Dev API unavailable');
      markCustomDigimonScalesSaved();
      if (sizeSaveStatus) {
        sizeSaveStatus.textContent = `Saved ${count} custom size(s) to src/data/digimonScaleOverrides.json`;
        sizeSaveStatus.className = 'font-mono text-[10px] font-bold text-[#15803d]';
      }
      sfx.catchSuccess();
      store.emit({});
    } catch {
      if (sizeSaveStatus) {
        sizeSaveStatus.textContent = 'Saved in browser localStorage (Dev API runs under npm run dev).';
        sizeSaveStatus.className = 'font-mono text-[10px] font-bold text-[#d97706]';
      }
      sfx.select();
    }
  });

  dialog.querySelector('#btn-digidex-copy-scale-json')?.addEventListener('click', async () => {
    const text = JSON.stringify({ overrides: getAllCustomDigimonScaleOverrides() }, null, 2);
    try {
      await navigator.clipboard.writeText(text);
      sfx.catchSuccess();
      if (sizeSaveStatus) {
        sizeSaveStatus.textContent = 'Copied scale overrides JSON to clipboard!';
        sizeSaveStatus.className = 'font-mono text-[10px] font-bold text-[#15803d]';
      }
    } catch {
      sfx.bump();
    }
  });

  dialog.querySelector('#btn-digidex-warp')?.addEventListener('click', warpToMap);
  dialog.querySelector('#btn-digidex-open-studio-tune')?.addEventListener('click', openRideStudio);

  return {
    sync,
    openRideStudio,
    warpToMap,
  };
}
