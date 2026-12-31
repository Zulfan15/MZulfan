import {
  getChangedMountDiffs,
  revertMountToCanonical,
} from '../../engine/playerAppearanceConfig';
import { sfx } from '../../game/sfx';
import { formatDirBadge, type RideStudioStore } from './state';
import type { RideTemplate } from './types';

export interface OverlaysController {
  openDiffModal(onConfirmSave: () => Promise<void>): void;
  openHistoryPopover(): void;
  openBulkConfirm(tpl: RideTemplate, targetIds: string[], onConfirmBulk: () => void): void;
  openShortcuts(): void;
  closeAll(): void;
  isSubOverlayOpen(): boolean;
}

export function mountOverlays(
  dialog: HTMLDialogElement,
  store: RideStudioStore
): OverlaysController {
  const backdrop = dialog.querySelector<HTMLElement>('#rs-suboverlay');
  const titleEl = dialog.querySelector<HTMLElement>('#rs-suboverlay-title');
  const bodyEl = dialog.querySelector<HTMLElement>('#rs-suboverlay-body');
  const footEl = dialog.querySelector<HTMLElement>('#rs-suboverlay-foot');
  const closeBtn = dialog.querySelector<HTMLButtonElement>('#rs-suboverlay-close');

  const closeAll = () => {
    backdrop?.classList.add('hidden');
  };

  closeBtn?.addEventListener('click', () => {
    sfx.select();
    closeAll();
  });

  backdrop?.addEventListener('click', (e) => {
    if (e.target === backdrop) closeAll();
  });

  const openDiffModal = (onConfirmSave: () => Promise<void>) => {
    if (!backdrop || !titleEl || !bodyEl || !footEl) return;
    const diffs = getChangedMountDiffs();
    titleEl.textContent = `PRE-SAVE DIFF REVIEW (${diffs.length} CHANGED)`;

    if (diffs.length === 0) {
      bodyEl.innerHTML = `<div class="p-3 font-mono text-[11px] font-bold text-[#334155]">No unsaved preset changes vs <code>src/data/mountRidePresets.json</code>. Saving will still update global Hero scale &amp; Digimon scale overrides if modified.</div>`;
    } else {
      const listHtml = diffs
        .map((d) => {
          const name = store.getMountDisplayName(d.mountId);
          const tag =
            d.kind === 'added'
              ? '<span class="px-1.5 py-0.5 rounded bg-[#16a34a] text-white text-[9px]">NEW</span>'
              : d.kind === 'removed'
                ? '<span class="px-1.5 py-0.5 rounded bg-[#dc2626] text-white text-[9px]">DELETED</span>'
                : '<span class="px-1.5 py-0.5 rounded bg-[#ea580c] text-white text-[9px]">MODIFIED</span>';
          const beforeDesc = d.before
            ? `${d.before.preset.toUpperCase()} · dirs:${Object.keys(d.before.dirOverrides ?? {}).length} · scale:${d.before.riderScale ? Math.round(d.before.riderScale * 100) + '%' : 'hero'}`
            : 'Default rig';
          const afterDesc = d.after
            ? `${(d.after.postureOverride ?? d.after.preset).toUpperCase()} · dirs:${Object.keys(d.after.dirOverrides ?? {}).length} · ${d.after.status === 'verified' ? 'VERIFIED' : 'DRAFT'}`
            : 'Removed (AUTO)';
          return `
            <div class="flex items-center justify-between gap-2 p-2 rounded border-2 border-[#94a3b8] bg-[#eef3f8]">
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-1.5 font-mono text-[11px] font-black text-[#142033]">
                  ${tag} <span class="truncate">${name}</span>
                </div>
                <div class="font-mono text-[9.5px] text-[#475569] mt-0.5">${beforeDesc} → <strong class="text-[#0f172a]">${afterDesc}</strong></div>
              </div>
              <button type="button" data-diff-revert="${d.mountId}" class="rterm-mini-btn">REVERT</button>
            </div>
          `;
        })
        .join('');
      bodyEl.innerHTML = `<div class="space-y-1.5 max-h-60 overflow-y-auto pr-1">${listHtml}</div>`;
      bodyEl.querySelectorAll<HTMLButtonElement>('[data-diff-revert]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const mid = btn.getAttribute('data-diff-revert') || '';
          if (!mid) return;
          sfx.select();
          revertMountToCanonical(mid);
          store.setStatus(`Reverted ${store.getMountDisplayName(mid)} to saved project file.`, 'warn');
          store.emit({ rebuildRoster: true });
          openDiffModal(onConfirmSave);
        });
      });
    }

    footEl.innerHTML = `
      <button type="button" id="rs-diff-cancel" class="rterm-mini-btn">CANCEL</button>
      <button type="button" id="rs-diff-confirm" class="rterm-hw-btn rterm-hw-btn--orange">CONFIRM SAVE TO PROJECT</button>
    `;
    footEl.querySelector('#rs-diff-cancel')?.addEventListener('click', () => {
      sfx.select();
      closeAll();
    });
    footEl.querySelector('#rs-diff-confirm')?.addEventListener('click', async () => {
      closeAll();
      await onConfirmSave();
    });

    backdrop.classList.remove('hidden');
  };

  const openHistoryPopover = () => {
    if (!backdrop || !titleEl || !bodyEl || !footEl) return;
    titleEl.textContent = `EDIT HISTORY (${store.history.length} / 50)`;

    if (store.history.length === 0) {
      bodyEl.innerHTML = `<div class="p-3 font-mono text-[11px] font-bold text-[#64748b]">No edits recorded in this session yet.</div>`;
    } else {
      const items = store.history
        .map((h, i) => {
          const isCur = i === store.historyCursor;
          const isRedo = i > store.historyCursor;
          const dirTag = h.dir ? formatDirBadge(h.dir) : 'ALL';
          return `
            <button type="button" data-hist-idx="${i}" class="w-full text-left flex items-center justify-between gap-2 px-2 py-1.5 rounded border-2 font-mono text-[10px] font-bold cursor-pointer ${
              isCur
                ? 'bg-[#1b3664] border-[#ff6a00] text-[#fde047]'
                : isRedo
                  ? 'bg-[#f8fafc] border-[#cbd5e1] text-[#64748b]'
                  : 'bg-[#eef3f8] border-[#94a3b8] text-[#142033] hover:bg-[#fef9c3]'
            }">
              <span class="truncate">${i + 1}. [${dirTag}] ${h.label}</span>
              <span class="shrink-0 text-[9px]">${isCur ? 'CURRENT' : isRedo ? 'REDOABLE' : 'JUMP'}</span>
            </button>
          `;
        })
        .reverse()
        .join('');
      bodyEl.innerHTML = `<div class="space-y-1 max-h-64 overflow-y-auto pr-1">${items}</div>`;
      bodyEl.querySelectorAll<HTMLButtonElement>('[data-hist-idx]').forEach((b) => {
        b.addEventListener('click', () => {
          const idx = Number(b.getAttribute('data-hist-idx'));
          if (!Number.isFinite(idx)) return;
          sfx.select();
          store.jumpToHistory(idx);
          closeAll();
        });
      });
    }

    footEl.innerHTML = `
      <button type="button" id="rs-hist-undo" class="rterm-mini-btn" ${store.canUndo() ? '' : 'disabled'}>UNDO (Ctrl+Z)</button>
      <button type="button" id="rs-hist-redo" class="rterm-mini-btn" ${store.canRedo() ? '' : 'disabled'}>REDO (Ctrl+Shift+Z)</button>
      <button type="button" id="rs-hist-done" class="rterm-mini-btn">CLOSE</button>
    `;
    footEl.querySelector('#rs-hist-undo')?.addEventListener('click', () => {
      sfx.select();
      store.undo();
      openHistoryPopover();
    });
    footEl.querySelector('#rs-hist-redo')?.addEventListener('click', () => {
      sfx.select();
      store.redo();
      openHistoryPopover();
    });
    footEl.querySelector('#rs-hist-done')?.addEventListener('click', closeAll);

    backdrop.classList.remove('hidden');
  };

  const openBulkConfirm = (
    tpl: RideTemplate,
    targetIds: string[],
    onConfirmBulk: () => void
  ) => {
    if (!backdrop || !titleEl || !bodyEl || !footEl) return;
    titleEl.textContent = `BULK APPLY TEMPLATE: ${tpl.name.toUpperCase()}`;
    const previewNames = targetIds
      .slice(0, 12)
      .map((id) => store.getMountDisplayName(id))
      .join(', ');
    const more = targetIds.length > 12 ? ` … +${targetIds.length - 12} more` : '';

    bodyEl.innerHTML = `
      <div class="space-y-2 font-mono text-[10.5px] text-[#142033]">
        <div class="p-2 rounded border-2 border-[#d97706] bg-[#fef3c7] text-[#92400e] font-bold">
          This will scale-adapt and apply <strong>${tpl.name}</strong> (${tpl.posture.toUpperCase()}) onto <strong>${targetIds.length}</strong> currently filtered mount(s).
        </div>
        <div class="p-2 rounded border border-[#94a3b8] bg-[#eef3f8] text-[9.5px] text-[#334155]">
          <strong>Targets:</strong> ${previewNames}${more}
        </div>
      </div>
    `;

    footEl.innerHTML = `
      <button type="button" id="rs-bulk-cancel" class="rterm-mini-btn">CANCEL</button>
      <button type="button" id="rs-bulk-confirm" class="rterm-hw-btn rterm-hw-btn--orange">APPLY TO ${targetIds.length} MOUNTS</button>
    `;
    footEl.querySelector('#rs-bulk-cancel')?.addEventListener('click', () => {
      sfx.select();
      closeAll();
    });
    footEl.querySelector('#rs-bulk-confirm')?.addEventListener('click', () => {
      closeAll();
      onConfirmBulk();
    });

    backdrop.classList.remove('hidden');
  };

  const openShortcuts = () => {
    if (!backdrop || !titleEl || !bodyEl || !footEl) return;
    titleEl.textContent = 'KEYBOARD SHORTCUTS · D-TERMINAL';
    const rows = [
      ['1 – 4', 'Select cardinal dir N / S / L / R'],
      ['5 – 8', 'Select diagonal dir NE / SE / SW / NW (8D)'],
      ['Tab', 'Cycle SINGLE ↔ 4-VIEW ↔ 8-VIEW'],
      ['[  /  ]', 'Previous / Next mount in filtered roster'],
      ['Space', 'Toggle WALK / IDLE preview (unlocks F1–F4)'],
      ['F lalu 1–4', 'Lock walk step frame F1..F4'],
      ['Arrows / Alt+Drag', 'Nudge X/Y (Shift=4px · Alt=1px fine)'],
      ['G  /  T', 'Toggle GUIDE lines / Auto-TURN'],
      ['P', 'Cycle rider Posture override'],
      ['A', 'Auto-Fit seat from sprite silhouette'],
      ['V', 'Mark active mount VERIFIED / DRAFT'],
      ['Ctrl+Z / Ctrl+Shift+Z', 'Undo / Redo across mounts'],
      ['Ctrl+S', 'Review Diff & Save to project'],
      ['Esc', 'Exit Sandbox / Close overlay / Close studio'],
    ];
    bodyEl.innerHTML = `
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 font-mono text-[10px]">
        ${rows
          .map(
            ([k, d]) => `
          <div class="flex items-center justify-between gap-2 p-1.5 rounded border border-[#cbd5e1] bg-[#eef3f8]">
            <kbd class="px-1.5 py-0.5 rounded bg-[#1b3664] text-[#fde047] font-black text-[9px] shrink-0">${k}</kbd>
            <span class="text-[#1e293b] text-right">${d}</span>
          </div>`
          )
          .join('')}
      </div>
    `;
    footEl.innerHTML = `<button type="button" id="rs-kb-close" class="rterm-mini-btn">GOT IT</button>`;
    footEl.querySelector('#rs-kb-close')?.addEventListener('click', closeAll);
    backdrop.classList.remove('hidden');
  };

  return {
    openDiffModal,
    openHistoryPopover,
    openBulkConfirm,
    openShortcuts,
    closeAll,
    isSubOverlayOpen: () => Boolean(backdrop && !backdrop.classList.contains('hidden')),
  };
}
