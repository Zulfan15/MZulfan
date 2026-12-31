import type { SkywindHarpTier } from '../../engine/digi/skywindState';

export interface SkywindHarpCanvasState {
  songTier: SkywindHarpTier;
  sealLit: boolean;
}

export interface HarpProgressSnapshot {
  active: boolean;
  songTier: SkywindHarpTier;
  score: number;
  accuracyPct: number;
  streak: number;
  bestStreak: number;
  notesHit: number;
  notesTotal: number;
  feverActive: boolean;
}

export interface HarpPluckResult {
  judgment: 'celestial' | 'harmony' | 'drift';
  score: number;
  accuracyPct: number;
  streak: number;
  notesHit: number;
  notesTotal: number;
  feverActive: boolean;
}

export interface HarpCompleteResult {
  cleared: boolean;
  grade: 'S' | 'A' | 'B' | 'C';
  songTier: SkywindHarpTier;
  score: number;
  accuracyPct: number;
  bestStreak: number;
  celestials: number;
  notesTotal: number;
}

export interface SkywindHarpCanvasCallbacks {
  onProgress?: (snap: HarpProgressSnapshot) => void;
  onComplete?: (result: HarpCompleteResult) => void;
}

export interface SkywindHarpCanvasController {
  updateState: (patch: Partial<SkywindHarpCanvasState>) => void;
  setCallbacks: (cbs: SkywindHarpCanvasCallbacks) => void;
  startSong: (tier: SkywindHarpTier) => void;
  pluckString: (lane: 0 | 1 | 2 | 3) => HarpPluckResult;
  flashLane: (lane: 0 | 1 | 2 | 3, label?: string) => void;
  getLaneAtCanvasY: (canvasY: number) => 0 | 1 | 2 | 3;
  triggerHarpBurst: (label: string, color?: string) => void;
  stepSimulation: (frames?: number) => void;
  setActive: (active: boolean) => void;
  destroy: () => void;
}

export interface HarpSongSpec {
  tier: SkywindHarpTier;
  title: string;
  notes: number;
  speed: number;
  spawnEveryTicks: number;
  passAccuracy: number;
  pattern: ReadonlyArray<0 | 1 | 2 | 3>;
}

export const HARP_SONGS: Record<SkywindHarpTier, HarpSongSpec> = {
  1: {
    tier: 1,
    title: 'MORNING BREEZE',
    notes: 8,
    speed: 1.65,
    spawnEveryTicks: 42,
    passAccuracy: 65,
    pattern: [0, 1, 2, 3, 2, 1, 2, 3],
  },
  2: {
    tier: 2,
    title: 'SKYWARD CHORALE',
    notes: 12,
    speed: 2.15,
    spawnEveryTicks: 32,
    passAccuracy: 70,
    pattern: [0, 2, 1, 3, 2, 3, 1, 2, 0, 1, 2, 3],
  },
  3: {
    tier: 3,
    title: 'TEMPEST SYMPHONY',
    notes: 16,
    speed: 2.65,
    spawnEveryTicks: 24,
    passAccuracy: 75,
    pattern: [3, 2, 1, 0, 1, 3, 2, 0, 2, 3, 1, 2, 3, 1, 0, 3],
  },
  4: {
    tier: 4,
    title: 'SOVEREIGN OVERDRIVE',
    notes: 20,
    speed: 2.95,
    spawnEveryTicks: 20,
    passAccuracy: 80,
    pattern: [0, 1, 2, 3, 2, 3, 1, 2, 0, 2, 3, 1, 3, 2, 1, 0, 1, 2, 3, 3],
  },
};

const STRING_YS: ReadonlyArray<number> = [34, 56, 78, 100];
const STRING_NAMES: ReadonlyArray<string> = ['ZEPHYR', 'AETHER', 'STRATOS', 'TEMPEST'];
const STRING_COLS: ReadonlyArray<string> = ['#67e8f9', '#38bdf8', '#60a5fa', '#fde047'];
const RESONANCE_X = 84;

export function getHarpLaneAtCanvasY(canvasY: number): 0 | 1 | 2 | 3 {
  let bestLane: 0 | 1 | 2 | 3 = 0;
  let bestDist = Infinity;
  for (let i = 0; i < STRING_YS.length; i++) {
    const d = Math.abs(canvasY - STRING_YS[i]);
    if (d < bestDist) {
      bestDist = d;
      bestLane = i as 0 | 1 | 2 | 3;
    }
  }
  return bestLane;
}

interface WindNote {
  lane: 0 | 1 | 2 | 3;
  x: number;
  hit: boolean;
  missed: boolean;
}

interface FeatherSpark {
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

export function createSkywindHarpCanvas(canvas: HTMLCanvasElement): SkywindHarpCanvasController {
  const W = 360;
  const H = 148;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  let songTier: SkywindHarpTier = 1;
  let sealLit = false;
  let callbacks: SkywindHarpCanvasCallbacks = {};

  let active = false;
  let rafId: number | null = null;
  let tick = 0;

  let songActive = false;
  let score = 0;
  let streak = 0;
  let bestStreak = 0;
  let celestials = 0;
  let notesResolved = 0;
  let notesHit = 0;
  let spawnedCount = 0;
  let nextSpawnTick = 0;

  const stringVib: [number, number, number, number] = [0, 0, 0, 0];
  const notes: WindNote[] = [];
  const sparks: FeatherSpark[] = [];
  const popups: JudgePopup[] = [];

  const getAccuracyPct = () => {
    const spec = HARP_SONGS[songTier];
    const maxScore = Math.max(1, spec.notes * 100);
    return Math.min(100, Math.round((score / maxScore) * 100));
  };

  const emitProgress = () => {
    const spec = HARP_SONGS[songTier];
    callbacks.onProgress?.({
      active: songActive,
      songTier,
      score,
      accuracyPct: getAccuracyPct(),
      streak,
      bestStreak,
      notesHit,
      notesTotal: spec.notes,
      feverActive: streak >= 5,
    });
  };

  const spawnBurst = (x: number, y: number, color: string, count = 10) => {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const sp = 0.8 + Math.random() * 1.9;
      sparks.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 0.5,
        color,
        age: 0,
        maxAge: 28,
      });
    }
  };

  const finishSong = () => {
    songActive = false;
    const spec = HARP_SONGS[songTier];
    const accuracyPct = getAccuracyPct();
    const cleared = accuracyPct >= spec.passAccuracy;
    const grade: 'S' | 'A' | 'B' | 'C' =
      accuracyPct >= 90 ? 'S' : accuracyPct >= 75 ? 'A' : accuracyPct >= 60 ? 'B' : 'C';
    emitProgress();
    callbacks.onComplete?.({
      cleared,
      grade,
      songTier,
      score,
      accuracyPct,
      bestStreak,
      celestials,
      notesTotal: spec.notes,
    });
  };

  const stepPhysics = () => {
    tick += 1;

    for (let l = 0; l < 4; l++) {
      if (stringVib[l] > 0) stringVib[l] -= 1;
    }

    if (songActive) {
      const spec = HARP_SONGS[songTier];
      if (spawnedCount < spec.notes && tick >= nextSpawnTick) {
        const lane = spec.pattern[spawnedCount] ?? 0;
        notes.push({ lane, x: W - 18, hit: false, missed: false });
        spawnedCount += 1;
        nextSpawnTick = tick + spec.spawnEveryTicks;
      }

      for (let i = notes.length - 1; i >= 0; i--) {
        const n = notes[i];
        if (n.hit) {
          notes.splice(i, 1);
          continue;
        }
        n.x -= spec.speed;
        if (!n.missed && n.x < RESONANCE_X - 30) {
          n.missed = true;
          streak = 0;
          notesResolved += 1;
          popups.push({
            x: RESONANCE_X,
            y: STRING_YS[n.lane] - 8,
            text: 'MISS',
            color: '#f87171',
            age: 0,
            maxAge: 26,
          });
          emitProgress();
        }
        if (n.x < 36) {
          notes.splice(i, 1);
        }
      }

      if (spawnedCount >= spec.notes && notesResolved >= spec.notes && notes.every((n) => n.missed || n.hit)) {
        notes.length = 0;
        finishSong();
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
      p.y -= 0.42;
      if (p.age >= p.maxAge) popups.splice(i, 1);
    }
  };

  const renderCanvasFrame = () => {
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    const fever = streak >= 5;

    // 1. Royal Cobalt Celestial Palace Backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, fever ? '#172554' : '#0f1f44');
    bg.addColorStop(0.55, fever ? '#1d4ed8' : '#1e3a8a');
    bg.addColorStop(1, '#0c234d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle Marble Colonnade Pilasters, Drifting Cirrus Wisps & Rushing Fever Wind Ribbons
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    for (const px0 of [110, 194, 278] as const) {
      ctx.fillRect(px0, 8, 12, H - 30);
    }
    for (let w = 0; w < (fever ? 7 : 3); w++) {
      const wSpeed = fever ? 2.4 : 0.85;
      const wx = W - ((tick * wSpeed + w * 62) % (W + 40));
      const wy = 20 + w * 14;
      ctx.fillStyle = fever ? 'rgba(253, 224, 71, 0.28)' : 'rgba(186, 230, 253, 0.16)';
      ctx.fillRect(Math.round(wx), wy, fever ? 26 : 18, 2);
    }
    for (let i = 0; i < 16; i++) {
      const sx = ((i * 53 + tick * 0.25) % (W - 24)) + 12;
      const sy = 10 + ((i * 29) % 102);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(253, 224, 71, 0.6)' : 'rgba(255, 255, 255, 0.55)';
      ctx.fillRect(Math.round(sx), Math.round(sy), 2, 1);
    }

    // 2. Sculpted Golden Swan-Neck Aeolian Harp Column along Left Side
    ctx.fillStyle = '#0f1f44';
    ctx.fillRect(10, 10, 26, 106);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(12, 12, 22, 102);
    // Swan-neck golden crown & crest at top of Harp pillar
    ctx.fillStyle = '#0f1f44';
    ctx.fillRect(14, 3, 24, 9);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(16, 4, 20, 7);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(28, 6, 5, 3);
    ctx.fillStyle = '#fdfcf7';
    ctx.fillRect(15, 16, 16, 94);
    ctx.fillStyle = '#1e40af';
    ctx.fillRect(18, 20, 10, 86);
    ctx.fillStyle = sealLit || fever ? '#fde047' : '#38bdf8';
    ctx.fillRect(21, 56, 4, 12);

    if (fever) {
      ctx.strokeStyle = Math.floor(tick / 8) % 2 === 0 ? '#fde047' : '#38bdf8';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, W - 2, H - 24);
    }

    // 3. Vertical Golden Resonance Ring Strike Line at x = 84
    ctx.fillStyle = fever ? 'rgba(253, 224, 71, 0.34)' : 'rgba(253, 224, 71, 0.24)';
    ctx.fillRect(RESONANCE_X - 7, 16, 14, 100);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(RESONANCE_X - 1, 16, 2, 100);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(RESONANCE_X, 16, 1, 100);

    // 4. Four Horizontal Glowing Wind-Strings + Vibrating Pluck Wave + Resonance Nodes
    for (let l = 0; l < 4; l++) {
      const baseY = STRING_YS[l];
      const col = fever ? '#fde047' : STRING_COLS[l];
      const vib = stringVib[l];
      const amp = vib > 0 ? Math.sin(tick * 0.9) * (vib * 0.28) : 0;

      ctx.fillStyle = 'rgba(15, 31, 68, 0.72)';
      ctx.fillRect(34, baseY - 2, W - 46, 5);

      ctx.strokeStyle = col;
      ctx.lineWidth = vib > 0 ? 2.2 : 1.5;
      ctx.beginPath();
      ctx.moveTo(36, baseY);
      ctx.lineTo(RESONANCE_X + 20, Math.round(baseY + amp));
      ctx.lineTo(W - 12, baseY);
      ctx.stroke();

      // Harp peg badge on left column + ring on x = 84
      ctx.fillStyle = '#0f1f44';
      ctx.fillRect(36, baseY - 6, 36, 12);
      ctx.fillStyle = col;
      ctx.fillRect(37, baseY - 5, 34, 10);
      ctx.fillStyle = '#0f1f44';
      ctx.font = 'bold 7px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`[${l + 1}]`, 54, baseY + 2.5);

      ctx.strokeStyle = vib > 0 ? '#ffffff' : col;
      ctx.lineWidth = vib > 0 ? 2 : 1.4;
      ctx.beginPath();
      ctx.arc(RESONANCE_X, baseY, vib > 0 ? 9 : 7, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 5. Gliding Celestial Diamond Wind-Notes
    for (const n of notes) {
      if (n.hit) continue;
      const ny = STRING_YS[n.lane];
      const nx = Math.round(n.x);
      const col = n.missed ? '#64748b' : STRING_COLS[n.lane];

      // Breeze trail
      ctx.fillStyle = n.missed ? 'rgba(100, 116, 139, 0.25)' : col;
      ctx.globalAlpha = 0.38;
      ctx.fillRect(nx + 4, ny - 2, 16, 4);
      ctx.globalAlpha = 1;

      ctx.fillStyle = '#0f1f44';
      ctx.beginPath();
      ctx.moveTo(nx, ny - 8);
      ctx.lineTo(nx + 8, ny);
      ctx.lineTo(nx, ny + 8);
      ctx.lineTo(nx - 8, ny);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(nx, ny - 6);
      ctx.lineTo(nx + 6, ny);
      ctx.lineTo(nx, ny + 6);
      ctx.lineTo(nx - 6, ny);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(nx - 2, ny - 2, 4, 4);
    }

    // 6. Feather Sparks & Popups
    for (const s of sparks) {
      ctx.fillStyle = s.color;
      ctx.globalAlpha = Math.max(0, 1 - s.age / s.maxAge);
      ctx.fillRect(Math.round(s.x), Math.round(s.y), 3, 2);
      ctx.globalAlpha = 1;
    }

    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    for (const p of popups) {
      ctx.globalAlpha = Math.max(0, 1 - p.age / p.maxAge);
      ctx.fillStyle = '#0f1f44';
      ctx.fillText(p.text, Math.round(p.x) + 1, Math.round(p.y) + 1);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, Math.round(p.x), Math.round(p.y));
      ctx.globalAlpha = 1;
    }

    // 7. Bottom DS LCD Telemetry Strip
    const spec = HARP_SONGS[songTier];
    ctx.fillStyle = '#09142c';
    ctx.fillRect(0, H - 22, W, 22);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(0, H - 22, W, 2);
    ctx.fillStyle = '#e0f2fe';
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(
      `SONG:${spec.title} · ACC:${getAccuracyPct()}% · STREAK:${streak}x`,
      10,
      H - 8
    );
    ctx.textAlign = 'right';
    if (fever) {
      ctx.fillStyle = '#fde047';
      ctx.fillText(`FEVER ×1.25 · ${notesResolved}/${spec.notes}`, W - 10, H - 8);
    } else {
      ctx.fillStyle = songActive ? '#7dd3fc' : '#fde047';
      ctx.fillText(songActive ? `${notesResolved}/${spec.notes}` : 'READY', W - 10, H - 8);
    }
  };

  const loop = () => {
    stepPhysics();
    renderCanvasFrame();
    if (active) rafId = requestAnimationFrame(loop);
  };

  renderCanvasFrame();

  return {
    updateState(patch) {
      if (patch.songTier) songTier = patch.songTier;
      if (typeof patch.sealLit === 'boolean') sealLit = patch.sealLit;
      renderCanvasFrame();
    },
    setCallbacks(cbs) {
      callbacks = cbs;
    },
    startSong(tier) {
      songTier = tier;
      songActive = true;
      score = 0;
      streak = 0;
      bestStreak = 0;
      celestials = 0;
      notesResolved = 0;
      notesHit = 0;
      spawnedCount = 0;
      nextSpawnTick = tick + 10;
      notes.length = 0;
      popups.length = 0;
      emitProgress();
    },
    pluckString(lane) {
      stringVib[lane] = 16;
      const spec = HARP_SONGS[songTier];
      const py = STRING_YS[lane];

      if (!songActive) {
        spawnBurst(RESONANCE_X, py, STRING_COLS[lane], 8);
        popups.push({ x: RESONANCE_X, y: py - 8, text: STRING_NAMES[lane], color: STRING_COLS[lane], age: 0, maxAge: 24 });
        return {
          judgment: 'harmony',
          score,
          accuracyPct: getAccuracyPct(),
          streak,
          notesHit,
          notesTotal: spec.notes,
          feverActive: streak >= 5,
        };
      }

      let targetIdx = -1;
      let bestDist = Infinity;
      for (let i = 0; i < notes.length; i++) {
        const n = notes[i];
        if (n.hit || n.missed || n.lane !== lane) continue;
        const d = Math.abs(n.x - RESONANCE_X);
        if (d < bestDist) {
          bestDist = d;
          targetIdx = i;
        }
      }

      const feverMult = streak >= 5 ? 1.25 : 1;
      let judgment: 'celestial' | 'harmony' | 'drift' = 'drift';
      if (targetIdx !== -1 && bestDist <= 14) {
        judgment = 'celestial';
        notes[targetIdx].hit = true;
        score += Math.round(100 * feverMult);
        streak += 1;
        celestials += 1;
        notesHit += 1;
        notesResolved += 1;
        spawnBurst(RESONANCE_X, py, '#fde047', 14);
        popups.push({
          x: RESONANCE_X,
          y: py - 10,
          text: feverMult > 1 ? 'FEVER CELESTIAL!' : 'CELESTIAL!',
          color: '#fde047',
          age: 0,
          maxAge: 32,
        });
      } else if (targetIdx !== -1 && bestDist <= 28) {
        judgment = 'harmony';
        notes[targetIdx].hit = true;
        score += Math.round(65 * feverMult);
        streak += 1;
        notesHit += 1;
        notesResolved += 1;
        spawnBurst(RESONANCE_X, py, STRING_COLS[lane], 10);
        popups.push({
          x: RESONANCE_X,
          y: py - 10,
          text: feverMult > 1 ? 'FEVER HARMONY!' : 'HARMONY!',
          color: '#7dd3fc',
          age: 0,
          maxAge: 28,
        });
      } else {
        streak = 0;
        spawnBurst(RESONANCE_X, py, '#94a3b8', 5);
        popups.push({ x: RESONANCE_X, y: py - 10, text: 'DRIFT', color: '#cbd5e1', age: 0, maxAge: 22 });
      }

      bestStreak = Math.max(bestStreak, streak);
      emitProgress();

      if (spawnedCount >= spec.notes && notesResolved >= spec.notes && notes.every((n) => n.hit || n.missed)) {
        notes.length = 0;
        finishSong();
      }

      return {
        judgment,
        score,
        accuracyPct: getAccuracyPct(),
        streak,
        notesHit,
        notesTotal: spec.notes,
        feverActive: streak >= 5,
      };
    },
    flashLane(lane, label) {
      stringVib[lane] = 14;
      const py = STRING_YS[lane];
      spawnBurst(RESONANCE_X, py, STRING_COLS[lane], 7);
      if (label) {
        popups.push({ x: RESONANCE_X, y: py - 8, text: label, color: STRING_COLS[lane], age: 0, maxAge: 22 });
      }
      renderCanvasFrame();
    },
    getLaneAtCanvasY(canvasY) {
      return getHarpLaneAtCanvasY(canvasY);
    },
    triggerHarpBurst(label, color = '#fde047') {
      spawnBurst(W / 2, 66, color, 16);
      popups.push({ x: W / 2, y: 54, text: label, color, age: 0, maxAge: 42 });
      renderCanvasFrame();
    },
    stepSimulation(frames = 1) {
      const steps = Math.max(1, Math.round(frames));
      for (let i = 0; i < steps; i++) stepPhysics();
      renderCanvasFrame();
    },
    setActive(on) {
      active = on;
      if (on && rafId === null) {
        rafId = requestAnimationFrame(loop);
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
