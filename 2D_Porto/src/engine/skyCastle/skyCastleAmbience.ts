const AMBIENCE_STORAGE_KEY = 'sky_castle:ambience';

const WATERFALL_CENTERS: ReadonlyArray<{ x: number; y: number }> = [
  { x: 10, y: 71 }, // SW West Island Waterfall
  { x: 74, y: 43 }, // NE Observatory East Waterfall
  { x: 62, y: 74 }, // SE Sky Chapel Left Waterfall
  { x: 70, y: 74 }, // SE Sky Chapel Right Waterfall
];
const WINDMILL_POS = { x: 10, y: 27 };
const FOUNTAIN_POS = { x: 40, y: 40 };
const WORKSHOP_POS = { x: 8, y: 43 };
const MAX_PROXIMITY_TILES = 16;

function proximityWeight(dist: number, maxRange = MAX_PROXIMITY_TILES): number {
  if (dist >= maxRange) return 0;
  const n = 1 - dist / maxRange;
  return n * n;
}

/**
 * Zero-asset procedural Web Audio spatial ambience synthesizer for Sky Castle.
 * Blends 4 proximity-attenuated channels (waterfall mist rumble, Upper Windmill
 * sail breeze, Crystal Fountain crystalline shimmer, and Sky Workshop machinery hum)
 * when unlocked by user gesture.
 */
class SkyCastleAmbienceController {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private wfGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private fountGain: GainNode | null = null;
  private workshopGain: GainNode | null = null;
  private sourceNodes: AudioNode[] = [];
  private enabled = true;
  private running = false;
  private hasGesture = false;
  private lastUpdateAt = 0;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(AMBIENCE_STORAGE_KEY);
        if (saved === '0') this.enabled = false;
      } catch {
        // Ignore storage errors
      }
      const markGesture = () => {
        this.hasGesture = true;
        if (this.ctx && this.ctx.state === 'suspended') {
          void this.ctx.resume();
        }
      };
      window.addEventListener('pointerdown', markGesture, { once: true, passive: true });
      window.addEventListener('keydown', markGesture, { once: true, passive: true });
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(next: boolean): boolean {
    this.enabled = next;
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(AMBIENCE_STORAGE_KEY, next ? '1' : '0');
        window.dispatchEvent(new CustomEvent('sky:ambience-changed', { detail: { enabled: next } }));
      } catch {
        // Ignore storage errors
      }
    }
    if (!next) {
      this.stop();
    }
    return this.enabled;
  }

  public toggle(): boolean {
    return this.setEnabled(!this.enabled);
  }

  private ensureGraph(): boolean {
    if (this.running && this.ctx && this.masterGain) return true;
    if (typeof window === 'undefined' || !this.hasGesture) return false;
    const sfxMuted = typeof localStorage !== 'undefined' && localStorage.getItem('sfx_enabled') === '0';
    if (sfxMuted) return false;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    const ctx = this.ctx;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    // Build shared 2-second white-noise buffer once
    const sampleRate = ctx.sampleRate || 44100;
    const frameCount = sampleRate * 2;
    const buffer = ctx.createBuffer(1, frameCount, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frameCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const master = ctx.createGain();
    master.gain.value = 0.0;
    master.connect(ctx.destination);

    // Channel 1: Waterfall rumble + soft high-shelf mist
    const wfLow = ctx.createBiquadFilter();
    wfLow.type = 'lowpass';
    wfLow.frequency.value = 260;
    const wfShelf = ctx.createBiquadFilter();
    wfShelf.type = 'highshelf';
    wfShelf.frequency.value = 1700;
    wfShelf.gain.value = -10;
    const wfGain = ctx.createGain();
    wfGain.gain.value = 0;
    noise.connect(wfLow);
    wfLow.connect(wfShelf);
    wfShelf.connect(wfGain);
    wfGain.connect(master);

    // Channel 2: Upper Windmill breeze & slow rhythmic sail creak (0.45 Hz LFO)
    const windBand = ctx.createBiquadFilter();
    windBand.type = 'bandpass';
    windBand.frequency.value = 410;
    windBand.Q.value = 2.2;
    const windGain = ctx.createGain();
    windGain.gain.value = 0;
    const windLfo = ctx.createOscillator();
    windLfo.frequency.value = 0.45;
    const windLfoGain = ctx.createGain();
    windLfoGain.gain.value = 95;
    windLfo.connect(windLfoGain);
    windLfoGain.connect(windBand.frequency);
    noise.connect(windBand);
    windBand.connect(windGain);
    windGain.connect(master);

    // Channel 3: Crystal Fountain sparkling water babble (1050 Hz modulated at 1.8 Hz)
    const fountBand = ctx.createBiquadFilter();
    fountBand.type = 'bandpass';
    fountBand.frequency.value = 1050;
    fountBand.Q.value = 3.0;
    const fountGain = ctx.createGain();
    fountGain.gain.value = 0;
    const fountLfo = ctx.createOscillator();
    fountLfo.frequency.value = 1.8;
    const fountLfoGain = ctx.createGain();
    fountLfoGain.gain.value = 160;
    fountLfo.connect(fountLfoGain);
    fountLfoGain.connect(fountBand.frequency);
    noise.connect(fountBand);
    fountBand.connect(fountGain);
    fountGain.connect(master);

    // Channel 4: Sky Workshop low machinery turbine & steam hum (58 Hz + 116 Hz thru 260 Hz lowpass)
    const wsLow = ctx.createBiquadFilter();
    wsLow.type = 'lowpass';
    wsLow.frequency.value = 260;
    const wsGain = ctx.createGain();
    wsGain.gain.value = 0;
    const wsOscA = ctx.createOscillator();
    wsOscA.type = 'triangle';
    wsOscA.frequency.value = 58;
    const wsOscB = ctx.createOscillator();
    wsOscB.type = 'sine';
    wsOscB.frequency.value = 116;
    wsOscA.connect(wsLow);
    wsOscB.connect(wsLow);
    wsLow.connect(wsGain);
    wsGain.connect(master);

    noise.start();
    windLfo.start();
    fountLfo.start();
    wsOscA.start();
    wsOscB.start();

    this.masterGain = master;
    this.wfGain = wfGain;
    this.windGain = windGain;
    this.fountGain = fountGain;
    this.workshopGain = wsGain;
    this.sourceNodes = [noise, windLfo, fountLfo, wsOscA, wsOscB];
    this.running = true;
    return true;
  }

  public update(playerX: number, playerY: number, active: boolean, goldenGustActive = false): void {
    const sfxMuted = typeof localStorage !== 'undefined' && localStorage.getItem('sfx_enabled') === '0';
    if (!active || !this.enabled || sfxMuted) {
      if (this.running) this.stop();
      return;
    }
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (nowMs - this.lastUpdateAt < 95) return;
    this.lastUpdateAt = nowMs;

    if (
      !this.ensureGraph() ||
      !this.ctx ||
      !this.masterGain ||
      !this.wfGain ||
      !this.windGain ||
      !this.fountGain ||
      !this.workshopGain
    ) {
      return;
    }

    let minWfDist = Infinity;
    for (const wf of WATERFALL_CENTERS) {
      const d = Math.hypot(playerX - wf.x, playerY - wf.y);
      if (d < minWfDist) minWfDist = d;
    }
    const dWind = Math.hypot(playerX - WINDMILL_POS.x, playerY - WINDMILL_POS.y);
    const dFount = Math.hypot(playerX - FOUNTAIN_POS.x, playerY - FOUNTAIN_POS.y);
    const dWorkshop = Math.hypot(playerX - WORKSHOP_POS.x, playerY - WORKSHOP_POS.y);

    const wfW = proximityWeight(minWfDist);
    const windW = goldenGustActive ? Math.max(0.45, proximityWeight(dWind)) : proximityWeight(dWind);
    const fountW = proximityWeight(dFount);
    const workshopW = proximityWeight(dWorkshop, 14);

    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(0.055, now, 0.25);
    this.wfGain.gain.setTargetAtTime(wfW * 0.95, now, 0.22);
    this.windGain.gain.setTargetAtTime(windW * (goldenGustActive ? 0.95 : 0.65), now, 0.22);
    this.fountGain.gain.setTargetAtTime(fountW * 0.55, now, 0.22);
    this.workshopGain.gain.setTargetAtTime(workshopW * 0.36, now, 0.22);
  }

  public stop(): void {
    if (!this.running || !this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.masterGain) this.masterGain.gain.setTargetAtTime(0, now, 0.08);
    if (this.wfGain) this.wfGain.gain.setTargetAtTime(0, now, 0.08);
    if (this.windGain) this.windGain.gain.setTargetAtTime(0, now, 0.08);
    if (this.fountGain) this.fountGain.gain.setTargetAtTime(0, now, 0.08);
    if (this.workshopGain) this.workshopGain.gain.setTargetAtTime(0, now, 0.08);

    const nodes = this.sourceNodes;
    this.sourceNodes = [];
    this.running = false;
    this.masterGain = null;
    this.wfGain = null;
    this.windGain = null;
    this.fountGain = null;
    this.workshopGain = null;
    const ctxRef = this.ctx;

    setTimeout(() => {
      for (const n of nodes) {
        try {
          if ('stop' in n && typeof (n as AudioScheduledSourceNode).stop === 'function') {
            (n as AudioScheduledSourceNode).stop();
          }
          n.disconnect();
        } catch {
          // Ignore already-stopped nodes
        }
      }
      if (ctxRef && ctxRef.state === 'running') {
        void ctxRef.suspend().catch(() => {});
      }
    }, 160);
  }
}

export const skyAmbience = new SkyCastleAmbienceController();
