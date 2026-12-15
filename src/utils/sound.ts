// Pure Web Audio API cute SFX & chill lo-fi ambient music synthesizer

class SoundManager {
  private ctx: AudioContext | null = null;
  private sfxEnabled = true;
  private musicEnabled = false;
  private musicTimer: number | null = null;
  private chordStep = 0;
  private masterMusicGain: GainNode | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public isSfxEnabled(): boolean {
    return this.sfxEnabled;
  }

  public isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  public toggleSfx(): boolean {
    this.sfxEnabled = !this.sfxEnabled;
    if (this.sfxEnabled) {
      this.playClick();
    }
    return this.sfxEnabled;
  }

  public toggleMusic(): boolean {
    this.musicEnabled = !this.musicEnabled;
    if (this.musicEnabled) {
      this.startChillLoop();
    } else {
      this.stopChillLoop();
    }
    return this.musicEnabled;
  }

  public playClick(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.055);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  public playCorrect(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const start = now + idx * 0.075;
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.11, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.32);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.34);
    });
  }

  public playWrong(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [349.23, 293.66]; // Gentle F4 -> D4
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const start = now + idx * 0.12;
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.92, start + 0.14);

      gain.gain.setValueAtTime(0.09, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.18);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.2);
    });
  }

  public playFanfare(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const melody = [
      { f: 523.25, t: 0, d: 0.18 },
      { f: 659.25, t: 0.12, d: 0.18 },
      { f: 783.99, t: 0.24, d: 0.18 },
      { f: 1046.5, t: 0.38, d: 0.55 },
      { f: 880.0, t: 0.52, d: 0.25 },
      { f: 1046.5, t: 0.72, d: 0.65 },
    ];

    melody.forEach((n) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const start = now + n.t;
      osc.frequency.setValueAtTime(n.f, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.12, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, start + n.d);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + n.d + 0.03);
    });
  }

  private startChillLoop(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    this.stopChillLoop();

    this.masterMusicGain = ctx.createGain();
    this.masterMusicGain.gain.setValueAtTime(0.055, ctx.currentTime);
    this.masterMusicGain.connect(ctx.destination);

    // Warm chill lo-fi major7 chord progression (Cmaj7 -> Am7 -> Fmaj7 -> G6)
    const chords = [
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 329.63],
      [196.0, 246.94, 329.63, 392.0],
    ];
    const kalimbaNotes = [523.25, 659.25, 587.33, 493.88, 440.0, 523.25, 659.25, 783.99];

    const playBar = () => {
      if (!this.musicEnabled || !this.ctx || !this.masterMusicGain) return;
      const now = this.ctx.currentTime;
      const chord = chords[this.chordStep % chords.length];

      // Soft warm pad chord
      chord.forEach((freq) => {
        if (!this.ctx || !this.masterMusicGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.24, now + 0.35);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 2.3);

        osc.connect(gain);
        gain.connect(this.masterMusicGain);
        osc.start(now);
        osc.stop(now + 2.35);
      });

      // Gentle kalimba pluck melody on top
      const pluck1 = kalimbaNotes[(this.chordStep * 2) % kalimbaNotes.length];
      const pluck2 = kalimbaNotes[(this.chordStep * 2 + 1) % kalimbaNotes.length];
      [
        { freq: pluck1, delay: 0.45 },
        { freq: pluck2, delay: 1.35 },
      ].forEach(({ freq, delay }) => {
        if (!this.ctx || !this.masterMusicGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        const start = now + delay;
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.18, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.75);

        osc.connect(gain);
        gain.connect(this.masterMusicGain);
        osc.start(start);
        osc.stop(start + 0.8);
      });

      this.chordStep += 1;
    };

    playBar();
    this.musicTimer = window.setInterval(playBar, 2400);
  }

  private stopChillLoop(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.masterMusicGain && this.ctx) {
      try {
        this.masterMusicGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.15);
      } catch {
        // Ignore ramp errors
      }
      this.masterMusicGain = null;
    }
  }
}

export const soundManager = new SoundManager();
