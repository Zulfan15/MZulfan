import { gameStore } from '../store';
import { renderPokemonItemIcon } from '../pokemonItemIcons';
import { sfx } from '../sfx';
import {
  loadVoltorbLevel,
  markDailyArcadeMission,
  recordArcadeStat,
  saveVoltorbLevel,
} from '../arcadeRewards';

export interface VoltorbFlipController {
  getLevel: () => number;
  buildBoard: () => void;
  updateCoinsLcd: (coins: number) => void;
  clearResetConfirm: () => void;
}

export function initVoltorbFlipController(opts: {
  root: HTMLElement;
  say: (speaker: string, msg: string) => void;
}): VoltorbFlipController {
  const { root, say } = opts;
    const boardEl = document.getElementById('vflip-board');
    const statusEl = document.getElementById('vflip-status');
    const lcdCoinsEl = document.getElementById('vflip-lcd-coins');
    const potPillEl = document.getElementById('vflip-pot-pill');
    const levelPillEl = document.getElementById('vflip-level-pill');
    const leftPillEl = document.getElementById('vflip-left-pill');
    const modeBtn = document.getElementById('vflip-mode-btn');
    const autoSafeBtn = document.getElementById('vflip-autosafe-btn') as HTMLButtonElement | null;
    const memoPaletteEl = document.getElementById('vflip-memo-palette');
    const memoMarkBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-vf-mark]'));
    const cashoutBtn = document.getElementById('vflip-cashout-btn') as HTMLButtonElement | null;
    const newBoardBtn = document.getElementById('vflip-newboard-btn') as HTMLButtonElement | null;

    const MEMO_MARKS = ['X', '1', '2', '3'] as const;
    type MemoMark = (typeof MEMO_MARKS)[number];
    type MemoSelector = 'CYCLE' | MemoMark;

    let vfLevel = loadVoltorbLevel();
    let vfGrid: number[] = [];
    let vfRevealed: boolean[] = [];
    let vfMemos: Record<MemoMark, boolean>[] = [];
    let vfPot = 0;
    let vfOver = false;
    let memoMode = false;
    let selectedMemoTool: MemoSelector = 'CYCLE';
    let highlightedLine: { kind: 'row' | 'col'; index: number } | null = null;
    let confirmResetArmed = false;
    let confirmResetTimer = 0;

    const emptyMemoCell = (): Record<MemoMark, boolean> => ({ X: false, '1': false, '2': false, '3': false });

    const clearResetConfirm = () => {
      confirmResetArmed = false;
      if (confirmResetTimer) {
        window.clearTimeout(confirmResetTimer);
        confirmResetTimer = 0;
      }
      if (newBoardBtn) {
        newBoardBtn.textContent = 'NEW BOARD';
        newBoardBtn.classList.add('pkm-btn--red');
      }
    };

    const updateModeBtn = () => {
      if (modeBtn) {
        modeBtn.textContent = memoMode ? 'MODE: MEMO PAD' : 'MODE: FLIP';
        modeBtn.classList.toggle('pkm-btn--gold', memoMode);
      }
      if (memoPaletteEl) {
        memoPaletteEl.style.display = memoMode ? 'flex' : 'none';
      }
    };
    updateModeBtn();

    memoMarkBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedMemoTool = (btn.getAttribute('data-vf-mark') as MemoSelector) || 'CYCLE';
        sfx.blip();
        memoMarkBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      });
    });

    modeBtn?.addEventListener('click', () => {
      memoMode = !memoMode;
      sfx.blip();
      updateModeBtn();
      say('Voltorb Flip', memoMode ? 'Memo Pad ON: toggle corner notes X / 1 / 2 / 3 on hidden cards!' : 'Flip mode ON: click green cards to reveal multipliers.');
    });

    const cycleOrToggleMemo = (idx: number, forceCycle = false) => {
      if (vfOver || vfRevealed[idx]) return;
      const cell = vfMemos[idx];
      if (!cell) return;
      if (!forceCycle && selectedMemoTool !== 'CYCLE') {
        cell[selectedMemoTool] = !cell[selectedMemoTool];
      } else {
        const order: MemoMark[] = ['X', '1', '2', '3'];
        const firstOn = order.findIndex((m) => cell[m]);
        if (firstOn === -1) {
          cell['X'] = true;
        } else {
          const allClearAfter = firstOn === order.length - 1;
          order.forEach((m) => (cell[m] = false));
          if (!allClearAfter) cell[order[firstOn + 1]] = true;
        }
      }
      sfx.blip();
      renderVoltorbBoard();
    };

    const computeSafeZeroIndices = () => {
      const safeRows = new Set<number>();
      const safeCols = new Set<number>();
      for (let r = 0; r < 5; r++) {
        let bombs = 0;
        for (let c = 0; c < 5; c++) if (vfGrid[r * 5 + c] === 0) bombs++;
        if (bombs === 0) safeRows.add(r);
      }
      for (let c = 0; c < 5; c++) {
        let bombs = 0;
        for (let r = 0; r < 5; r++) if (vfGrid[r * 5 + c] === 0) bombs++;
        if (bombs === 0) safeCols.add(c);
      }
      return { safeRows, safeCols };
    };

    const buildVoltorbBoard = () => {
      clearResetConfirm();
      highlightedLine = null;
      const voltorbs = Math.min(9, 5 + vfLevel);
      const threes = Math.min(5, 1 + vfLevel);
      const twos = Math.min(6, 3 + Math.floor(vfLevel / 2));
      const cells: number[] = [];
      for (let i = 0; i < voltorbs; i++) cells.push(0);
      for (let i = 0; i < threes; i++) cells.push(3);
      for (let i = 0; i < twos; i++) cells.push(2);
      while (cells.length < 25) cells.push(1);
      for (let i = cells.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [cells[i], cells[j]] = [cells[j], cells[i]];
      }
      vfGrid = cells;
      vfRevealed = new Array(25).fill(false);
      vfMemos = Array.from({ length: 25 }, () => emptyMemoCell());
      vfPot = 0;
      vfOver = false;
      saveVoltorbLevel(vfLevel);
      renderVoltorbBoard();
      if (statusEl) {
        statusEl.innerHTML = `<strong>Voltorb Flip Lv.${vfLevel}:</strong> Reveal all <strong>2x</strong> &amp; <strong>3x</strong> tiles (+${20 + vfLevel * 10} Clear Bonus) or Cash Out anytime!`;
      }
    };

    const applySafeTileReveal = (indices: number[]) => {
      if (vfOver || indices.length === 0) return;
      let hitBomb = false;
      let lastVal = 1;
      for (const idx of indices) {
        if (vfRevealed[idx]) continue;
        vfRevealed[idx] = true;
        const val = vfGrid[idx];
        lastVal = val;
        if (val === 0) {
          hitBomb = true;
          break;
        }
        vfPot = vfPot === 0 ? val : vfPot * val;
      }

      if (hitBomb) {
        vfOver = true;
        vfPot = 0;
        vfLevel = saveVoltorbLevel(Math.max(1, vfLevel - 1));
        vfRevealed.fill(true);
        sfx.bump();
        if (statusEl) {
          statusEl.textContent = "BOOM! You flipped a Voltorb and lost this round's Pot. Press NEW BOARD to try again!";
        }
        say('Voltorb Flip', `Voltorb exploded (board reset to Lv.${vfLevel}). Start a new board!`);
      } else {
        const remainingHigh = vfGrid.some((v, i) => v >= 2 && !vfRevealed[i]);
        if (!remainingHigh) {
          const clearBonus = 20 + vfLevel * 10;
          const totalWin = vfPot + clearBonus;
          gameStore.addCoins(totalWin);
          gameStore.addStamp('arcade');
          gameStore.unlockBadge('heuristic');
          markDailyArcadeMission('voltorb');
          recordArcadeStat((p) => ({
            voltorbClears: p.voltorbClears + 1,
            voltorbBestPot: Math.max(p.voltorbBestPot, totalWin),
          }));
          vfOver = true;
          vfPot = 0;
          vfLevel = saveVoltorbLevel(Math.min(8, vfLevel + 1));
          vfRevealed.fill(true);
          sfx.catchSuccess();
          window.dispatchEvent(
            new CustomEvent('town:arcade-fx', {
              detail: { text: `BOARD CLEAR +${totalWin}!`, color: '#fde047', kind: 'win', propId: 'voltorb-flip' },
            })
          );
          if (statusEl) {
            statusEl.innerHTML = `<strong>BOARD CLEAR!</strong> Pot + <strong>+${clearBonus} Clear Bonus</strong> = <strong>+${totalWin} Coins</strong> (Lv.${vfLevel})!`;
          }
          say('Voltorb Flip', `Full clear! Earned +${totalWin} Game Coins & promoted to Level ${vfLevel}!`);
        } else {
          sfx.select();
          if (statusEl) {
            statusEl.innerHTML = indices.length > 1
              ? `Auto-revealed <strong>${indices.length}</strong> safe 0B tiles! Pot: <strong>${vfPot} Coins</strong>.`
              : `Flipped <strong>${lastVal}x</strong>! Current Pot: <strong>${vfPot} Coins</strong> — keep going or Cash Out!`;
          }
        }
      }
      renderVoltorbBoard();
    };

    const renderVoltorbBoard = () => {
      if (!boardEl) return;
      const multLeft = vfGrid.reduce((acc, v, i) => acc + (v >= 2 && !vfRevealed[i] ? 1 : 0), 0);
      const { safeRows, safeCols } = computeSafeZeroIndices();
      const unflippedSafeCount = vfGrid.reduce((acc, _v, i) => {
        if (vfRevealed[i]) return acc;
        const r = Math.floor(i / 5);
        const c = i % 5;
        return acc + (safeRows.has(r) || safeCols.has(c) ? 1 : 0);
      }, 0);

      if (potPillEl) potPillEl.textContent = `${vfPot}C`;
      if (levelPillEl) levelPillEl.textContent = `LV. ${vfLevel}`;
      if (leftPillEl) leftPillEl.textContent = `${multLeft}`;
      if (cashoutBtn) cashoutBtn.disabled = vfOver || vfPot <= 0;
      if (autoSafeBtn) autoSafeBtn.disabled = vfOver || unflippedSafeCount === 0;

      const html: string[] = [];
      for (let r = 0; r < 5; r++) {
        let rowSum = 0;
        let rowBombs = 0;
        for (let c = 0; c < 5; c++) {
          const idx = r * 5 + c;
          const val = vfGrid[idx];
          rowSum += val;
          if (val === 0) rowBombs++;
          const rev = vfRevealed[idx];
          const cellMemos = vfMemos[idx];
          const isSafeLine = safeRows.has(r) || safeCols.has(c);
          const isHi =
            (highlightedLine?.kind === 'row' && highlightedLine.index === r) ||
            (highlightedLine?.kind === 'col' && highlightedLine.index === c);
          let cls = isHi ? 'is-line-hi' : '';
          if (rev) cls += ' is-revealed';
          if (!rev && isSafeLine) cls += ' is-safe-hint';

          let content = '';
          if (!rev) {
            const corners = MEMO_MARKS.map(
              (m) => `<span class="pkm-vflip-memo-corner ${cellMemos?.[m] ? 'is-on' : ''}" data-mark="${m}">${m}</span>`
            ).join('');
            content = `<span class="pkm-vflip-memo-grid">${corners}</span>`;
          } else if (val === 0) {
            cls += ' is-bomb';
            content = `<canvas width="24" height="24" data-vf-voltorb="1" style="width:22px;height:22px;image-rendering:pixelated;"></canvas>`;
          } else if (val >= 2) {
            cls += ' is-mult';
            content = `${val}x`;
          } else {
            cls += ' is-safe-one';
            content = '1';
          }
          html.push(
            `<button type="button" data-vf-idx="${idx}" ${rev || vfOver ? 'disabled' : ''} class="pkm-vflip-tile ${cls.trim()}">${content}</button>`
          );
        }
        const rowHi = highlightedLine?.kind === 'row' && highlightedLine.index === r ? 'is-line-hi' : '';
        const rowZero = rowBombs === 0 ? 'is-zero-bomb' : '';
        html.push(
          `<button type="button" class="pkm-vflip-hint pkm-vflip-hint--c${r} ${rowZero} ${rowHi}" data-vf-line="row:${r}" title="Row ${r + 1}: ${rowSum} pts, ${rowBombs} bombs">
            <span class="pkm-vflip-hint__sum">${rowSum}</span>
            <span class="pkm-vflip-hint__bomb">${rowBombs}B</span>
          </button>`
        );
      }

      for (let c = 0; c < 5; c++) {
        let colSum = 0;
        let colBombs = 0;
        for (let r = 0; r < 5; r++) {
          const val = vfGrid[r * 5 + c];
          colSum += val;
          if (val === 0) colBombs++;
        }
        const colHi = highlightedLine?.kind === 'col' && highlightedLine.index === c ? 'is-line-hi' : '';
        const colZero = colBombs === 0 ? 'is-zero-bomb' : '';
        html.push(
          `<button type="button" class="pkm-vflip-hint pkm-vflip-hint--c${c} ${colZero} ${colHi}" data-vf-line="col:${c}" title="Column ${c + 1}: ${colSum} pts, ${colBombs} bombs">
            <span class="pkm-vflip-hint__sum">${colSum}</span>
            <span class="pkm-vflip-hint__bomb">${colBombs}B</span>
          </button>`
        );
      }
      html.push(`<div class="pkm-vflip-corner">LV${vfLevel}</div>`);
      boardEl.innerHTML = html.join('');

      boardEl.querySelectorAll<HTMLCanvasElement>('canvas[data-vf-voltorb]').forEach((cv) => {
        cv.width = 24;
        cv.height = 24;
        renderPokemonItemIcon(cv, 'voltorb_icon');
      });

      boardEl.querySelectorAll<HTMLButtonElement>('[data-vf-line]').forEach((hintBtn) => {
        hintBtn.addEventListener('click', () => {
          const raw = hintBtn.getAttribute('data-vf-line') || '';
          const [kind, idxStr] = raw.split(':');
          const idx = Number(idxStr);
          if ((kind === 'row' || kind === 'col') && Number.isFinite(idx)) {
            highlightedLine = highlightedLine && highlightedLine.kind === kind && highlightedLine.index === idx ? null : { kind, index: idx };
            sfx.blip();
            renderVoltorbBoard();
          }
        });
      });

      boardEl.querySelectorAll<HTMLButtonElement>('[data-vf-idx]').forEach((btn) => {
        const idx = Number(btn.getAttribute('data-vf-idx'));
        btn.addEventListener('contextmenu', (e) => {
          e.preventDefault();
          cycleOrToggleMemo(idx, true);
        });
        btn.addEventListener('click', () => {
          if (vfOver || vfRevealed[idx]) return;
          if (memoMode) {
            cycleOrToggleMemo(idx, false);
            return;
          }
          clearResetConfirm();
          applySafeTileReveal([idx]);
        });
      });
    };

    autoSafeBtn?.addEventListener('click', () => {
      if (vfOver) return;
      clearResetConfirm();
      const { safeRows, safeCols } = computeSafeZeroIndices();
      const safeIndices: number[] = [];
      for (let i = 0; i < 25; i++) {
        if (vfRevealed[i]) continue;
        const r = Math.floor(i / 5);
        const c = i % 5;
        if (safeRows.has(r) || safeCols.has(c)) safeIndices.push(i);
      }
      applySafeTileReveal(safeIndices);
    });

    cashoutBtn?.addEventListener('click', () => {
      if (vfOver || vfPot <= 0) return;
      clearResetConfirm();
      const banked = vfPot;
      gameStore.addCoins(banked);
      gameStore.addStamp('arcade');
      markDailyArcadeMission('voltorb');
      recordArcadeStat((p) => ({
        voltorbBestPot: Math.max(p.voltorbBestPot, banked),
      }));
      vfOver = true;
      vfPot = 0;
      vfRevealed.fill(true);
      sfx.cashRegister();
      window.dispatchEvent(
        new CustomEvent('town:arcade-fx', {
          detail: { text: `CASHED +${banked} COINS`, color: '#4ade80', kind: 'coin', propId: 'voltorb-flip' },
        })
      );
      if (statusEl) {
        statusEl.innerHTML = `<strong>Cashed out +${banked} Game Coins</strong> safely into your Coin Case!`;
      }
      say('Voltorb Flip', `Smart bank! +${banked} Game Coins safely stored in your Coin Case.`);
      renderVoltorbBoard();
    });

    newBoardBtn?.addEventListener('click', () => {
      if (!vfOver && vfPot > 0 && !confirmResetArmed) {
        confirmResetArmed = true;
        sfx.blip();
        newBoardBtn.textContent = `FORFEIT ${vfPot}? CLICK AGAIN`;
        say('Voltorb Flip', `You still have ${vfPot} Coins in the Pot! Cash Out first or click again to forfeit & deal a new board.`);
        confirmResetTimer = window.setTimeout(clearResetConfirm, 3500);
        return;
      }
      sfx.blip();
      buildVoltorbBoard();
    });
  return {
    getLevel: () => vfLevel,
    buildBoard: buildVoltorbBoard,
    updateCoinsLcd: (coins: number) => {
      if (lcdCoinsEl) lcdCoinsEl.textContent = `${coins}C`;
    },
    clearResetConfirm,
  };
}
