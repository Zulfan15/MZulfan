export type OrganTier = 3 | 4 | 5 | 6;

export interface FrostspireChimeCanvasState {
  tierNotes: number;
  sealLit: boolean;
}

export interface OrganProgressSnapshot {
  active: boolean;
  tier: OrganTier;
  score: number;
  combo: number;
  bestCombo: number;
  hits: number;
  misses: number;
  total: number;
  accuracyPct: number;
  isFever: boolean;
}

export interface OrganCompleteResult {
  cleared: boolean;
  grade: 'S' | 'A' | 'B' | 'C';
  tier: OrganTier;
  score: number;
  bestCombo: number;
  hits: number;
  total: number;
  accuracyPct: number;
}

export interface OrganLaneHitResult {
  judgment: 'perfect' | 'good' | 'free' | 'miss';
  score: number;
  combo: number;
  bestCombo: number;
  hits: number;
  total: number;
  accuracyPct: number;
  isFever: boolean;
}

interface FallingNote {
  id: number;
  lane: number;
  y: number;
  state: 'active' | 'hit' | 'missed';
  fadeAge: number;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  age: number;
  maxAge: number;
}

interface JudgePopup {
  x: number;
  y: number;
  text: string;
  color: string;
  age: number;
  maxAge: number;
}

export interface FrostspireChimeCanvasCallbacks {
  onProgress?: (snap: OrganProgressSnapshot) => void;
  onComplete?: (result: OrganCompleteResult) => void;
}

export interface FrostspireChimeCanvasController {
  updateState: (patch: Partial<FrostspireChimeCanvasState>) => void;
  setCallbacks: (cbs: FrostspireChimeCanvasCallbacks) => void;
  startHymn: (tier: OrganTier) => void;
  pressLane: (laneIdx: number) => OrganLaneHitResult;
  getLaneAtCanvasX: (canvasX: number) => number;
  triggerHarmonyBurst: (label: string, color?: string) => void;
  stepSimulation: (frames?: number) => void;
  setActive: (active: boolean) => void;
  destroy: () => void;
}

const PIPE_LANES = [
  { id: 0, name: 'FROST', keyTag: '1·A', color: '#38bdf8', hi: '#e0f2fe', dark: '#0369a1', x: 56 },
  { id: 1, name: 'GLACIER', keyTag: '2·S', color: '#60a5fa', hi: '#dbeafe', dark: '#1d4ed8', x: 118 },
  { id: 2, name: 'GALE', keyTag: '3·D', color: '#2dd4bf', hi: '#ccfbf1', dark: '#0f766e', x: 180 },
  { id: 3, name: 'AURORA', keyTag: '4·F', color: '#a78bfa', hi: '#ede9fe', dark: '#6d28d9', x: 242 },
  { id: 4, name: 'NOVA', keyTag: '5·G', color: '#fde047', hi: '#fefce8', dark: '#b45309', x: 304 },
] as const;

// Deterministic D Minor / Dorian Cathedral Organ Hymn Charts
export const HYMN_CHARTS: Record<OrganTier, { title: string; speed: number; interval: number; notes: readonly number[] }> = {
  // PRELUDE · 12 NOTES
  3: {
    title: 'PRELUDE IN D',
    speed: 1.15,
    interval: 44,
    notes: [0, 1, 2, 1, 0, 2, 3, 4, 3, 2, 1, 0],
  },
  // BOREALIS · 18 NOTES
  4: {
    title: 'BOREALIS CHORALE',
    speed: 1.45,
    interval: 34,
    notes: [0, 2, 4, 3, 2, 1, 0, 1, 2, 3, 4, 2, 3, 4, 2, 1, 2, 0],
  },
  // SOLSTICE · 24 NOTES
  5: {
    title: 'SOLSTICE TOCCATA',
    speed: 1.75,
    interval: 26,
    notes: [0, 2, 4, 2, 1, 3, 4, 3, 2, 0, 1, 3, 4, 2, 3, 4, 1, 2, 3, 4, 3, 2, 1, 0],
  },
  // MASTERWORK · 30 NOTES
  6: {
    title: 'GRACENOVA SYMPHONY',
    speed: 1.95,
    interval: 21,
    notes: [0, 2, 4, 3, 1, 2, 4, 2, 0, 1, 3, 4, 2, 3, 4, 1, 0, 2, 4, 3, 2, 1, 3, 4, 2, 4, 3, 2, 1, 0],
  },
};

const W = 360;
const H = 148;
const PIPE_MOUTH_Y = 62;
const HIT_Y = 118;

export function createFrostspireChimeCanvas(canvas: HTMLCanvasElement): FrostspireChimeCanvasController {
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const state: FrostspireChimeCanvasState = {
    tierNotes: 3,
    sealLit: false,
  };

  let callbacks: FrostspireChimeCanvasCallbacks = {};
  let active = false;
  let rafId: number | null = null;
  let tick = 0;

  // Rhythm run state
  let hymnActive = false;
  let hymnTier: OrganTier = 3;
  let chartQueue: number[] = [];
  let framesToNextSpawn = 0;
  let nextNoteId = 1;
  let activeNotes: FallingNote[] = [];
  let score = 0;
  let combo = 0;
  let bestCombo = 0;
  let hits = 0;
  let misses = 0;
  let totalNotes = 12;
  let countdownFrames = 0;

  const beamEnergy = [0, 0, 0, 0, 0];
  const sparks: SparkParticle[] = [];
  const popups: JudgePopup[] = [];
  let callout: { text: string; color: string; until: number } | null = null;

  const drawText = (
    txt: string,
    x: number,
    y: number,
    color: string,
    align: CanvasTextAlign = 'left',
    font = 'bold 9px monospace'
  ) => {
    if (!ctx) return;
    ctx.font = font;
    ctx.textAlign = align;
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#090d1a';
    ctx.fillText(txt, x + 1, y + 1);
    ctx.fillStyle = color;
    ctx.fillText(txt, x, y);
  };

  const spawnSparks = (x: number, y: number, color: string, count = 10) => {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.35;
      const sp = 0.8 + Math.random() * 1.9;
      sparks.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 0.5,
        color,
        age: 0,
        maxAge: 22,
      });
    }
  };

  const getAccuracyPct = (): number => {
    const judged = hits + misses;
    if (judged === 0) return hymnActive ? 100 : 0;
    return Math.round((hits / Math.max(1, judged)) * 100);
  };

  const emitProgress = () => {
    callbacks.onProgress?.({
      active: hymnActive,
      tier: hymnTier,
      score,
      combo,
      bestCombo,
      hits,
      misses,
      total: totalNotes,
      accuracyPct: getAccuracyPct(),
      isFever: combo >= 6,
    });
  };

  const finishHymn = () => {
    hymnActive = false;
    const accuracyPct = Math.round((hits / Math.max(1, totalNotes)) * 100);
    const grade: 'S' | 'A' | 'B' | 'C' =
      accuracyPct >= 92 ? 'S' : accuracyPct >= 80 ? 'A' : accuracyPct >= 65 ? 'B' : 'C';
    const cleared = accuracyPct >= 65;
    emitProgress();
    callbacks.onComplete?.({
      cleared,
      grade,
      tier: hymnTier,
      score,
      bestCombo,
      hits,
      total: totalNotes,
      accuracyPct,
    });
  };

  const advanceLogic = () => {
    tick += 1;

    for (let i = 0; i < 5; i++) {
      beamEnergy[i] = Math.max(0, beamEnergy[i] * 0.88);
    }

    if (hymnActive) {
      const chart = HYMN_CHARTS[hymnTier];
      if (countdownFrames > 0) {
        countdownFrames -= 1;
      } else {
        if (chartQueue.length > 0) {
          framesToNextSpawn -= 1;
          if (framesToNextSpawn <= 0) {
            const lane = chartQueue.shift()!;
            activeNotes.push({
              id: nextNoteId++,
              lane,
              y: PIPE_MOUTH_Y + 2,
              state: 'active',
              fadeAge: 0,
            });
            framesToNextSpawn = chart.interval;
          }
        }

        for (let i = activeNotes.length - 1; i >= 0; i--) {
          const n = activeNotes[i];
          if (n.state === 'active') {
            n.y += chart.speed;
            if (n.y > HIT_Y + 22) {
              n.state = 'missed';
              misses += 1;
              combo = 0;
              popups.push({
                x: PIPE_LANES[n.lane].x,
                y: HIT_Y - 14,
                text: 'MISS',
                color: '#f43f5e',
                age: 0,
                maxAge: 26,
              });
              emitProgress();
            }
          } else {
            n.fadeAge += 1;
            if (n.fadeAge >= 14) {
              activeNotes.splice(i, 1);
            }
          }
        }

        if (chartQueue.length === 0 && activeNotes.every((n) => n.state !== 'active')) {
          if (activeNotes.length === 0) {
            finishHymn();
          }
        }
      }
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx;
      s.y += s.vy;
      s.age += 1;
      if (s.age >= s.maxAge) sparks.splice(i, 1);
    }

    for (let i = popups.length - 1; i >= 0; i--) {
      const p = popups[i];
      p.age += 1;
      p.y -= 0.4;
      if (p.age >= p.maxAge) popups.splice(i, 1);
    }
  };

  const drawRoseWindowMini = (cx: number, cy: number, chargePct: number) => {
    if (!ctx) return;
    ctx.fillStyle = '#090d1a';
    ctx.beginPath();
    ctx.arc(cx, cy, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.arc(cx, cy, 11.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#090d1a';
    ctx.beginPath();
    ctx.arc(cx, cy, 8.5, 0, Math.PI * 2);
    ctx.fill();

    const cols = ['#38bdf8', '#2dd4bf', '#a78bfa', '#f472b6', '#60a5fa', '#2dd4bf', '#38bdf8', '#a78bfa'];
    for (let i = 0; i < 8; i++) {
      const a0 = (i / 8) * Math.PI * 2;
      const a1 = ((i + 1) / 8) * Math.PI * 2;
      ctx.fillStyle = cols[i];
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, 7.5, a0 + 0.12, a1 - 0.12);
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(a) * 7.5, cy - Math.sin(a) * 7.5);
      ctx.lineTo(cx + Math.cos(a) * 7.5, cy + Math.sin(a) * 7.5);
      ctx.stroke();
    }
    const glow = Math.min(0.45, 0.12 + (chargePct / 100) * 0.28 + (state.sealLit ? 0.12 : 0));
    ctx.fillStyle = `rgba(125, 211, 252, ${glow.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(cx, cy, 12 + Math.sin(tick * 0.08) * 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = state.sealLit || chargePct >= 80 ? '#fde047' : '#e0f2fe';
    ctx.beginPath();
    ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  };

  const renderFrame = () => {
    if (!ctx) return;
    advanceLogic();
    ctx.imageSmoothingEnabled = false;

    // 1. Deep Polar Cathedral Apse Sky & Aurora Curtain
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#040b1d');
    sky.addColorStop(0.5, '#0b2247');
    sky.addColorStop(1, '#09152b');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    for (let x = 18; x < W - 18; x += 10) {
      const wy = 18 + Math.sin(tick * 0.03 + x * 0.04) * 5;
      ctx.fillStyle = x % 20 === 0 ? 'rgba(45, 212, 191, 0.14)' : 'rgba(167, 139, 250, 0.12)';
      ctx.fillRect(x, Math.round(wy), 7, 16);
    }

    // 2. Gothic Cathedral Vault Piers & Pointed Arches Framing Stage
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 18, H);
    ctx.fillRect(W - 18, 0, 18, H);
    ctx.fillStyle = '#475569';
    ctx.fillRect(4, 14, 10, H - 22);
    ctx.fillRect(W - 14, 14, 10, H - 22);
    const isFever = hymnActive && combo >= 6;
    ctx.fillStyle = isFever ? '#fde047' : '#d97706';
    ctx.fillRect(14, 14, 2, H - 22);
    ctx.fillRect(W - 16, 14, 2, H - 22);
    if (isFever) {
      ctx.fillStyle = Math.floor(tick / 6) % 2 === 0 ? 'rgba(253, 224, 71, 0.20)' : 'rgba(167, 139, 250, 0.20)';
      ctx.fillRect(16, 14, W - 32, 3);
    }

    // Top Gothic Cornice & Mini Stained-Glass Aurora Rose Window
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, W, 14);
    ctx.fillStyle = isFever ? '#4c1d95' : '#1e3a8a';
    ctx.fillRect(18, 2, W - 36, 9);
    ctx.fillStyle = isFever ? '#fde047' : '#d97706';
    ctx.fillRect(18, 11, W - 36, 2);
    drawRoseWindowMini(W / 2, 23, hymnActive ? Math.min(100, combo * 12) : state.sealLit ? 90 : 25);

    // HUD Strip inside Top Cornice
    const chartTitle = HYMN_CHARTS[(hymnTier || 3) as OrganTier]?.title || 'AURORA ORGAN';
    drawText(
      hymnActive ? `${chartTitle} · ${hits}/${totalNotes}` : `${chartTitle} · FREE PLAY`,
      8,
      2,
      '#fde047',
      'left',
      'bold 8px monospace'
    );
    drawText(
      hymnActive
        ? `ACC:${getAccuracyPct()}% · ${combo}x${isFever ? ' ★FEVER' : ''}`
        : state.sealLit
          ? 'ROSE WINDOW AWAKE'
          : 'TAP PIPES OR 1-5',
      W - 8,
      2,
      isFever ? '#fde047' : hymnActive ? '#86efac' : '#7dd3fc',
      'right',
      'bold 8px monospace'
    );

    // 3. Carved Oak & Gold Cathedral Organ Chest + 5 Vertical Pipe Clusters
    ctx.fillStyle = '#090d1a';
    ctx.fillRect(22, PIPE_MOUTH_Y - 12, W - 44, 13);
    ctx.fillStyle = '#3b2416';
    ctx.fillRect(24, PIPE_MOUTH_Y - 10, W - 48, 9);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(24, PIPE_MOUTH_Y - 11, W - 48, 2);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(24, PIPE_MOUTH_Y - 2, W - 48, 1);

    // Five Organ Note Track Lanes (PIPE_MOUTH_Y..HIT_Y)
    for (const lane of PIPE_LANES) {
      const energy = beamEnergy[lane.id];
      // Subtle lane guide rails
      ctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.fillRect(lane.x - 15, PIPE_MOUTH_Y + 2, 30, HIT_Y - PIPE_MOUTH_Y + 12);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.fillRect(lane.x, PIPE_MOUTH_Y + 2, 1, HIT_Y - PIPE_MOUTH_Y);

      // Glowing Vertical Pipe Organ Sound Beam when pressed!
      if (energy > 0.06) {
        const bw = Math.round(14 * energy + 6);
        ctx.fillStyle = lane.color;
        ctx.globalAlpha = Math.min(0.45, energy * 0.48);
        ctx.fillRect(lane.x - Math.round(bw / 2), 16, bw, HIT_Y - 14);
        ctx.globalAlpha = 1;
      }

      // Towering Cathedral V-Arch Pipe Clusters (outer spires tallest, middle low so Rose Window shines above!)
      const towerH = lane.id === 0 || lane.id === 4 ? 33 : lane.id === 1 || lane.id === 3 ? 25 : 14;
      const pipes = [
        { ox: -10, pw: 6, ph: Math.round(towerH * 0.78) },
        { ox: -3, pw: 7, ph: towerH },
        { ox: 5, pw: 6, ph: Math.round(towerH * 0.78) },
      ];
      for (const p of pipes) {
        const px0 = lane.x + p.ox;
        const topY = PIPE_MOUTH_Y - 10 - p.ph;
        ctx.fillStyle = '#090d1a';
        ctx.fillRect(px0 - 1, topY - 2, p.pw + 2, p.ph + 3);
        ctx.fillStyle = energy > 0.35 ? '#ffffff' : lane.color;
        ctx.fillRect(px0, topY, p.pw, p.ph);
        ctx.fillStyle = lane.dark;
        ctx.fillRect(px0 + p.pw - 2, topY, 2, p.ph);
        ctx.fillStyle = lane.hi;
        ctx.fillRect(px0 + 1, topY + 2, 2, Math.max(2, p.ph - 4));
        // Pointed Gothic pipe crown tip
        ctx.fillStyle = '#fde047';
        ctx.fillRect(px0 + Math.floor(p.pw / 2) - 1, topY - 3, 2, 3);
      }
    }

    // 4. Golden Cathedral Resonance Hit-Bar & 5 Target Receptors
    ctx.fillStyle = '#090d1a';
    ctx.fillRect(20, HIT_Y - 3, W - 40, 7);
    ctx.fillStyle = isFever ? '#a855f7' : '#d97706';
    ctx.fillRect(22, HIT_Y - 2, W - 44, 5);
    ctx.fillStyle = isFever ? '#fef08a' : '#fde047';
    ctx.fillRect(24, HIT_Y - 1, W - 48, 2);

    for (const lane of PIPE_LANES) {
      const e = beamEnergy[lane.id];
      const rx = lane.x;
      const ry = HIT_Y;
      ctx.fillStyle = '#090d1a';
      ctx.fillRect(rx - 10, ry - 6, 20, 12);
      ctx.fillStyle = e > 0.25 ? '#ffffff' : lane.color;
      ctx.fillRect(rx - 8, ry - 4, 16, 8);
      ctx.fillStyle = lane.dark;
      ctx.fillRect(rx - 6, ry - 2, 12, 4);
      drawText(`[${lane.id + 1}] ${lane.name}`, rx, HIT_Y + 9, e > 0.25 ? '#fde047' : '#e2e8f0', 'center', 'bold 8px monospace');
    }

    // 5. Falling Glowing Aurora Crystal Notes
    for (const note of activeNotes) {
      const lane = PIPE_LANES[note.lane];
      const ny = Math.round(note.y);
      ctx.globalAlpha = note.state === 'active' ? 1 : Math.max(0, 1 - note.fadeAge / 14);
      const col = note.state === 'missed' ? '#f43f5e' : note.state === 'hit' ? '#fde047' : lane.color;
      ctx.fillStyle = '#090d1a';
      ctx.fillRect(lane.x - 10, ny - 5, 20, 10);
      ctx.fillStyle = col;
      ctx.fillRect(lane.x - 8, ny - 3, 16, 6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(lane.x - 5, ny - 2, 10, 2);
      ctx.globalAlpha = 1;
    }

    // 6. Crystal Impact Sparks & Floating Judgment Popups
    for (const s of sparks) {
      ctx.fillStyle = s.color;
      ctx.globalAlpha = Math.max(0, 1 - s.age / s.maxAge);
      ctx.fillRect(Math.round(s.x), Math.round(s.y), 3, 3);
      ctx.globalAlpha = 1;
    }
    for (const p of popups) {
      ctx.globalAlpha = Math.max(0, 1 - p.age / p.maxAge);
      drawText(p.text, Math.round(p.x), Math.round(p.y), p.color, 'center', 'bold 9px monospace');
      ctx.globalAlpha = 1;
    }

    // Gothic Marble Pedestal Sill
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, H - 10, W, 10);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(0, H - 10, W, 2);

    if (hymnActive && countdownFrames > 0) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(W / 2 - 86, 74, 172, 22);
      ctx.strokeStyle = '#38bdf8';
      ctx.strokeRect(W / 2 - 85.5, 74.5, 171, 21);
      drawText('GET READY · KEYS [1]-[5]', W / 2, 80, '#fde047', 'center', 'bold 9px monospace');
    } else if (callout && tick <= callout.until) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
      ctx.fillRect(W / 2 - 102, H / 2 - 6, 204, 22);
      ctx.strokeStyle = callout.color;
      ctx.strokeRect(W / 2 - 101.5, H / 2 - 5.5, 203, 21);
      drawText(callout.text, W / 2, H / 2, callout.color, 'center', 'bold 10px monospace');
    } else if (callout && tick > callout.until) {
      callout = null;
    }

    if (active) rafId = requestAnimationFrame(renderFrame);
  };

  return {
    updateState(patch) {
      Object.assign(state, patch);
    },
    setCallbacks(cbs) {
      callbacks = cbs;
    },
    startHymn(tier) {
      hymnTier = tier;
      const chart = HYMN_CHARTS[tier];
      hymnActive = true;
      chartQueue = [...chart.notes];
      totalNotes = chart.notes.length;
      activeNotes = [];
      framesToNextSpawn = 8;
      countdownFrames = 26;
      score = 0;
      combo = 0;
      bestCombo = 0;
      hits = 0;
      misses = 0;
      callout = null;
      emitProgress();
    },
    pressLane(laneIdx: number): OrganLaneHitResult {
      const lane = PIPE_LANES[laneIdx];
      if (!lane) {
        return {
          judgment: 'miss',
          score,
          combo,
          bestCombo,
          hits,
          total: totalNotes,
          accuracyPct: getAccuracyPct(),
          isFever: combo >= 6,
        };
      }
      beamEnergy[laneIdx] = 1.0;
      spawnSparks(lane.x, HIT_Y, lane.color, 8);

      if (!hymnActive) {
        return {
          judgment: 'free',
          score,
          combo,
          bestCombo,
          hits,
          total: totalNotes,
          accuracyPct: getAccuracyPct(),
          isFever: false,
        };
      }

      let bestNote: FallingNote | null = null;
      let bestDist = Infinity;
      for (const n of activeNotes) {
        if (n.lane !== laneIdx || n.state !== 'active') continue;
        const d = Math.abs(n.y - HIT_Y);
        if (d < bestDist) {
          bestDist = d;
          bestNote = n;
        }
      }

      if (bestNote && bestDist <= 24) {
        bestNote.state = 'hit';
        bestNote.fadeAge = 0;
        hits += 1;
        combo += 1;
        bestCombo = Math.max(bestCombo, combo);
        const isPerfect = bestDist <= 12;
        const isFever = combo >= 6;
        const feverMul = isFever ? 1.25 : 1.0;
        const gain = Math.round((isPerfect ? 100 : 60) * (1 + Math.min(4, combo) * 0.1) * feverMul);
        score += gain;
        spawnSparks(lane.x, HIT_Y, isFever ? '#fde047' : isPerfect ? '#fde047' : '#7dd3fc', isPerfect ? 14 : 9);
        popups.push({
          x: lane.x,
          y: HIT_Y - 16,
          text: isFever && isPerfect ? 'FEVER!' : isPerfect ? 'PERFECT!' : 'GOOD!',
          color: isFever ? '#fde047' : isPerfect ? '#fde047' : '#7dd3fc',
          age: 0,
          maxAge: 26,
        });
        emitProgress();
        return {
          judgment: isPerfect ? 'perfect' : 'good',
          score,
          combo,
          bestCombo,
          hits,
          total: totalNotes,
          accuracyPct: getAccuracyPct(),
          isFever,
        };
      }

      if (countdownFrames <= 0) {
        combo = 0;
        popups.push({ x: lane.x, y: HIT_Y - 14, text: 'EARLY', color: '#94a3b8', age: 0, maxAge: 20 });
        emitProgress();
      }
      return {
        judgment: 'miss',
        score,
        combo,
        bestCombo,
        hits,
        total: totalNotes,
        accuracyPct: getAccuracyPct(),
        isFever: false,
      };
    },
    getLaneAtCanvasX(canvasX: number): number {
      if (canvasX < 20 || canvasX > W - 20) return -1;
      let bestIdx = 0;
      let bestDist = Infinity;
      for (const lane of PIPE_LANES) {
        const d = Math.abs(canvasX - lane.x);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = lane.id;
        }
      }
      return bestIdx;
    },
    triggerHarmonyBurst(label: string, color = '#7dd3fc') {
      callout = { text: label, color, until: tick + 95 };
      for (const lane of PIPE_LANES) {
        beamEnergy[lane.id] = 1.0;
        spawnSparks(lane.x, HIT_Y, color, 10);
      }
    },
    stepSimulation(frames = 1) {
      const prevActive = active;
      active = false;
      for (let i = 0; i < frames; i++) {
        renderFrame();
      }
      active = prevActive;
    },
    setActive(on: boolean) {
      active = on;
      if (on && rafId === null) {
        rafId = requestAnimationFrame(renderFrame);
      } else if (!on && rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    },
    destroy() {
      active = false;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    },
  };
}
