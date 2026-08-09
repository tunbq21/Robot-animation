// Web Audio API procedural Sci-Fi Music Synthesizer

export class SciFiAudioEngine {
  private ctx: AudioContext | null = null;
  private destNode: MediaStreamAudioDestinationNode | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private isRunning: boolean = false;

  private activeNodes: (AudioScheduledSourceNode | AudioNode)[] = [];
  private intervalIds: number[] = [];

  private customAudioElement: HTMLAudioElement | null = null;
  private customAudioSource: MediaElementAudioSourceNode | null = null;

  public init(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.destNode = this.ctx.createMediaStreamDestination();
      this.masterGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.masterGain.connect(this.ctx.destination);
      this.masterGain.connect(this.destNode);

      this.sfxGain.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  public getAudioStream(): MediaStream | null {
    return this.destNode ? this.destNode.stream : null;
  }

  public setVolume(volume: number) {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(Math.max(0, Math.min(1, volume)), this.ctx.currentTime);
    }
    if (this.customAudioElement) {
      this.customAudioElement.volume = Math.max(0, Math.min(1, volume));
    }
  }

  public setSfxVolume(volume: number) {
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setValueAtTime(Math.max(0, Math.min(1, volume)), this.ctx.currentTime);
    }
  }

  public startPreset(preset: 'cyber-drone' | 'mecha-odyssey' | 'ambient-hangar' | 'deep-synth' | 'custom', volume = 0.7) {
    this.stop();
    const ctx = this.init();
    this.isRunning = true;
    this.setVolume(volume);

    if (preset === 'custom' && this.customAudioElement) {
      this.customAudioElement.currentTime = 0;
      this.customAudioElement.play().catch(e => console.log("Custom audio play error:", e));
      return;
    }

    // Schedule synthesized sci-fi background track
    if (preset === 'cyber-drone') {
      this.playCyberDrone(ctx);
    } else if (preset === 'mecha-odyssey') {
      this.playMechaOdyssey(ctx);
    } else if (preset === 'ambient-hangar') {
      this.playAmbientHangar(ctx);
    } else if (preset === 'deep-synth') {
      this.playDeepSynth(ctx);
    }
  }

  public stop() {
    this.isRunning = false;
    this.intervalIds.forEach(id => clearInterval(id));
    this.intervalIds = [];

    this.activeNodes.forEach(node => {
      try {
        if ('stop' in node && typeof (node as AudioScheduledSourceNode).stop === 'function') {
          (node as AudioScheduledSourceNode).stop();
        }
        node.disconnect();
      } catch {
        // Node already stopped or disconnected
      }
    });
    this.activeNodes = [];

    if (this.customAudioElement) {
      this.customAudioElement.pause();
    }
  }

  public playCustomAudio(fileUrl: string) {
    this.stop();
    const ctx = this.init();
    this.isRunning = true;

    if (!this.customAudioElement) {
      this.customAudioElement = new Audio();
      this.customAudioElement.crossOrigin = "anonymous";
      this.customAudioElement.loop = true;
    }

    this.customAudioElement.src = fileUrl;

    if (!this.customAudioSource && this.masterGain) {
      this.customAudioSource = ctx.createMediaElementSource(this.customAudioElement);
      this.customAudioSource.connect(this.masterGain);
    }

    this.customAudioElement.play().catch(err => console.error("Error playing custom audio", err));
  }

  // Play mechanical servo sound effect
  public playServoSound() {
    if (!this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.15);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.3);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(800, now);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.35);
  }

  // Play eye charge / optic scan SFX
  public playEyeChargeSound() {
    if (!this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.exponentialRampToValueAtTime(1200, now + 0.4);

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.linearRampToValueAtTime(0.3, now + 0.2);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.5);
  }

  // Play UI Click sound
  public playUiClick() {
    if (!this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.05);

    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.06);
  }

  // --- PRESET 1: Cyber Drone ---
  private playCyberDrone(ctx: AudioContext) {
    if (!this.masterGain) return;
    const now = ctx.currentTime;

    // Sub Bass Drone (C1 = 32.7 Hz)
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    const subFilter = ctx.createBiquadFilter();

    subOsc.type = 'sawtooth';
    subOsc.frequency.setValueAtTime(32.7, now); // C1

    subFilter.type = 'lowpass';
    subFilter.frequency.setValueAtTime(120, now);

    subGain.gain.setValueAtTime(0.25, now);

    subOsc.connect(subFilter);
    subFilter.connect(subGain);
    subGain.connect(this.masterGain);

    subOsc.start(now);
    this.activeNodes.push(subOsc, subGain, subFilter);

    // LFO to sweep sub filter
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.setValueAtTime(0.1, now); // Slow 10-second cycle
    lfoGain.gain.setValueAtTime(60, now);

    lfo.connect(subFilter.frequency);
    lfo.start(now);
    this.activeNodes.push(lfo, lfoGain);

    // Dark Synth Pad Chords (Cm9: C, Eb, G, Bb, D)
    const padNotes = [130.81, 155.56, 196.00, 233.08, 293.66]; // C3, Eb3, G3, Bb3, D4
    padNotes.forEach((freq, idx) => {
      const padOsc = ctx.createOscillator();
      const padGain = ctx.createGain();
      const padFilter = ctx.createBiquadFilter();

      padOsc.type = 'sawtooth';
      padOsc.frequency.setValueAtTime(freq, now);

      // Slightly detune for warm stereo width
      padOsc.detune.setValueAtTime((idx % 2 === 0 ? 1 : -1) * (5 + idx * 2), now);

      padFilter.type = 'lowpass';
      padFilter.frequency.setValueAtTime(350, now);

      padGain.gain.setValueAtTime(0.04, now);

      padOsc.connect(padFilter);
      padFilter.connect(padGain);
      padGain.connect(this.masterGain!);

      padOsc.start(now);
      this.activeNodes.push(padOsc, padGain, padFilter);
    });

    // Pulsing cyber arpeggio
    const arpNotes = [130.81, 155.56, 196.00, 261.63, 311.13, 392.00]; // C3, Eb3, G3, C4, Eb4, G4
    let noteIdx = 0;

    const intervalId = window.setInterval(() => {
      if (!this.isRunning || !this.ctx || !this.masterGain) return;
      const t = this.ctx.currentTime;
      const freq = arpNotes[noteIdx % arpNotes.length];
      noteIdx++;

      const arpOsc = this.ctx.createOscillator();
      const arpGain = this.ctx.createGain();
      const arpFilter = this.ctx.createBiquadFilter();

      arpOsc.type = 'square';
      arpOsc.frequency.setValueAtTime(freq, t);

      arpFilter.type = 'bandpass';
      arpFilter.frequency.setValueAtTime(1200 + Math.sin(t) * 400, t);
      arpFilter.Q.setValueAtTime(3, t);

      arpGain.gain.setValueAtTime(0.06, t);
      arpGain.exponentialRampToValueAtTime(0.001, t + 0.18);

      arpOsc.connect(arpFilter);
      arpFilter.connect(arpGain);
      arpGain.connect(this.masterGain);

      arpOsc.start(t);
      arpOsc.stop(t + 0.2);
    }, 200); // 150 BPM 8th notes

    this.intervalIds.push(intervalId);
  }

  // --- PRESET 2: Mecha Odyssey ---
  private playMechaOdyssey(ctx: AudioContext) {
    if (!this.masterGain) return;
    const now = ctx.currentTime;

    // Heavy pulsing bass rhythm
    const bassNotes = [36.71, 36.71, 41.20, 32.70]; // D1, D1, E1, C1
    let bassStep = 0;

    const bassInterval = window.setInterval(() => {
      if (!this.isRunning || !this.ctx || !this.masterGain) return;
      const t = this.ctx.currentTime;
      const freq = bassNotes[bassStep % bassNotes.length];
      bassStep++;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(800, t);
      filter.frequency.exponentialRampToValueAtTime(100, t + 0.4);

      gain.gain.setValueAtTime(0.2, t);
      gain.exponentialRampToValueAtTime(0.001, t + 0.45);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.5);
    }, 400);

    this.intervalIds.push(bassInterval);

    // High Tech Lead Arp
    const leadNotes = [293.66, 349.23, 440.00, 523.25, 587.33, 698.46]; // D4, F4, A4, C5, D5, F5
    let leadStep = 0;

    const leadInterval = window.setInterval(() => {
      if (!this.isRunning || !this.ctx || !this.masterGain) return;
      const t = this.ctx.currentTime;
      const freq = leadNotes[leadStep % leadNotes.length];
      leadStep++;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.05, t);
      gain.exponentialRampToValueAtTime(0.001, t + 0.15);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.16);
    }, 133); // Fast 16th notes

    this.intervalIds.push(leadInterval);
  }

  // --- PRESET 3: Ambient Hangar ---
  private playAmbientHangar(ctx: AudioContext) {
    if (!this.masterGain) return;
    const now = ctx.currentTime;

    // Atmospheric low wind & hum
    const windOsc = ctx.createOscillator();
    const windGain = ctx.createGain();
    const windFilter = ctx.createBiquadFilter();

    windOsc.type = 'triangle';
    windOsc.frequency.setValueAtTime(55, now); // A1

    windFilter.type = 'lowpass';
    windFilter.frequency.setValueAtTime(220, now);

    windGain.gain.setValueAtTime(0.18, now);

    windOsc.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(this.masterGain);

    windOsc.start(now);
    this.activeNodes.push(windOsc, windGain, windFilter);

    // Gentle shimmer notes
    const shimmerNotes = [440.00, 554.37, 659.25, 880.00, 1108.73];
    const shimmerInterval = window.setInterval(() => {
      if (!this.isRunning || !this.ctx || !this.masterGain) return;
      const t = this.ctx.currentTime;
      const freq = shimmerNotes[Math.floor(Math.random() * shimmerNotes.length)];

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.linearRampToValueAtTime(0.03, t + 0.4);
      gain.exponentialRampToValueAtTime(0.001, t + 1.2);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 1.25);
    }, 800);

    this.intervalIds.push(shimmerInterval);
  }

  // --- PRESET 4: Deep Synth ---
  private playDeepSynth(ctx: AudioContext) {
    if (!this.masterGain) return;
    const now = ctx.currentTime;

    // Heavy Sub Drop loop
    const subInterval = window.setInterval(() => {
      if (!this.isRunning || !this.ctx || !this.masterGain) return;
      const t = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(150, t);
      osc.frequency.exponentialRampToValueAtTime(35, t + 0.8);

      gain.gain.setValueAtTime(0.3, t);
      gain.exponentialRampToValueAtTime(0.001, t + 0.85);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.88);
    }, 2400);

    this.intervalIds.push(subInterval);
  }
}

export const globalAudioEngine = new SciFiAudioEngine();
