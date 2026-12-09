import { gameStore } from '../store';
import { renderPokemonMiniSprite } from '../pokemonSpriteHelper';
import { sfx } from '../sfx';
import {
  ARCADE_PLUSH_CATALOG,
  CLAW_COST_COINS,
  VIP_CLAW_COST_COINS,
  loadCollectedPlushes,
  playClawMachine,
  type ClawGrabTier,
} from '../arcadeRewards';

export interface ClawCraneController {
  draw: () => void;
  updateButtons: (coins: number) => void;
  renderShelf: () => void;
  stopLoop: () => void;
  isActive: () => boolean;
  dropNow: () => void;
}

export function initClawCraneController(opts: {
  say: (speaker: string, msg: string) => void;
  escHtml: (str: string) => string;
}): ClawCraneController {
  const { say, escHtml } = opts;
    const clawCanvas = document.getElementById('claw-canvas') as HTMLCanvasElement | null;
    const clawActionBtn = document.getElementById('arcade-claw-action-btn') as HTMLButtonElement | null;
    const clawQuickBtn = document.getElementById('arcade-claw-quick-btn') as HTMLButtonElement | null;
    const clawModeStdBtn = document.getElementById('claw-mode-std') as HTMLButtonElement | null;
    const clawModeVipBtn = document.getElementById('claw-mode-vip') as HTMLButtonElement | null;
    const clawStageStatus = document.getElementById('claw-stage-status');
    const clawCursorEl = document.getElementById('claw-cursor');
    const clawZoneGoodEl = document.getElementById('claw-zone-good');
    const clawZoneGoldEl = document.getElementById('claw-zone-gold');
    const clawShelfEl = document.getElementById('claw-plush-shelf');
    const clawShelfCountEl = document.getElementById('claw-shelf-count');

    let clawMode: 'standard' | 'vip' = 'standard';
    let clawActive = false;
    let clawRaf = 0;
    let clawPos = 50;
    let clawDir = 1;
    let clawLastTs = 0;
    let clawDropDepth = 0;
    let clawGoodStart = 28;
    const clawGoodWidth = 44;
    let clawGoldStart = 43;
    const clawGoldWidth = 14;

    const currentClawCost = () => (clawMode === 'vip' ? VIP_CLAW_COST_COINS : CLAW_COST_COINS);

    const drawClawViewport = () => {
      if (!clawCanvas) return;
      const ctx = clawCanvas.getContext('2d');
      if (!ctx) return;
      const W = clawCanvas.width;
      const H = clawCanvas.height;

      // Cabinet glass & lighted backdrop
      ctx.fillStyle = clawMode === 'vip' ? '#451a03' : '#1e1b4b';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = clawMode === 'vip' ? '#78350f' : '#312e81';
      ctx.fillRect(6, 6, W - 12, H - 12);

      // Rail bar
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(10, 14, W - 20, 4);

      // Plush mounds on floor + gold target capsule under gold zone
      const goldCx = Math.round((W * (clawGoldStart + clawGoldWidth / 2)) / 100);
      const colors = ['#eab308', '#ec4899', '#38bdf8', '#22c55e', '#f97316', '#dc2626'];
      for (let i = 0; i < 6; i++) {
        const px = 28 + i * 48;
        ctx.fillStyle = colors[i];
        ctx.fillRect(px, H - 30 + (i % 2) * 3, 24, 18);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(px + 6, H - 25 + (i % 2) * 3, 4, 3);
        ctx.fillRect(px + 14, H - 25 + (i % 2) * 3, 4, 3);
      }

      // Highlighted Golden Capsule target on pit floor
      ctx.fillStyle = '#fde047';
      ctx.fillRect(goldCx - 11, H - 34, 22, 22);
      ctx.strokeStyle = '#181425';
      ctx.lineWidth = 2;
      ctx.strokeRect(goldCx - 11, H - 34, 22, 22);

      // Crane gantry & cable synchronized with clawPos
      const gantryX = Math.round((W * clawPos) / 100);
      const cableLen = 16 + clawDropDepth;
      ctx.fillStyle = clawMode === 'vip' ? '#facc15' : '#94a3b8';
      ctx.fillRect(gantryX - 8, 12, 16, 8);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(gantryX - 1, 20, 2, cableLen);
      // Prongs
      const headY = 20 + cableLen;
      ctx.fillStyle = clawMode === 'vip' ? '#fde047' : '#cbd5e1';
      ctx.fillRect(gantryX - 10, headY, 20, 4);
      ctx.fillRect(gantryX - 11, headY + 4, 3, 8);
      ctx.fillRect(gantryX + 8, headY + 4, 3, 8);
    };

    const renderPlushShelf = () => {
      const collected = loadCollectedPlushes();
      if (clawShelfCountEl) {
        clawShelfCountEl.textContent = `${collected.length} / ${ARCADE_PLUSH_CATALOG.length} DOLLS`;
      }
      if (!clawShelfEl) return;
      clawShelfEl.innerHTML = ARCADE_PLUSH_CATALOG.map((doll) => {
        const own = collected.includes(doll.id);
        return `
          <div class="pkm-plush-card ${own ? 'is-collected' : 'is-locked'}" title="${escHtml(doll.desc)}">
            <canvas width="28" height="28" data-shelf-species="${escHtml(doll.speciesId)}" data-shelf-name="${escHtml(doll.name)}" data-shelf-color="${escHtml(doll.color)}"></canvas>
            <strong style="color:#181425;">${escHtml(doll.name)}</strong>
            <span style="font-size:0.58rem;color:${own ? '#15803d' : '#64748b'};font-weight:800;">
              ${own ? `COLLECTED · ${doll.rarity}` : `LOCKED · ${doll.rarity}`}
            </span>
          </div>`;
      }).join('');
      clawShelfEl.querySelectorAll<HTMLCanvasElement>('canvas[data-shelf-species]').forEach((cv) => {
        renderPokemonMiniSprite(cv, {
          speciesId: cv.getAttribute('data-shelf-species') || 'pikachu',
          name: cv.getAttribute('data-shelf-name') || 'Plush',
          type: 'Normal',
          color: cv.getAttribute('data-shelf-color') || '#eab308',
        });
      });
    };

    const syncClawZones = () => {
      if (clawZoneGoodEl) {
        clawZoneGoodEl.style.left = `${clawGoodStart}%`;
        clawZoneGoodEl.style.width = `${clawGoodWidth}%`;
      }
      if (clawZoneGoldEl) {
        clawZoneGoldEl.style.left = `${clawGoldStart}%`;
        clawZoneGoldEl.style.width = `${clawGoldWidth}%`;
      }
      if (clawCursorEl) {
        clawCursorEl.style.left = `${clawPos}%`;
      }
      drawClawViewport();
    };

    const randomizeClawZones = () => {
      clawGoodStart = Math.round(14 + Math.random() * 42);
      clawGoldStart = clawGoodStart + Math.round((clawGoodWidth - clawGoldWidth) / 2);
      syncClawZones();
    };

    const stopClawLoop = () => {
      if (clawRaf) {
        cancelAnimationFrame(clawRaf);
        clawRaf = 0;
      }
      if (clawActive) {
        clawActive = false;
        window.dispatchEvent(new CustomEvent('arcade:sync-visual', { detail: { clawGrabbing: false } }));
      }
    };

    const updateClawButtons = (coins: number) => {
      const cost = currentClawCost();
      const canAfford = coins >= cost;
      if (clawModeStdBtn) clawModeStdBtn.classList.toggle('pkm-btn--blue', clawMode === 'standard');
      if (clawModeVipBtn) clawModeVipBtn.classList.toggle('pkm-btn--gold', clawMode === 'vip');
      if (clawModeStdBtn) clawModeStdBtn.disabled = clawActive;
      if (clawModeVipBtn) clawModeVipBtn.disabled = clawActive;

      if (clawActionBtn) {
        if (clawActive) {
          clawActionBtn.disabled = false;
          clawActionBtn.textContent = 'DROP CLAW NOW (SPACE)';
          clawActionBtn.classList.remove('pkm-btn--gold');
          clawActionBtn.classList.add('pkm-btn--red');
        } else {
          clawActionBtn.disabled = !canAfford;
          clawActionBtn.textContent = canAfford
            ? `INSERT ${cost} COINS & AIM ${clawMode === 'vip' ? 'VIP CRANE' : 'CRANE'}`
            : `NEED ${cost} COINS TO PLAY`;
          clawActionBtn.classList.add('pkm-btn--gold');
          clawActionBtn.classList.remove('pkm-btn--red');
        }
      }
      if (clawQuickBtn) {
        clawQuickBtn.disabled = clawActive || !canAfford;
        clawQuickBtn.textContent = `QUICK DROP (${cost}C)`;
      }
    };

    const startClawTiming = () => {
      const cost = currentClawCost();
      const s = gameStore.getState();
      if (s.coins < cost) {
        sfx.bump();
        say('Claw Machine', `You need ${cost} Game Coins for ${clawMode === 'vip' ? 'VIP Golden Crane' : 'Standard Crane'}.`);
        return;
      }
      randomizeClawZones();
      clawActive = true;
      clawPos = 6;
      clawDir = 1;
      clawDropDepth = 0;
      clawLastTs = performance.now();
      sfx.select();
      window.dispatchEvent(new CustomEvent('arcade:sync-visual', { detail: { clawGrabbing: true } }));
      if (clawStageStatus) {
        clawStageStatus.textContent = `CRANE SWINGING (${clawMode === 'vip' ? 'VIP' : 'STD'}) - DROP ON GOLD CENTER!`;
      }
      updateClawButtons(s.coins);

      const step = (ts: number) => {
        if (!clawActive) return;
        const dt = Math.min(48, ts - clawLastTs);
        clawLastTs = ts;
        const speed = clawMode === 'vip' ? 0.072 : 0.088;
        clawPos += clawDir * speed * dt;
        if (clawPos >= 96) {
          clawPos = 96;
          clawDir = -1;
        } else if (clawPos <= 4) {
          clawPos = 4;
          clawDir = 1;
        }
        if (clawCursorEl) clawCursorEl.style.left = `${clawPos.toFixed(1)}%`;
        drawClawViewport();
        clawRaf = requestAnimationFrame(step);
      };
      clawRaf = requestAnimationFrame(step);
    };

    const dropClawNow = () => {
      if (!clawActive) return;
      stopClawLoop();
      clawDropDepth = 56;
      drawClawViewport();
      window.setTimeout(() => {
        clawDropDepth = 0;
        drawClawViewport();
      }, 360);

      let tier: ClawGrabTier = clawMode === 'vip' ? 'good' : 'miss';
      if (clawPos >= clawGoldStart && clawPos <= clawGoldStart + clawGoldWidth) {
        tier = 'gold';
      } else if (clawPos >= clawGoodStart && clawPos <= clawGoodStart + clawGoodWidth) {
        tier = 'good';
      }
      const res = playClawMachine(tier, clawMode);
      if (clawStageStatus) {
        clawStageStatus.textContent =
          tier === 'gold'
            ? `GOLD HIT! ${res.fxText}`
            : tier === 'good'
              ? `CATCH! ${res.fxText}`
              : `SLIPPED! ${res.fxText}`;
      }
      renderPlushShelf();
      say('Claw Machine', res.message);
      updateClawButtons(gameStore.getState().coins);
    };

    clawModeStdBtn?.addEventListener('click', () => {
      if (clawActive) return;
      clawMode = 'standard';
      sfx.blip();
      updateClawButtons(gameStore.getState().coins);
      drawClawViewport();
    });
    clawModeVipBtn?.addEventListener('click', () => {
      if (clawActive) return;
      clawMode = 'vip';
      sfx.blip();
      updateClawButtons(gameStore.getState().coins);
      drawClawViewport();
    });

    clawActionBtn?.addEventListener('click', () => {
      if (clawActive) {
        dropClawNow();
      } else {
        startClawTiming();
      }
    });

    clawQuickBtn?.addEventListener('click', () => {
      if (clawActive) return;
      const res = playClawMachine(undefined, clawMode);
      if (clawStageStatus) {
        clawStageStatus.textContent = res.ok ? `QUICK DROP · ${res.fxText}` : res.fxText;
      }
      renderPlushShelf();
      say('Claw Machine', res.message);
      updateClawButtons(gameStore.getState().coins);
    });
  syncClawZones();
  renderPlushShelf();
  return {
    draw: drawClawViewport,
    updateButtons: updateClawButtons,
    renderShelf: renderPlushShelf,
    stopLoop: stopClawLoop,
    isActive: () => clawActive,
    dropNow: dropClawNow,
  };
}
