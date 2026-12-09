import { gameStore } from '../store';
import { sfx } from '../sfx';
import {
  SLOT_COST_PER_LINE,
  SLOT_SYMBOLS,
  commitSlotSpinResult,
  evaluateSlotSpin,
  spinSlotSymbol,
  type SlotBetLines,
  type SlotSymbolId,
} from '../arcadeRewards';

export interface SlotsController {
  draw: () => void;
  syncControls: () => void;
  isSpinning: () => boolean;
  isFever: () => boolean;
  handleSpaceKey: () => void;
  settleIfSpinning: () => void;
  stopLoop: () => void;
}

export function initSlotsController(opts: {
  root: HTMLElement;
  say: (speaker: string, msg: string) => void;
}): SlotsController {
  const { root, say } = opts;
    const slotsCanvas = document.getElementById('slots-canvas') as HTMLCanvasElement | null;
    const slotsSpinBtn = document.getElementById('slots-spin-btn') as HTMLButtonElement | null;
    const slotsStopBtns = [0, 1, 2].map((i) => document.getElementById(`slots-stop-${i}`) as HTMLButtonElement | null);
    const slotsBetBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-slot-bet]'));
    const slotsWagerLcdEl = document.getElementById('slots-wager-lcd');
    const slotsFeverLcdEl = document.getElementById('slots-fever-lcd');
    const slotsMarqueeEl = document.getElementById('slots-marquee');
    const slotsMarqueeStateEl = document.getElementById('slots-marquee-state');
    const slotsResultEl = document.getElementById('slots-result-line');

    let slotBetLines: SlotBetLines = 1;
    let bonusFeverSpins = 0;
    let slotsSpinning = false;
    let reelRolling: [boolean, boolean, boolean] = [false, false, false];
    let reelTargets: [SlotSymbolId, SlotSymbolId, SlotSymbolId] = ['seven', 'pikachu', 'seven'];
    let reelOffsets: [number, number, number] = [0, 1.4, 2.8];
    let slotsRaf = 0;
    let slotsLastTs = 0;

    const drawSlotSymbolCell = (
      ctx: CanvasRenderingContext2D,
      symId: SlotSymbolId,
      cx: number,
      cy: number,
      w: number,
      h: number
    ) => {
      const spec = SLOT_SYMBOLS.find((s) => s.id === symId) || SLOT_SYMBOLS[0];
      ctx.fillStyle = spec.bg;
      ctx.fillRect(cx + 3, cy + 3, w - 6, h - 6);
      ctx.strokeStyle = '#181425';
      ctx.lineWidth = 2;
      ctx.strokeRect(cx + 3, cy + 3, w - 6, h - 6);

      if (symId === 'seven') {
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(cx + w / 2 - 14, cy + h / 2 - 12, 28, 6);
        ctx.fillRect(cx + w / 2 - 3, cy + h / 2 - 6, 12, 18);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(cx + w / 2 - 12, cy + h / 2 - 10, 20, 2);
      } else if (symId === 'pikachu') {
        ctx.fillStyle = '#eab308';
        ctx.fillRect(cx + w / 2 - 12, cy + h / 2 - 10, 24, 20);
        ctx.fillStyle = '#181425';
        ctx.fillRect(cx + w / 2 - 12, cy + h / 2 - 14, 5, 5);
        ctx.fillRect(cx + w / 2 + 7, cy + h / 2 - 14, 5, 5);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(cx + w / 2 - 10, cy + h / 2 + 2, 4, 4);
        ctx.fillRect(cx + w / 2 + 6, cy + h / 2 + 2, 4, 4);
      } else if (symId === 'voltorb') {
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(cx + w / 2 - 11, cy + h / 2 - 11, 22, 11);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(cx + w / 2 - 11, cy + h / 2, 22, 11);
        ctx.fillStyle = '#181425';
        ctx.fillRect(cx + w / 2 - 11, cy + h / 2 - 1, 22, 2);
        ctx.fillRect(cx + w / 2 - 6, cy + h / 2 - 6, 4, 3);
        ctx.fillRect(cx + w / 2 + 2, cy + h / 2 - 6, 4, 3);
      } else if (symId === 'replay') {
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(cx + w / 2 - 11, cy + h / 2 - 11, 22, 11);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(cx + w / 2 - 11, cy + h / 2, 22, 11);
        ctx.fillStyle = '#181425';
        ctx.fillRect(cx + w / 2 - 11, cy + h / 2 - 1, 22, 2);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(cx + w / 2 - 4, cy + h / 2 - 4, 8, 8);
      } else {
        ctx.fillStyle = spec.color;
        ctx.fillRect(cx + w / 2 - 12, cy + h / 2 - 10, 24, 20);
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 10px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(spec.short, cx + w / 2, cy + h / 2 + 1);
      }
    };

    const drawSlotsViewport = () => {
      if (!slotsCanvas) return;
      const ctx = slotsCanvas.getContext('2d');
      if (!ctx) return;
      const W = slotsCanvas.width;
      const H = slotsCanvas.height;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, W, H);

      const padX = 14;
      const padY = 12;
      const reelW = Math.floor((W - padX * 2 - 16) / 3);
      const cellH = Math.floor((H - padY * 2) / 3) * 3;
      const order: SlotSymbolId[] = ['seven', 'pikachu', 'cherry', 'moon', 'replay', 'voltorb'];

      for (let r = 0; r < 3; r++) {
        const rx = padX + r * (reelW + 8);
        ctx.fillStyle = '#fef9c3';
        ctx.fillRect(rx, padY, reelW, cellH);

        const symIdx = Math.floor(reelOffsets[r]) % order.length;
        const frac = reelOffsets[r] - Math.floor(reelOffsets[r]);
        const symMain = reelRolling[r] ? order[symIdx] : reelTargets[r];
        const symAbove = order[(order.indexOf(symMain) + order.length - 1) % order.length];
        const symBelow = order[(order.indexOf(symMain) + 1) % order.length];

        const rowH = Math.floor(cellH / 2.4);
        const midY = padY + Math.floor((cellH - rowH) / 2);
        const shift = reelRolling[r] ? Math.floor(frac * rowH) : 0;

        ctx.save();
        ctx.beginPath();
        ctx.rect(rx, padY, reelW, cellH);
        ctx.clip();
        drawSlotSymbolCell(ctx, symAbove, rx, midY - rowH - shift, reelW, rowH);
        drawSlotSymbolCell(ctx, symMain, rx, midY - shift, reelW, rowH);
        drawSlotSymbolCell(ctx, symBelow, rx, midY + rowH - shift, reelW, rowH);
        ctx.restore();

        ctx.strokeStyle = reelRolling[r] ? '#fbbf24' : '#78350f';
        ctx.lineWidth = 3;
        ctx.strokeRect(rx, padY, reelW, cellH);
      }

      // Payline indicator rails
      ctx.save();
      ctx.strokeStyle = bonusFeverSpins > 0 ? '#fde047' : 'rgba(239, 68, 68, 0.72)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(4, H / 2);
      ctx.lineTo(W - 4, H / 2);
      ctx.stroke();
      if (slotBetLines >= 2) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
        ctx.beginPath();
        ctx.moveTo(8, 22);
        ctx.lineTo(W - 8, 22);
        ctx.moveTo(8, H - 22);
        ctx.lineTo(W - 8, H - 22);
        ctx.stroke();
      }
      if (slotBetLines >= 3) {
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.75)';
        ctx.beginPath();
        ctx.moveTo(8, 18);
        ctx.lineTo(W - 8, H - 18);
        ctx.moveTo(8, H - 18);
        ctx.lineTo(W - 8, 18);
        ctx.stroke();
      }
      ctx.restore();
    };

    const syncSlotsControls = () => {
      const cost = slotBetLines * SLOT_COST_PER_LINE;
      const coins = gameStore.getState().coins;
      if (slotsWagerLcdEl) slotsWagerLcdEl.textContent = `${cost} COINS (${slotBetLines} ${slotBetLines === 1 ? 'LINE' : 'LINES'})`;
      if (slotsFeverLcdEl) slotsFeverLcdEl.textContent = bonusFeverSpins > 0 ? `ON (${bonusFeverSpins} SPINS 2x)` : 'OFF';
      slotsMarqueeEl?.classList.toggle('is-fever', bonusFeverSpins > 0);
      if (slotsMarqueeStateEl) {
        slotsMarqueeStateEl.textContent = slotsSpinning
          ? 'REELS SPINNING - HIT STOP 1/2/3!'
          : bonusFeverSpins > 0
            ? `2x FEVER ACTIVE (${bonusFeverSpins} LEFT)`
            : 'READY TO SPIN';
      }
      if (slotsSpinBtn) {
        slotsSpinBtn.disabled = slotsSpinning || coins < cost;
        slotsSpinBtn.textContent = slotsSpinning
          ? 'STOP ALL 3 REELS FIRST'
          : coins >= cost
            ? `PULL LEVER (${cost} COINS)`
            : `NEED ${cost} COINS`;
      }
      slotsBetBtns.forEach((b) => {
        const bLines = Number(b.getAttribute('data-slot-bet') || '1');
        b.disabled = slotsSpinning;
        b.classList.toggle('pkm-btn--gold', bLines === slotBetLines);
      });
      slotsStopBtns.forEach((btn, idx) => {
        if (btn) btn.disabled = !slotsSpinning || !reelRolling[idx];
      });
      window.dispatchEvent(
        new CustomEvent('arcade:sync-visual', {
          detail: { slotsFever: bonusFeverSpins > 0 },
        })
      );
    };

    const stopSlotsLoop = () => {
      if (slotsRaf) {
        cancelAnimationFrame(slotsRaf);
        slotsRaf = 0;
      }
      if (slotsSpinning) {
        reelRolling = [false, false, false];
        slotsSpinning = false;
      }
    };

    const finishSlotSpin = () => {
      stopSlotsLoop();
      const evalRes = evaluateSlotSpin(reelTargets, slotBetLines, bonusFeverSpins);
      bonusFeverSpins = evalRes.nextFeverSpins;
      commitSlotSpinResult(evalRes);
      if (slotsResultEl) {
        slotsResultEl.textContent = evalRes.headline;
        slotsResultEl.style.color = evalRes.tierColor;
      }
      say('777 Slots', evalRes.headline);
      drawSlotsViewport();
      syncSlotsControls();
    };

    const stopSlotReel = (reelIdx: number) => {
      if (!slotsSpinning || !reelRolling[reelIdx]) return;
      reelRolling[reelIdx] = false;
      // Assist slight alignment when Fever is active or matching lead
      reelTargets[reelIdx] = spinSlotSymbol();
      sfx.blip();
      syncSlotsControls();
      drawSlotsViewport();
      if (!reelRolling[0] && !reelRolling[1] && !reelRolling[2]) {
        finishSlotSpin();
      }
    };

    const startSlotSpin = () => {
      if (slotsSpinning) return;
      const cost = slotBetLines * SLOT_COST_PER_LINE;
      if (!gameStore.spendCoins(cost)) {
        sfx.bump();
        say('777 Slots', `Not enough Game Coins (need ${cost} Coins for ${slotBetLines} line bet).`);
        return;
      }
      sfx.select();
      slotsSpinning = true;
      reelRolling = [true, true, true];
      slotsLastTs = performance.now();
      if (slotsResultEl) {
        slotsResultEl.textContent = 'Reels spinning! Tap STOP 1, STOP 2, STOP 3 in sequence (or Spacebar)!';
        slotsResultEl.style.color = '#1e293b';
      }
      syncSlotsControls();

      const step = (ts: number) => {
        if (!slotsSpinning) return;
        const dt = Math.min(48, ts - slotsLastTs);
        slotsLastTs = ts;
        for (let r = 0; r < 3; r++) {
          if (reelRolling[r]) {
            reelOffsets[r] = (reelOffsets[r] + dt * (0.015 + r * 0.002)) % 6;
          }
        }
        drawSlotsViewport();
        slotsRaf = requestAnimationFrame(step);
      };
      slotsRaf = requestAnimationFrame(step);
    };

    slotsBetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (slotsSpinning) return;
        const n = Number(btn.getAttribute('data-slot-bet') || '1') as SlotBetLines;
        slotBetLines = n === 2 ? 2 : n === 3 ? 3 : 1;
        sfx.blip();
        syncSlotsControls();
        drawSlotsViewport();
      });
    });
    slotsSpinBtn?.addEventListener('click', startSlotSpin);
    slotsStopBtns.forEach((btn, idx) => btn?.addEventListener('click', () => stopSlotReel(idx)));

  return {
    draw: drawSlotsViewport,
    syncControls: syncSlotsControls,
    isSpinning: () => slotsSpinning,
    isFever: () => bonusFeverSpins > 0,
    handleSpaceKey: () => {
      if (!slotsSpinning) {
        startSlotSpin();
      } else {
        const nextIdx = reelRolling.findIndex(Boolean);
        if (nextIdx >= 0) stopSlotReel(nextIdx);
      }
    },
    settleIfSpinning: () => {
      if (!slotsSpinning) return;
      for (let i = 0; i < 3; i++) {
        if (reelRolling[i]) {
          reelRolling[i] = false;
          reelTargets[i] = spinSlotSymbol();
        }
      }
      finishSlotSpin();
    },
    stopLoop: stopSlotsLoop,
  };
}
