// Retro chiptune sound generator using the browser's Web Audio API. Zero audio files needed.

export type BgmTheme = 'day' | 'sunset' | 'night' | 'legends' | 'cyber' | 'lofi';

export interface BgmTrackMeta {
  id: BgmTheme;
  title: string;
  sub: string;
  bpm: number;
  icon: string;
  accent: string;
}

export const BGM_TRACKS: BgmTrackMeta[] = [
  { id: 'day', title: 'Littleroot Breeze (Day Theme)', sub: '104 BPM · C Major Chiptune Brass & Arps', bpm: 104, icon: '☀️', accent: '#f59e0b' },
  { id: 'sunset', title: 'Golden Horizon (Sunset Theme)', sub: '88 BPM · Warm Fmaj7 Acoustic Whistle', bpm: 88, icon: '🌅', accent: '#fb923c' },
  { id: 'night', title: 'Lullaby of the Stars (Night Theme)', sub: '72 BPM · Music-Box Nocturne Chimes', bpm: 72, icon: '🌙', accent: '#818cf8' },
  { id: 'legends', title: 'Hall of Legends (Epic Legendary)', sub: '124 BPM · D-Minor Heroic Square Lead', bpm: 124, icon: '⚔️', accent: '#ef4444' },
  { id: 'cyber', title: 'Digi-Sanctuary Cyber Pulse', sub: '128 BPM · Digital Synth Arpeggio 16-bit', bpm: 128, icon: '🌐', accent: '#06b6d4' },
  { id: 'lofi', title: 'Lo-Fi Café Beats (Chill Study)', sub: '78 BPM · Mellow Maj9 Rhodes Groove', bpm: 78, icon: '☕', accent: '#10b981' },
];

function mtof(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

class SoundFX {
  private ctx: AudioContext | null = null;
  private enabled = true;

  // 8-Bit Procedural Lo-Fi BGM Engine
  private bgmEnabled = false;
  private bgmPlaying = false;
  private bgmTheme: BgmTheme = 'day';
  private bgmGainNode: GainNode | null = null;
  private bgmFilterNode: BiquadFilterNode | null = null;
  private bgmAnalyser: AnalyserNode | null = null;
  private bgmFreqBuffer: Uint8Array<ArrayBuffer> | null = null;
  private bgmTimer: number | null = null;
  private bgmNextNoteTime = 0;
  private bgmStep = 0;

  constructor() {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('sfx_enabled');
      this.enabled = saved !== '0';
      const savedBgm = localStorage.getItem('bgm_enabled');
      this.bgmEnabled = savedBgm === '1';
      const savedTheme = localStorage.getItem('bgm_theme') as BgmTheme | null;
      if (savedTheme && BGM_TRACKS.some((t) => t.id === savedTheme)) {
        this.bgmTheme = savedTheme;
      }

      // Auto-unlock audio context on first user interaction
      const unlock = () => {
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume();
        }
        if (this.bgmEnabled && !this.bgmPlaying) {
          this.startBgm(this.bgmTheme);
        }
      };
      window.addEventListener('pointerdown', unlock, { once: true, passive: true });
      window.addEventListener('keydown', unlock, { once: true, passive: true });
    }
  }

  private init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public isEnabled() {
    return this.enabled;
  }

  public toggle(): boolean {
    this.enabled = !this.enabled;
    if (typeof window !== 'undefined') {
      localStorage.setItem('sfx_enabled', this.enabled ? '1' : '0');
    }
    return this.enabled;
  }

  // ==========================================
  // BGM CONTROLS & WEB AUDIO SYNTHESIZER
  // ==========================================
  public isBgmEnabled(): boolean {
    return this.bgmEnabled;
  }

  public getBgmTheme(): BgmTheme {
    return this.bgmTheme;
  }

  public isBgmPlaying(): boolean {
    return this.bgmPlaying;
  }

  public toggleBgm(): boolean {
    this.bgmEnabled = !this.bgmEnabled;
    if (typeof window !== 'undefined') {
      localStorage.setItem('bgm_enabled', this.bgmEnabled ? '1' : '0');
    }
    if (this.bgmEnabled) {
      this.startBgm(this.bgmTheme);
    } else {
      this.stopBgm();
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('town:bgm-theme-changed', { detail: { theme: this.bgmTheme, enabled: this.bgmEnabled } }));
    }
    return this.bgmEnabled;
  }

  public setBgmTheme(theme: BgmTheme) {
    if (this.bgmTheme === theme) return;
    this.bgmTheme = theme;
    if (typeof window !== 'undefined') {
      localStorage.setItem('bgm_theme', theme);
      window.dispatchEvent(new CustomEvent('town:bgm-theme-changed', { detail: { theme, enabled: this.bgmEnabled } }));
    }
    if (this.bgmPlaying) {
      if (this.bgmFilterNode && this.ctx) {
        const targetFreq =
          theme === 'night' ? 950 : theme === 'lofi' ? 1150 : theme === 'sunset' ? 1400 : theme === 'cyber' ? 2800 : theme === 'legends' ? 2500 : 1900;
        this.bgmFilterNode.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.4);
      }
    }
  }

  public playTrack(theme: BgmTheme) {
    this.bgmTheme = theme;
    this.bgmEnabled = true;
    if (typeof window !== 'undefined') {
      localStorage.setItem('bgm_enabled', '1');
      localStorage.setItem('bgm_theme', theme);
      window.dispatchEvent(new CustomEvent('town:bgm-theme-changed', { detail: { theme, enabled: true } }));
      window.dispatchEvent(new CustomEvent('town:bgm-toggled', { detail: { enabled: true } }));
    }
    this.startBgm(theme);
  }

  public getAudioSpectrum(barCount = 16): number[] {
    if (!this.bgmPlaying || !this.bgmAnalyser || !this.bgmFreqBuffer) {
      return new Array(barCount).fill(0);
    }
    this.bgmAnalyser.getByteFrequencyData(this.bgmFreqBuffer);
    const out: number[] = [];
    const len = this.bgmFreqBuffer.length;
    for (let i = 0; i < barCount; i++) {
      const idx = Math.min(len - 1, Math.floor((i / barCount) * (len * 0.72)));
      out.push(Math.min(1, (this.bgmFreqBuffer[idx] || 0) / 220));
    }
    return out;
  }

  public startBgm(theme?: BgmTheme) {
    if (theme) this.bgmTheme = theme;
    if (typeof window === 'undefined') return;
    this.init();
    if (!this.ctx) return;

    if (this.bgmPlaying) {
      this.setBgmTheme(this.bgmTheme);
      return;
    }

    try {
      // Warm Lo-Fi master channel with gentle low-pass filter & live AnalyserNode
      this.bgmFilterNode = this.ctx.createBiquadFilter();
      this.bgmFilterNode.type = 'lowpass';
      const initFreq =
        this.bgmTheme === 'night'
          ? 950
          : this.bgmTheme === 'lofi'
          ? 1150
          : this.bgmTheme === 'sunset'
          ? 1400
          : this.bgmTheme === 'cyber'
          ? 2800
          : this.bgmTheme === 'legends'
          ? 2500
          : 1900;
      this.bgmFilterNode.frequency.setValueAtTime(initFreq, this.ctx.currentTime);
      this.bgmFilterNode.Q.setValueAtTime(1.2, this.ctx.currentTime);

      this.bgmAnalyser = this.ctx.createAnalyser();
      this.bgmAnalyser.fftSize = 64;
      this.bgmAnalyser.smoothingTimeConstant = 0.72;
      this.bgmFreqBuffer = new Uint8Array(new ArrayBuffer(this.bgmAnalyser.frequencyBinCount));

      this.bgmGainNode = this.ctx.createGain();
      this.bgmGainNode.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      this.bgmGainNode.gain.exponentialRampToValueAtTime(0.055, this.ctx.currentTime + 0.8);

      this.bgmFilterNode.connect(this.bgmAnalyser);
      this.bgmAnalyser.connect(this.bgmGainNode);
      this.bgmGainNode.connect(this.ctx.destination);

      this.bgmPlaying = true;
      this.bgmStep = 0;
      this.bgmNextNoteTime = this.ctx.currentTime + 0.05;

      // Web Audio lookahead scheduler loop
      const scheduleLoop = () => {
        if (!this.bgmPlaying || !this.ctx) return;
        while (this.bgmNextNoteTime < this.ctx.currentTime + 0.25) {
          this.scheduleNextStep(this.bgmNextNoteTime);
          const stepDuration = this.getStepDuration();
          this.bgmNextNoteTime += stepDuration;
          this.bgmStep = (this.bgmStep + 1) % 64;
        }
      };

      this.bgmTimer = window.setInterval(scheduleLoop, 60);
    } catch {
      // Autoplay policy fallback
    }
  }

  public stopBgm() {
    if (!this.bgmPlaying) return;
    this.bgmPlaying = false;
    if (this.bgmTimer !== null) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    if (this.bgmGainNode && this.ctx) {
      try {
        this.bgmGainNode.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.2);
        const gain = this.bgmGainNode;
        setTimeout(() => {
          try {
            gain.disconnect();
          } catch {}
        }, 500);
      } catch {}
      this.bgmGainNode = null;
    }
  }

  private getStepDuration(): number {
    if (this.bgmTheme === 'night') return 60 / 72 / 4;
    if (this.bgmTheme === 'lofi') return 60 / 78 / 4;
    if (this.bgmTheme === 'sunset') return 60 / 88 / 4;
    if (this.bgmTheme === 'legends') return 60 / 124 / 4;
    if (this.bgmTheme === 'cyber') return 60 / 128 / 4;
    return 60 / 104 / 4;
  }

  private scheduleNextStep(time: number) {
    if (!this.ctx || !this.bgmFilterNode) return;

    const step = this.bgmStep;
    const theme = this.bgmTheme;

    // --- DAY THEME ("Littleroot Breeze" - C Major / G Major) ---
    if (theme === 'day') {
      // Bass pattern (Triangle wave on beat 1 & 3 of each bar)
      const bassProg = [
        48, 0, 0, 0, 55, 0, 0, 0, 48, 0, 0, 0, 55, 0, 0, 0, // C3, G3
        45, 0, 0, 0, 52, 0, 0, 0, 45, 0, 0, 0, 52, 0, 0, 0, // A2, E3
        41, 0, 0, 0, 48, 0, 0, 0, 41, 0, 0, 0, 48, 0, 0, 0, // F2, C3
        43, 0, 0, 0, 50, 0, 0, 0, 43, 0, 0, 0, 55, 0, 0, 0  // G2, D3, G3
      ];
      const bassMidi = bassProg[step];
      if (bassMidi) {
        this.playSynthNote(mtof(bassMidi), 'triangle', time, 0.28, 0.05);
      }

      // Arpeggio chords (Soft gentle sine)
      const arps = [
        60, 64, 67, 71, 67, 64, 60, 64, 60, 64, 67, 71, 67, 64, 60, 64, // Cmaj7
        57, 60, 64, 69, 64, 60, 57, 60, 57, 60, 64, 69, 64, 60, 57, 60, // Am7
        53, 57, 60, 65, 60, 57, 53, 57, 53, 57, 60, 65, 60, 57, 53, 57, // Fmaj7
        55, 59, 62, 67, 62, 59, 55, 59, 55, 59, 62, 67, 62, 59, 55, 59  // G7
      ];
      const arpMidi = arps[step];
      if (arpMidi && step % 2 === 0) {
        this.playSynthNote(mtof(arpMidi), 'sine', time, 0.16, 0.022);
      }

      // Lead Melody (Nostalgic 8-bit square wave)
      const melody = [
        72, 0, 76, 0, 79, 0, 81, 0, 79, 0, 0, 0, 76, 0, 74, 0,
        72, 0, 0, 0, 74, 0, 76, 0, 74, 0, 0, 0, 0, 0, 0, 0,
        72, 0, 76, 0, 79, 0, 84, 0, 83, 0, 0, 0, 81, 0, 79, 0,
        81, 0, 0, 0, 79, 0, 76, 0, 74, 0, 0, 0, 72, 0, 0, 0
      ];
      const melMidi = melody[step];
      if (melMidi) {
        this.playSynthNote(mtof(melMidi), 'square', time, 0.22, 0.038);
      }
    }

    // --- SUNSET THEME ("Golden Horizon" - Fmaj7 -> Em7 -> Dm7 -> Cmaj7) ---
    else if (theme === 'sunset') {
      const sunsetBass = [
        41, 0, 0, 0, 48, 0, 0, 0, 41, 0, 0, 0, 48, 0, 0, 0, // F
        40, 0, 0, 0, 47, 0, 0, 0, 40, 0, 0, 0, 47, 0, 0, 0, // E
        38, 0, 0, 0, 45, 0, 0, 0, 38, 0, 0, 0, 45, 0, 0, 0, // D
        36, 0, 0, 0, 43, 0, 0, 0, 36, 0, 0, 0, 43, 0, 0, 0  // C
      ];
      const bMidi = sunsetBass[step];
      if (bMidi) {
        this.playSynthNote(mtof(bMidi), 'triangle', time, 0.32, 0.045);
      }

      // Warm mellow chords
      if (step % 8 === 0) {
        const chord = step < 16 ? [65, 69, 72] : step < 32 ? [64, 67, 71] : step < 48 ? [62, 65, 69] : [60, 64, 67];
        for (const m of chord) {
          this.playSynthNote(mtof(m), 'sine', time, 0.45, 0.02);
        }
      }

      // Nostalgic floating whistle lead
      const sunsetMel = [
        0, 0, 77, 0, 76, 0, 72, 0, 0, 0, 69, 0, 0, 0, 72, 0,
        0, 0, 76, 0, 74, 0, 71, 0, 0, 0, 67, 0, 0, 0, 71, 0,
        0, 0, 74, 0, 72, 0, 69, 0, 0, 0, 65, 0, 0, 0, 69, 0,
        0, 0, 72, 0, 71, 0, 67, 0, 0, 0, 64, 0, 0, 0, 60, 0
      ];
      const sMidi = sunsetMel[step];
      if (sMidi) {
        this.playSynthNote(mtof(sMidi), 'triangle', time, 0.3, 0.035);
      }
    }

    // --- NIGHT THEME ("Lullaby of the Stars" - Music-Box Am9 / Cmaj7) ---
    else if (theme === 'night') {
      const nightBass = [
        45, 0, 0, 0, 0, 0, 0, 0, 52, 0, 0, 0, 0, 0, 0, 0, // Am
        38, 0, 0, 0, 0, 0, 0, 0, 45, 0, 0, 0, 0, 0, 0, 0, // Dm
        40, 0, 0, 0, 0, 0, 0, 0, 47, 0, 0, 0, 0, 0, 0, 0, // Em
        45, 0, 0, 0, 0, 0, 0, 0, 57, 0, 0, 0, 0, 0, 0, 0  // Am high
      ];
      const nBass = nightBass[step];
      if (nBass) {
        this.playSynthNote(mtof(nBass), 'triangle', time, 0.4, 0.04);
      }

      // Twinkling music box chime (Sine waves that glisten like stars)
      const musicBox = [
        81, 0, 0, 0, 84, 0, 0, 0, 88, 0, 0, 0, 84, 0, 0, 0,
        79, 0, 0, 0, 83, 0, 0, 0, 86, 0, 0, 0, 83, 0, 0, 0,
        77, 0, 0, 0, 81, 0, 0, 0, 84, 0, 0, 0, 81, 0, 0, 0,
        76, 0, 0, 0, 79, 0, 0, 0, 83, 0, 0, 0, 79, 0, 76, 0
      ];
      const chimeMidi = musicBox[step];
      if (chimeMidi && (step % 2 === 0)) {
        this.playSynthNote(mtof(chimeMidi), 'sine', time, 0.35, 0.028);
      }
    }

    // --- HALL OF LEGENDS ("Epic Legendary" - Dm / Bb / C / A Heroic 124 BPM) ---
    else if (theme === 'legends') {
      const bar = Math.floor(step / 16);
      const roots = [38, 46, 48, 45]; // D2, Bb2, C3, A2
      if (step % 4 === 0) {
        const root = roots[bar] + (step % 8 === 4 ? 12 : 0);
        this.playSynthNote(mtof(root), 'triangle', time, 0.16, 0.055);
      }
      const heroicLead = [
        62, 0, 69, 0, 74, 0, 72, 69, 70, 0, 69, 0, 67, 0, 65, 0,
        70, 0, 74, 0, 77, 0, 76, 74, 72, 0, 70, 0, 69, 0, 67, 0,
        72, 0, 76, 0, 79, 0, 77, 76, 74, 0, 72, 0, 69, 0, 0, 0,
        69, 0, 73, 0, 76, 0, 81, 0, 79, 0, 76, 0, 74, 0, 0, 0,
      ];
      const mel = heroicLead[step];
      if (mel) {
        this.playSynthNote(mtof(mel), 'square', time, 0.18, 0.036);
      }
    }

    // --- DIGI-SANCTUARY CYBER PULSE (Synth Arpeggio 128 BPM) ---
    else if (theme === 'cyber') {
      const arpNotes = [
        48, 60, 67, 72, 48, 60, 67, 72, 51, 63, 70, 75, 51, 63, 70, 75,
        44, 56, 63, 68, 44, 56, 63, 68, 46, 58, 65, 70, 46, 58, 65, 70,
        48, 60, 67, 72, 48, 60, 67, 72, 53, 65, 72, 77, 53, 65, 72, 77,
        43, 55, 62, 67, 43, 55, 62, 67, 46, 58, 65, 70, 50, 62, 67, 74,
      ];
      const n = arpNotes[step];
      if (n) {
        this.playSynthNote(mtof(n), step % 4 === 0 ? 'sawtooth' : 'square', time, 0.11, 0.025);
      }
      if (step % 4 === 0) {
        this.playSynthNote(mtof(36 + (step < 32 ? 0 : 5)), 'triangle', time, 0.14, 0.05);
      }
    }

    // --- LO-FI CAFE BEATS (Chill Maj9 Study Groove 78 BPM) ---
    else if (theme === 'lofi') {
      if (step % 16 === 0) {
        const chord = step < 16 ? [60, 64, 67, 71, 74] : step < 32 ? [57, 60, 64, 67, 71] : step < 48 ? [53, 57, 60, 64, 69] : [55, 59, 62, 65, 69];
        for (const c of chord) {
          this.playSynthNote(mtof(c), 'sine', time, 0.72, 0.017);
        }
      }
      if (step % 8 === 0 || step % 16 === 10) {
        const bass = step < 16 ? 48 : step < 32 ? 45 : step < 48 ? 41 : 43;
        this.playSynthNote(mtof(bass), 'triangle', time, 0.36, 0.045);
      }
      const lofiMel = [0, 0, 76, 0, 0, 74, 0, 72, 0, 0, 71, 0, 67, 0, 0, 0];
      const note = lofiMel[step % 16];
      if (note && (Math.floor(step / 16) % 2 === 0)) {
        this.playSynthNote(mtof(note), 'triangle', time, 0.32, 0.03);
      }
    }
  }

  private playSynthNote(freq: number, type: OscillatorType, time: number, duration: number, gain: number) {
    if (!this.ctx || !this.bgmFilterNode) return;
    try {
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, time);

      // Soft envelope (Gentle attack & exponential release)
      gainNode.gain.setValueAtTime(0.0001, time);
      gainNode.gain.linearRampToValueAtTime(gain, time + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, time + duration);

      osc.connect(gainNode);
      gainNode.connect(this.bgmFilterNode);

      osc.start(time);
      osc.stop(time + duration);
    } catch {
      // Audio node scheduling fallback
    }
  }


  private playTone(freq: number, type: OscillatorType, duration: number, gain = 0.1) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      gainNode.gain.setValueAtTime(gain, this.ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch {
      // Audio autoplay policy fallback
    }
  }

  public step() {
    this.playTone(180, 'triangle', 0.04, 0.04);
  }

  public blip() {
    this.playTone(880, 'square', 0.03, 0.03);
  }

  public select() {
    this.playTone(520, 'sine', 0.08, 0.06);
    setTimeout(() => this.playTone(780, 'sine', 0.1, 0.06), 40);
  }

  public confirm() {
    this.playTone(520, 'triangle', 0.1, 0.08);
    setTimeout(() => this.playTone(1040, 'triangle', 0.16, 0.08), 60);
  }

  public bump() {
    this.playTone(110, 'sawtooth', 0.08, 0.05);
  }

  public door() {
    this.playTone(440, 'sine', 0.1, 0.06);
    setTimeout(() => this.playTone(660, 'sine', 0.15, 0.06), 80);
    setTimeout(() => this.playTone(880, 'sine', 0.25, 0.06), 160);
  }

  public encounter() {
    const notes = [440, 554, 659, 880, 1108];
    notes.forEach((f, i) => {
      setTimeout(() => this.playTone(f, 'square', 0.12, 0.08), i * 60);
    });
  }

  public catchSuccess() {
    const fanfare = [523, 659, 784, 1046];
    fanfare.forEach((f, i) => {
      setTimeout(() => this.playTone(f, 'triangle', 0.18, 0.08), i * 90);
    });
  }

  public heal() {
    // Authentic Pokémon Center recovery chime: B5 - E6 - B5 - E6 - G#6 - F#6 - E6
    const jingle = [988, 1319, 988, 1319, 1661, 1480, 1319];
    jingle.forEach((f, i) => {
      setTimeout(() => this.playTone(f, 'sine', 0.22, 0.09), i * 140);
    });
  }

  public bikeBell() {
    this.playTone(1320, 'sine', 0.08, 0.08);
    setTimeout(() => this.playTone(1760, 'sine', 0.12, 0.08), 70);
  }

  public fly() {
    const tones = [330, 440, 660, 880, 1320];
    tones.forEach((f, i) => {
      setTimeout(() => this.playTone(f, 'sine', 0.09, 0.07), i * 40);
    });
  }

  public martChime() {
    // Classic Pokémon Mart entrance chime: G5 -> C6 -> E6
    const notes = [784, 1046, 1319];
    notes.forEach((f, i) => {
      setTimeout(() => this.playTone(f, 'sine', 0.18, 0.07), i * 110);
    });
  }

  public cashRegister() {
    // Mechanical cash drawer slide followed by golden bell chime
    this.playTone(320, 'square', 0.05, 0.04);
    setTimeout(() => this.playTone(480, 'square', 0.04, 0.04), 40);
    setTimeout(() => this.playTone(1568, 'sine', 0.22, 0.08), 90);
    setTimeout(() => this.playTone(2093, 'sine', 0.28, 0.06), 140);
  }

  public espressoBrew() {
    // Soft bubbling percolator sound
    for (let i = 0; i < 5; i++) {
      setTimeout(() => {
        this.playTone(400 + Math.random() * 300, 'triangle', 0.05, 0.03);
      }, i * 60);
    }
  }

  public discSpin() {
    // Ascending optical drive spin frequency
    const freqs = [350, 480, 680, 920, 1280];
    freqs.forEach((f, i) => {
      setTimeout(() => this.playTone(f, 'sine', 0.06, 0.04), i * 35);
    });
  }

  public setBgmFilterPreset(preset: 'lofi' | 'studio' | 'club') {
    if (!this.bgmFilterNode || !this.ctx) return;
    const freq = preset === 'lofi' ? 820 : preset === 'club' ? 3800 : 1850;
    this.bgmFilterNode.frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.12);
  }

  public scooterRev() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(92, now);
      osc.frequency.exponentialRampToValueAtTime(210, now + 0.16);
      osc.frequency.exponentialRampToValueAtTime(135, now + 0.28);
      osc.frequency.exponentialRampToValueAtTime(275, now + 0.45);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.52);
    } catch {
      // ignore autoplay block
    }
  }

  public playStudioPad(pad: 'kick' | 'snare' | 'hihat' | 'clap' | 'bass' | 'lead' | 'arp' | 'scratch') {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const ctx = this.ctx;

      if (pad === 'kick') {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(165, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
        g.gain.setValueAtTime(0.18, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.18);
        return;
      }

      if (pad === 'snare' || pad === 'hihat' || pad === 'clap') {
        const dur = pad === 'hihat' ? 0.055 : pad === 'clap' ? 0.14 : 0.12;
        const bufSize = Math.floor(ctx.sampleRate * dur);
        const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.35));
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buf;
        const filt = ctx.createBiquadFilter();
        filt.type = pad === 'hihat' ? 'highpass' : 'bandpass';
        filt.frequency.value = pad === 'hihat' ? 6800 : pad === 'clap' ? 1900 : 1200;
        const g = ctx.createGain();
        g.gain.setValueAtTime(pad === 'hihat' ? 0.08 : 0.12, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + dur);
        noise.connect(filt);
        filt.connect(g);
        g.connect(ctx.destination);
        noise.start(now);
        if (pad === 'snare') {
          this.playTone(195, 'triangle', 0.07, 0.06);
        }
        return;
      }

      if (pad === 'scratch') {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(280, now);
        osc.frequency.exponentialRampToValueAtTime(1180, now + 0.07);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.15);
        g.gain.setValueAtTime(0.08, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.16);
        return;
      }

      if (pad === 'bass') {
        this.playTone(130.81, 'triangle', 0.22, 0.12);
        this.playTone(261.63, 'square', 0.12, 0.04);
      } else if (pad === 'lead') {
        this.playTone(523.25, 'square', 0.16, 0.07);
        setTimeout(() => this.playTone(659.25, 'square', 0.14, 0.06), 45);
      } else if (pad === 'arp') {
        [392, 493.88, 587.33, 783.99].forEach((f, idx) => {
          setTimeout(() => this.playTone(f, 'square', 0.065, 0.05), idx * 36);
        });
      }
    } catch {
      // ignore autoplay block
    }
  }

  public get on(): boolean {
    return this.enabled;
  }

  public play(name: string, mult = 1) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const sounds: Record<string, [number, number][]> = {
      blip: [[880, 18]],
      move: [[660, 40]],
      select: [[990, 50], [1320, 70]],
      back: [[440, 60]],
      drop: [[520, 45]],
      store: [[784, 60], [1046, 90]],
      capture: [[523, 70], [659, 70], [784, 70], [1046, 140]],
      extra: [[784, 80], [988, 80], [1175, 160]],
      win: [[523, 120], [659, 120], [784, 120], [1046, 120], [784, 100], [1046, 320]],
      lose: [[392, 180], [370, 180], [349, 180], [330, 420]],
      start: [[392, 90], [523, 90], [659, 90], [784, 200]],
    };

    const seq = sounds[name];
    if (!seq) return;

    try {
      let t = this.ctx.currentTime;
      for (const [freq, ms] of seq) {
        const osc = this.ctx.createOscillator();
        const gainNode = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(freq * mult, t);
        gainNode.gain.setValueAtTime(0.06, t);
        gainNode.gain.exponentialRampToValueAtTime(0.0008, t + ms / 1000);
        osc.connect(gainNode);
        gainNode.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + ms / 1000);
        t += ms / 1000;
      }
    } catch {
      // Audio autoplay policy fallback
    }
  }

  /**
   * Synthesized Gen 4/5 Pokémon Battle Move SFX cues (zero audio files needed).
   */
  public playBattleMoveSfx(
    cue:
      | 'judgment'
      | 'hyper_beam'
      | 'psychic'
      | 'earthquake'
      | 'roar_of_time'
      | 'dragon_pulse'
      | 'iron_head'
      | 'spacial_rend'
      | 'surf'
      | 'ice_beam'
      | 'shadow_force'
      | 'shadow_ball'
      | 'crunch'
      | 'blue_flare'
      | 'flamethrower'
      | 'bolt_strike'
      | 'thunderbolt'
      | 'dragon_ascent'
      | 'precipice_blades'
      | 'rock_slide'
      | 'moongeist_beam'
      | 'moonblast'
      | 'sunsteel_strike'
      | 'origin_pulse'
      | 'dark_void'
      | 'psystrike'
      | 'aura_sphere'
      | 'aeroblast'
      | 'glaciate'
      | 'dynamax_cannon'
      | 'collision_course'
      | 'crush_grip'
      | 'luster_purge'
      | 'mist_ball'
      | 'calm_mind'
      | 'electro_shot'
      | 'burning_bulwark'
      | 'headlong_rush'
      | 'surging_strikes'
      | 'razor_shell'
      | 'x_scissor'
      | 'hydro_cannon'
      | 'hydro_pump'
      | 'draco_meteor'
      | 'body_slam'
      | 'dragon_breath'
      | 'metal_claw'
      | 'force_palm'
      | 'quick_attack'
      | 'tackle'
      | 'magical_leaf'
      | 'leaf_blade'
      | 'giga_drain'
      | 'generic'
      | 'impact_super'
      | 'impact_normal'
  ) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    try {
      if (cue === 'quick_attack') {
        // Blinding supersonic Mach zip-dash swoosh!
        const zip = ctx.createOscillator();
        const zg = ctx.createGain();
        zip.type = 'triangle';
        zip.frequency.setValueAtTime(1620, now);
        zip.frequency.exponentialRampToValueAtTime(340, now + 0.16);
        zip.frequency.exponentialRampToValueAtTime(1240, now + 0.34);
        zg.gain.setValueAtTime(0.08, now);
        zg.gain.exponentialRampToValueAtTime(0.0008, now + 0.36);
        zip.connect(zg);
        zg.connect(ctx.destination);
        zip.start(now);
        zip.stop(now + 0.38);
        return;
      }

      if (cue === 'tackle') {
        // Snappy classic RPG body-tackle rush & thud
        const tk = ctx.createOscillator();
        const tg = ctx.createGain();
        tk.type = 'square';
        tk.frequency.setValueAtTime(320, now + 0.14);
        tk.frequency.exponentialRampToValueAtTime(72, now + 0.36);
        tg.gain.setValueAtTime(0.075, now + 0.14);
        tg.gain.exponentialRampToValueAtTime(0.0008, now + 0.38);
        tk.connect(tg);
        tg.connect(ctx.destination);
        tk.start(now + 0.14);
        tk.stop(now + 0.4);
        return;
      }

      if (cue === 'magical_leaf') {
        // Shimmering rainbow-crystal swirling leaf chime cascade
        [659.25, 783.99, 987.77, 1174.66, 1567.98].forEach((freq, i) => {
          const lf = ctx.createOscillator();
          const lg = ctx.createGain();
          lf.type = 'sine';
          const st = now + i * 0.075;
          lf.frequency.setValueAtTime(freq, st);
          lf.frequency.exponentialRampToValueAtTime(freq * 1.14, st + 0.22);
          lg.gain.setValueAtTime(0.052, st);
          lg.gain.exponentialRampToValueAtTime(0.0008, st + 0.24);
          lf.connect(lg);
          lg.connect(ctx.destination);
          lf.start(st);
          lf.stop(st + 0.26);
        });
        return;
      }

      if (cue === 'leaf_blade') {
        // Razor emerald katana leaf-slash cleave
        const sl = ctx.createOscillator();
        const sg = ctx.createGain();
        sl.type = 'sawtooth';
        sl.frequency.setValueAtTime(1480, now + 0.14);
        sl.frequency.exponentialRampToValueAtTime(240, now + 0.42);
        sg.gain.setValueAtTime(0.085, now + 0.14);
        sg.gain.exponentialRampToValueAtTime(0.0008, now + 0.44);
        sl.connect(sg);
        sg.connect(ctx.destination);
        sl.start(now + 0.14);
        sl.stop(now + 0.46);
        return;
      }

      if (cue === 'giga_drain') {
        // Vitality-siphoning rising emerald absorption pulses + healing sparkle
        [0.12, 0.26, 0.4, 0.56, 0.72].forEach((offset, i) => {
          const dr = ctx.createOscillator();
          const dg = ctx.createGain();
          dr.type = 'sine';
          dr.frequency.setValueAtTime(340 + i * 120, now + offset);
          dr.frequency.exponentialRampToValueAtTime(520 + i * 160, now + offset + 0.16);
          dg.gain.setValueAtTime(0.058, now + offset);
          dg.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.18);
          dr.connect(dg);
          dg.connect(ctx.destination);
          dr.start(now + offset);
          dr.stop(now + offset + 0.2);
        });
        return;
      }

      if (cue === 'draco_meteor') {
        // 1. Skyward draconic flare launch (0.00 -> 0.42s)
        const up = ctx.createOscillator();
        const ug = ctx.createGain();
        up.type = 'sawtooth';
        up.frequency.setValueAtTime(190, now);
        up.frequency.exponentialRampToValueAtTime(980, now + 0.4);
        ug.gain.setValueAtTime(0.02, now);
        ug.gain.linearRampToValueAtTime(0.075, now + 0.34);
        ug.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        up.connect(ug);
        ug.connect(ctx.destination);
        up.start(now);
        up.stop(now + 0.44);

        // 2. Cascading meteor rain crashes (0.50 -> 1.36s)
        [0.52, 0.68, 0.82, 0.96, 1.1].forEach((offset, i) => {
          const mt = ctx.createOscillator();
          const mg = ctx.createGain();
          mt.type = i % 2 === 0 ? 'sawtooth' : 'square';
          mt.frequency.setValueAtTime(420 - i * 42, now + offset);
          mt.frequency.exponentialRampToValueAtTime(38, now + offset + 0.22);
          mg.gain.setValueAtTime(0.095, now + offset);
          mg.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.24);
          mt.connect(mg);
          mg.connect(ctx.destination);
          mt.start(now + offset);
          mt.stop(now + offset + 0.26);
        });
        return;
      }

      if (cue === 'body_slam') {
        // Falling whistle -> colossal ground-shaking belly thud!
        const drop = ctx.createOscillator();
        const dg = ctx.createGain();
        drop.type = 'triangle';
        drop.frequency.setValueAtTime(520, now + 0.06);
        drop.frequency.exponentialRampToValueAtTime(140, now + 0.44);
        dg.gain.setValueAtTime(0.055, now + 0.06);
        dg.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
        drop.connect(dg);
        dg.connect(ctx.destination);
        drop.start(now + 0.06);
        drop.stop(now + 0.48);

        const thud = ctx.createOscillator();
        const tg = ctx.createGain();
        thud.type = 'sawtooth';
        thud.frequency.setValueAtTime(135, now + 0.46);
        thud.frequency.exponentialRampToValueAtTime(28, now + 0.94);
        tg.gain.setValueAtTime(0.12, now + 0.46);
        tg.gain.exponentialRampToValueAtTime(0.0008, now + 0.96);
        thud.connect(tg);
        tg.connect(ctx.destination);
        thud.start(now + 0.46);
        thud.stop(now + 0.98);
        return;
      }

      if (cue === 'dragon_breath') {
        // Swirling mystical draconic flame breath with static shimmer
        const br = ctx.createOscillator();
        const blfo = ctx.createOscillator();
        const blfoG = ctx.createGain();
        const bg = ctx.createGain();
        br.type = 'sawtooth';
        br.frequency.setValueAtTime(230, now + 0.08);
        br.frequency.linearRampToValueAtTime(340, now + 0.46);
        br.frequency.exponentialRampToValueAtTime(125, now + 0.88);
        blfo.frequency.setValueAtTime(34, now + 0.08);
        blfoG.gain.setValueAtTime(68, now + 0.08);
        blfo.connect(blfoG);
        blfoG.connect(br.frequency);
        bg.gain.setValueAtTime(0.082, now + 0.08);
        bg.gain.exponentialRampToValueAtTime(0.0008, now + 0.9);
        br.connect(bg);
        bg.connect(ctx.destination);
        br.start(now + 0.08);
        blfo.start(now + 0.08);
        br.stop(now + 0.92);
        blfo.stop(now + 0.92);
        return;
      }

      if (cue === 'metal_claw') {
        // Gleaming triple steel claw metallic rake
        [0.14, 0.24, 0.34].forEach((offset, i) => {
          const cl = ctx.createOscillator();
          const cg = ctx.createGain();
          cl.type = 'square';
          cl.frequency.setValueAtTime(1460 + i * 240, now + offset);
          cl.frequency.exponentialRampToValueAtTime(420, now + offset + 0.12);
          cg.gain.setValueAtTime(0.062, now + offset);
          cg.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.14);
          cl.connect(cg);
          cg.connect(ctx.destination);
          cl.start(now + offset);
          cl.stop(now + offset + 0.15);
        });
        return;
      }

      if (cue === 'force_palm') {
        // Crisp martial open-palm chi slap & concussive pulse wave
        const slap = ctx.createOscillator();
        const sg = ctx.createGain();
        slap.type = 'sawtooth';
        slap.frequency.setValueAtTime(480, now + 0.28);
        slap.frequency.exponentialRampToValueAtTime(52, now + 0.68);
        sg.gain.setValueAtTime(0.105, now + 0.28);
        sg.gain.exponentialRampToValueAtTime(0.0008, now + 0.7);
        slap.connect(sg);
        sg.connect(ctx.destination);
        slap.start(now + 0.28);
        slap.stop(now + 0.72);
        return;
      }

      if (cue === 'surging_strikes') {
        // 3 rhythmic crisp Rapid-Strike martial water blows (1 -> 2 -> 3!)
        [0.24, 0.54, 0.84].forEach((offset, i) => {
          const hit = ctx.createOscillator();
          const hg = ctx.createGain();
          hit.type = i === 2 ? 'sawtooth' : 'triangle';
          hit.frequency.setValueAtTime(520 + i * 160, now + offset);
          hit.frequency.exponentialRampToValueAtTime(95, now + offset + 0.18);
          hg.gain.setValueAtTime(0.085 + i * 0.012, now + offset);
          hg.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.2);
          hit.connect(hg);
          hg.connect(ctx.destination);
          hit.start(now + offset);
          hit.stop(now + offset + 0.22);
        });
        return;
      }

      if (cue === 'razor_shell') {
        // Sharp katana-water dual slash swish + crisp aqua splash
        [0.14, 0.36].forEach((offset, i) => {
          const sl = ctx.createOscillator();
          const sg = ctx.createGain();
          sl.type = 'sawtooth';
          sl.frequency.setValueAtTime(1120 + i * 240, now + offset);
          sl.frequency.exponentialRampToValueAtTime(220, now + offset + 0.16);
          sg.gain.setValueAtTime(0.078, now + offset);
          sg.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.18);
          sl.connect(sg);
          sg.connect(ctx.destination);
          sl.start(now + offset);
          sl.stop(now + offset + 0.2);
        });
        return;
      }

      if (cue === 'x_scissor') {
        // Dual blazing razor scythe X-cross cleaves
        [0.18, 0.34].forEach((offset, i) => {
          const sc = ctx.createOscillator();
          const sg = ctx.createGain();
          sc.type = 'square';
          sc.frequency.setValueAtTime(1380 - i * 140, now + offset);
          sc.frequency.exponentialRampToValueAtTime(290, now + offset + 0.13);
          sg.gain.setValueAtTime(0.068, now + offset);
          sg.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.15);
          sc.connect(sg);
          sg.connect(ctx.destination);
          sc.start(now + offset);
          sc.stop(now + offset + 0.16);
        });
        return;
      }

      if (cue === 'hydro_cannon') {
        // Royal trident charge chime -> pressurized spiral ocean cannon roar
        [440, 659.25, 880].forEach((freq, i) => {
          const ch = ctx.createOscillator();
          const cg = ctx.createGain();
          ch.type = 'sine';
          const st = now + i * 0.06;
          ch.frequency.setValueAtTime(freq, st);
          cg.gain.setValueAtTime(0.05, st);
          cg.gain.exponentialRampToValueAtTime(0.0008, st + 0.18);
          ch.connect(cg);
          cg.connect(ctx.destination);
          ch.start(st);
          ch.stop(st + 0.2);
        });
        const can = ctx.createOscillator();
        const clfo = ctx.createOscillator();
        const clfoG = ctx.createGain();
        const cg = ctx.createGain();
        can.type = 'sawtooth';
        can.frequency.setValueAtTime(270, now + 0.36);
        can.frequency.exponentialRampToValueAtTime(76, now + 1.12);
        clfo.frequency.setValueAtTime(36, now + 0.36);
        clfoG.gain.setValueAtTime(78, now + 0.36);
        clfo.connect(clfoG);
        clfoG.connect(can.frequency);
        cg.gain.setValueAtTime(0.098, now + 0.36);
        cg.gain.exponentialRampToValueAtTime(0.0008, now + 1.14);
        can.connect(cg);
        cg.connect(ctx.destination);
        can.start(now + 0.36);
        clfo.start(now + 0.36);
        can.stop(now + 1.16);
        clfo.stop(now + 1.16);
        return;
      }

      if (cue === 'hydro_pump') {
        // High-pressure roaring water torrent blasting into target
        const jet = ctx.createOscillator();
        const jlfo = ctx.createOscillator();
        const jlfoG = ctx.createGain();
        const jg = ctx.createGain();
        jet.type = 'sawtooth';
        jet.frequency.setValueAtTime(340, now + 0.14);
        jet.frequency.exponentialRampToValueAtTime(92, now + 0.98);
        jlfo.frequency.setValueAtTime(32, now + 0.14);
        jlfoG.gain.setValueAtTime(95, now + 0.14);
        jlfo.connect(jlfoG);
        jlfoG.connect(jet.frequency);
        jg.gain.setValueAtTime(0.092, now + 0.14);
        jg.gain.exponentialRampToValueAtTime(0.0008, now + 1.0);
        jet.connect(jg);
        jg.connect(ctx.destination);
        jet.start(now + 0.14);
        jlfo.start(now + 0.14);
        jet.stop(now + 1.02);
        jlfo.stop(now + 1.02);
        return;
      }

      if (cue === 'mist_ball') {
        // Gentle starlit pastel shimmer & mist-orb chime burst
        [659.25, 880, 1046.5, 1318.5].forEach((freq, i) => {
          const ch = ctx.createOscillator();
          const cg = ctx.createGain();
          ch.type = 'sine';
          const st = now + i * 0.07;
          ch.frequency.setValueAtTime(freq, st);
          ch.frequency.exponentialRampToValueAtTime(freq * 1.12, st + 0.24);
          cg.gain.setValueAtTime(0.052, st);
          cg.gain.exponentialRampToValueAtTime(0.0008, st + 0.26);
          ch.connect(cg);
          cg.connect(ctx.destination);
          ch.start(st);
          ch.stop(st + 0.28);
        });
        const sw = ctx.createOscillator();
        const sg = ctx.createGain();
        sw.type = 'triangle';
        sw.frequency.setValueAtTime(760, now + 0.44);
        sw.frequency.exponentialRampToValueAtTime(280, now + 0.96);
        sg.gain.setValueAtTime(0.075, now + 0.44);
        sg.gain.exponentialRampToValueAtTime(0.0008, now + 0.98);
        sw.connect(sg);
        sg.connect(ctx.destination);
        sw.start(now + 0.44);
        sw.stop(now + 1.0);
        return;
      }

      if (cue === 'calm_mind') {
        // Serene ascending Zen meditation chime chord
        [392, 493.88, 587.33, 783.99, 987.77].forEach((freq, i) => {
          const zen = ctx.createOscillator();
          const zg = ctx.createGain();
          zen.type = 'sine';
          const st = now + i * 0.095;
          zen.frequency.setValueAtTime(freq, st);
          zg.gain.setValueAtTime(0.001, st);
          zg.gain.linearRampToValueAtTime(0.06, st + 0.04);
          zg.gain.exponentialRampToValueAtTime(0.0008, st + 0.42);
          zen.connect(zg);
          zg.connect(ctx.destination);
          zen.start(st);
          zen.stop(st + 0.44);
        });
        return;
      }

      if (cue === 'electro_shot') {
        // 1. Railgun capacitor charge whine (0.00 -> 0.50s)
        const cap = ctx.createOscillator();
        const cg = ctx.createGain();
        cap.type = 'square';
        cap.frequency.setValueAtTime(180, now);
        cap.frequency.exponentialRampToValueAtTime(1850, now + 0.48);
        cg.gain.setValueAtTime(0.02, now);
        cg.gain.linearRampToValueAtTime(0.078, now + 0.44);
        cg.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        cap.connect(cg);
        cg.connect(ctx.destination);
        cap.start(now);
        cap.stop(now + 0.52);

        // 2. Hyper-velocity piercing railgun crack & electric ring-out (0.52 -> 1.12s)
        const shot = ctx.createOscillator();
        const slfo = ctx.createOscillator();
        const slfoG = ctx.createGain();
        const sg = ctx.createGain();
        shot.type = 'sawtooth';
        shot.frequency.setValueAtTime(1420, now + 0.52);
        shot.frequency.exponentialRampToValueAtTime(125, now + 1.08);
        slfo.frequency.setValueAtTime(72, now + 0.52);
        slfoG.gain.setValueAtTime(190, now + 0.52);
        slfo.connect(slfoG);
        slfoG.connect(shot.frequency);
        sg.gain.setValueAtTime(0.1, now + 0.52);
        sg.gain.exponentialRampToValueAtTime(0.0008, now + 1.12);
        shot.connect(sg);
        sg.connect(ctx.destination);
        shot.start(now + 0.52);
        slfo.start(now + 0.52);
        shot.stop(now + 1.14);
        slfo.stop(now + 1.14);
        return;
      }

      if (cue === 'burning_bulwark') {
        // Ancient volcanic shield gong -> erupting ring of primeval fire pillars
        [220, 330, 523.25].forEach((freq, i) => {
          const sh = ctx.createOscillator();
          const sg = ctx.createGain();
          sh.type = i === 0 ? 'square' : 'triangle';
          sh.frequency.setValueAtTime(freq, now + i * 0.04);
          sh.frequency.exponentialRampToValueAtTime(freq * 0.84, now + 0.42);
          sg.gain.setValueAtTime(0.06, now + i * 0.04);
          sg.gain.exponentialRampToValueAtTime(0.0008, now + 0.44);
          sh.connect(sg);
          sg.connect(ctx.destination);
          sh.start(now + i * 0.04);
          sh.stop(now + 0.46);
        });
        const fire = ctx.createOscillator();
        const flfo = ctx.createOscillator();
        const flfoG = ctx.createGain();
        const fg = ctx.createGain();
        fire.type = 'sawtooth';
        fire.frequency.setValueAtTime(240, now + 0.46);
        fire.frequency.exponentialRampToValueAtTime(68, now + 1.16);
        flfo.frequency.setValueAtTime(34, now + 0.46);
        flfoG.gain.setValueAtTime(74, now + 0.46);
        flfo.connect(flfoG);
        flfoG.connect(fire.frequency);
        fg.gain.setValueAtTime(0.095, now + 0.46);
        fg.gain.exponentialRampToValueAtTime(0.0008, now + 1.18);
        fire.connect(fg);
        fg.connect(ctx.destination);
        fire.start(now + 0.46);
        flfo.start(now + 0.46);
        fire.stop(now + 1.2);
        flfo.stop(now + 1.2);
        return;
      }

      if (cue === 'headlong_rush') {
        // Thundering prehistoric stampede hooves -> tusk-shattering collision
        [0.05, 0.16, 0.27, 0.38].forEach((offset, i) => {
          const stp = ctx.createOscillator();
          const sg = ctx.createGain();
          stp.type = 'sawtooth';
          stp.frequency.setValueAtTime(115 + i * 16, now + offset);
          stp.frequency.exponentialRampToValueAtTime(42, now + offset + 0.09);
          sg.gain.setValueAtTime(0.075, now + offset);
          sg.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.1);
          stp.connect(sg);
          sg.connect(ctx.destination);
          stp.start(now + offset);
          stp.stop(now + offset + 0.11);
        });
        const crash = ctx.createOscillator();
        const cg = ctx.createGain();
        crash.type = 'sawtooth';
        crash.frequency.setValueAtTime(210, now + 0.54);
        crash.frequency.exponentialRampToValueAtTime(34, now + 1.04);
        cg.gain.setValueAtTime(0.115, now + 0.54);
        cg.gain.exponentialRampToValueAtTime(0.0008, now + 1.06);
        crash.connect(cg);
        cg.connect(ctx.destination);
        crash.start(now + 0.54);
        crash.stop(now + 1.08);
        return;
      }

      if (cue === 'glaciate') {
        // 1. Sub-zero crystalline blizzard wind swell (0.00 -> 0.48s)
        const wind = ctx.createOscillator();
        const wlfo = ctx.createOscillator();
        const wlfoG = ctx.createGain();
        const wg = ctx.createGain();
        wind.type = 'triangle';
        wind.frequency.setValueAtTime(620, now);
        wind.frequency.exponentialRampToValueAtTime(1420, now + 0.46);
        wlfo.frequency.setValueAtTime(30, now);
        wlfoG.gain.setValueAtTime(85, now);
        wlfo.connect(wlfoG);
        wlfoG.connect(wind.frequency);
        wg.gain.setValueAtTime(0.015, now);
        wg.gain.linearRampToValueAtTime(0.072, now + 0.34);
        wg.gain.exponentialRampToValueAtTime(0.0008, now + 0.5);
        wind.connect(wg);
        wg.connect(ctx.destination);
        wind.start(now);
        wlfo.start(now);
        wind.stop(now + 0.52);
        wlfo.stop(now + 0.52);

        // 2. Rapid sub-zero frost crystal chimes & glacier eruption (~0.52 -> 1.32s)
        [1568, 1975.5, 2349.3, 2793.8, 1760].forEach((freq, i) => {
          const ic = ctx.createOscillator();
          const ig = ctx.createGain();
          ic.type = 'sine';
          const st = now + 0.52 + i * 0.085;
          ic.frequency.setValueAtTime(freq, st);
          ic.frequency.exponentialRampToValueAtTime(freq * 0.72, st + 0.24);
          ig.gain.setValueAtTime(0.056, st);
          ig.gain.exponentialRampToValueAtTime(0.0008, st + 0.26);
          ic.connect(ig);
          ig.connect(ctx.destination);
          ic.start(st);
          ic.stop(st + 0.28);
        });
        const shatter = ctx.createOscillator();
        const sg = ctx.createGain();
        shatter.type = 'sawtooth';
        shatter.frequency.setValueAtTime(220, now + 0.9);
        shatter.frequency.exponentialRampToValueAtTime(48, now + 1.32);
        sg.gain.setValueAtTime(0.095, now + 0.9);
        sg.gain.exponentialRampToValueAtTime(0.0008, now + 1.34);
        shatter.connect(sg);
        sg.connect(ctx.destination);
        shatter.start(now + 0.9);
        shatter.stop(now + 1.36);
        return;
      }

      if (cue === 'dynamax_cannon') {
        // 1. Deep Galar cosmic core alarm & crimson resonance (0.00 -> 0.48s)
        const core = ctx.createOscillator();
        const cg = ctx.createGain();
        core.type = 'sawtooth';
        core.frequency.setValueAtTime(92, now);
        core.frequency.exponentialRampToValueAtTime(440, now + 0.46);
        cg.gain.setValueAtTime(0.02, now);
        cg.gain.linearRampToValueAtTime(0.088, now + 0.4);
        cg.gain.exponentialRampToValueAtTime(0.001, now + 0.49);
        core.connect(cg);
        cg.connect(ctx.destination);
        core.start(now);
        core.stop(now + 0.51);

        // 2. Colossal crimson-violet reality beam roar (0.50 -> 1.24s)
        const beam = ctx.createOscillator();
        const blfo = ctx.createOscillator();
        const blfoG = ctx.createGain();
        const bg = ctx.createGain();
        beam.type = 'sawtooth';
        beam.frequency.setValueAtTime(310, now + 0.5);
        beam.frequency.exponentialRampToValueAtTime(72, now + 1.22);
        blfo.frequency.setValueAtTime(48, now + 0.5);
        blfoG.gain.setValueAtTime(95, now + 0.5);
        blfo.connect(blfoG);
        blfoG.connect(beam.frequency);
        bg.gain.setValueAtTime(0.105, now + 0.5);
        bg.gain.exponentialRampToValueAtTime(0.0008, now + 1.24);
        beam.connect(bg);
        bg.connect(ctx.destination);
        beam.start(now + 0.5);
        blfo.start(now + 0.5);
        beam.stop(now + 1.26);
        blfo.stop(now + 1.26);
        return;
      }

      if (cue === 'collision_course') {
        // 1. Apex upward vault & fiery war-roar sweep (0.00 -> 0.46s)
        const up = ctx.createOscillator();
        const ug = ctx.createGain();
        up.type = 'sawtooth';
        up.frequency.setValueAtTime(160, now);
        up.frequency.exponentialRampToValueAtTime(840, now + 0.44);
        ug.gain.setValueAtTime(0.025, now);
        ug.gain.linearRampToValueAtTime(0.085, now + 0.36);
        ug.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
        up.connect(ug);
        ug.connect(ctx.destination);
        up.start(now);
        up.stop(now + 0.5);

        // 2. Spinning flaming meteor dive (0.58 -> 0.96s)
        const dive = ctx.createOscillator();
        const dlfo = ctx.createOscillator();
        const dlfoG = ctx.createGain();
        const dg = ctx.createGain();
        dive.type = 'sawtooth';
        dive.frequency.setValueAtTime(980, now + 0.58);
        dive.frequency.exponentialRampToValueAtTime(140, now + 0.96);
        dlfo.frequency.setValueAtTime(56, now + 0.58);
        dlfoG.gain.setValueAtTime(110, now + 0.58);
        dlfo.connect(dlfoG);
        dlfoG.connect(dive.frequency);
        dg.gain.setValueAtTime(0.095, now + 0.58);
        dg.gain.exponentialRampToValueAtTime(0.001, now + 0.98);
        dive.connect(dg);
        dg.connect(ctx.destination);
        dive.start(now + 0.58);
        dlfo.start(now + 0.58);
        dive.stop(now + 1.0);
        dlfo.stop(now + 1.0);

        // 3. Earth-shattering apex impact slam (~0.96 -> 1.40s)
        const slam = ctx.createOscillator();
        const sg = ctx.createGain();
        slam.type = 'square';
        slam.frequency.setValueAtTime(160, now + 0.96);
        slam.frequency.exponentialRampToValueAtTime(30, now + 1.38);
        sg.gain.setValueAtTime(0.115, now + 0.96);
        sg.gain.exponentialRampToValueAtTime(0.0008, now + 1.4);
        slam.connect(sg);
        sg.connect(ctx.destination);
        slam.start(now + 0.96);
        slam.stop(now + 1.42);
        return;
      }

      if (cue === 'crush_grip') {
        // 1. Iconic Regi-braille electronic tone sequence (0.00 -> 0.44s)
        [330, 440, 392, 523.25, 493.88, 659.25].forEach((freq, i) => {
          const reg = ctx.createOscillator();
          const rg = ctx.createGain();
          reg.type = 'square';
          const st = now + i * 0.068;
          reg.frequency.setValueAtTime(freq, st);
          rg.gain.setValueAtTime(0.048, st);
          rg.gain.exponentialRampToValueAtTime(0.0008, st + 0.062);
          reg.connect(rg);
          rg.connect(ctx.destination);
          reg.start(st);
          reg.stop(st + 0.066);
        });
        // 2. Titanic vice-grip pressure groan & continental clap smash (0.50 -> 1.34s)
        const vise = ctx.createOscillator();
        const vg = ctx.createGain();
        vise.type = 'sawtooth';
        vise.frequency.setValueAtTime(84, now + 0.5);
        vise.frequency.linearRampToValueAtTime(150, now + 0.88);
        vise.frequency.exponentialRampToValueAtTime(32, now + 1.32);
        vg.gain.setValueAtTime(0.04, now + 0.5);
        vg.gain.linearRampToValueAtTime(0.115, now + 0.88);
        vg.gain.exponentialRampToValueAtTime(0.0008, now + 1.34);
        vise.connect(vg);
        vg.connect(ctx.destination);
        vise.start(now + 0.5);
        vise.stop(now + 1.36);
        return;
      }

      if (cue === 'luster_purge') {
        // 1. Prismatic dawn crystal chord buildup (0.00 -> 0.44s)
        [523.25, 783.99, 1046.5, 1567.98].forEach((freq, i) => {
          const ch = ctx.createOscillator();
          const cg = ctx.createGain();
          ch.type = 'sine';
          const st = now + i * 0.068;
          ch.frequency.setValueAtTime(freq, st);
          ch.frequency.exponentialRampToValueAtTime(freq * 1.15, st + 0.28);
          cg.gain.setValueAtTime(0.058, st);
          cg.gain.exponentialRampToValueAtTime(0.0008, st + 0.3);
          ch.connect(cg);
          cg.connect(ctx.destination);
          ch.start(st);
          ch.stop(st + 0.32);
        });
        // 2. Supersonic dazzling light-burst flash & prismatic ring-out (0.48 -> 1.18s)
        const flash = ctx.createOscillator();
        const flfo = ctx.createOscillator();
        const flfoG = ctx.createGain();
        const fg = ctx.createGain();
        flash.type = 'triangle';
        flash.frequency.setValueAtTime(1180, now + 0.48);
        flash.frequency.exponentialRampToValueAtTime(240, now + 1.14);
        flfo.frequency.setValueAtTime(38, now + 0.48);
        flfoG.gain.setValueAtTime(120, now + 0.48);
        flfo.connect(flfoG);
        flfoG.connect(flash.frequency);
        fg.gain.setValueAtTime(0.095, now + 0.48);
        fg.gain.exponentialRampToValueAtTime(0.0008, now + 1.16);
        flash.connect(fg);
        fg.connect(ctx.destination);
        flash.start(now + 0.48);
        flfo.start(now + 0.48);
        flash.stop(now + 1.18);
        flfo.stop(now + 1.18);
        return;
      }

      if (cue === 'aeroblast') {
        // 1. Howling ocean-gale vacuum intake & silver harmonic swell (0.00 -> 0.44s)
        const intake = ctx.createOscillator();
        const ilfo = ctx.createOscillator();
        const ilfoG = ctx.createGain();
        const ig = ctx.createGain();
        intake.type = 'triangle';
        intake.frequency.setValueAtTime(240, now);
        intake.frequency.exponentialRampToValueAtTime(920, now + 0.42);
        ilfo.frequency.setValueAtTime(26, now);
        ilfoG.gain.setValueAtTime(58, now);
        ilfo.connect(ilfoG);
        ilfoG.connect(intake.frequency);
        ig.gain.setValueAtTime(0.015, now);
        ig.gain.linearRampToValueAtTime(0.082, now + 0.32);
        ig.gain.exponentialRampToValueAtTime(0.0008, now + 0.45);
        intake.connect(ig);
        ig.connect(ctx.destination);
        intake.start(now);
        ilfo.start(now);
        intake.stop(now + 0.47);
        ilfo.stop(now + 0.47);

        // 2. Pressurized cyclone vortex cannon roar (0.46 -> 1.06s)
        const gale = ctx.createOscillator();
        const glfo = ctx.createOscillator();
        const glfoG = ctx.createGain();
        const gg = ctx.createGain();
        gale.type = 'sawtooth';
        gale.frequency.setValueAtTime(520, now + 0.46);
        gale.frequency.exponentialRampToValueAtTime(175, now + 1.04);
        glfo.frequency.setValueAtTime(44, now + 0.46);
        glfoG.gain.setValueAtTime(115, now + 0.46);
        glfo.connect(glfoG);
        glfoG.connect(gale.frequency);
        gg.gain.setValueAtTime(0.025, now + 0.46);
        gg.gain.linearRampToValueAtTime(0.095, now + 0.62);
        gg.gain.exponentialRampToValueAtTime(0.0008, now + 1.06);
        gale.connect(gg);
        gg.connect(ctx.destination);
        gale.start(now + 0.46);
        glfo.start(now + 0.46);
        gale.stop(now + 1.08);
        glfo.stop(now + 1.08);

        // 3. Critical sonic-gale crack & roaring storm detonation (~0.90s -> 1.42s)
        const boom = ctx.createOscillator();
        const bg = ctx.createGain();
        boom.type = 'sawtooth';
        boom.frequency.setValueAtTime(185, now + 0.9);
        boom.frequency.exponentialRampToValueAtTime(38, now + 1.38);
        bg.gain.setValueAtTime(0.11, now + 0.9);
        bg.gain.exponentialRampToValueAtTime(0.0008, now + 1.42);
        boom.connect(bg);
        bg.connect(ctx.destination);
        boom.start(now + 0.9);
        boom.stop(now + 1.44);

        [784, 1174.66, 1567.98].forEach((freq, i) => {
          const ch = ctx.createOscillator();
          const cg = ctx.createGain();
          ch.type = 'sine';
          const st = now + 0.92 + i * 0.03;
          ch.frequency.setValueAtTime(freq, st);
          ch.frequency.exponentialRampToValueAtTime(freq * 0.72, st + 0.24);
          cg.gain.setValueAtTime(0.048, st);
          cg.gain.exponentialRampToValueAtTime(0.0008, st + 0.26);
          ch.connect(cg);
          cg.connect(ctx.destination);
          ch.start(st);
          ch.stop(st + 0.28);
        });
        return;
      }

      if (cue === 'psystrike') {
        // 1. Telekinetic psionic crystal materialization warble (0.00 -> 0.50s)
        const psi = ctx.createOscillator();
        const plfo = ctx.createOscillator();
        const plfoG = ctx.createGain();
        const pg = ctx.createGain();
        psi.type = 'sine';
        psi.frequency.setValueAtTime(340, now);
        psi.frequency.exponentialRampToValueAtTime(920, now + 0.48);
        plfo.frequency.setValueAtTime(22, now);
        plfoG.gain.setValueAtTime(55, now);
        plfo.connect(plfoG);
        plfoG.connect(psi.frequency);
        pg.gain.setValueAtTime(0.015, now);
        pg.gain.linearRampToValueAtTime(0.078, now + 0.36);
        pg.gain.exponentialRampToValueAtTime(0.0008, now + 0.52);
        psi.connect(pg);
        pg.connect(ctx.destination);
        psi.start(now);
        plfo.start(now);
        psi.stop(now + 0.54);
        plfo.stop(now + 0.54);

        // 2. Pressurized telekinetic meteor drop (0.54 -> 0.94s)
        const drop = ctx.createOscillator();
        const dg = ctx.createGain();
        drop.type = 'sawtooth';
        drop.frequency.setValueAtTime(1040, now + 0.54);
        drop.frequency.exponentialRampToValueAtTime(165, now + 0.94);
        dg.gain.setValueAtTime(0.025, now + 0.54);
        dg.gain.linearRampToValueAtTime(0.09, now + 0.88);
        dg.gain.exponentialRampToValueAtTime(0.001, now + 0.96);
        drop.connect(dg);
        dg.connect(ctx.destination);
        drop.start(now + 0.54);
        drop.stop(now + 0.98);

        // 3. Physical-psionic impact boom + glittering mind-glass shatter (~0.94s -> 1.44s)
        const boom = ctx.createOscillator();
        const bg = ctx.createGain();
        boom.type = 'sawtooth';
        boom.frequency.setValueAtTime(162, now + 0.94);
        boom.frequency.exponentialRampToValueAtTime(36, now + 1.38);
        bg.gain.setValueAtTime(0.115, now + 0.94);
        bg.gain.exponentialRampToValueAtTime(0.0008, now + 1.42);
        boom.connect(bg);
        bg.connect(ctx.destination);
        boom.start(now + 0.94);
        boom.stop(now + 1.44);

        [1480, 1975.5, 2349.3].forEach((freq, i) => {
          const sh = ctx.createOscillator();
          const shg = ctx.createGain();
          sh.type = 'triangle';
          const st = now + 0.95 + i * 0.032;
          sh.frequency.setValueAtTime(freq, st);
          sh.frequency.exponentialRampToValueAtTime(freq * 0.68, st + 0.22);
          shg.gain.setValueAtTime(0.052, st);
          shg.gain.exponentialRampToValueAtTime(0.0008, st + 0.24);
          sh.connect(shg);
          shg.connect(ctx.destination);
          sh.start(st);
          sh.stop(st + 0.26);
        });
        return;
      }

      if (cue === 'aura_sphere') {
        // 1. Calm focused aura-spirit charge hum (0.00 -> 0.36s)
        const ch = ctx.createOscillator();
        const clfo = ctx.createOscillator();
        const clfoG = ctx.createGain();
        const cg = ctx.createGain();
        ch.type = 'triangle';
        ch.frequency.setValueAtTime(220, now);
        ch.frequency.exponentialRampToValueAtTime(740, now + 0.35);
        clfo.frequency.setValueAtTime(28, now);
        clfoG.gain.setValueAtTime(34, now);
        clfo.connect(clfoG);
        clfoG.connect(ch.frequency);
        cg.gain.setValueAtTime(0.018, now);
        cg.gain.linearRampToValueAtTime(0.075, now + 0.3);
        cg.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
        ch.connect(cg);
        cg.connect(ctx.destination);
        ch.start(now);
        clfo.start(now);
        ch.stop(now + 0.4);
        clfo.stop(now + 0.4);

        // 2. Crisp homing aura-ball release & concussive cobalt burst (0.38 -> 0.92s)
        const rel = ctx.createOscillator();
        const rg = ctx.createGain();
        rel.type = 'sawtooth';
        rel.frequency.setValueAtTime(680, now + 0.38);
        rel.frequency.exponentialRampToValueAtTime(145, now + 0.88);
        rg.gain.setValueAtTime(0.088, now + 0.38);
        rg.gain.exponentialRampToValueAtTime(0.0008, now + 0.92);
        rel.connect(rg);
        rg.connect(ctx.destination);
        rel.start(now + 0.38);
        rel.stop(now + 0.94);
        return;
      }

      if (cue === 'dark_void') {
        // 1. Eerie Newmoon descending tritone nightmare whisper (0.00 -> 0.50s)
        [466.16, 329.63, 233.08].forEach((freq, i) => {
          const wh = ctx.createOscillator();
          const wlfo = ctx.createOscillator();
          const wlfoG = ctx.createGain();
          const wg = ctx.createGain();
          wh.type = i === 0 ? 'sine' : 'triangle';
          const st = now + i * 0.09;
          wh.frequency.setValueAtTime(freq, st);
          wh.frequency.exponentialRampToValueAtTime(freq * 0.78, st + 0.36);
          wlfo.frequency.setValueAtTime(9 + i * 3, st);
          wlfoG.gain.setValueAtTime(14, st);
          wlfo.connect(wlfoG);
          wlfoG.connect(wh.frequency);
          wg.gain.setValueAtTime(0.001, st);
          wg.gain.linearRampToValueAtTime(0.06, st + 0.05);
          wg.gain.exponentialRampToValueAtTime(0.0008, st + 0.38);
          wh.connect(wg);
          wg.connect(ctx.destination);
          wh.start(st);
          wlfo.start(st);
          wh.stop(st + 0.4);
          wlfo.stop(st + 0.4);
        });

        // 2. Swirling abyssal vacuum pull into the Dark Void (0.48 -> 0.96s)
        const vac = ctx.createOscillator();
        const vlfo = ctx.createOscillator();
        const vlfoG = ctx.createGain();
        const vg = ctx.createGain();
        vac.type = 'sawtooth';
        vac.frequency.setValueAtTime(290, now + 0.48);
        vac.frequency.exponentialRampToValueAtTime(76, now + 0.78);
        vac.frequency.exponentialRampToValueAtTime(420, now + 0.96);
        vlfo.frequency.setValueAtTime(28, now + 0.48);
        vlfoG.gain.setValueAtTime(64, now + 0.48);
        vlfo.connect(vlfoG);
        vlfoG.connect(vac.frequency);
        vg.gain.setValueAtTime(0.02, now + 0.48);
        vg.gain.linearRampToValueAtTime(0.088, now + 0.88);
        vg.gain.exponentialRampToValueAtTime(0.001, now + 0.98);
        vac.connect(vg);
        vg.connect(ctx.destination);
        vac.start(now + 0.48);
        vlfo.start(now + 0.48);
        vac.stop(now + 1.0);
        vlfo.stop(now + 1.0);

        // 3. Pitch-black gravity collapse implosion & haunting dissonance (~0.96s -> 1.48s)
        const imp = ctx.createOscillator();
        const ig = ctx.createGain();
        imp.type = 'sawtooth';
        imp.frequency.setValueAtTime(132, now + 0.96);
        imp.frequency.exponentialRampToValueAtTime(28, now + 1.44);
        ig.gain.setValueAtTime(0.115, now + 0.96);
        ig.gain.exponentialRampToValueAtTime(0.0008, now + 1.46);
        imp.connect(ig);
        ig.connect(ctx.destination);
        imp.start(now + 0.96);
        imp.stop(now + 1.48);

        [622.25, 440].forEach((freq, i) => {
          const sh = ctx.createOscillator();
          const shg = ctx.createGain();
          sh.type = 'sine';
          const st = now + 0.98 + i * 0.05;
          sh.frequency.setValueAtTime(freq, st);
          sh.frequency.exponentialRampToValueAtTime(freq * 0.65, st + 0.36);
          shg.gain.setValueAtTime(0.052, st);
          shg.gain.exponentialRampToValueAtTime(0.0008, st + 0.38);
          sh.connect(shg);
          shg.connect(ctx.destination);
          sh.start(st);
          sh.stop(st + 0.4);
        });
        return;
      }

      if (cue === 'origin_pulse') {
        // 1. Deep-sea abyssal resonance & bioluminescent orb charge chimes (0.00 -> 0.46s)
        const deep = ctx.createOscillator();
        const dg = ctx.createGain();
        deep.type = 'sine';
        deep.frequency.setValueAtTime(86, now);
        deep.frequency.linearRampToValueAtTime(128, now + 0.44);
        dg.gain.setValueAtTime(0.015, now);
        dg.gain.linearRampToValueAtTime(0.085, now + 0.34);
        dg.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
        deep.connect(dg);
        dg.connect(ctx.destination);
        deep.start(now);
        deep.stop(now + 0.5);

        [329.63, 493.88, 659.25, 987.77, 1318.5].forEach((freq, i) => {
          const orb = ctx.createOscillator();
          const og = ctx.createGain();
          orb.type = 'sine';
          const st = now + i * 0.062;
          orb.frequency.setValueAtTime(freq, st);
          orb.frequency.exponentialRampToValueAtTime(freq * 1.12, st + 0.22);
          og.gain.setValueAtTime(0.052, st);
          og.gain.exponentialRampToValueAtTime(0.0008, st + 0.24);
          orb.connect(og);
          og.connect(ctx.destination);
          orb.start(st);
          orb.stop(st + 0.26);
        });

        // 2. Five staggered primordial deep-sea beam sweeps converging (0.48 -> 0.94s)
        [0.48, 0.55, 0.62, 0.69, 0.76].forEach((offset, i) => {
          const beam = ctx.createOscillator();
          const bg = ctx.createGain();
          beam.type = i % 2 === 0 ? 'sawtooth' : 'triangle';
          beam.frequency.setValueAtTime(860 - i * 55, now + offset);
          beam.frequency.exponentialRampToValueAtTime(210, now + offset + 0.2);
          bg.gain.setValueAtTime(0.068, now + offset);
          bg.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.22);
          beam.connect(bg);
          bg.connect(ctx.destination);
          beam.start(now + offset);
          beam.stop(now + offset + 0.24);
        });

        // 3. Crashing abyssal waterspout maelstrom detonation (~0.94s -> 1.44s)
        const surge = ctx.createOscillator();
        const slfo = ctx.createOscillator();
        const slfoG = ctx.createGain();
        const sg = ctx.createGain();
        surge.type = 'sawtooth';
        surge.frequency.setValueAtTime(175, now + 0.94);
        surge.frequency.exponentialRampToValueAtTime(38, now + 1.42);
        slfo.frequency.setValueAtTime(26, now + 0.94);
        slfoG.gain.setValueAtTime(48, now + 0.94);
        slfo.connect(slfoG);
        slfoG.connect(surge.frequency);
        sg.gain.setValueAtTime(0.11, now + 0.94);
        sg.gain.exponentialRampToValueAtTime(0.0008, now + 1.44);
        surge.connect(sg);
        sg.connect(ctx.destination);
        surge.start(now + 0.94);
        slfo.start(now + 0.94);
        surge.stop(now + 1.46);
        slfo.stop(now + 1.46);
        return;
      }

      if (cue === 'sunsteel_strike') {
        // 1. Radiant Sun Phase ascending metallic-solar harmonic swell (0.00 -> 0.48s)
        [293.66, 440, 587.33, 880, 1174.66].forEach((freq, i) => {
          const ch = ctx.createOscillator();
          const cg = ctx.createGain();
          ch.type = i % 2 === 0 ? 'triangle' : 'sine';
          const st = now + i * 0.062;
          ch.frequency.setValueAtTime(freq, st);
          ch.frequency.exponentialRampToValueAtTime(freq * 1.05, st + 0.28);
          cg.gain.setValueAtTime(0.001, st);
          cg.gain.linearRampToValueAtTime(0.064, st + 0.025);
          cg.gain.exponentialRampToValueAtTime(0.0008, st + 0.32);
          ch.connect(cg);
          cg.connect(ctx.destination);
          ch.start(st);
          ch.stop(st + 0.34);
        });

        // 2. Blazing meteoric solar-steel charge rush (0.52 -> 0.96s)
        const rush = ctx.createOscillator();
        const rlfo = ctx.createOscillator();
        const rlfoG = ctx.createGain();
        const rg = ctx.createGain();
        rush.type = 'sawtooth';
        rush.frequency.setValueAtTime(260, now + 0.52);
        rush.frequency.exponentialRampToValueAtTime(920, now + 0.78);
        rush.frequency.exponentialRampToValueAtTime(320, now + 0.96);
        rlfo.frequency.setValueAtTime(52, now + 0.52);
        rlfoG.gain.setValueAtTime(105, now + 0.52);
        rlfo.connect(rlfoG);
        rlfoG.connect(rush.frequency);
        rg.gain.setValueAtTime(0.025, now + 0.52);
        rg.gain.linearRampToValueAtTime(0.095, now + 0.88);
        rg.gain.exponentialRampToValueAtTime(0.001, now + 0.98);
        rush.connect(rg);
        rg.connect(ctx.destination);
        rush.start(now + 0.52);
        rlfo.start(now + 0.52);
        rush.stop(now + 1.0);
        rlfo.stop(now + 1.0);

        // 3. Supernova bass detonation + resonant forged-steel clang (~0.94s -> 1.44s)
        const boom = ctx.createOscillator();
        const bg = ctx.createGain();
        boom.type = 'sawtooth';
        boom.frequency.setValueAtTime(175, now + 0.94);
        boom.frequency.exponentialRampToValueAtTime(34, now + 1.38);
        bg.gain.setValueAtTime(0.115, now + 0.94);
        bg.gain.exponentialRampToValueAtTime(0.0008, now + 1.42);
        boom.connect(bg);
        bg.connect(ctx.destination);
        boom.start(now + 0.94);
        boom.stop(now + 1.44);

        [440, 812, 1320].forEach((freq, i) => {
          const cl = ctx.createOscillator();
          const clg = ctx.createGain();
          cl.type = i === 0 ? 'square' : 'triangle';
          const st = now + 0.95 + i * 0.025;
          cl.frequency.setValueAtTime(freq, st);
          cl.frequency.exponentialRampToValueAtTime(freq * 0.76, st + 0.34);
          clg.gain.setValueAtTime(0.065 / (i + 1), st);
          clg.gain.exponentialRampToValueAtTime(0.0008, st + 0.36);
          cl.connect(clg);
          clg.connect(ctx.destination);
          cl.start(st);
          cl.stop(st + 0.38);
        });
        return;
      }

      if (cue === 'moongeist_beam') {
        // 1. Haunting full-moon celestial third-eye chime swell (0.00 -> 0.48s)
        [440, 523.25, 659.25, 987.77, 1318.5].forEach((freq, i) => {
          const ch = ctx.createOscillator();
          const cg = ctx.createGain();
          ch.type = i % 2 === 0 ? 'sine' : 'triangle';
          const st = now + i * 0.068;
          ch.frequency.setValueAtTime(freq, st);
          ch.frequency.exponentialRampToValueAtTime(freq * 1.04, st + 0.3);
          cg.gain.setValueAtTime(0.001, st);
          cg.gain.linearRampToValueAtTime(0.062, st + 0.03);
          cg.gain.exponentialRampToValueAtTime(0.0008, st + 0.34);
          ch.connect(cg);
          cg.connect(ctx.destination);
          ch.start(st);
          ch.stop(st + 0.36);
        });

        // 2. Sinister spectral starlight beam roar (0.48 -> 1.18s)
        const beam = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoG = ctx.createGain();
        const bg = ctx.createGain();
        beam.type = 'sawtooth';
        beam.frequency.setValueAtTime(360, now + 0.48);
        beam.frequency.exponentialRampToValueAtTime(145, now + 1.16);
        lfo.frequency.setValueAtTime(32, now + 0.48);
        lfoG.gain.setValueAtTime(75, now + 0.48);
        lfo.connect(lfoG);
        lfoG.connect(beam.frequency);
        bg.gain.setValueAtTime(0.02, now + 0.48);
        bg.gain.linearRampToValueAtTime(0.095, now + 0.62);
        bg.gain.exponentialRampToValueAtTime(0.0008, now + 1.18);
        beam.connect(bg);
        bg.connect(ctx.destination);
        beam.start(now + 0.48);
        lfo.start(now + 0.48);
        beam.stop(now + 1.2);
        lfo.stop(now + 1.2);

        // 3. Ethereal lunar nova impact & shimmer resonance (~0.92s -> 1.40s)
        [0.9, 0.99, 1.08].forEach((offset, i) => {
          const nv = ctx.createOscillator();
          const ng = ctx.createGain();
          nv.type = i === 0 ? 'sawtooth' : 'sine';
          nv.frequency.setValueAtTime(i === 0 ? 185 : 1046.5 + i * 260, now + offset);
          nv.frequency.exponentialRampToValueAtTime(i === 0 ? 44 : 523.25, now + offset + 0.26);
          ng.gain.setValueAtTime(i === 0 ? 0.1 : 0.055, now + offset);
          ng.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.28);
          nv.connect(ng);
          ng.connect(ctx.destination);
          nv.start(now + offset);
          nv.stop(now + offset + 0.3);
        });
        return;
      }

      if (cue === 'moonblast') {
        // 1. Sparkling fairy moonlight harp arpeggio (0.00 -> 0.40s)
        [587.33, 739.99, 880, 1174.66].forEach((freq, i) => {
          const sp = ctx.createOscillator();
          const sg = ctx.createGain();
          sp.type = 'sine';
          const st = now + i * 0.065;
          sp.frequency.setValueAtTime(freq, st);
          sp.frequency.exponentialRampToValueAtTime(freq * 1.08, st + 0.22);
          sg.gain.setValueAtTime(0.055, st);
          sg.gain.exponentialRampToValueAtTime(0.0008, st + 0.24);
          sp.connect(sg);
          sg.connect(ctx.destination);
          sp.start(st);
          sp.stop(st + 0.26);
        });

        // 2. Radiant pastel moon-orb launch & fairy crystal burst (0.40 -> 0.94s)
        const orb = ctx.createOscillator();
        const og = ctx.createGain();
        orb.type = 'triangle';
        orb.frequency.setValueAtTime(520, now + 0.4);
        orb.frequency.exponentialRampToValueAtTime(980, now + 0.62);
        orb.frequency.exponentialRampToValueAtTime(240, now + 0.92);
        og.gain.setValueAtTime(0.085, now + 0.4);
        og.gain.exponentialRampToValueAtTime(0.0008, now + 0.94);
        orb.connect(og);
        og.connect(ctx.destination);
        orb.start(now + 0.4);
        orb.stop(now + 0.96);
        return;
      }

      if (cue === 'precipice_blades') {
        // 1. Deep continental volcanic tremor & magma pressure swell (0.00 -> 0.46s)
        const trem = ctx.createOscillator();
        const tlfo = ctx.createOscillator();
        const tlfoG = ctx.createGain();
        const tg = ctx.createGain();
        trem.type = 'sawtooth';
        trem.frequency.setValueAtTime(68, now);
        trem.frequency.linearRampToValueAtTime(138, now + 0.44);
        tlfo.frequency.setValueAtTime(22, now);
        tlfoG.gain.setValueAtTime(24, now);
        tlfo.connect(tlfoG);
        tlfoG.connect(trem.frequency);
        tg.gain.setValueAtTime(0.02, now);
        tg.gain.linearRampToValueAtTime(0.095, now + 0.36);
        tg.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
        trem.connect(tg);
        tg.connect(ctx.destination);
        trem.start(now);
        tlfo.start(now);
        trem.stop(now + 0.5);
        tlfo.stop(now + 0.5);

        // 2. Advancing magma-fissure rips across the battlefield (0.44 -> 0.80s)
        [0.44, 0.58, 0.72].forEach((offset, i) => {
          const rip = ctx.createOscillator();
          const rg = ctx.createGain();
          rip.type = 'square';
          rip.frequency.setValueAtTime(210 + i * 55, now + offset);
          rip.frequency.exponentialRampToValueAtTime(52, now + offset + 0.14);
          rg.gain.setValueAtTime(0.065, now + offset);
          rg.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.16);
          rip.connect(rg);
          rg.connect(ctx.destination);
          rip.start(now + offset);
          rip.stop(now + offset + 0.17);
        });

        // 3. Colossal Obsidian-Magma Blade Eruption & Caldera Detonation (~0.86s -> 1.42s)
        const slash = ctx.createOscillator();
        const sg = ctx.createGain();
        slash.type = 'sawtooth';
        slash.frequency.setValueAtTime(920, now + 0.84);
        slash.frequency.exponentialRampToValueAtTime(140, now + 1.12);
        sg.gain.setValueAtTime(0.07, now + 0.84);
        sg.gain.exponentialRampToValueAtTime(0.0008, now + 1.15);
        slash.connect(sg);
        sg.connect(ctx.destination);
        slash.start(now + 0.84);
        slash.stop(now + 1.16);

        [0.88, 0.98, 1.1].forEach((offset, i) => {
          const er = ctx.createOscillator();
          const eg = ctx.createGain();
          er.type = i === 0 ? 'sawtooth' : 'triangle';
          er.frequency.setValueAtTime(i === 0 ? 155 : 290 - i * 50, now + offset);
          er.frequency.exponentialRampToValueAtTime(32, now + offset + 0.28);
          eg.gain.setValueAtTime(i === 0 ? 0.115 : 0.07, now + offset);
          eg.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.3);
          er.connect(eg);
          eg.connect(ctx.destination);
          er.start(now + offset);
          er.stop(now + offset + 0.32);
        });
        return;
      }

      if (cue === 'rock_slide') {
        // 1. Ominous rockfall rumble (0.00 -> 0.34s)
        const rum = ctx.createOscillator();
        const rg = ctx.createGain();
        rum.type = 'triangle';
        rum.frequency.setValueAtTime(95, now);
        rum.frequency.exponentialRampToValueAtTime(48, now + 0.34);
        rg.gain.setValueAtTime(0.075, now);
        rg.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
        rum.connect(rg);
        rg.connect(ctx.destination);
        rum.start(now);
        rum.stop(now + 0.38);

        // 2. Staggered heavy boulder crashes slamming onto the arena (0.34 -> 0.95s)
        [0.34, 0.45, 0.55, 0.65, 0.76].forEach((offset, i) => {
          const hit = ctx.createOscillator();
          const hg = ctx.createGain();
          hit.type = i % 2 === 0 ? 'sawtooth' : 'square';
          hit.frequency.setValueAtTime(215 - i * 18, now + offset);
          hit.frequency.exponentialRampToValueAtTime(38, now + offset + 0.16);
          hg.gain.setValueAtTime(0.088, now + offset);
          hg.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.18);
          hit.connect(hg);
          hg.connect(ctx.destination);
          hit.start(now + offset);
          hit.stop(now + offset + 0.19);
        });
        return;
      }

      if (cue === 'dragon_ascent') {
        // 1. Stratospheric Delta wind swirl & upward takeoff sweep (0.00 -> 0.50s)
        const ascend = ctx.createOscillator();
        const alfo = ctx.createOscillator();
        const alfoG = ctx.createGain();
        const ag = ctx.createGain();
        ascend.type = 'triangle';
        ascend.frequency.setValueAtTime(190, now);
        ascend.frequency.exponentialRampToValueAtTime(1320, now + 0.48);
        alfo.frequency.setValueAtTime(24, now);
        alfoG.gain.setValueAtTime(65, now);
        alfo.connect(alfoG);
        alfoG.connect(ascend.frequency);
        ag.gain.setValueAtTime(0.015, now);
        ag.gain.linearRampToValueAtTime(0.085, now + 0.28);
        ag.gain.exponentialRampToValueAtTime(0.0008, now + 0.52);
        ascend.connect(ag);
        ag.connect(ctx.destination);
        ascend.start(now);
        alfo.start(now);
        ascend.stop(now + 0.54);
        alfo.stop(now + 0.54);

        // 2. Emerald sky-rift chime at stratospheric apex (~0.56s)
        [784, 1046.5, 1568].forEach((freq, i) => {
          const ch = ctx.createOscillator();
          const cg = ctx.createGain();
          ch.type = 'sine';
          const st = now + 0.54 + i * 0.035;
          ch.frequency.setValueAtTime(freq, st);
          ch.frequency.exponentialRampToValueAtTime(freq * 1.06, st + 0.16);
          cg.gain.setValueAtTime(0.055, st);
          cg.gain.exponentialRampToValueAtTime(0.0008, st + 0.18);
          ch.connect(cg);
          cg.connect(ctx.destination);
          ch.start(st);
          ch.stop(st + 0.2);
        });

        // 3. Supersonic meteor dive scream (0.64 -> 1.02s)
        const dive = ctx.createOscillator();
        const dlfo = ctx.createOscillator();
        const dlfoG = ctx.createGain();
        const dg = ctx.createGain();
        dive.type = 'sawtooth';
        dive.frequency.setValueAtTime(1180, now + 0.64);
        dive.frequency.exponentialRampToValueAtTime(210, now + 1.02);
        dlfo.frequency.setValueAtTime(48, now + 0.64);
        dlfoG.gain.setValueAtTime(110, now + 0.64);
        dlfo.connect(dlfoG);
        dlfoG.connect(dive.frequency);
        dg.gain.setValueAtTime(0.025, now + 0.64);
        dg.gain.linearRampToValueAtTime(0.095, now + 0.96);
        dg.gain.exponentialRampToValueAtTime(0.001, now + 1.05);
        dive.connect(dg);
        dg.connect(ctx.destination);
        dive.start(now + 0.64);
        dlfo.start(now + 0.64);
        dive.stop(now + 1.06);
        dlfo.stop(now + 1.06);

        // 4. Cataclysmic emerald sonic-boom detonation (~1.02s -> 1.48s)
        [1.0, 1.07, 1.16].forEach((offset, i) => {
          const boom = ctx.createOscillator();
          const bg = ctx.createGain();
          boom.type = i === 0 ? 'sawtooth' : 'square';
          boom.frequency.setValueAtTime(i === 0 ? 165 : 640 - i * 160, now + offset);
          boom.frequency.exponentialRampToValueAtTime(i === 0 ? 34 : 95, now + offset + 0.28);
          bg.gain.setValueAtTime(i === 0 ? 0.115 : 0.065, now + offset);
          bg.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.3);
          boom.connect(bg);
          bg.connect(ctx.destination);
          boom.start(now + offset);
          boom.stop(now + offset + 0.32);
        });
        return;
      }

      if (cue === 'bolt_strike') {
        // 1. Generator-tail dynamo spin-up whine (0.0 -> 0.40s)
        const dyn = ctx.createOscillator();
        const dlfo = ctx.createOscillator();
        const dlfoG = ctx.createGain();
        const dg = ctx.createGain();
        dyn.type = 'square';
        dyn.frequency.setValueAtTime(120, now);
        dyn.frequency.exponentialRampToValueAtTime(980, now + 0.4);
        dlfo.frequency.setValueAtTime(42, now);
        dlfoG.gain.setValueAtTime(60, now);
        dlfo.connect(dlfoG);
        dlfoG.connect(dyn.frequency);
        dg.gain.setValueAtTime(0.02, now);
        dg.gain.linearRampToValueAtTime(0.07, now + 0.36);
        dg.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        dyn.connect(dg);
        dg.connect(ctx.destination);
        dyn.start(now);
        dlfo.start(now);
        dyn.stop(now + 0.43);
        dlfo.stop(now + 0.43);

        // 2. Crackling high-voltage charge rush (0.42 -> 0.86s)
        const rush = ctx.createOscillator();
        const rlfo = ctx.createOscillator();
        const rlfoG = ctx.createGain();
        const rg = ctx.createGain();
        rush.type = 'sawtooth';
        rush.frequency.setValueAtTime(420, now + 0.42);
        rush.frequency.exponentialRampToValueAtTime(160, now + 0.86);
        rlfo.frequency.setValueAtTime(58, now + 0.42);
        rlfoG.gain.setValueAtTime(140, now + 0.42);
        rlfo.connect(rlfoG);
        rlfoG.connect(rush.frequency);
        rg.gain.setValueAtTime(0.085, now + 0.42);
        rg.gain.exponentialRampToValueAtTime(0.001, now + 0.88);
        rush.connect(rg);
        rg.connect(ctx.destination);
        rush.start(now + 0.42);
        rlfo.start(now + 0.42);
        rush.stop(now + 0.89);
        rlfo.stop(now + 0.89);

        // 3. Colossal thunderclap detonation (~0.9s)
        [0.88, 0.95, 1.04, 1.14].forEach((offset, i) => {
          const clap = ctx.createOscillator();
          const cg = ctx.createGain();
          clap.type = i % 2 === 0 ? 'sawtooth' : 'square';
          clap.frequency.setValueAtTime(i === 0 ? 210 : 1400 - i * 260, now + offset);
          clap.frequency.exponentialRampToValueAtTime(i === 0 ? 38 : 180, now + offset + 0.22);
          cg.gain.setValueAtTime(i === 0 ? 0.11 : 0.06, now + offset);
          cg.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.24);
          clap.connect(cg);
          cg.connect(ctx.destination);
          clap.start(now + offset);
          clap.stop(now + offset + 0.25);
        });
        return;
      }

      if (cue === 'thunderbolt') {
        // Electric zaps crackling down then a bright jolt
        [0.04, 0.12, 0.2, 0.28].forEach((offset, i) => {
          const zap = ctx.createOscillator();
          const zg = ctx.createGain();
          zap.type = 'square';
          zap.frequency.setValueAtTime(1800 - i * 220, now + offset);
          zap.frequency.exponentialRampToValueAtTime(260, now + offset + 0.07);
          zg.gain.setValueAtTime(0.05, now + offset);
          zg.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.08);
          zap.connect(zg);
          zg.connect(ctx.destination);
          zap.start(now + offset);
          zap.stop(now + offset + 0.09);
        });
        const bolt = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoG = ctx.createGain();
        const bg = ctx.createGain();
        bolt.type = 'sawtooth';
        bolt.frequency.setValueAtTime(680, now + 0.5);
        bolt.frequency.exponentialRampToValueAtTime(90, now + 0.86);
        lfo.frequency.setValueAtTime(64, now + 0.5);
        lfoG.gain.setValueAtTime(180, now + 0.5);
        lfo.connect(lfoG);
        lfoG.connect(bolt.frequency);
        bg.gain.setValueAtTime(0.09, now + 0.5);
        bg.gain.exponentialRampToValueAtTime(0.0008, now + 0.88);
        bolt.connect(bg);
        bg.connect(ctx.destination);
        bolt.start(now + 0.5);
        lfo.start(now + 0.5);
        bolt.stop(now + 0.9);
        lfo.stop(now + 0.9);
        return;
      }
      if (cue === 'blue_flare') {
        // 1. Jet-turbine truthfire spool-up (0.0 -> 0.42s)
        const turb = ctx.createOscillator();
        const tg = ctx.createGain();
        turb.type = 'sawtooth';
        turb.frequency.setValueAtTime(160, now);
        turb.frequency.exponentialRampToValueAtTime(760, now + 0.42);
        tg.gain.setValueAtTime(0.02, now);
        tg.gain.linearRampToValueAtTime(0.08, now + 0.38);
        tg.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        turb.connect(tg);
        tg.connect(ctx.destination);
        turb.start(now);
        turb.stop(now + 0.46);

        // 2. Blazing sapphire fire comet swoosh -> roaring inferno vortex (0.44 -> 1.25s)
        const flare = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoG = ctx.createGain();
        const fg = ctx.createGain();
        flare.type = 'sawtooth';
        flare.frequency.setValueAtTime(310, now + 0.44);
        flare.frequency.exponentialRampToValueAtTime(92, now + 1.22);
        lfo.frequency.setValueAtTime(34, now + 0.44);
        lfoG.gain.setValueAtTime(88, now + 0.44);
        lfo.connect(lfoG);
        lfoG.connect(flare.frequency);
        fg.gain.setValueAtTime(0.095, now + 0.44);
        fg.gain.exponentialRampToValueAtTime(0.0008, now + 1.25);
        flare.connect(fg);
        fg.connect(ctx.destination);
        flare.start(now + 0.44);
        lfo.start(now + 0.44);
        flare.stop(now + 1.26);
        lfo.stop(now + 1.26);

        // 3. Incandescent plasma ember crackles on impact (~0.88s)
        [0.88, 0.96, 1.05].forEach((offset, i) => {
          const cr = ctx.createOscillator();
          const cg = ctx.createGain();
          cr.type = 'triangle';
          cr.frequency.setValueAtTime(1240 + i * 180, now + offset);
          cr.frequency.exponentialRampToValueAtTime(420, now + offset + 0.14);
          cg.gain.setValueAtTime(0.06, now + offset);
          cg.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.15);
          cr.connect(cg);
          cg.connect(ctx.destination);
          cr.start(now + offset);
          cr.stop(now + offset + 0.16);
        });
        return;
      }

      if (cue === 'flamethrower') {
        // Roaring modulated jet of crimson-orange fire (0.08 -> 0.92s)
        const jet = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoG = ctx.createGain();
        const jg = ctx.createGain();
        jet.type = 'sawtooth';
        jet.frequency.setValueAtTime(175, now + 0.06);
        jet.frequency.linearRampToValueAtTime(245, now + 0.45);
        jet.frequency.exponentialRampToValueAtTime(110, now + 0.9);
        lfo.frequency.setValueAtTime(29, now + 0.06);
        lfoG.gain.setValueAtTime(70, now + 0.06);
        lfo.connect(lfoG);
        lfoG.connect(jet.frequency);
        jg.gain.setValueAtTime(0.015, now + 0.06);
        jg.gain.linearRampToValueAtTime(0.085, now + 0.22);
        jg.gain.exponentialRampToValueAtTime(0.0008, now + 0.92);
        jet.connect(jg);
        jg.connect(ctx.destination);
        jet.start(now + 0.06);
        lfo.start(now + 0.06);
        jet.stop(now + 0.94);
        lfo.stop(now + 0.94);
        return;
      }
      if (cue === 'shadow_force') {
        // 1. Eerie descending Distortion World phase-vanish (0.0 -> 0.42s)
        const van = ctx.createOscillator();
        const vlfo = ctx.createOscillator();
        const vlfoG = ctx.createGain();
        const vg = ctx.createGain();
        van.type = 'triangle';
        van.frequency.setValueAtTime(640, now);
        van.frequency.exponentialRampToValueAtTime(92, now + 0.42);
        vlfo.frequency.setValueAtTime(19, now);
        vlfoG.gain.setValueAtTime(55, now);
        vlfo.connect(vlfoG);
        vlfoG.connect(van.frequency);
        vg.gain.setValueAtTime(0.075, now);
        vg.gain.exponentialRampToValueAtTime(0.0008, now + 0.44);
        van.connect(vg);
        vg.connect(ctx.destination);
        van.start(now);
        vlfo.start(now);
        van.stop(now + 0.45);
        vlfo.stop(now + 0.45);

        // 2. Ominous sub-bass stalk rumble (0.50 -> 0.92s)
        const stalk = ctx.createOscillator();
        const sg = ctx.createGain();
        stalk.type = 'sawtooth';
        stalk.frequency.setValueAtTime(62, now + 0.5);
        stalk.frequency.linearRampToValueAtTime(84, now + 0.9);
        sg.gain.setValueAtTime(0.015, now + 0.5);
        sg.gain.linearRampToValueAtTime(0.08, now + 0.88);
        sg.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
        stalk.connect(sg);
        sg.connect(ctx.destination);
        stalk.start(now + 0.5);
        stalk.stop(now + 0.96);

        // 3. Antimatter claw-rift ambush eruption (~0.96s..1.25s)
        [0.95, 1.03, 1.12].forEach((offset, i) => {
          const rip = ctx.createOscillator();
          const rg = ctx.createGain();
          rip.type = i === 0 ? 'sawtooth' : 'square';
          rip.frequency.setValueAtTime(480 - i * 110, now + offset);
          rip.frequency.exponentialRampToValueAtTime(48, now + offset + 0.22);
          rg.gain.setValueAtTime(0.095, now + offset);
          rg.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.24);
          rip.connect(rg);
          rg.connect(ctx.destination);
          rip.start(now + offset);
          rip.stop(now + offset + 0.25);
        });
        return;
      }

      if (cue === 'shadow_ball') {
        // Warbling spectral charge -> eerie launch -> hollow burst
        const orb = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoG = ctx.createGain();
        const og = ctx.createGain();
        orb.type = 'sine';
        orb.frequency.setValueAtTime(240, now);
        orb.frequency.exponentialRampToValueAtTime(520, now + 0.36);
        orb.frequency.exponentialRampToValueAtTime(160, now + 0.72);
        lfo.frequency.setValueAtTime(24, now);
        lfoG.gain.setValueAtTime(75, now);
        lfo.connect(lfoG);
        lfoG.connect(orb.frequency);
        og.gain.setValueAtTime(0.08, now);
        og.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
        orb.connect(og);
        og.connect(ctx.destination);
        orb.start(now);
        lfo.start(now);
        orb.stop(now + 0.76);
        lfo.stop(now + 0.76);

        const pop = ctx.createOscillator();
        const pg = ctx.createGain();
        pop.type = 'sawtooth';
        pop.frequency.setValueAtTime(290, now + 0.62);
        pop.frequency.exponentialRampToValueAtTime(64, now + 0.88);
        pg.gain.setValueAtTime(0.085, now + 0.62);
        pg.gain.exponentialRampToValueAtTime(0.0008, now + 0.9);
        pop.connect(pg);
        pg.connect(ctx.destination);
        pop.start(now + 0.62);
        pop.stop(now + 0.92);
        return;
      }

      if (cue === 'crunch') {
        // Menacing low dark snap -> twin percussive fang crunch (~0.45s)
        [0.42, 0.49].forEach((offset, i) => {
          const snap = ctx.createOscillator();
          const sg = ctx.createGain();
          snap.type = i === 0 ? 'sawtooth' : 'square';
          snap.frequency.setValueAtTime(i === 0 ? 380 : 210, now + offset);
          snap.frequency.exponentialRampToValueAtTime(44, now + offset + 0.14);
          sg.gain.setValueAtTime(0.1, now + offset);
          sg.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.15);
          snap.connect(sg);
          sg.connect(ctx.destination);
          snap.start(now + offset);
          snap.stop(now + offset + 0.16);
        });
        return;
      }
      if (cue === 'spacial_rend') {
        // 1. Iridescent cosmic pearl resonance (0.0 -> 0.34s)
        [784, 1175, 1568].forEach((f, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          const st = now + i * 0.08;
          osc.frequency.setValueAtTime(f, st);
          osc.frequency.exponentialRampToValueAtTime(f * 1.18, st + 0.24);
          g.gain.setValueAtTime(0.055, st);
          g.gain.exponentialRampToValueAtTime(0.0008, st + 0.26);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(st);
          osc.stop(st + 0.27);
        });
        // 2. Razor spatial crescent slash whoosh (0.36 -> 0.72s)
        const slash = ctx.createOscillator();
        const sg = ctx.createGain();
        slash.type = 'sawtooth';
        slash.frequency.setValueAtTime(1680, now + 0.36);
        slash.frequency.exponentialRampToValueAtTime(190, now + 0.72);
        sg.gain.setValueAtTime(0.09, now + 0.36);
        sg.gain.exponentialRampToValueAtTime(0.001, now + 0.74);
        slash.connect(sg);
        sg.connect(ctx.destination);
        slash.start(now + 0.36);
        slash.stop(now + 0.75);
        // 3. Dimensional rift tear & snap impact (~0.84s)
        [0.82, 0.92, 1.04].forEach((offset, i) => {
          const rip = ctx.createOscillator();
          const rg = ctx.createGain();
          rip.type = i === 0 ? 'sawtooth' : 'square';
          rip.frequency.setValueAtTime(i === 0 ? 110 : 960 - i * 240, now + offset);
          rip.frequency.exponentialRampToValueAtTime(i === 0 ? 48 : 340, now + offset + 0.2);
          rg.gain.setValueAtTime(0.085, now + offset);
          rg.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.22);
          rip.connect(rg);
          rg.connect(ctx.destination);
          rip.start(now + offset);
          rip.stop(now + offset + 0.23);
        });
        return;
      }

      if (cue === 'surf') {
        // Swelling ocean wave roar -> crashing splash
        const wave = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoG = ctx.createGain();
        const wg = ctx.createGain();
        wave.type = 'triangle';
        wave.frequency.setValueAtTime(95, now);
        wave.frequency.linearRampToValueAtTime(240, now + 0.45);
        wave.frequency.exponentialRampToValueAtTime(70, now + 0.95);
        lfo.frequency.setValueAtTime(14, now);
        lfoG.gain.setValueAtTime(38, now);
        lfo.connect(lfoG);
        lfoG.connect(wave.frequency);
        wg.gain.setValueAtTime(0.02, now);
        wg.gain.linearRampToValueAtTime(0.11, now + 0.5);
        wg.gain.exponentialRampToValueAtTime(0.001, now + 0.98);
        wave.connect(wg);
        wg.connect(ctx.destination);
        wave.start(now);
        lfo.start(now);
        wave.stop(now + 1.0);
        lfo.stop(now + 1.0);
        // Sparkling spray burst on crash (~0.62s)
        [0.58, 0.66, 0.74].forEach((offset, i) => {
          const sp = ctx.createOscillator();
          const sg = ctx.createGain();
          sp.type = 'sine';
          sp.frequency.setValueAtTime(860 + i * 190, now + offset);
          sp.frequency.exponentialRampToValueAtTime(420, now + offset + 0.12);
          sg.gain.setValueAtTime(0.05, now + offset);
          sg.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.13);
          sp.connect(sg);
          sg.connect(ctx.destination);
          sp.start(now + offset);
          sp.stop(now + offset + 0.14);
        });
        return;
      }

      if (cue === 'ice_beam') {
        // Crystalline cryo-laser trill + glacial shatter
        const beam = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoG = ctx.createGain();
        const bg = ctx.createGain();
        beam.type = 'triangle';
        beam.frequency.setValueAtTime(1180, now + 0.08);
        beam.frequency.linearRampToValueAtTime(1640, now + 0.52);
        beam.frequency.exponentialRampToValueAtTime(880, now + 0.8);
        lfo.frequency.setValueAtTime(36, now + 0.08);
        lfoG.gain.setValueAtTime(140, now + 0.08);
        lfo.connect(lfoG);
        lfoG.connect(beam.frequency);
        bg.gain.setValueAtTime(0.07, now + 0.08);
        bg.gain.exponentialRampToValueAtTime(0.001, now + 0.84);
        beam.connect(bg);
        bg.connect(ctx.destination);
        beam.start(now + 0.08);
        lfo.start(now + 0.08);
        beam.stop(now + 0.86);
        lfo.stop(now + 0.86);
        // Brittle ice crystal chimes (~0.62s..0.95s)
        [0.62, 0.72, 0.82, 0.9].forEach((offset, i) => {
          const cr = ctx.createOscillator();
          const cg = ctx.createGain();
          cr.type = 'sine';
          cr.frequency.setValueAtTime(2093 - i * 210, now + offset);
          cg.gain.setValueAtTime(0.06, now + offset);
          cg.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.12);
          cr.connect(cg);
          cg.connect(ctx.destination);
          cr.start(now + offset);
          cr.stop(now + offset + 0.13);
        });
        return;
      }
      if (cue === 'roar_of_time') {
        // 1. Accelerating clock-gear ticks (0.0 -> 0.34s)
        [0.0, 0.085, 0.155, 0.215, 0.265, 0.305].forEach((offset, i) => {
          const tick = ctx.createOscillator();
          const tg = ctx.createGain();
          tick.type = 'square';
          tick.frequency.setValueAtTime(1100 + i * 160, now + offset);
          tg.gain.setValueAtTime(0.055, now + offset);
          tg.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.04);
          tick.connect(tg);
          tg.connect(ctx.destination);
          tick.start(now + offset);
          tick.stop(now + offset + 0.045);
        });
        // 2. Deep metallic time-warp roar blast (0.35 -> 1.05s)
        const roar = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoG = ctx.createGain();
        const rg = ctx.createGain();
        roar.type = 'sawtooth';
        roar.frequency.setValueAtTime(195, now + 0.35);
        roar.frequency.exponentialRampToValueAtTime(64, now + 1.05);
        lfo.frequency.setValueAtTime(22, now + 0.35);
        lfoG.gain.setValueAtTime(48, now + 0.35);
        lfo.connect(lfoG);
        lfoG.connect(roar.frequency);
        rg.gain.setValueAtTime(0.095, now + 0.35);
        rg.gain.exponentialRampToValueAtTime(0.001, now + 1.08);
        roar.connect(rg);
        rg.connect(ctx.destination);
        roar.start(now + 0.35);
        lfo.start(now + 0.35);
        roar.stop(now + 1.1);
        lfo.stop(now + 1.1);
        // 3. Crystalline time-glass shatter chimes at impact (~0.88s)
        [0.86, 0.93, 1.0, 1.08].forEach((offset, i) => {
          const sh = ctx.createOscillator();
          const sg = ctx.createGain();
          sh.type = 'triangle';
          sh.frequency.setValueAtTime(1480 - i * 190, now + offset);
          sh.frequency.exponentialRampToValueAtTime(720, now + offset + 0.16);
          sg.gain.setValueAtTime(0.07, now + offset);
          sg.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.18);
          sh.connect(sg);
          sg.connect(ctx.destination);
          sh.start(now + offset);
          sh.stop(now + offset + 0.19);
        });
        return;
      }

      if (cue === 'dragon_pulse') {
        // Resonant draconic pulsing shockwave
        const osc = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoG = ctx.createGain();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(280, now);
        osc.frequency.exponentialRampToValueAtTime(460, now + 0.3);
        osc.frequency.exponentialRampToValueAtTime(135, now + 0.85);
        lfo.frequency.setValueAtTime(18, now);
        lfoG.gain.setValueAtTime(72, now);
        lfo.connect(lfoG);
        lfoG.connect(osc.frequency);
        g.gain.setValueAtTime(0.085, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.88);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        lfo.start(now);
        osc.stop(now + 0.9);
        lfo.stop(now + 0.9);
        return;
      }

      if (cue === 'iron_head') {
        // 1. Metallic chrome gleam chime (0.0 -> 0.2s)
        [0.0, 0.08].forEach((offset, i) => {
          const gl = ctx.createOscillator();
          const gg = ctx.createGain();
          gl.type = 'triangle';
          gl.frequency.setValueAtTime(1320 + i * 440, now + offset);
          gg.gain.setValueAtTime(0.06, now + offset);
          gg.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.12);
          gl.connect(gg);
          gg.connect(ctx.destination);
          gl.start(now + offset);
          gl.stop(now + offset + 0.13);
        });
        // 2. Heavy metallic steel clang at impact (~0.52s)
        [310, 587, 942].forEach((freq, i) => {
          const cl = ctx.createOscillator();
          const cg = ctx.createGain();
          cl.type = i === 0 ? 'square' : 'triangle';
          cl.frequency.setValueAtTime(freq, now + 0.5);
          cl.frequency.exponentialRampToValueAtTime(freq * 0.72, now + 0.82);
          cg.gain.setValueAtTime(0.075 / (i + 1), now + 0.5);
          cg.gain.exponentialRampToValueAtTime(0.0008, now + 0.85);
          cl.connect(cg);
          cg.connect(ctx.destination);
          cl.start(now + 0.5);
          cl.stop(now + 0.86);
        });
        return;
      }
      if (cue === 'judgment') {
        // 1. Ethereal ascending Alpha chime chord (0.0s -> 0.55s)
        const arp = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
        arp.forEach((f, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'triangle';
          const st = now + i * 0.065;
          osc.frequency.setValueAtTime(f, st);
          osc.frequency.exponentialRampToValueAtTime(f * 1.03, st + 0.36);
          g.gain.setValueAtTime(0.001, st);
          g.gain.linearRampToValueAtTime(0.075, st + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0008, st + 0.38);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(st);
          osc.stop(st + 0.4);
        });
        // 2. Zenith celestial burst (0.58s) + staggered meteor impacts (0.85s..1.18s)
        const zenithOsc = ctx.createOscillator();
        const zenithG = ctx.createGain();
        zenithOsc.type = 'sine';
        zenithOsc.frequency.setValueAtTime(880, now + 0.55);
        zenithOsc.frequency.exponentialRampToValueAtTime(1760, now + 0.78);
        zenithG.gain.setValueAtTime(0.08, now + 0.55);
        zenithG.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
        zenithOsc.connect(zenithG);
        zenithG.connect(ctx.destination);
        zenithOsc.start(now + 0.55);
        zenithOsc.stop(now + 0.86);

        [0.88, 0.98, 1.08, 1.18].forEach((offset, idx) => {
          const hitOsc = ctx.createOscillator();
          const hitG = ctx.createGain();
          hitOsc.type = idx % 2 === 0 ? 'sawtooth' : 'square';
          hitOsc.frequency.setValueAtTime(340 - idx * 35, now + offset);
          hitOsc.frequency.exponentialRampToValueAtTime(52, now + offset + 0.18);
          hitG.gain.setValueAtTime(0.085, now + offset);
          hitG.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.2);
          hitOsc.connect(hitG);
          hitG.connect(ctx.destination);
          hitOsc.start(now + offset);
          hitOsc.stop(now + offset + 0.22);
        });
        return;
      }

      if (cue === 'hyper_beam') {
        // Rising plasma charge (0.0 -> 0.42s)
        const charge = ctx.createOscillator();
        const cg = ctx.createGain();
        charge.type = 'sawtooth';
        charge.frequency.setValueAtTime(180, now);
        charge.frequency.exponentialRampToValueAtTime(980, now + 0.42);
        cg.gain.setValueAtTime(0.02, now);
        cg.gain.linearRampToValueAtTime(0.08, now + 0.4);
        cg.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        charge.connect(cg);
        cg.connect(ctx.destination);
        charge.start(now);
        charge.stop(now + 0.46);

        // Roaring laser beam (0.44 -> 1.05s)
        const beam = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        const bg = ctx.createGain();
        beam.type = 'sawtooth';
        beam.frequency.setValueAtTime(220, now + 0.44);
        beam.frequency.exponentialRampToValueAtTime(110, now + 1.05);
        lfo.frequency.setValueAtTime(28, now + 0.44);
        lfoGain.gain.setValueAtTime(55, now + 0.44);
        lfo.connect(lfoGain);
        lfoGain.connect(beam.frequency);
        bg.gain.setValueAtTime(0.095, now + 0.44);
        bg.gain.exponentialRampToValueAtTime(0.001, now + 1.08);
        beam.connect(bg);
        bg.connect(ctx.destination);
        beam.start(now + 0.44);
        lfo.start(now + 0.44);
        beam.stop(now + 1.1);
        lfo.stop(now + 1.1);
        return;
      }

      if (cue === 'psychic') {
        // Warbling telekinetic harmonic sweep
        const osc = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.linearRampToValueAtTime(760, now + 0.42);
        osc.frequency.linearRampToValueAtTime(320, now + 0.85);
        lfo.frequency.setValueAtTime(16, now);
        lfoGain.gain.setValueAtTime(65, now);
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        g.gain.setValueAtTime(0.08, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.88);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        lfo.start(now);
        osc.stop(now + 0.9);
        lfo.stop(now + 0.9);
        return;
      }

      if (cue === 'earthquake') {
        // Low seismic rumble pulses
        [0.05, 0.22, 0.4, 0.58, 0.74].forEach((offset, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(92 - i * 8, now + offset);
          osc.frequency.exponentialRampToValueAtTime(36, now + offset + 0.2);
          g.gain.setValueAtTime(0.1, now + offset);
          g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.22);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(now + offset);
          osc.stop(now + offset + 0.23);
        });
        return;
      }

      if (cue === 'impact_super') {
        [0, 0.06, 0.12].forEach((offset, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(620 + i * 160, now + offset);
          osc.frequency.exponentialRampToValueAtTime(140, now + offset + 0.11);
          g.gain.setValueAtTime(0.08, now + offset);
          g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.12);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(now + offset);
          osc.stop(now + offset + 0.13);
        });
        return;
      }

      // Generic / normal impact
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = cue === 'generic' ? 'triangle' : 'square';
      osc.frequency.setValueAtTime(cue === 'generic' ? 520 : 280, now);
      osc.frequency.exponentialRampToValueAtTime(cue === 'generic' ? 220 : 75, now + 0.16);
      g.gain.setValueAtTime(0.075, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.19);
    } catch {
      // ignore audio autoplay restrictions
    }
  }
}

export const sfx = new SoundFX();

export function renderPixelSpectrum(
  canvas: HTMLCanvasElement,
  opts: { rows?: number; segH?: number; gap?: number; lowColor?: string } = {}
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const rows = opts.rows ?? 9;
  const segH = opts.segH ?? 5;
  const gap = opts.gap ?? 2;
  const lowColor = opts.lowColor ?? '#22d3ee';
  const w = canvas.width;
  const h = canvas.height;
  const bars = sfx.getAudioSpectrum(16);

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#070b18';
  ctx.fillRect(0, 0, w, h);

  const slotW = w / 16;
  const barW = Math.max(2, Math.floor(slotW - 3));
  for (let i = 0; i < 16; i++) {
    const level = bars[i] ?? 0;
    const lit = sfx.isBgmPlaying() ? Math.max(1, Math.round(level * rows)) : 1;
    const x = Math.floor(i * slotW + 1.5);
    for (let s = 0; s < lit; s++) {
      const y = h - 3 - (s + 1) * (segH + gap);
      ctx.fillStyle = s >= Math.floor(rows * 0.72) ? '#f43f5e' : s >= Math.floor(rows * 0.44) ? '#f59e0b' : lowColor;
      ctx.fillRect(x, y, barW, segH);
    }
  }
}
